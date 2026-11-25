export const DISEASE_SLUGS = [
  "bacterial-spot",
  "early-blight",
  "late-blight",
  "leaf-mold",
  "septoria-leaf-spot",
  "spider-mites",
  "target-spot",
  "yellow-leaf-curl-virus",
  "tomato-mosaic-virus",
  "healthy",
] as const;

export type DiseaseSlug = (typeof DISEASE_SLUGS)[number];

export type PathogenCategory =
  | "Bacterial"
  | "Fungal"
  | "Oomycete"
  | "Viral"
  | "Pest"
  | "Healthy";

export type DiseaseSeverity = "None" | "Moderate" | "High";

export interface TomatoDiseaseInfo {
  slug: DiseaseSlug;
  index: string;
  name: string;
  scientificName: string;
  category: PathogenCategory;
  severity: DiseaseSeverity;
  plantVillageLabel: string;
  summary: string;
  visualSymptoms: string[];
  culturalCareTips: string[];
}

export const DISEASE_LIST: readonly TomatoDiseaseInfo[] = [
  {
    slug: "bacterial-spot",
    index: "01",
    name: "Bacterial Spot",
    scientificName: "Xanthomonas perforans / X. euvesicatoria",
    category: "Bacterial",
    severity: "Moderate",
    plantVillageLabel: "Tomato___Bacterial_spot",
    summary:
      "Bacterial foliar infection producing small, dark, water-soaked lesions that coalesce under warm, humid conditions.",
    visualSymptoms: [
      "Small circular or irregular dark brown to black spots up to 3 mm wide.",
      "Water-soaked appearance around young lesions on leaf undersides.",
      "Yellow halos surrounding older spots, followed by leaf yellowing and drop.",
    ],
    culturalCareTips: [
      "Switch from overhead watering to drip or base irrigation to limit splash spread.",
      "Avoid working among plants when foliage is wet from rain or morning dew.",
      "Remove heavily spotted lower leaves and sanitize pruning shears between plants.",
    ],
  },
  {
    slug: "early-blight",
    index: "02",
    name: "Early Blight",
    scientificName: "Alternaria solani / A. linariae",
    category: "Fungal",
    severity: "Moderate",
    plantVillageLabel: "Tomato___Early_blight",
    summary:
      "Common fungal disease starting on older lower foliage with characteristic concentric target-like brown rings.",
    visualSymptoms: [
      "Dark brown lesions with concentric rings resembling a target or bullseye.",
      "Yellow chlorotic halo radiating outward around each expanding lesion.",
      "Symptoms typically begin on older, lower leaves and progress upward.",
    ],
    culturalCareTips: [
      "Prune affected lower leaves promptly and discard away from compost piles.",
      "Apply clean organic mulch at the base to reduce soil splash onto lower foliage.",
      "Stake plants and space rows adequately to encourage brisk airflow and dry leaves.",
    ],
  },
  {
    slug: "late-blight",
    index: "03",
    name: "Late Blight",
    scientificName: "Phytophthora infestans",
    category: "Oomycete",
    severity: "High",
    plantVillageLabel: "Tomato___Late_blight",
    summary:
      "Rapidly spreading oomycete disease favored by cool, wet weather that can defoliate plants within days if unchecked.",
    visualSymptoms: [
      "Large, irregular pale-green to dark water-soaked blotches on leaf margins or tips.",
      "Lesions darken rapidly to purplish-black or brown with indistinct borders.",
      "White downy pathogen growth along lesion edges on leaf undersides during humid mornings.",
    ],
    culturalCareTips: [
      "Isolate and remove severely blighted plants immediately to protect neighboring crops.",
      "Consult local agronomy extension services promptly due to high regional spread risk.",
      "Avoid overhead irrigation and eliminate volunteer tomato or potato plants nearby.",
    ],
  },
  {
    slug: "leaf-mold",
    index: "04",
    name: "Leaf Mold",
    scientificName: "Passalora fulva (syn. Fulvia fulva)",
    category: "Fungal",
    severity: "Moderate",
    plantVillageLabel: "Tomato___Leaf_Mold",
    summary:
      "Humidity-driven fungal infection common in greenhouses and dense canopies, creating pale upper spots and velvety underside mold.",
    visualSymptoms: [
      "Pale greenish-yellow spots with diffuse margins on upper leaf surfaces.",
      "Olive-green to grayish-purple velvety fungal growth on corresponding leaf undersides.",
      "Infected leaves curl, wither, and drop prematurely as spots merge.",
    ],
    culturalCareTips: [
      "Increase greenhouse ventilation and reduce relative humidity below 85 percent.",
      "Prune suckers and dense inner foliage to improve air circulation through the canopy.",
      "Water early in the morning so leaf surfaces dry before evening.",
    ],
  },
  {
    slug: "septoria-leaf-spot",
    index: "05",
    name: "Septoria Leaf Spot",
    scientificName: "Septoria lycopersici",
    category: "Fungal",
    severity: "Moderate",
    plantVillageLabel: "Tomato___Septoria_leaf_spot",
    summary:
      "Fungal leaf spot characterized by numerous small circular lesions with light gray centers and tiny black fruiting bodies.",
    visualSymptoms: [
      "Numerous small circular spots (2 to 4 mm) with dark brown borders.",
      "Distinct tan or light gray centers that may contain tiny black specks (pycnidia).",
      "Yellowing and defoliation progressing from bottom foliage upward after rain.",
    ],
    culturalCareTips: [
      "Remove infected lower leaves early and dispose of plant debris at season end.",
      "Rotate solanaceous crops away from the bed for two to three growing seasons.",
      "Use mulch and drip irrigation to prevent rain or watering splash from soil.",
    ],
  },
  {
    slug: "spider-mites",
    index: "06",
    name: "Spider Mites",
    scientificName: "Tetranychus urticae (Two-Spotted Spider Mite)",
    category: "Pest",
    severity: "Moderate",
    plantVillageLabel: "Tomato___Spider_mites Two-spotted_spider_mite",
    summary:
      "Tiny sap-sucking arachnid pests thriving in hot, dry conditions that cause fine yellow stippling and bronzing.",
    visualSymptoms: [
      "Fine yellow or white pinpoint stippling across upper leaf surfaces.",
      "Leaves take on a dull bronze, bleached, or papery appearance in heavy feeding areas.",
      "Delicate silky webbing on leaf undersides, petioles, and shoot tips.",
    ],
    culturalCareTips: [
      "Inspect leaf undersides with a hand lens and reduce plant drought stress.",
      "Rinse foliage gently with clean water streams to disrupt webbing and mite colonies.",
      "Remove dusty weeds around field edges that serve as alternate mite hosts.",
    ],
  },
  {
    slug: "target-spot",
    index: "07",
    name: "Target Spot",
    scientificName: "Corynespora cassiicola",
    category: "Fungal",
    severity: "Moderate",
    plantVillageLabel: "Tomato___Target_Spot",
    summary:
      "Fungal foliar pathogen causing necrotic spots that expand into ringed, pitted lesions and can cause early defoliation.",
    visualSymptoms: [
      "Pinpoint brown spots that enlarge into circular lesions with faint concentric rings.",
      "Light brown centers surrounded by darker margins and occasional yellow halos.",
      "Necrotic spots may crack or drop out, creating small shot-hole tears in older leaves.",
    ],
    culturalCareTips: [
      "Improve canopy airflow through trellising and selective lower-leaf pruning.",
      "Avoid prolonged leaf wetness from late-day overhead irrigation.",
      "Clear fallen crop residue thoroughly after harvest to reduce overwintering spores.",
    ],
  },
  {
    slug: "yellow-leaf-curl-virus",
    index: "08",
    name: "Yellow Leaf Curl Virus",
    scientificName: "Tomato yellow leaf curl virus (TYLCV)",
    category: "Viral",
    severity: "High",
    plantVillageLabel: "Tomato___Tomato_Yellow_Leaf_Curl_Virus",
    summary:
      "Whitefly-transmitted viral disease that severely stunts new growth and causes upward curling and yellowing of young leaves.",
    visualSymptoms: [
      "Upward cupping and inward curling of young upper leaflets.",
      "Bright yellow leaf margins (marginal chlorosis) with stunted, crinkled texture.",
      "Shortened internodes creating a bushy crown and reduced flower set.",
    ],
    culturalCareTips: [
      "Monitor and manage whitefly populations early using yellow sticky cards and fine mesh screens.",
      "Rogue out severely symptomatic young plants carefully to reduce virus reservoirs.",
      "Select virus-tolerant tomato cultivars in regions with persistent whitefly pressure.",
    ],
  },
  {
    slug: "tomato-mosaic-virus",
    index: "09",
    name: "Tomato Mosaic Virus",
    scientificName: "Tomato mosaic virus (ToMV)",
    category: "Viral",
    severity: "High",
    plantVillageLabel: "Tomato___Tomato_mosaic_virus",
    summary:
      "Highly persistent mechanically transmitted virus producing mottled light-and-dark green mosaic patterns and leaf distortion.",
    visualSymptoms: [
      "Alternating light green and dark green mottled mosaic patches across leaf blades.",
      "Narrowing, twisting, or fern-like distortion of young leaflets.",
      "Mild puckering or raised dark green blisters on uneven leaf surfaces.",
    ],
    culturalCareTips: [
      "Wash hands thoroughly with soap and sanitize tools before handling healthy plants.",
      "Avoid tobacco contact prior to handling tomato seedlings or pruned vines.",
      "Remove infected plants carefully without brushing adjacent healthy foliage.",
    ],
  },
  {
    slug: "healthy",
    index: "10",
    name: "Healthy Leaves",
    scientificName: "Solanum lycopersicum (Baseline Healthy Foliage)",
    category: "Healthy",
    severity: "None",
    plantVillageLabel: "Tomato___healthy",
    summary:
      "Normal tomato foliage showing uniform chlorophyll coloration, intact leaf margins, and no visible pathogen lesions or pest feeding.",
    visualSymptoms: [
      "Consistent medium-to-deep green coloration across upper and lower leaf blades.",
      "Crisp, uncurled serrated leaflet margins without chlorotic halos.",
      "Clean leaf surfaces free of necrotic spots, powdery film, or webbing.",
    ],
    culturalCareTips: [
      "Maintain consistent root-zone moisture and balanced nutrition to sustain plant vigor.",
      "Continue periodic visual scouting of lower leaves and leaf undersides after rain.",
      "Keep trellising and airflow unobstructed as the canopy develops.",
    ],
  },
] as const;

const DISEASE_MAP = new Map<DiseaseSlug, TomatoDiseaseInfo>(
  DISEASE_LIST.map((item) => [item.slug, item])
);

export function getDiseaseBySlug(slug: string): TomatoDiseaseInfo {
  const normalized = normalizeDiseaseSlug(slug);
  return DISEASE_MAP.get(normalized ?? "healthy") ?? DISEASE_LIST[DISEASE_LIST.length - 1];
}

export function normalizeDiseaseSlug(input: string): DiseaseSlug | null {
  const cleaned = input
    .trim()
    .toLowerCase()
    .replace(/^tomato_+/, "")
    .replace(/[_\s]+/g, "-");

  if ((DISEASE_SLUGS as readonly string[]).includes(cleaned)) {
    return cleaned as DiseaseSlug;
  }

  const aliasMap: Record<string, DiseaseSlug> = {
    "bacterial-spot": "bacterial-spot",
    "early-blight": "early-blight",
    "late-blight": "late-blight",
    "leaf-mold": "leaf-mold",
    "septoria-leaf-spot": "septoria-leaf-spot",
    "spider-mites": "spider-mites",
    "spider-mites-two-spotted-spider-mite": "spider-mites",
    "two-spotted-spider-mite": "spider-mites",
    "target-spot": "target-spot",
    "yellow-leaf-curl-virus": "yellow-leaf-curl-virus",
    "tomato-yellow-leaf-curl-virus": "yellow-leaf-curl-virus",
    "tomato-mosaic-virus": "tomato-mosaic-virus",
    "healthy-leaves": "healthy",
    healthy: "healthy",
  };

  return aliasMap[cleaned] ?? null;
}
