export type ElementCategory =
  | 'alkali-metal'
  | 'alkaline-earth'
  | 'transition-metal'
  | 'post-transition'
  | 'metalloid'
  | 'reactive-nonmetal'
  | 'noble-gas'
  | 'lanthanide'
  | 'actinide'
  | 'unknown';

export interface PeriodicElement {
  atomicNumber: number;
  symbol: string;
  name: string;
  atomicMass: string;
  group: number | null; // 1-18, null for f-block
  period: number; // 1-7
  tableRow: number; // 1-7 main, 8 lanthanides, 9 actinides
  tableCol: number; // 1-18
  category: ElementCategory;
  electronConfiguration: string;
  electronegativity: number | null; // Pauling scale
  atomicRadiusPm: number | null; // Empirical/calculated covalent/vdW pm
  firstIonizationKjMol: number | null;
  electronAffinityKjMol: number | null;
  meltingPointK: number | null;
  boilingPointK: number | null;
  discoveryYear: string;
  commonUses: string;
  source: string;
}

export const ELEMENT_CATEGORY_META: Record<
  ElementCategory,
  { label: string; color: string }
> = {
  'alkali-metal': { label: 'Alkali Metal', color: '#FB7185' },
  'alkaline-earth': { label: 'Alkaline Earth', color: '#FBBF24' },
  'transition-metal': { label: 'Transition Metal', color: '#60A5FA' },
  'post-transition': { label: 'Post-Transition', color: '#38BDF8' },
  metalloid: { label: 'Metalloid', color: '#2DD4BF' },
  'reactive-nonmetal': { label: 'Nonmetal', color: '#22D3EE' },
  'noble-gas': { label: 'Noble Gas', color: '#A78BFA' },
  lanthanide: { label: 'Lanthanide', color: '#34D399' },
  actinide: { label: 'Actinide', color: '#F472B6' },
  unknown: { label: 'Unknown Properties', color: '#94A3B8' },
};

// Tuple: [Z, Sym, Name, Mass, Group, Period, Row, Col, Cat, Config, EN, Radius, IE1, EA, MeltK, BoilK, Year, Uses]
type RawEl = [
  number,
  string,
  string,
  string,
  number | null,
  number,
  number,
  number,
  ElementCategory,
  string,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  string,
  string,
];

const RAW_ELEMENTS: RawEl[] = [
  [1, 'H', 'Hydrogen', '1.008', 1, 1, 1, 1, 'reactive-nonmetal', '1s¹', 2.20, 53, 1312, 73, 13.99, 20.27, '1766', 'Ammonia synthesis, fuel cells, hydrogenation'],
  [2, 'He', 'Helium', '4.0026', 18, 1, 1, 18, 'noble-gas', '1s²', null, 31, 2372, null, null, 4.22, '1868', 'Cryogenics (MRI magnets), inert shielding'],
  [3, 'Li', 'Lithium', '6.94', 1, 2, 2, 1, 'alkali-metal', '[He] 2s¹', 0.98, 167, 520, 60, 453.65, 1603, '1817', 'Li-ion batteries, ceramics, mood stabilizers'],
  [4, 'Be', 'Beryllium', '9.0122', 2, 2, 2, 2, 'alkaline-earth', '[He] 2s²', 1.57, 112, 900, null, 1560, 2742, '1798', 'Aerospace alloys, X-ray tube windows'],
  [5, 'B', 'Boron', '10.81', 13, 2, 2, 13, 'metalloid', '[He] 2s² 2p¹', 2.04, 87, 801, 27, 2349, 4200, '1808', 'Borosilicate glass, semiconductors, fiberglass'],
  [6, 'C', 'Carbon', '12.011', 14, 2, 2, 14, 'reactive-nonmetal', '[He] 2s² 2p²', 2.55, 67, 1086, 122, 3915, 3915, 'Ancient', 'Organic chemistry backbone, steel, graphite'],
  [7, 'N', 'Nitrogen', '14.007', 15, 2, 2, 15, 'reactive-nonmetal', '[He] 2s² 2p³', 3.04, 56, 1402, null, 63.15, 77.36, '1772', 'Fertilizers (NH₃), inert atmosphere, liquid N₂'],
  [8, 'O', 'Oxygen', '15.999', 16, 2, 2, 16, 'reactive-nonmetal', '[He] 2s² 2p⁴', 3.44, 48, 1314, 141, 54.36, 90.20, '1774', 'Respiration, steelmaking, water treatment'],
  [9, 'F', 'Fluorine', '18.998', 17, 2, 2, 17, 'reactive-nonmetal', '[He] 2s² 2p⁵', 3.98, 42, 1681, 328, 53.48, 85.03, '1886', 'Fluoropolymers (PTFE), dental care, UF₆'],
  [10, 'Ne', 'Neon', '20.180', 18, 2, 2, 18, 'noble-gas', '[He] 2s² 2p⁶', null, 38, 2081, null, 24.56, 27.10, '1898', 'High-voltage indicators, helium–neon lasers'],
  [11, 'Na', 'Sodium', '22.990', 1, 3, 3, 1, 'alkali-metal', '[Ne] 3s¹', 0.93, 190, 496, 53, 370.94, 1156, '1807', 'Table salt (NaCl), streetlights, chemical synthesis'],
  [12, 'Mg', 'Magnesium', '24.305', 2, 3, 3, 2, 'alkaline-earth', '[Ne] 3s²', 1.31, 145, 738, null, 923, 1363, '1755', 'Lightweight alloys, chlorophyll cofactor'],
  [13, 'Al', 'Aluminium', '26.982', 13, 3, 3, 13, 'post-transition', '[Ne] 3s² 3p¹', 1.61, 118, 578, 42, 933.47, 2743, '1825', 'Aircraft frames, packaging, power lines'],
  [14, 'Si', 'Silicon', '28.085', 14, 3, 3, 14, 'metalloid', '[Ne] 3s² 3p²', 1.90, 111, 787, 134, 1687, 3538, '1824', 'Semiconductors, solar cells, silicates'],
  [15, 'P', 'Phosphorus', '30.974', 15, 3, 3, 15, 'reactive-nonmetal', '[Ne] 3s² 3p³', 2.19, 98, 1012, 72, 317.3, 553.7, '1669', 'Fertilizers, DNA/ATP backbone, matches'],
  [16, 'S', 'Sulfur', '32.06', 16, 3, 3, 16, 'reactive-nonmetal', '[Ne] 3s² 3p⁴', 2.58, 88, 1000, 200, 388.36, 717.8, 'Ancient', 'Sulfuric acid, rubber vulcanization'],
  [17, 'Cl', 'Chlorine', '35.45', 17, 3, 3, 17, 'reactive-nonmetal', '[Ne] 3s² 3p⁵', 3.16, 79, 1251, 349, 171.6, 239.11, '1774', 'Water disinfection, PVC production'],
  [18, 'Ar', 'Argon', '39.948', 18, 3, 3, 18, 'noble-gas', '[Ne] 3s² 3p⁶', null, 71, 1521, null, 83.81, 87.30, '1894', 'Inert welding gas, incandescent bulb fill'],
  [19, 'K', 'Potassium', '39.098', 1, 4, 4, 1, 'alkali-metal', '[Ar] 4s¹', 0.82, 243, 419, 48, 336.7, 1032, '1807', 'Fertilizers, nerve signaling, KOH'],
  [20, 'Ca', 'Calcium', '40.078', 2, 4, 4, 2, 'alkaline-earth', '[Ar] 4s²', 1.00, 194, 590, 2, 1115, 1757, '1808', 'Cement, bones/teeth, steel deoxidizer'],
  [21, 'Sc', 'Scandium', '44.956', 3, 4, 4, 3, 'transition-metal', '[Ar] 3d¹ 4s²', 1.36, 184, 633, 18, 1814, 3109, '1879', 'Aerospace Al–Sc alloys, stadium lighting'],
  [22, 'Ti', 'Titanium', '47.867', 4, 4, 4, 4, 'transition-metal', '[Ar] 3d² 4s²', 1.54, 176, 659, 8, 1941, 3560, '1791', 'Medical implants, aerospace, TiO₂ pigment'],
  [23, 'V', 'Vanadium', '50.942', 5, 4, 4, 5, 'transition-metal', '[Ar] 3d³ 4s²', 1.63, 171, 651, 51, 2183, 3680, '1801', 'High-strength steel alloys, redox flow batteries'],
  [24, 'Cr', 'Chromium', '51.996', 6, 4, 4, 6, 'transition-metal', '[Ar] 3d⁵ 4s¹', 1.66, 166, 653, 64, 2180, 2944, '1797', 'Stainless steel, chrome plating'],
  [25, 'Mn', 'Manganese', '54.938', 7, 4, 4, 7, 'transition-metal', '[Ar] 3d⁵ 4s²', 1.55, 161, 717, null, 1519, 2334, '1774', 'Steel production, battery cathodes'],
  [26, 'Fe', 'Iron', '55.845', 8, 4, 4, 8, 'transition-metal', '[Ar] 3d⁶ 4s²', 1.83, 156, 762, 15, 1811, 3134, 'Ancient', 'Steel, hemoglobin oxygen transport, catalysts'],
  [27, 'Co', 'Cobalt', '58.933', 9, 4, 4, 9, 'transition-metal', '[Ar] 3d⁷ 4s²', 1.88, 152, 760, 64, 1768, 3200, '1735', 'Li-ion cathodes, superalloys, vitamin B12'],
  [28, 'Ni', 'Nickel', '58.693', 10, 4, 4, 10, 'transition-metal', '[Ar] 3d⁸ 4s²', 1.91, 149, 737, 112, 1728, 3003, '1751', 'Stainless steel, hydrogenation catalysts'],
  [29, 'Cu', 'Copper', '63.546', 11, 4, 4, 11, 'transition-metal', '[Ar] 3d¹⁰ 4s¹', 1.90, 145, 745, 119, 1357.77, 2835, 'Ancient', 'Electrical wiring, plumbing, brass/bronze'],
  [30, 'Zn', 'Zinc', '65.38', 12, 4, 4, 12, 'transition-metal', '[Ar] 3d¹⁰ 4s²', 1.65, 142, 906, null, 692.68, 1180, 'Ancient', 'Galvanizing steel, brass, enzymes'],
  [31, 'Ga', 'Gallium', '69.723', 13, 4, 4, 13, 'post-transition', '[Ar] 3d¹⁰ 4s² 4p¹', 1.81, 136, 579, 41, 302.91, 2673, '1875', 'GaAs/GaN semiconductors, blue LEDs'],
  [32, 'Ge', 'Germanium', '72.630', 14, 4, 4, 14, 'metalloid', '[Ar] 3d¹⁰ 4s² 4p²', 2.01, 125, 762, 119, 1211.4, 3106, '1886', 'Fiber optics, infrared optics, transistors'],
  [33, 'As', 'Arsenic', '74.922', 15, 4, 4, 15, 'metalloid', '[Ar] 3d¹⁰ 4s² 4p³', 2.18, 114, 947, 78, 1090, 887, 'Ancient', 'GaAs semiconductors, wood preservatives'],
  [34, 'Se', 'Selenium', '78.971', 16, 4, 4, 16, 'reactive-nonmetal', '[Ar] 3d¹⁰ 4s² 4p⁴', 2.55, 103, 941, 195, 494, 958, '1817', 'Photovoltaics, glass decolorizing, nutrition'],
  [35, 'Br', 'Bromine', '79.904', 17, 4, 4, 17, 'reactive-nonmetal', '[Ar] 3d¹⁰ 4s² 4p⁵', 2.96, 94, 1140, 325, 265.8, 332.0, '1826', 'Flame retardants, organic synthesis'],
  [36, 'Kr', 'Krypton', '83.798', 18, 4, 4, 18, 'noble-gas', '[Ar] 3d¹⁰ 4s² 4p⁶', 3.00, 88, 1351, null, 115.78, 119.93, '1898', 'High-speed photography flashes, lasers'],
  [37, 'Rb', 'Rubidium', '85.468', 1, 5, 5, 1, 'alkali-metal', '[Kr] 5s¹', 0.82, 265, 403, 47, 312.45, 961, '1861', 'Atomic clocks, laser cooling research'],
  [38, 'Sr', 'Strontium', '87.62', 2, 5, 5, 2, 'alkaline-earth', '[Kr] 5s²', 0.95, 219, 549, 5, 1050, 1650, '1790', 'Red pyrotechnics, optical atomic clocks'],
  [39, 'Y', 'Yttrium', '88.906', 3, 5, 5, 3, 'transition-metal', '[Kr] 4d¹ 5s²', 1.22, 212, 600, 30, 1799, 3203, '1794', 'YAG lasers, LED phosphors, superconductors'],
  [40, 'Zr', 'Zirconium', '91.224', 4, 5, 5, 4, 'transition-metal', '[Kr] 4d² 5s²', 1.33, 206, 640, 41, 2128, 4650, '1789', 'Nuclear fuel cladding, zirconia ceramics'],
  [41, 'Nb', 'Niobium', '92.906', 5, 5, 5, 5, 'transition-metal', '[Kr] 4d⁴ 5s¹', 1.60, 198, 652, 86, 2750, 5017, '1801', 'Superconducting MRI magnets, HSLA steel'],
  [42, 'Mo', 'Molybdenum', '95.95', 6, 5, 5, 6, 'transition-metal', '[Kr] 4d⁵ 5s¹', 2.16, 190, 684, 72, 2896, 4912, '1778', 'High-temp alloys, nitrogenase enzymes'],
  [43, 'Tc', 'Technetium', '(98)', 7, 5, 5, 7, 'transition-metal', '[Kr] 4d⁵ 5s²', 1.90, 183, 702, 53, 2430, 4538, '1937', '⁹⁹ᵐTc medical nuclear imaging'],
  [44, 'Ru', 'Ruthenium', '101.07', 8, 5, 5, 8, 'transition-metal', '[Kr] 4d⁷ 5s¹', 2.20, 178, 710, 101, 2607, 4423, '1844', 'Olefin metathesis catalysts, electronics'],
  [45, 'Rh', 'Rhodium', '102.91', 9, 5, 5, 9, 'transition-metal', '[Kr] 4d⁸ 5s¹', 2.28, 173, 720, 110, 2237, 3968, '1803', 'Three-way catalytic converters, mirrors'],
  [46, 'Pd', 'Palladium', '106.42', 10, 5, 5, 10, 'transition-metal', '[Kr] 4d¹⁰', 2.20, 169, 804, 54, 1828.05, 3236, '1803', 'Cross-coupling catalysis, hydrogen purification'],
  [47, 'Ag', 'Silver', '107.87', 11, 5, 5, 11, 'transition-metal', '[Kr] 4d¹⁰ 5s¹', 1.93, 165, 731, 126, 1234.93, 2435, 'Ancient', 'Electrical contacts, antimicrobial coatings'],
  [48, 'Cd', 'Cadmium', '112.41', 12, 5, 5, 12, 'transition-metal', '[Kr] 4d¹⁰ 5s²', 1.69, 161, 868, null, 594.22, 1040, '1817', 'CdTe solar cells, pigments (regulated)'],
  [49, 'In', 'Indium', '114.82', 13, 5, 5, 13, 'post-transition', '[Kr] 4d¹⁰ 5s² 5p¹', 1.78, 156, 558, 29, 429.75, 2345, '1863', 'ITO touchscreens, low-melting solders'],
  [50, 'Sn', 'Tin', '118.71', 14, 5, 5, 14, 'post-transition', '[Kr] 4d¹⁰ 5s² 5p²', 1.96, 145, 709, 107, 505.08, 2875, 'Ancient', 'Lead-free solder, bronze, tinplate'],
  [51, 'Sb', 'Antimony', '121.76', 15, 5, 5, 15, 'metalloid', '[Kr] 4d¹⁰ 5s² 5p³', 2.05, 133, 834, 101, 903.78, 1908, 'Ancient', 'Flame-retardant synergists, lead-acid grids'],
  [52, 'Te', 'Tellurium', '127.60', 16, 5, 5, 16, 'metalloid', '[Kr] 4d¹⁰ 5s² 5p⁴', 2.10, 123, 869, 190, 722.66, 1261, '1782', 'CdTe thin-film solar panels, thermoelectrics'],
  [53, 'I', 'Iodine', '126.90', 17, 5, 5, 17, 'reactive-nonmetal', '[Kr] 4d¹⁰ 5s² 5p⁵', 2.66, 115, 1008, 295, 386.85, 457.4, '1811', 'Antiseptics, thyroid hormones, polarizers'],
  [54, 'Xe', 'Xenon', '131.29', 18, 5, 5, 18, 'noble-gas', '[Kr] 4d¹⁰ 5s² 5p⁶', 2.60, 108, 1170, null, 161.4, 165.05, '1898', 'Ion thrusters, high-intensity arc lamps'],
  [55, 'Cs', 'Cesium', '132.91', 1, 6, 6, 1, 'alkali-metal', '[Xe] 6s¹', 0.79, 298, 376, 46, 301.7, 944, '1860', 'SI second definition atomic clocks'],
  [56, 'Ba', 'Barium', '137.33', 2, 6, 6, 2, 'alkaline-earth', '[Xe] 6s²', 0.89, 253, 503, 14, 1000, 2118, '1808', 'Medical X-ray contrast (BaSO₄), drilling muds'],
  [57, 'La', 'Lanthanum', '138.91', null, 6, 8, 4, 'lanthanide', '[Xe] 5d¹ 6s²', 1.10, 195, 538, 45, 1193, 3737, '1839', 'Camera lenses, NiMH battery electrodes'],
  [58, 'Ce', 'Cerium', '140.12', null, 6, 8, 5, 'lanthanide', '[Xe] 4f¹ 5d¹ 6s²', 1.12, 185, 534, 55, 1068, 3716, '1803', 'Catalytic converters, glass polishing'],
  [59, 'Pr', 'Praseodymium', '140.91', null, 6, 8, 6, 'lanthanide', '[Xe] 4f³ 6s²', 1.13, 247, 527, 93, 1208, 3403, '1885', 'High-strength magnets, aircraft engines'],
  [60, 'Nd', 'Neodymium', '144.24', null, 6, 8, 7, 'lanthanide', '[Xe] 4f⁴ 6s²', 1.14, 206, 533, 185, 1297, 3347, '1885', 'NdFeB permanent magnets, Nd:YAG lasers'],
  [61, 'Pm', 'Promethium', '(145)', null, 6, 8, 8, 'lanthanide', '[Xe] 4f⁵ 6s²', 1.13, 205, 540, 12, 1315, 3273, '1945', 'Miniature nuclear batteries, luminous paint'],
  [62, 'Sm', 'Samarium', '150.36', null, 6, 8, 9, 'lanthanide', '[Xe] 4f⁶ 6s²', 1.17, 238, 545, 16, 1345, 2173, '1879', 'SmCo high-temperature magnets'],
  [63, 'Eu', 'Europium', '151.96', null, 6, 8, 10, 'lanthanide', '[Xe] 4f⁷ 6s²', 1.20, 231, 547, 11, 1099, 1802, '1901', 'Euro banknote anti-counterfeit phosphors'],
  [64, 'Gd', 'Gadolinium', '157.25', null, 6, 8, 11, 'lanthanide', '[Xe] 4f⁷ 5d¹ 6s²', 1.20, 233, 593, 13, 1585, 3273, '1880', 'MRI contrast agents, neutron shielding'],
  [65, 'Tb', 'Terbium', '158.93', null, 6, 8, 12, 'lanthanide', '[Xe] 4f⁹ 6s²', 1.20, 225, 566, 112, 1629, 3396, '1843', 'Green phosphors, magnetostrictive alloys'],
  [66, 'Dy', 'Dysprosium', '162.50', null, 6, 8, 13, 'lanthanide', '[Xe] 4f¹⁰ 6s²', 1.22, 228, 573, 34, 1680, 2840, '1886', 'EV motor magnets, nuclear control rods'],
  [67, 'Ho', 'Holmium', '164.93', null, 6, 8, 14, 'lanthanide', '[Xe] 4f¹¹ 6s²', 1.23, 226, 581, 33, 1734, 2873, '1878', 'Medical lasers, high-field magnetic pole pieces'],
  [68, 'Er', 'Erbium', '167.26', null, 6, 8, 15, 'lanthanide', '[Xe] 4f¹² 6s²', 1.24, 226, 589, 30, 1802, 3141, '1843', 'Fiber-optic signal amplifiers (EDFA)'],
  [69, 'Tm', 'Thulium', '168.93', null, 6, 8, 16, 'lanthanide', '[Xe] 4f¹³ 6s²', 1.25, 222, 597, 99, 1818, 2223, '1879', 'Portable X-ray sources, surgical lasers'],
  [70, 'Yb', 'Ytterbium', '173.05', null, 6, 8, 17, 'lanthanide', '[Xe] 4f¹⁴ 6s²', 1.10, 222, 603, null, 1097, 1469, '1878', 'Optical lattice clocks, fiber lasers'],
  [71, 'Lu', 'Lutetium', '174.97', null, 6, 8, 18, 'lanthanide', '[Xe] 4f¹⁴ 5d¹ 6s²', 1.27, 217, 524, 33, 1925, 3675, '1907', 'PET scan scintillators, petroleum cracking'],
  [72, 'Hf', 'Hafnium', '178.49', 4, 6, 6, 4, 'transition-metal', '[Xe] 4f¹⁴ 5d² 6s²', 1.30, 208, 659, 17, 2506, 4876, '1923', 'High-k gate dielectrics in CPUs, nuclear rods'],
  [73, 'Ta', 'Tantalum', '180.95', 5, 6, 6, 5, 'transition-metal', '[Xe] 4f¹⁴ 5d³ 6s²', 1.50, 200, 761, 31, 3290, 5731, '1802', 'Microcapacitors, corrosion-resistant chemical vessels'],
  [74, 'W', 'Tungsten', '183.84', 6, 6, 6, 6, 'transition-metal', '[Xe] 4f¹⁴ 5d⁴ 6s²', 2.36, 193, 770, 79, 3695, 6203, '1783', 'Filaments, carbide cutting tools, X-ray targets'],
  [75, 'Re', 'Rhenium', '186.21', 7, 6, 6, 7, 'transition-metal', '[Xe] 4f¹⁴ 5d⁵ 6s²', 1.90, 188, 760, 6, 3459, 5869, '1925', 'Jet turbine superalloys, reforming catalysts'],
  [76, 'Os', 'Osmium', '190.23', 8, 6, 6, 8, 'transition-metal', '[Xe] 4f¹⁴ 5d⁶ 6s²', 2.20, 185, 840, 104, 3306, 5285, '1803', 'Densest stable element, fountain pen nibs, OsO₄'],
  [77, 'Ir', 'Iridium', '192.22', 9, 6, 6, 9, 'transition-metal', '[Xe] 4f¹⁴ 5d⁷ 6s²', 2.20, 180, 880, 151, 2719, 4403, '1803', 'Spark plugs, OLED emitters, corrosion resistance'],
  [78, 'Pt', 'Platinum', '195.08', 10, 6, 6, 10, 'transition-metal', '[Xe] 4f¹⁴ 5d⁹ 6s¹', 2.28, 177, 870, 205, 2041.4, 4098, '1735', 'Fuel cell & catalytic converters, cisplatin'],
  [79, 'Au', 'Gold', '196.97', 11, 6, 6, 11, 'transition-metal', '[Xe] 4f¹⁴ 5d¹⁰ 6s¹', 2.54, 174, 890, 223, 1337.33, 3243, 'Ancient', 'Microelectronics bonding, dentistry, bullion'],
  [80, 'Hg', 'Mercury', '200.59', 12, 6, 6, 12, 'transition-metal', '[Xe] 4f¹⁴ 5d¹⁰ 6s²', 2.00, 171, 1007, null, 234.32, 629.88, 'Ancient', 'Scientific barometers/switches (phased out)'],
  [81, 'Tl', 'Thallium', '204.38', 13, 6, 6, 13, 'post-transition', '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p¹', 1.62, 156, 589, 36, 577, 1746, '1861', 'Infrared detectors, cardiac stress imaging (²⁰¹Tl)'],
  [82, 'Pb', 'Lead', '207.2', 14, 6, 6, 14, 'post-transition', '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p²', 1.87, 154, 716, 35, 600.61, 2022, 'Ancient', 'Radiation shielding, lead-acid storage batteries'],
  [83, 'Bi', 'Bismuth', '208.98', 15, 6, 6, 15, 'post-transition', '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p³', 2.02, 143, 703, 91, 544.7, 1837, '1753', 'Lead-free solders, pharmaceuticals (Pepto-Bismol)'],
  [84, 'Po', 'Polonium', '(209)', 16, 6, 6, 16, 'post-transition', '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁴', 2.00, 135, 812, 136, 527, 1235, '1898', 'Anti-static brushes, space RTG heat sources'],
  [85, 'At', 'Astatine', '(210)', 17, 6, 6, 17, 'metalloid', '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁵', 2.20, 127, 899, 233, 575, 610, '1940', 'Targeted alpha-particle cancer radiotherapy research'],
  [86, 'Rn', 'Radon', '(222)', 18, 6, 6, 18, 'noble-gas', '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁶', 2.20, 120, 1037, null, 202, 211.5, '1900', 'Natural radioactive gas monitored in buildings'],
  [87, 'Fr', 'Francium', '(223)', 1, 7, 7, 1, 'alkali-metal', '[Rn] 7s¹', 0.70, null, 380, 47, 300, 950, '1939', 'Fundamental atomic parity research only'],
  [88, 'Ra', 'Radium', '(226)', 2, 7, 7, 2, 'alkaline-earth', '[Rn] 7s²', 0.90, null, 509, 10, 973, 2010, '1898', '²²³Ra targeted radiotherapy (historically luminous paint)'],
  [89, 'Ac', 'Actinium', '(227)', null, 7, 9, 4, 'actinide', '[Rn] 6d¹ 7s²', 1.10, null, 499, 34, 1500, 3500, '1899', '²²⁵Ac targeted alpha therapy, neutron sources'],
  [90, 'Th', 'Thorium', '232.04', null, 7, 9, 5, 'actinide', '[Rn] 6d² 7s²', 1.30, null, 587, 59, 2023, 5061, '1828', 'Thorium nuclear fuel research, TIG electrodes'],
  [91, 'Pa', 'Protactinium', '231.04', null, 7, 9, 6, 'actinide', '[Rn] 5f² 6d¹ 7s²', 1.50, null, 568, 53, 1841, 4300, '1913', 'Oceanographic paleogeochemistry dating'],
  [92, 'U', 'Uranium', '238.03', null, 7, 9, 7, 'actinide', '[Rn] 5f³ 6d¹ 7s²', 1.38, null, 598, 51, 1405.3, 4404, '1789', 'Nuclear fission fuel (²³⁵U), radiation shielding'],
  [93, 'Np', 'Neptunium', '(237)', null, 7, 9, 8, 'actinide', '[Rn] 5f⁴ 6d¹ 7s²', 1.36, null, 605, 46, 912, 4447, '1940', 'Precursor to ²³⁸Pu for deep-space probes'],
  [94, 'Pu', 'Plutonium', '(244)', null, 7, 9, 9, 'actinide', '[Rn] 5f⁶ 7s²', 1.28, null, 585, null, 912.5, 3505, '1940', '²³⁸Pu radioisotope thermoelectric generators (Voyager)'],
  [95, 'Am', 'Americium', '(243)', null, 7, 9, 10, 'actinide', '[Rn] 5f⁷ 7s²', 1.30, null, 578, 10, 1449, 2880, '1944', '²⁴¹Am ionization smoke detectors'],
  [96, 'Cm', 'Curium', '(247)', null, 7, 9, 11, 'actinide', '[Rn] 5f⁷ 6d¹ 7s²', 1.30, null, 581, 27, 1613, 3383, '1944', 'Alpha-particle X-ray spectrometers on Mars rovers'],
  [97, 'Bk', 'Berkelium', '(247)', null, 7, 9, 12, 'actinide', '[Rn] 5f⁹ 7s²', 1.30, null, 601, null, 1259, 2900, '1949', 'Target material for synthesizing superheavy elements'],
  [98, 'Cf', 'Californium', '(251)', null, 7, 9, 13, 'actinide', '[Rn] 5f¹⁰ 7s²', 1.30, null, 608, null, 1173, 1743, '1950', '²⁵²Cf neutron startup sources, mineral analysis'],
  [99, 'Es', 'Einsteinium', '(252)', null, 7, 9, 14, 'actinide', '[Rn] 5f¹¹ 7s²', 1.30, null, 619, null, 1133, 1269, '1952', 'Heavy-ion nuclear synthesis research'],
  [100, 'Fm', 'Fermium', '(257)', null, 7, 9, 15, 'actinide', '[Rn] 5f¹² 7s²', 1.30, null, 627, null, 1800, null, '1952', 'Scientific research only'],
  [101, 'Md', 'Mendelevium', '(258)', null, 7, 9, 16, 'actinide', '[Rn] 5f¹³ 7s²', 1.30, null, 635, null, 1100, null, '1955', 'Scientific research only'],
  [102, 'No', 'Nobelium', '(259)', null, 7, 9, 17, 'actinide', '[Rn] 5f¹⁴ 7s²', 1.30, null, 642, null, 1100, null, '1958', 'Scientific research only'],
  [103, 'Lr', 'Lawrencium', '(266)', null, 7, 9, 18, 'actinide', '[Rn] 5f¹⁴ 7s² 7p¹', 1.30, null, 470, null, 1900, null, '1961', 'Scientific research only'],
  [104, 'Rf', 'Rutherfordium', '(267)', 4, 7, 7, 4, 'transition-metal', '[Rn] 5f¹⁴ 6d² 7s²', null, null, 580, null, null, null, '1964', 'Superheavy element chemistry research'],
  [105, 'Db', 'Dubnium', '(268)', 5, 7, 7, 5, 'transition-metal', '[Rn] 5f¹⁴ 6d³ 7s²', null, null, null, null, null, null, '1967', 'Superheavy element research'],
  [106, 'Sg', 'Seaborgium', '(269)', 6, 7, 7, 6, 'transition-metal', '[Rn] 5f¹⁴ 6d⁴ 7s²', null, null, null, null, null, null, '1974', 'Superheavy element research'],
  [107, 'Bh', 'Bohrium', '(270)', 7, 7, 7, 7, 'transition-metal', '[Rn] 5f¹⁴ 6d⁵ 7s²', null, null, null, null, null, null, '1981', 'Superheavy element research'],
  [108, 'Hs', 'Hassium', '(277)', 8, 7, 7, 8, 'transition-metal', '[Rn] 5f¹⁴ 6d⁶ 7s²', null, null, null, null, null, null, '1984', 'Superheavy element research'],
  [109, 'Mt', 'Meitnerium', '(278)', 9, 7, 7, 9, 'unknown', '[Rn] 5f¹⁴ 6d⁷ 7s² (pred.)', null, null, null, null, null, null, '1982', 'Superheavy element research'],
  [110, 'Ds', 'Darmstadtium', '(281)', 10, 7, 7, 10, 'unknown', '[Rn] 5f¹⁴ 6d⁸ 7s² (pred.)', null, null, null, null, null, null, '1994', 'Superheavy element research'],
  [111, 'Rg', 'Roentgenium', '(282)', 11, 7, 7, 11, 'unknown', '[Rn] 5f¹⁴ 6d⁹ 7s² (pred.)', null, null, null, null, null, null, '1994', 'Superheavy element research'],
  [112, 'Cn', 'Copernicium', '(285)', 12, 7, 7, 12, 'unknown', '[Rn] 5f¹⁴ 6d¹⁰ 7s² (pred.)', null, null, null, null, null, null, '1996', 'Superheavy element research'],
  [113, 'Nh', 'Nihonium', '(286)', 13, 7, 7, 13, 'unknown', '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p¹ (pred.)', null, null, null, null, null, null, '2003', 'Superheavy element research'],
  [114, 'Fl', 'Flerovium', '(289)', 14, 7, 7, 14, 'unknown', '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p² (pred.)', null, null, null, null, null, null, '1998', 'Superheavy element research'],
  [115, 'Mc', 'Moscovium', '(290)', 15, 7, 7, 15, 'unknown', '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p³ (pred.)', null, null, null, null, null, null, '2003', 'Superheavy element research'],
  [116, 'Lv', 'Livermorium', '(293)', 16, 7, 7, 16, 'unknown', '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁴ (pred.)', null, null, null, null, null, null, '2000', 'Superheavy element research'],
  [117, 'Ts', 'Tennessine', '(294)', 17, 7, 7, 17, 'unknown', '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁵ (pred.)', null, null, null, null, null, null, '2010', 'Superheavy element research'],
  [118, 'Og', 'Oganesson', '(294)', 18, 7, 7, 18, 'unknown', '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁶ (pred.)', null, null, null, null, null, null, '2002', 'Superheavy element research'],
];

export const ELEMENTS: PeriodicElement[] = RAW_ELEMENTS.map((r) => ({
  atomicNumber: r[0],
  symbol: r[1],
  name: r[2],
  atomicMass: r[3],
  group: r[4],
  period: r[5],
  tableRow: r[6],
  tableCol: r[7],
  category: r[8],
  electronConfiguration: r[9],
  electronegativity: r[10],
  atomicRadiusPm: r[11],
  firstIonizationKjMol: r[12],
  electronAffinityKjMol: r[13],
  meltingPointK: r[14],
  boilingPointK: r[15],
  discoveryYear: r[16],
  commonUses: r[17],
  source: 'IUPAC CIAAW / NIST Atomic Spectra & PubChem Periodic Table',
}));

export function getElementByNumber(z: number): PeriodicElement | undefined {
  return ELEMENTS.find((e) => e.atomicNumber === z);
}
