import type { Service } from "@/types";

export const services: Service[] = [
  {
    slug: "complete-home-interiors",
    number: "01",
    title: "Complete Home Interiors",
    short: "End-to-end interior architecture, material curation, custom joinery, lighting, and turnkey site execution.",
    description:
      "We oversee the complete interior journey of a home — from spatial layout, electrical and lighting planning, ceiling geometry, and stonework through to custom furniture, soft furnishings, and final handover.",
    image: "/images/massing-model.png",
    capabilities: [
      "Full-home spatial planning",
      "Ceiling, electrical & lighting design",
      "Stone, flooring & wall finishes",
      "Bespoke joinery & furniture",
      "Soft furnishings & styling",
      "Turnkey site supervision",
    ],
    deliverables: [
      "3D spatial concept & mood boards",
      "Working drawings & lighting layouts",
      "Approved material & finish schedule",
      "Completed, snag-free home handover",
    ],
    delivery: "Led by The Studio R interior architecture team with vetted specialist craftsmen.",
  },
  {
    slug: "residential-interior-design",
    number: "02",
    title: "Residential Interior Design",
    short: "Architectural interiors tailored for apartments, independent houses, and villas across India.",
    description:
      "Great residential interiors feel calm, effortless, and deeply personal. We compose proportions, sightlines, acoustic comfort, and natural light so every space supports quiet everyday living as well as warm hosting.",
    image: "/images/construction.png",
    capabilities: [
      "Concept & layout optimisation",
      "Architectural wall panelling",
      "Daylight & artificial lighting balance",
      "Material & colour curation",
      "FF&E specification & sourcing",
      "Design supervision on site",
    ],
    deliverables: [
      "Concept presentation & 3D views",
      "Material & fabric sample box",
      "Detailed furniture & finish schedules",
      "Periodic site review notes",
    ],
    delivery: "Designed in-house by The Studio R design directors and interior architects.",
  },
  {
    slug: "living-room-design",
    number: "03",
    title: "Living Room Design",
    short: "Editorial living and dining rooms balancing tailored seating, sculptural lighting, and natural stone.",
    description:
      "As the social heart of the home, the living room sets the tone for everything beyond it. We design balanced conversation zones, bespoke media walls, feature stone hearths, and layered lighting for day and evening.",
    image: "/images/interior-light.png",
    capabilities: [
      "Conversation & dining zoning",
      "Bespoke media & display cabinetry",
      "Feature stone & timber panelling",
      "Layered architectural & decorative lighting",
      "Custom upholstery & rug curation",
      "Curtains, drapery & hardware",
    ],
    deliverables: [
      "Living room layout & elevations",
      "Custom furniture shop drawings",
      "Lighting & switching plan",
      "Styled installation",
    ],
    delivery: "Designed in-house; fabricated with specialist upholstery and joinery workshops.",
  },
  {
    slug: "bedroom-design",
    number: "04",
    title: "Bedroom Design",
    short: "Restful private suites with tactile headboards, warm indirect lighting, and calm acoustic proportion.",
    description:
      "Every bedroom is composed as a private sanctuary. From fluted timber and upholstered wall panels to concealed bedside lighting and serene linen palettes, we design bedrooms that invite genuine rest.",
    image: "/images/landscape-court.png",
    capabilities: [
      "Suite layout & circulation",
      "Custom bed & headboard detailing",
      "Acoustic & blackout drapery planning",
      "Warm cove & reading lighting",
      "Study nooks & vanity integration",
      "Bedding & textile coordination",
    ],
    deliverables: [
      "Suite layout & wall elevations",
      "Upholstery & timber finish approvals",
      "Bedside electrical & lighting plan",
      "Completed suite handover",
    ],
    delivery: "Led by The Studio R with bespoke furniture and soft-furnishing partners.",
  },
  {
    slug: "modular-kitchen-design",
    number: "05",
    title: "Modular Kitchen Design",
    short: "Precision-engineered modular kitchens pairing stone islands, concealed appliances, and enduring finishes.",
    description:
      "We treat the kitchen as architectural joinery. Working triangles, ventilation, appliance integration, stone countertops, and moisture-resistant carcasses are engineered together so daily cooking feels effortless.",
    image: "/images/mep-ceiling.png",
    capabilities: [
      "Ergonomic kitchen zoning",
      "Wet & dry kitchen planning",
      "Natural quartz, marble & porcelain counters",
      "Integrated appliance & pantry systems",
      "Soft-close German/European hardware",
      "Task & under-cabinet lighting",
    ],
    deliverables: [
      "Kitchen plan & utility points (MEP)",
      "Cabinet elevations & internal organisers",
      "Shutter & countertop sample approval",
      "Factory-finished installation",
    ],
    delivery: "Engineered by Studio R with precision modular fabrication partners.",
  },
  {
    slug: "wardrobe-design",
    number: "06",
    title: "Wardrobe Design",
    short: "Walk-in closets and fitted wardrobes with fluted glass, integrated sensor lighting, and tailored storage.",
    description:
      "A well-planned wardrobe brings quiet order to daily rituals. We design walk-in dressing rooms and sliding or hinged wardrobes tailored around clothing lengths, accessories, linen storage, and vanity islands.",
    image: "/images/stone-detail.png",
    capabilities: [
      "Walk-in dressing room layouts",
      "Fluted & smoked glass shutters",
      "Internal drawer & accessory organisers",
      "Motion-sensor linear LED lighting",
      "Centre dresser islands",
      "Floor-to-ceiling flush carpentry",
    ],
    deliverables: [
      "Storage audit & internal elevations",
      "Carcass, laminate & veneer schedule",
      "Hardware & lighting specification",
      "Site-fitted installation",
    ],
    delivery: "Designed in-house; precision-crafted by specialist wardrobe fabricators.",
  },
];

export const getService = (slug: string) => services.find((s) => s.slug === slug);
