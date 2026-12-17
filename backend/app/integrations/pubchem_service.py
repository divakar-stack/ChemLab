from __future__ import annotations

import json
import urllib.parse
from datetime import datetime, timezone

import httpx
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config import Settings
from app.models.entities import MolecularDataModel

PUBCHEM_PROPS = (
    "Title,IUPACName,MolecularFormula,MolecularWeight,"
    "CanonicalSMILES,IsomericSMILES,XLogP,TPSA,"
    "HBondDonorCount,HBondAcceptorCount,RotatableBondCount"
)


async def fetch_pubchem_molecule(
    query: str,
    search_type: str,
    db: Session,
    settings: Settings,
) -> dict[str, object]:
    cleaned = query.strip()
    if not cleaned:
        raise ValueError("Search query cannot be empty.")

    # Check DB cache first (for CID or exact common name/formula)
    if search_type in ("auto", "cid") and cleaned.isdigit():
        cid_num = int(cleaned)
        cached = db.scalar(
            select(MolecularDataModel).where(MolecularDataModel.pubchem_cid == cid_num)
        )
        if cached:
            payload = json.loads(cached.payload_json)
            payload["cached"] = True
            return payload

    if search_type in ("auto", "name"):
        cached = db.scalar(
            select(MolecularDataModel).where(
                MolecularDataModel.common_name.ilike(cleaned)
            )
        )
        if cached:
            payload = json.loads(cached.payload_json)
            payload["cached"] = True
            return payload

    # Determine PubChem PUG REST path
    encoded = urllib.parse.quote(cleaned, safe="")
    if search_type == "cid" or (search_type == "auto" and cleaned.isdigit()):
        path = f"compound/cid/{encoded}/property/{PUBCHEM_PROPS}/JSON"
    elif search_type == "smiles":
        path = f"compound/smiles/{encoded}/property/{PUBCHEM_PROPS}/JSON"
    elif search_type == "formula":
        path = f"compound/fastformula/{encoded}/property/{PUBCHEM_PROPS}/JSON"
    else:
        path = f"compound/name/{encoded}/property/{PUBCHEM_PROPS}/JSON"

    url = f"{settings.pubchem_base_url.rstrip('/')}/{path}"

    async with httpx.AsyncClient(timeout=settings.external_http_timeout_seconds) as client:
        resp = await client.get(url)

    if resp.status_code == 404:
        return {"found": False, "message": f"No compound found in PubChem for '{cleaned}'."}
    if resp.status_code == 429 or resp.status_code == 503:
        raise RuntimeError("PubChem rate limit or temporary service busy. Please retry shortly.")
    if resp.status_code != 200:
        raise RuntimeError(f"PubChem returned HTTP {resp.status_code}.")

    data = resp.json()
    props_list = data.get("PropertyTable", {}).get("Properties", [])
    if not props_list:
        return {"found": False, "message": f"No property data returned for '{cleaned}'."}

    p = props_list[0]
    cid = p.get("CID")
    mw_raw = p.get("MolecularWeight")
    try:
        mw_val = float(mw_raw) if mw_raw is not None else None
    except (TypeError, ValueError):
        mw_val = None

    result: dict[str, object] = {
        "found": True,
        "cached": False,
        "pubchem_cid": cid,
        "common_name": p.get("Title") or cleaned,
        "iupac_name": p.get("IUPACName"),
        "formula": p.get("MolecularFormula") or "",
        "molecular_weight": mw_val,
        "canonical_smiles": p.get("CanonicalSMILES") or p.get("ConnectivitySMILES"),
        "isomeric_smiles": p.get("IsomericSMILES") or p.get("SMILES"),
        "xlogp": p.get("XLogP"),
        "tpsa": p.get("TPSA"),
        "h_bond_donors": p.get("HBondDonorCount"),
        "h_bond_acceptors": p.get("HBondAcceptorCount"),
        "rotatable_bonds": p.get("RotatableBondCount"),
        "source": f"PubChem PUG REST (CID {cid})" if cid else "PubChem PUG REST",
        "pubchem_url": f"https://pubchem.ncbi.nlm.nih.gov/compound/{cid}" if cid else None,
    }

    # Cache in SQLAlchemy DB
    if cid:
        existing = db.scalar(
            select(MolecularDataModel).where(MolecularDataModel.pubchem_cid == cid)
        )
        if not existing:
            db.add(
                MolecularDataModel(
                    pubchem_cid=cid,
                    common_name=str(result["common_name"])[:200],
                    iupac_name=str(result["iupac_name"])[:400] if result["iupac_name"] else None,
                    formula=str(result["formula"])[:100],
                    molecular_weight=mw_val,
                    canonical_smiles=str(result["canonical_smiles"]) if result["canonical_smiles"] else None,
                    isomeric_smiles=str(result["isomeric_smiles"]) if result["isomeric_smiles"] else None,
                    payload_json=json.dumps(result),
                    cached_at=datetime.now(timezone.utc),
                )
            )
            db.commit()

    return result
