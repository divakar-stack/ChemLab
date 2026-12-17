from __future__ import annotations

import re
import xml.etree.ElementTree as ET
from datetime import datetime, timezone

import httpx
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config import Settings
from app.models.entities import NewsCacheModel


def _strip_tags(text: str | None) -> str:
    if not text:
        return ""
    return re.sub(r"<[^>]+>", "", text).strip()


async def search_research_papers(
    query: str,
    limit: int,
    settings: Settings,
) -> dict[str, object]:
    cleaned = query.strip()
    if not cleaned:
        raise ValueError("Research search query cannot be empty.")

    papers: list[dict[str, object]] = []
    seen_dois: set[str] = set()
    errors: list[str] = []

    async with httpx.AsyncClient(timeout=settings.external_http_timeout_seconds) as client:
        # 1. Europe PMC (includes abstracts for open-access chemistry/biochem papers)
        try:
            epmc_resp = await client.get(
                f"{settings.europepmc_base_url.rstrip('/')}/search",
                params={"query": cleaned, "format": "json", "pageSize": min(limit, 10), "resultType": "core"},
            )
            if epmc_resp.status_code == 200:
                results = epmc_resp.json().get("resultList", {}).get("result", [])
                for item in results:
                    doi = item.get("doi")
                    if doi and doi in seen_dois:
                        continue
                    if doi:
                        seen_dois.add(doi)
                    pmid = item.get("pmid")
                    url = (
                        f"https://doi.org/{doi}"
                        if doi
                        else (f"https://europepmc.org/article/MED/{pmid}" if pmid else None)
                    )
                    papers.append(
                        {
                            "title": item.get("title") or "Untitled Article",
                            "authors": item.get("authorString") or "Authors unavailable",
                            "journal": item.get("journalTitle") or "Journal unavailable",
                            "published_date": item.get("firstPublicationDate") or str(item.get("pubYear") or "Date unavailable"),
                            "doi": doi,
                            "url": url,
                            "abstract": _strip_tags(item.get("abstractText")) or None,
                            "source": "Europe PMC",
                        }
                    )
        except Exception:
            errors.append("Europe PMC request failed.")

        # 2. Crossref fallback/supplement
        if len(papers) < limit:
            try:
                cr_resp = await client.get(
                    f"{settings.crossref_base_url.rstrip('/')}/works",
                    params={"query": cleaned, "rows": min(limit, 8)},
                    headers={"User-Agent": "ChemLabApp/1.0 (mailto:support@chemlab.local)"},
                )
                if cr_resp.status_code == 200:
                    items = cr_resp.json().get("message", {}).get("items", [])
                    for item in items:
                        doi = item.get("DOI")
                        if doi and doi in seen_dois:
                            continue
                        if doi:
                            seen_dois.add(doi)
                        titles = item.get("title") or []
                        title = titles[0] if titles else "Untitled Article"
                        author_objs = item.get("author") or []
                        authors = (
                            ", ".join(
                                f"{a.get('given', '')} {a.get('family', '')}".strip()
                                for a in author_objs[:5]
                            )
                            or "Authors unavailable"
                        )
                        container = item.get("container-title") or []
                        journal = container[0] if container else "Journal unavailable"
                        date_parts = (
                            item.get("published-print", {}).get("date-parts")
                            or item.get("published-online", {}).get("date-parts")
                            or item.get("created", {}).get("date-parts")
                            or [[]]
                        )
                        pub_date = "-".join(str(x) for x in date_parts[0]) if date_parts[0] else "Date unavailable"
                        papers.append(
                            {
                                "title": title,
                                "authors": authors,
                                "journal": journal,
                                "published_date": pub_date,
                                "doi": doi,
                                "url": item.get("URL") or (f"https://doi.org/{doi}" if doi else None),
                                "abstract": _strip_tags(item.get("abstract")) or None,
                                "source": "Crossref",
                            }
                        )
            except Exception:
                errors.append("Crossref request failed.")

    return {
        "query": cleaned,
        "count": len(papers[:limit]),
        "papers": papers[:limit],
        "warnings": errors,
    }


async def fetch_chemistry_news(
    limit: int,
    db: Session,
    settings: Settings,
) -> dict[str, object]:
    articles: list[dict[str, object]] = []
    live_ok = False
    warning: str | None = None

    feed_urls = [
        settings.chem_news_rss_url,
        "https://phys.org/rss-feed/chemistry-news/",
    ]
    try:
        async with httpx.AsyncClient(
            timeout=settings.external_http_timeout_seconds,
            follow_redirects=True,
        ) as client:
            for feed_url in dict.fromkeys(feed_urls):
                resp = await client.get(
                    feed_url,
                    headers={"User-Agent": "ChemLabApp/1.0"},
                )
                if resp.status_code != 200 or not resp.text.strip():
                    continue
                root = ET.fromstring(resp.text)
                items = root.findall(".//item") or root.findall(".//{http://www.w3.org/2005/Atom}entry")
                for item in items[:limit]:
                    title = (item.findtext("title") or item.findtext("{http://www.w3.org/2005/Atom}title") or "").strip()
                    link = (item.findtext("link") or "").strip()
                    if not link:
                        link_el = item.find("{http://www.w3.org/2005/Atom}link")
                        if link_el is not None:
                            link = link_el.attrib.get("href", "").strip()
                    pub_date = (
                        item.findtext("pubDate")
                        or item.findtext("{http://www.w3.org/2005/Atom}updated")
                        or None
                    )
                    desc = _strip_tags(
                        item.findtext("description")
                        or item.findtext("{http://www.w3.org/2005/Atom}summary")
                    )
                    if title and link:
                        articles.append(
                            {
                                "title": title,
                                "url": link,
                                "source_name": "Chemistry News Feed",
                                "published_at": pub_date,
                                "summary": desc[:320],
                                "is_live": True,
                            }
                        )
                        existing = db.scalar(
                            select(NewsCacheModel).where(NewsCacheModel.article_url == link[:500])
                        )
                        if not existing:
                            db.add(
                                NewsCacheModel(
                                    article_url=link[:500],
                                    title=title[:400],
                                    source_name="Chemistry News Feed",
                                    published_at=pub_date[:64] if pub_date else None,
                                    summary=desc[:1000],
                                    cached_at=datetime.now(timezone.utc),
                                )
                            )
                if articles:
                    db.commit()
                    live_ok = True
                    break
        if not live_ok:
            warning = "Live chemistry news feed returned no articles; showing cached articles if present."
    except Exception:
        warning = "Live chemistry news feed unavailable; showing cached articles if present."

    if not live_ok:
        cached = db.scalars(
            select(NewsCacheModel).order_by(NewsCacheModel.cached_at.desc()).limit(limit)
        ).all()
        articles = [
            {
                "title": c.title,
                "url": c.article_url,
                "source_name": c.source_name,
                "published_at": c.published_at,
                "summary": c.summary,
                "is_live": False,
            }
            for c in cached
        ]

    return {
        "live": live_ok,
        "count": len(articles),
        "articles": articles,
        "warning": warning,
    }
