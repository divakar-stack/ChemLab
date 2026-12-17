"""
One-time seed script to build assets/database/chemlab_offline.db
with ~160 curated syllabus compounds (School 11-12, B.Sc., M.Sc.)
using PubChem PUG REST API and optional RDKit validation.

Usage:
    backend\\.venv\\Scripts\\python.exe backend/scripts/seed_offline_compounds.py
"""
from __future__ import annotations

import re
import sqlite3
import sys
import time
from pathlib import Path
from typing import Any
from urllib.parse import quote

import httpx

try:
    from rdkit import Chem  # type: ignore

    HAS_RDKIT = True
except ImportError:
    Chem = None
    HAS_RDKIT = False

ROOT_DIR = Path(__file__).resolve().parents[2]
DB_PATH = ROOT_DIR / "assets" / "database" / "chemlab_offline.db"
PUBCHEM_BASE = "https://pubchem.ncbi.nlm.nih.gov/rest/pug"
REQUEST_DELAY_SEC = 0.3

# (display_name, pubchem_query_name, academic_level, category, description)
CURATED_COMPOUNDS: list[tuple[str, str, str, str, str]] = [
    # ======================== SCHOOL (11-12) ========================
    ("Water", "water", "School (11-12)", "Inorganic", "Universal polar solvent with bent geometry (104.5°)."),
    ("Carbon Dioxide", "carbon dioxide", "School (11-12)", "Inorganic", "Linear greenhouse gas and product of complete combustion."),
    ("Ammonia", "ammonia", "School (11-12)", "Inorganic", "Trigonal pyramidal weak base used in the Haber-Bosch process."),
    ("Methane", "methane", "School (11-12)", "Organic", "Simplest alkane with tetrahedral sp3 geometry (109.5°)."),
    ("Sulfur Hexafluoride", "sulfur hexafluoride", "School (11-12)", "Inorganic", "Octahedral hypervalent molecule (sp3d2)."),
    ("Phosphorus Pentachloride", "phosphorus pentachloride", "School (11-12)", "Inorganic", "Trigonal bipyramidal chlorinating reagent (sp3d)."),
    ("Sulfuric Acid", "sulfuric acid", "School (11-12)", "Inorganic", "Diprotic strong mineral acid used across chemical industry."),
    ("Sodium Hydroxide", "sodium hydroxide", "School (11-12)", "Inorganic", "Strong alkali base used in titrations and saponification."),
    ("Potassium Permanganate", "potassium permanganate", "School (11-12)", "Inorganic", "Strong purple oxidizing agent in redox titrations."),
    ("Hydrochloric Acid", "hydrogen chloride", "School (11-12)", "Inorganic", "Strong monoprotic acid standard for volumetric analysis."),
    ("Nitric Acid", "nitric acid", "School (11-12)", "Inorganic", "Strong oxidizing mineral acid used in nitration."),
    ("Phosphoric Acid", "phosphoric acid", "School (11-12)", "Inorganic", "Triprotic acid used in buffers and fertilizers."),
    ("Carbonic Acid", "carbonic acid", "School (11-12)", "Inorganic", "Weak diprotic acid central to blood and ocean buffering."),
    ("Hydrogen Peroxide", "hydrogen peroxide", "School (11-12)", "Inorganic", "Non-planar oxidizer with an O-O single bond."),
    ("Sodium Chloride", "sodium chloride", "School (11-12)", "Inorganic", "Ionic cubic crystal lattice (rock salt)."),
    ("Calcium Carbonate", "calcium carbonate", "School (11-12)", "Inorganic", "Major mineral in limestone, chalk, and marble."),
    ("Sodium Bicarbonate", "sodium bicarbonate", "School (11-12)", "Inorganic", "Amphoteric baking soda salt."),
    ("Potassium Dichromate", "potassium dichromate", "School (11-12)", "Inorganic", "Orange Cr(VI) oxidizing reagent."),
    ("Boron Trifluoride", "boron trifluoride", "School (11-12)", "Inorganic", "Trigonal planar Lewis acid (sp2)."),
    ("Beryllium Chloride", "beryllium chloride", "School (11-12)", "Inorganic", "Linear electron-deficient molecule in vapor phase."),
    ("Ozone", "ozone", "School (11-12)", "Inorganic", "Resonance-stabilized triatomic oxygen allotrope."),
    ("Nitric Oxide", "nitric oxide", "School (11-12)", "Inorganic", "Paramagnetic odd-electron radical gas."),
    ("Nitrogen Dioxide", "nitrogen dioxide", "School (11-12)", "Inorganic", "Red-brown paramagnetic gas in equilibrium with N2O4."),
    ("Sulfur Dioxide", "sulfur dioxide", "School (11-12)", "Inorganic", "Bent polar molecule and acid-rain precursor."),
    ("Calcium Hydroxide", "calcium hydroxide", "School (11-12)", "Inorganic", "Slaked lime used in limewater CO2 tests."),
    ("Ethane", "ethane", "School (11-12)", "Organic", "Two-carbon saturated alkane."),
    ("Ethene", "ethylene", "School (11-12)", "Organic", "Planar alkene monomer with a C=C double bond."),
    ("Ethyne", "acetylene", "School (11-12)", "Organic", "Linear alkyne with a C≡C triple bond."),
    ("Propane", "propane", "School (11-12)", "Organic", "Three-carbon alkane fuel gas."),
    ("Butane", "butane", "School (11-12)", "Organic", "Four-carbon straight-chain alkane."),
    ("Benzene", "benzene", "School (11-12)", "Organic", "Planar 6π-electron aromatic hydrocarbon ring."),
    ("Toluene", "toluene", "School (11-12)", "Organic", "Methylbenzene aromatic solvent."),
    ("Methanol", "methanol", "School (11-12)", "Organic", "Simplest primary alcohol."),
    ("Ethanol", "ethanol", "School (11-12)", "Organic", "Primary alcohol produced by fermentation."),
    ("Formaldehyde", "formaldehyde", "School (11-12)", "Organic", "Simplest aldehyde (methanal)."),
    ("Acetaldehyde", "acetaldehyde", "School (11-12)", "Organic", "Two-carbon aldehyde (ethanal)."),
    ("Acetone", "acetone", "School (11-12)", "Organic", "Simplest ketone (propanone) and polar aprotic solvent."),
    ("Formic Acid", "formic acid", "School (11-12)", "Organic", "Simplest carboxylic acid (methanoic acid)."),
    ("Acetic Acid", "acetic acid", "School (11-12)", "Organic", "Weak carboxylic acid in vinegar (ethanoic acid)."),
    ("Oxalic Acid", "oxalic acid", "School (11-12)", "Organic", "Dicarboxylic acid primary standard in redox titration."),
    ("Phenol", "phenol", "School (11-12)", "Organic", "Weakly acidic hydroxybenzene."),
    ("Aniline", "aniline", "School (11-12)", "Organic", "Primary aromatic amine."),
    ("Chloroform", "chloroform", "School (11-12)", "Organic", "Trichloromethane tetrahedral haloalkane."),
    ("Carbon Tetrachloride", "carbon tetrachloride", "School (11-12)", "Organic", "Nonpolar tetrahedral tetrachloromethane."),
    ("Diethyl Ether", "diethyl ether", "School (11-12)", "Organic", "Classic volatile ether solvent."),
    ("Ethyl Acetate", "ethyl acetate", "School (11-12)", "Organic", "Fruity ester formed via Fischer esterification."),
    ("Urea", "urea", "School (11-12)", "Organic", "First organic molecule synthesized from inorganic precursors."),
    ("Glucose", "D-glucose", "School (11-12)", "Biomolecule", "Primary cellular hexose monosaccharide."),
    ("Fructose", "D-fructose", "School (11-12)", "Biomolecule", "Ketohexose fruit sugar."),
    ("Sucrose", "sucrose", "School (11-12)", "Biomolecule", "Non-reducing disaccharide of glucose and fructose."),
    ("Glycine", "glycine", "School (11-12)", "Biomolecule", "Simplest, achiral α-amino acid."),
    ("Alanine", "L-alanine", "School (11-12)", "Biomolecule", "Chiral aliphatic α-amino acid."),
    ("Ascorbic Acid", "ascorbic acid", "School (11-12)", "Biomolecule", "Vitamin C water-soluble antioxidant."),
    ("Aspirin", "aspirin", "School (11-12)", "Everyday / Drug", "Acetylsalicylic acid analgesic and antipyretic."),
    ("Paracetamol", "acetaminophen", "School (11-12)", "Everyday / Drug", "Common analgesic and antipyretic amide."),
    ("Caffeine", "caffeine", "School (11-12)", "Everyday / Drug", "Purine alkaloid CNS stimulant."),
    ("Citric Acid", "citric acid", "School (11-12)", "Everyday / Drug", "Tricarboxylic acid in citrus fruits and Krebs cycle."),
    ("Sodium Lauryl Sulfate", "sodium dodecyl sulfate", "School (11-12)", "Everyday / Drug", "Anionic surfactant used in detergents."),

    # ======================== B.Sc. ========================
    ("Cyclohexane", "cyclohexane", "B.Sc.", "Organic", "Strain-free six-membered ring adopting chair conformation."),
    ("Cyclopentane", "cyclopentane", "B.Sc.", "Organic", "Five-membered cycloalkane with envelope conformation."),
    ("Lactic Acid", "L-lactic acid", "B.Sc.", "Biomolecule", "Chiral α-hydroxy acid produced in anaerobic glycolysis."),
    ("Tartaric Acid", "L-tartaric acid", "B.Sc.", "Organic", "Classic stereochemistry molecule with meso and chiral forms."),
    ("Maleic Acid", "maleic acid", "B.Sc.", "Organic", "cis-Butenedioic acid exhibiting intramolecular H-bonding."),
    ("Fumaric Acid", "fumaric acid", "B.Sc.", "Organic", "trans-Butenedioic acid geometrical isomer of maleic acid."),
    ("Pyridine", "pyridine", "B.Sc.", "Organic", "Aromatic 6-membered nitrogen heterocycle (weak base)."),
    ("Pyrrole", "pyrrole", "B.Sc.", "Organic", "5-membered aromatic heterocycle with lone pair in π-sextet."),
    ("Furan", "furan", "B.Sc.", "Organic", "Oxygen-containing 5-membered aromatic heterocycle."),
    ("Thiophene", "thiophene", "B.Sc.", "Organic", "Sulfur-containing 5-membered aromatic heterocycle."),
    ("Naphthalene", "naphthalene", "B.Sc.", "Organic", "Bicyclic 10π-electron fused aromatic hydrocarbon."),
    ("Anthracene", "anthracene", "B.Sc.", "Organic", "Tricyclic linear polycyclic aromatic hydrocarbon."),
    ("Benzoic Acid", "benzoic acid", "B.Sc.", "Organic", "Aromatic carboxylic acid standard for calorimetry."),
    ("Benzaldehyde", "benzaldehyde", "B.Sc.", "Organic", "Aromatic aldehyde used in aldol and Cannizzaro reactions."),
    ("Acetophenone", "acetophenone", "B.Sc.", "Organic", "Simplest aromatic-aliphatic ketone."),
    ("Benzophenone", "benzophenone", "B.Sc.", "Organic", "Diaryl ketone used as UV photoinitiator."),
    ("Salicylic Acid", "salicylic acid", "B.Sc.", "Organic", "2-Hydroxybenzoic acid precursor to aspirin."),
    ("Phthalic Acid", "phthalic acid", "B.Sc.", "Organic", "Benzene-1,2-dicarboxylic acid."),
    ("Malonic Acid", "malonic acid", "B.Sc.", "Organic", "1,3-Dicarboxylic acid precursor in malonic ester synthesis."),
    ("Succinic Acid", "succinic acid", "B.Sc.", "Organic", "Four-carbon dicarboxylic acid in the citric acid cycle."),
    ("Styrene", "styrene", "B.Sc.", "Organic", "Vinylbenzene monomer for polystyrene."),
    ("Acrylonitrile", "acrylonitrile", "B.Sc.", "Organic", "Vinyl cyanide monomer for PAN fibers."),
    ("Vinyl Chloride", "vinyl chloride", "B.Sc.", "Organic", "Chloroethene monomer for PVC."),
    ("Tetrahydrofuran", "tetrahydrofuran", "B.Sc.", "Organic", "Cyclic ether polar aprotic solvent."),
    ("Dimethyl Sulfoxide", "dimethyl sulfoxide", "B.Sc.", "Organic", "High-boiling polar aprotic SN2 solvent (DMSO)."),
    ("Dimethylformamide", "dimethylformamide", "B.Sc.", "Organic", "Polar aprotic amide solvent (DMF)."),
    ("Acetonitrile", "acetonitrile", "B.Sc.", "Organic", "Polar aprotic nitrile solvent for HPLC."),
    ("Chlorobenzene", "chlorobenzene", "B.Sc.", "Organic", "Aryl halide undergoing nucleophilic aromatic substitution at high T."),
    ("Nitrobenzene", "nitrobenzene", "B.Sc.", "Organic", "Electron-poor aromatic ring directing meta."),
    ("Bromomethane", "bromomethane", "B.Sc.", "Organic", "Classic unhindered substrate for SN2 reactions."),
    ("tert-Butyl Bromide", "2-bromo-2-methylpropane", "B.Sc.", "Organic", "Tertiary alkyl halide benchmark for SN1 solvolysis."),
    ("Cisplatin", "cisplatin", "B.Sc.", "Coordination / Organometallic", "Square planar Pt(II) anticancer coordination complex."),
    ("EDTA", "edetic acid", "B.Sc.", "Coordination / Organometallic", "Hexadentate chelating ligand for complexometric titrations."),
    ("Methylmagnesium Bromide", "methylmagnesium bromide", "B.Sc.", "Coordination / Organometallic", "Prototypical nucleophilic Grignard reagent."),
    ("Potassium Ferrocyanide", "potassium ferrocyanide", "B.Sc.", "Coordination / Organometallic", "Low-spin octahedral Fe(II) hexacyanido complex."),
    ("Nickel Tetracarbonyl", "nickel tetracarbonyl", "B.Sc.", "Coordination / Organometallic", "Tetrahedral 18-electron metal carbonyl complex."),
    ("Hydrazine", "hydrazine", "B.Sc.", "Inorganic", "Reducing diamine used in Wolff-Kishner reductions."),
    ("Hydroxylamine", "hydroxylamine", "B.Sc.", "Inorganic", "Nucleophile forming oximes with carbonyls."),
    ("Thionyl Chloride", "thionyl chloride", "B.Sc.", "Inorganic", "Pyramidal chlorinating agent converting acids to acyl chlorides."),
    ("Lithium Aluminum Hydride", "lithium aluminium hydride", "B.Sc.", "Inorganic", "Strong nucleophilic hydride reducing agent."),
    ("Sodium Borohydride", "sodium borohydride", "B.Sc.", "Inorganic", "Mild chemoselective reducing agent for aldehydes/ketones."),
    ("Boric Acid", "boric acid", "B.Sc.", "Inorganic", "Planar monobasic Lewis acid accepting OH⁻."),
    ("Xenon Tetrafluoride", "xenon tetrafluoride", "B.Sc.", "Inorganic", "Square planar noble-gas fluoride (sp3d2)."),
    ("Chlorine Trifluoride", "chlorine trifluoride", "B.Sc.", "Inorganic", "T-shaped interhalogen compound (sp3d)."),
    ("Ibuprofen", "ibuprofen", "B.Sc.", "Everyday / Drug", "Chiral propionic acid NSAID anti-inflammatory."),
    ("Nicotine", "nicotine", "B.Sc.", "Everyday / Drug", "Pyridine-pyrrolidine alkaloid."),
    ("Dopamine", "dopamine", "B.Sc.", "Biomolecule", "Catecholamine neurotransmitter."),
    ("Adrenaline", "epinephrine", "B.Sc.", "Biomolecule", "Catecholamine hormone and neurotransmitter."),
    ("Serotonin", "serotonin", "B.Sc.", "Biomolecule", "Indoleamine neurotransmitter derived from tryptophan."),
    ("Cholesterol", "cholesterol", "B.Sc.", "Biomolecule", "Tetracyclic sterol lipid regulating membrane fluidity."),
    ("Palmitic Acid", "palmitic acid", "B.Sc.", "Biomolecule", "C16 saturated fatty acid."),
    ("Oleic Acid", "oleic acid", "B.Sc.", "Biomolecule", "C18 cis-monounsaturated fatty acid."),
    ("Cysteine", "L-cysteine", "B.Sc.", "Biomolecule", "Thiol-containing amino acid forming disulfide bridges."),
    ("Histidine", "L-histidine", "B.Sc.", "Biomolecule", "Imidazole-side-chain amino acid in enzyme catalysis."),
    ("Tryptophan", "L-tryptophan", "B.Sc.", "Biomolecule", "Indole-containing aromatic essential amino acid."),
    ("Phenylalanine", "L-phenylalanine", "B.Sc.", "Biomolecule", "Hydrophobic aromatic essential amino acid."),
    ("Ribose", "D-ribose", "B.Sc.", "Biomolecule", "Aldopentose sugar backbone of RNA."),
    ("Deoxyribose", "2-deoxy-D-ribose", "B.Sc.", "Biomolecule", "Pentose sugar component of DNA."),
    ("Adenine", "adenine", "B.Sc.", "Biomolecule", "Purine nucleobase pairing with thymine/uracil."),
    ("Guanine", "guanine", "B.Sc.", "Biomolecule", "Purine nucleobase pairing with cytosine."),
    ("Cytosine", "cytosine", "B.Sc.", "Biomolecule", "Pyrimidine nucleobase."),
    ("Thymine", "thymine", "B.Sc.", "Biomolecule", "5-Methyluracil DNA pyrimidine nucleobase."),
    ("Uracil", "uracil", "B.Sc.", "Biomolecule", "RNA pyrimidine nucleobase."),

    # ======================== M.Sc. ========================
    ("Ferrocene", "ferrocene", "M.Sc.", "Coordination / Organometallic", "Prototypical 18-electron sandwich metallocene Fe(η5-C5H5)2."),
    ("Diborane", "diborane", "M.Sc.", "Inorganic", "Electron-deficient dimer with 3-center 2-electron B-H-B bonds."),
    ("Buckminsterfullerene", "buckminsterfullerene", "M.Sc.", "Inorganic", "Truncated icosahedral C60 carbon cage."),
    ("18-Crown-6", "18-crown-6", "M.Sc.", "Organic", "Macrocyclic polyether selectively binding K+ ions."),
    ("15-Crown-5", "15-crown-5", "M.Sc.", "Organic", "Crown ether selective for Na+ coordination."),
    ("Borazine", "borazine", "M.Sc.", "Inorganic", "Inorganic benzene isostere B3N3H6."),
    ("Chlorophyll a", "chlorophyll a", "M.Sc.", "Biomolecule", "Magnesium chlorin cofactor driving oxygenic photosynthesis."),
    ("Adenosine Triphosphate", "adenosine triphosphate", "M.Sc.", "Biomolecule", "Universal cellular phosphoanhydride energy currency (ATP)."),
    ("Tetramethylsilane", "tetramethylsilane", "M.Sc.", "Organic", "Zero-ppm internal reference standard for 1H and 13C NMR (TMS)."),
    ("Iron Pentacarbonyl", "iron pentacarbonyl", "M.Sc.", "Coordination / Organometallic", "Trigonal bipyramidal 18-electron Fe(0) complex."),
    ("Chromium Hexacarbonyl", "chromium hexacarbonyl", "M.Sc.", "Coordination / Organometallic", "Octahedral 18-electron Cr(0) carbonyl complex."),
    ("Zeise's Salt", "zeise's salt", "M.Sc.", "Coordination / Organometallic", "Classic η2-alkene π-complex K[PtCl3(C2H4)]."),
    ("Wilkinson's Catalyst", "wilkinson's catalyst", "M.Sc.", "Coordination / Organometallic", "Square planar Rh(I) homogeneous hydrogenation catalyst."),
    ("Heme b", "heme b", "M.Sc.", "Biomolecule", "Iron-protoporphyrin IX prosthetic group in hemoglobin."),
    ("NAD+", "NAD+", "M.Sc.", "Biomolecule", "Nicotinamide adenine dinucleotide redox cofactor."),
    ("Coenzyme A", "coenzyme A", "M.Sc.", "Biomolecule", "Acyl-group carrier cofactor in metabolism."),
    ("Vitamin B12", "cyanocobalamin", "M.Sc.", "Biomolecule", "Cobalt-corrin organometallic biological cofactor."),
    ("Taxol", "paclitaxel", "M.Sc.", "Everyday / Drug", "Complex diterpenoid mitotic inhibitor anticancer natural product."),
    ("Quinine", "quinine", "M.Sc.", "Everyday / Drug", "Cinchona alkaloid antimalarial and chiral organocatalyst scaffold."),
    ("Morphine", "morphine", "M.Sc.", "Everyday / Drug", "Pentacyclic morphinan opioid alkaloid."),
    ("Penicillin G", "benzylpenicillin", "M.Sc.", "Everyday / Drug", "β-Lactam antibiotic inhibiting bacterial cell-wall synthesis."),
    ("Camphor", "camphor", "M.Sc.", "Organic", "Bicyclic terpenoid ketone."),
    ("Menthol", "L-menthol", "M.Sc.", "Organic", "Chiral monoterpenoid alcohol."),
    ("Limonene", "(R)-limonene", "M.Sc.", "Organic", "Chiral cyclic monoterpene."),
    ("Indole", "indole", "M.Sc.", "Organic", "Bicyclic 10π-electron heteroaromatic scaffold."),
    ("Quinoline", "quinoline", "M.Sc.", "Organic", "Fused benzene-pyridine heteroaromatic ring."),
    ("Imidazole", "imidazole", "M.Sc.", "Organic", "Amphoteric 5-membered diazole heterocycle."),
    ("Carbazole", "carbazole", "M.Sc.", "Organic", "Tricyclic heteroaromatic hole-transport core in OLEDs."),
    ("Biphenyl", "biphenyl", "M.Sc.", "Organic", "Axial-chirality parent biaryl scaffold."),
    ("BINOL", "1,1'-bi-2-naphthol", "M.Sc.", "Organic", "C2-symmetric atropisomeric chiral ligand."),
    ("Triphenylphosphine", "triphenylphosphine", "M.Sc.", "Organic", "Phosphorus(III) ligand and Wittig reagent precursor."),
    ("N-Bromosuccinimide", "N-bromosuccinimide", "M.Sc.", "Organic", "Allylic and benzylic radical bromination reagent (NBS)."),
    ("Dicyclohexylcarbodiimide", "dicyclohexylcarbodiimide", "M.Sc.", "Organic", "Peptide-coupling dehydrating reagent (DCC)."),
    ("4-Dimethylaminopyridine", "4-dimethylaminopyridine", "M.Sc.", "Organic", "Hypernucleophilic acylation catalyst (DMAP)."),
    ("2,2,6,6-Tetramethylpiperidine 1-oxyl", "TEMPO", "M.Sc.", "Organic", "Persistent nitroxide radical oxidation catalyst."),
    ("Hexafluorophosphate", "ammonium hexafluorophosphate", "M.Sc.", "Inorganic", "Weakly coordinating octahedral counterion salt."),
    ("Phosphazene", "hexachlorocyclotriphosphazene", "M.Sc.", "Inorganic", "Inorganic P-N ring monomer for polyphosphazenes."),
    ("Sildenafil", "sildenafil", "M.Sc.", "Everyday / Drug", "Pyrazolopyrimidinone PDE5 inhibitor."),
    ("Atorvastatin", "atorvastatin", "M.Sc.", "Everyday / Drug", "HMG-CoA reductase inhibitor statin."),
    ("Metformin", "metformin", "M.Sc.", "Everyday / Drug", "Biguanide antihyperglycemic agent."),
    ("Fluoxetine", "fluoxetine", "M.Sc.", "Everyday / Drug", "Selective serotonin reuptake inhibitor."),
    ("Cyclooctatetraene", "cyclooctatetraene", "M.Sc.", "Organic", "Non-planar tub-shaped 8π-electron antiaromatic/nonaromatic ring."),
    ("Azulene", "azulene", "M.Sc.", "Organic", "Deep-blue non-alternant 10π-electron bicyclic aromatic isomer of naphthalene."),
    ("Phenanthrene", "phenanthrene", "M.Sc.", "Organic", "Angular tricyclic aromatic hydrocarbon."),
    ("Pyrene", "pyrene", "M.Sc.", "Organic", "Tetracyclic fluorophore used in solvatochromic probes."),
    ("Coronene", "coronene", "M.Sc.", "Organic", "Polycyclic aromatic hydrocarbon graphene-flake model."),
    ("Tetracyanoethylene", "tetracyanoethylene", "M.Sc.", "Organic", "Strong π-electron acceptor forming charge-transfer complexes."),
    ("Tetrathiafulvalene", "tetrathiafulvalene", "M.Sc.", "Organic", "Strong π-electron donor in organic conductors."),
    ("Ferulic Acid", "ferulic acid", "M.Sc.", "Biomolecule", "Hydroxycinnamic acid lignin precursor."),
    ("Curcumin", "curcumin", "M.Sc.", "Everyday / Drug", "Diarylheptanoid polyphenol natural pigment."),
]


def count_atoms_from_sdf(sdf_text: str) -> int:
    """Parse V2000 molfile counts line (line 4, cols 0:3) for atom count."""
    lines = sdf_text.splitlines()
    if len(lines) >= 4:
        counts_line = lines[3]
        if len(counts_line) >= 3:
            raw = counts_line[:3].strip()
            if raw.isdigit():
                return int(raw)
    return 0


def count_atoms_from_formula(formula: str) -> int:
    tokens = re.findall(r"([A-Z][a-z]?)(\d*)", formula)
    total = 0
    for elem, num in tokens:
        if elem:
            total += int(num) if num else 1
    return total


def fetch_with_retry(client: httpx.Client, url: str, retries: int = 3) -> httpx.Response | None:
    for attempt in range(retries):
        try:
            resp = client.get(url)
            if resp.status_code == 200:
                return resp
            if resp.status_code in (429, 500, 502, 503, 504):
                time.sleep(1.0 * (attempt + 1))
                continue
            return resp
        except httpx.HTTPError:
            time.sleep(0.8 * (attempt + 1))
    return None


def seed_database() -> None:
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    if DB_PATH.exists():
        DB_PATH.unlink()

    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()

    schema_sql = """
    CREATE TABLE IF NOT EXISTS {table_name} (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        cid INTEGER,
        name TEXT NOT NULL,
        iupac_name TEXT,
        formula TEXT NOT NULL,
        molecular_weight REAL,
        smiles TEXT,
        category TEXT NOT NULL,
        academic_level TEXT NOT NULL,
        atom_count INTEGER NOT NULL DEFAULT 0,
        sdf_3d TEXT,
        description TEXT
    );
    """
    cur.execute(schema_sql.format(table_name="compounds"))
    cur.execute(schema_sql.format(table_name="cached_compounds"))
    cur.execute("CREATE INDEX IF NOT EXISTS idx_compounds_name ON compounds(name);")
    cur.execute("CREATE INDEX IF NOT EXISTS idx_compounds_formula ON compounds(formula);")
    cur.execute("CREATE INDEX IF NOT EXISTS idx_compounds_level ON compounds(academic_level);")
    cur.execute("CREATE INDEX IF NOT EXISTS idx_compounds_cat ON compounds(category);")
    cur.execute("CREATE INDEX IF NOT EXISTS idx_compounds_cid ON compounds(cid);")
    cur.execute("CREATE INDEX IF NOT EXISTS idx_cached_cid ON cached_compounds(cid);")
    conn.commit()

    inserted = 0
    failed: list[str] = []

    print(f"Seeding {len(CURATED_COMPOUNDS)} compounds into {DB_PATH} (RDKit={HAS_RDKIT})...")
    with httpx.Client(timeout=15.0) as client:
        for idx, (display_name, query_name, level, category, desc) in enumerate(CURATED_COMPOUNDS, start=1):
            encoded = quote(query_name, safe="")
            prop_url = (
                f"{PUBCHEM_BASE}/compound/name/{encoded}/property/"
                "Title,IUPACName,MolecularFormula,MolecularWeight,CanonicalSMILES/JSON"
            )
            time.sleep(REQUEST_DELAY_SEC)
            prop_resp = fetch_with_retry(client, prop_url)
            if not prop_resp or prop_resp.status_code != 200:
                failed.append(display_name)
                print(f"[{idx}/{len(CURATED_COMPOUNDS)}] SKIP {display_name} (PubChem prop status={prop_resp.status_code if prop_resp else 'ERR'})")
                continue

            try:
                props_list = prop_resp.json().get("PropertyTable", {}).get("Properties", [])
                if not props_list:
                    failed.append(display_name)
                    continue
                p: dict[str, Any] = props_list[0]
            except Exception:
                failed.append(display_name)
                continue

            cid = p.get("CID")
            iupac = p.get("IUPACName") or p.get("Title") or display_name
            formula = p.get("MolecularFormula") or ""
            mw_raw = p.get("MolecularWeight")
            try:
                mw = float(mw_raw) if mw_raw is not None else None
            except (TypeError, ValueError):
                mw = None
            smiles = p.get("CanonicalSMILES") or p.get("ConnectivitySMILES") or ""

            # Fetch 3D SDF with 2D fallback
            sdf_text = ""
            if cid:
                time.sleep(REQUEST_DELAY_SEC)
                sdf_resp = fetch_with_retry(
                    client, f"{PUBCHEM_BASE}/compound/cid/{cid}/SDF?record_type=3d"
                )
                if sdf_resp and sdf_resp.status_code == 200 and "V2000" in sdf_resp.text:
                    sdf_text = sdf_resp.text
                else:
                    time.sleep(REQUEST_DELAY_SEC)
                    sdf_2d = fetch_with_retry(
                        client, f"{PUBCHEM_BASE}/compound/cid/{cid}/SDF?record_type=2d"
                    )
                    if sdf_2d and sdf_2d.status_code == 200:
                        sdf_text = sdf_2d.text

            atom_count = 0
            if HAS_RDKIT and smiles:
                mol = Chem.MolFromSmiles(smiles)
                if mol is not None:
                    mol_h = Chem.AddHs(mol)
                    atom_count = mol_h.GetNumAtoms()
            if atom_count == 0 and sdf_text:
                atom_count = count_atoms_from_sdf(sdf_text)
            if atom_count == 0 and formula:
                atom_count = count_atoms_from_formula(formula)

            cur.execute(
                """
                INSERT INTO compounds
                (cid, name, iupac_name, formula, molecular_weight, smiles, category, academic_level, atom_count, sdf_3d, description)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (cid, display_name, iupac, formula, mw, smiles, category, level, atom_count, sdf_text, desc),
            )
            inserted += 1
            if idx % 20 == 0:
                conn.commit()
                print(f"  Progress: {inserted} inserted / {idx} processed")

    conn.commit()
    conn.close()
    print(f"\nSEED COMPLETE: inserted={inserted}, failed={len(failed)}")
    if failed:
        print("Failed compounds:", ", ".join(failed))


if __name__ == "__main__":
    seed_database()
