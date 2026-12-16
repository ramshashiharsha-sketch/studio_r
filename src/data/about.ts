export interface PhilosophyConviction {
  number: string;
  title: string;
  statement: string;
}

export interface ApproachStage {
  number: string;
  discipline: string;
  headline: string;
  summary: string;
  bridge: string;
  primaryImage: string;
  primaryAlt: string;
  secondaryImage: string;
  secondaryAlt: string;
}

export interface CommitmentPillar {
  id: string;
  number: string;
  title: string;
  kicker: string;
  description: string;
  image: string;
  alt: string;
  caption: string;
}

export const ABOUT_MANIFESTO_LINES = [
  "A home should feel composed the moment you step across the threshold — calm in light, honest in material, and effortless in daily use.",
  "The Studio R — Home Interiors unites interior architecture, bespoke joinery, lighting design, and site execution inside one accountable practice.",
];

export const PHILOSOPHY_CONVICTIONS: PhilosophyConviction[] = [
  {
    number: "01",
    title: "Proportion before ornament",
    statement:
      "Sightlines, ceiling heights, furniture clearances, and natural light establish quiet luxury long before decorative layers arrive.",
  },
  {
    number: "02",
    title: "Honest materials",
    statement:
      "Honed marble, quarter-sawn oak, matte lacquers, brushed metals, and woven linens are curated together on physical sample boards under real daylight.",
  },
  {
    number: "03",
    title: "Millimetre craftsmanship",
    statement:
      "Every modular kitchen, walk-in wardrobe, and wall panel is detailed down to shadow gaps, hardware tolerances, and concealed service access.",
  },
  {
    number: "04",
    title: "Accountable turnkey delivery",
    statement:
      "Whether commissioned for a single room transformation or complete home interiors, clients work with one dedicated team from concept to handover.",
  },
];

export const APPROACH_STAGES: ApproachStage[] = [
  {
    number: "01",
    discipline: "Discovery",
    headline: "Understanding how the home must live.",
    summary:
      "Every project begins with site measurement, daylight study, lifestyle conversations, and a clear specification and budget framework.",
    bridge: "Briefing & Spatial Audit",
    primaryImage: "/images/massing-model.png",
    primaryAlt: "Architectural massing and site planning model — visualisation",
    secondaryImage: "/images/landscape-court.png",
    secondaryAlt: "Curated natural stone, timber, and linen material board",
  },
  {
    number: "02",
    discipline: "Spatial Concept",
    headline: "Balancing flow, daylight, and architectural calm.",
    summary:
      "Furniture plans, focal views, and 3D mood studies refine circulation and establish a cohesive navy, white, stone, or timber material direction.",
    bridge: "Layout & 3D Design Direction",
    primaryImage: "/images/villa-day.png",
    primaryAlt: "Cantilevered concrete and glass residence in daylight — visualisation",
    secondaryImage: "/images/facade-fins.png",
    secondaryAlt: "Studio R designers reviewing floor plans and spatial models",
  },
  {
    number: "03",
    discipline: "Technical Detailing",
    headline: "Every junction resolved before fabrication.",
    summary:
      "Lighting circuits, HVAC diffusers, plumbing points, kitchen elevations, and wardrobe internals are coordinated in one complete drawing set.",
    bridge: "Working Drawings & MEP Coordination",
    primaryImage: "/images/mep-ceiling.png",
    primaryAlt: "Coordinated mechanical and lighting ceiling services — visualisation",
    secondaryImage: "/images/construction-early.png",
    secondaryAlt: "Design team inspecting architectural model details",
  },
  {
    number: "04",
    discipline: "Craft & Joinery",
    headline: "Precision fabrication and site mock-ups.",
    summary:
      "Modular kitchens, wardrobes, stone cladding, and bespoke furniture are sampled, inspected, and fabricated under strict quality checks.",
    bridge: "Material Mock-Ups & Fabrication",
    primaryImage: "/images/construction.png",
    primaryAlt: "Reinforced concrete superstructure under construction — visualisation",
    secondaryImage: "/images/stone-detail.png",
    secondaryAlt: "Physical stone, wood, and woven textile sample board",
  },
  {
    number: "05",
    discipline: "Handover",
    headline: "Styled, tested, and ready to live in.",
    summary:
      "Final lighting scenes, soft furnishings, hardware calibration, and thorough snagging bring the home together for seamless move-in.",
    bridge: "Installation, Styling & Handover",
    primaryImage: "/images/interior-warm.png",
    primaryAlt: "Timber-lined architectural living pavilion — visualisation",
    secondaryImage: "/images/interior-light.png",
    secondaryAlt: "Contemporary stone and navy-upholstered dining room",
  },
];

export const COMMITMENT_PILLARS: CommitmentPillar[] = [
  {
    id: "materiality",
    number: "01",
    title: "Material Mock-Ups & Sample Boards",
    kicker: "Curated in natural light",
    description:
      "Marble veining, timber grain, and textile weaves look different in every room. We assemble physical material boards and review samples on site before ordering.",
    image: "/images/stone-detail.png",
    alt: "Curated interior material board with oak timber, travertine stone, and woven fabric",
    caption: "Plate 01 · Stone, Timber & Textile Board",
  },
  {
    id: "joinery",
    number: "02",
    title: "Bespoke Joinery & Millwork",
    kicker: "Resolved to the millimetre",
    description:
      "Flush wall panelling, concealed pantry doors, floating timber treads, and tailored wardrobes are detailed so hardware and seams disappear into the architecture.",
    image: "/images/stair-light.png",
    alt: "Matte navy modular kitchen with veined marble waterfall island and oak tall units",
    caption: "Plate 02 · Architectural Living & Stair Detail",
  },
  {
    id: "daylight",
    number: "03",
    title: "Daylight, Acoustics & Atmosphere",
    kicker: "Layered for day and evening",
    description:
      "From sheer solar drapery to warm architectural coves and concealed ceiling slots, lighting is tuned to highlight textures without glare.",
    image: "/images/mep-ceiling.png",
    alt: "Serene master bedroom with fluted oak wall and morning daylight through sheer curtains",
    caption: "Plate 03 · Daylight & Evening Atmosphere",
  },
];
