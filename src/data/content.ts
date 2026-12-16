import type { Insight, ProcessStep, Testimonial } from "@/types";

export const processSteps: ProcessStep[] = [
  {
    number: "01",
    title: "Discovery & Brief",
    text: "We begin with how you live — family routines, entertaining style, storage needs, aesthetic preferences, and target investment.",
    outputs: ["Interior lifestyle brief", "Preliminary budget range", "Scope & timeline proposal"],
  },
  {
    number: "02",
    title: "Site Measurement & Audit",
    text: "Laser measurements, daylight orientation, plumbing/electrical positions, and structural constraints establish an accurate baseline.",
    outputs: ["As-built floor plan", "Daylight & services audit", "Layout opportunities"],
  },
  {
    number: "03",
    title: "Concept & Material Direction",
    text: "Space planning, furniture arrangements, 3D visualisations, and tactile material boards bring the interior direction into sharp focus.",
    outputs: ["Furniture & zoning plans", "3D interior views", "Curated material mood boards"],
  },
  {
    number: "04",
    title: "Technical & Joinery Drawings",
    text: "Every wall elevation, modular kitchen carcass, wardrobe interior, false ceiling, and stone layout is drawn for execution.",
    outputs: ["Good-for-construction set", "Kitchen & wardrobe elevations", "Door & hardware schedules"],
  },
  {
    number: "05",
    title: "Services & Lighting Coordination",
    text: "Electrical points, smart switching, AC grilles, and architectural lighting layers are aligned cleanly with furniture and joinery.",
    outputs: ["Reflected ceiling & lighting plan", "Electrical & plumbing layouts", "Final BOQ & specification"],
  },
  {
    number: "06",
    title: "Craftsmanship & Execution",
    text: "Site works, stone installation, factory-built kitchens and wardrobes, and custom furniture are delivered under supervised quality checks.",
    outputs: ["Site supervision & progress notes", "Sample & finish approvals", "Factory joinery quality checks"],
  },
  {
    number: "07",
    title: "Styling & Handover",
    text: "Deep cleaning, soft furnishings, lighting scene calibration, and thorough snagging deliver a home ready to move into.",
    outputs: ["Snag close-out checklist", "Care & maintenance notes", "As-built drawings & warranties"],
  },
];

/** Only entries with verified: true are shown. With none verified, the section is hidden. */
export const testimonials: Testimonial[] = [];

export const insights: Insight[] = [
  {
    slug: "quiet-luxury-daylight-and-proportion",
    title: "Designing calm home interiors: daylight, proportion and restrained palettes",
    category: "Interior Philosophy",
    date: "2026-11-18",
    readTime: "6 min read",
    excerpt:
      "Why generous circulation, natural daylight, and a disciplined palette of navy, crisp white, stone, and oak create rooms that age gracefully.",
    image: "/images/construction.png",
    body: [
      {
        text: "The most memorable home interiors rarely rely on visual noise. Instead, they begin with proportion: clear sightlines from room to room, balanced furniture footprints, and an uncluttered relationship between wall, floor, and ceiling.",
      },
      {
        heading: "Start with circulation and daylight",
        text: "Before choosing upholstery or paint, map how daylight moves across the floor plate from morning to evening. Keeping tall windows unobstructed with layered sheers allows natural light to reveal subtle textures in plaster, stone, and timber.",
      },
      {
        heading: "Discipline in colour and contrast",
        text: "Pairing crisp architectural white surfaces with deep navy accents and warm timber grounds a space immediately. Contrast creates structure; restraint keeps it serene.",
      },
      {
        heading: "Layering warmth through texture",
        text: "When a palette is restrained, tactile contrast does the quiet work — honed travertine beside brushed steel, woven bouclé against matte lacquer, and soft indirect cove lighting after dusk.",
      },
    ],
  },
  {
    slug: "materials-and-finishes-curating-sample-boards",
    title: "Materials and finishes: how physical sample boards prevent costly compromises",
    category: "Materials & Craft",
    date: "2026-10-30",
    readTime: "5 min read",
    excerpt:
      "Screens distort stone veining and timber undertones. Reviewing real samples together under your home's daylight locks in confidence before fabrication.",
    image: "/images/facade-fins.png",
    body: [
      {
        text: "Natural marble, engineered quartz, oak veneer, and woven upholstery behave very differently in person than they do on a backlit display. What reads cool in a showroom can shift warm next to afternoon sun.",
      },
      {
        heading: "Test adjacent materials together",
        text: "Never approve flooring, wall paint, cabinet shutters, and metal hardware in isolation. Placing them side by side on a flat-lay board immediately exposes clashing undertones.",
      },
      {
        heading: "Approve finishes in the actual room",
        text: "Whenever possible, inspect key stone slabs and lacquer swatches inside the space at both midday and evening under the chosen 2700K–3000K lighting temperature.",
      },
    ],
  },
  {
    slug: "practical-guide-modular-kitchens-and-wardrobes",
    title: "Practical interior tips: planning modular kitchens and wardrobes around daily flow",
    category: "Practical Tips",
    date: "2026-09-22",
    readTime: "5 min read",
    excerpt:
      "Ergonomic clearances, moisture-resistant substrates, and tailored internal zoning make the hardest-working rooms in a home feel effortless.",
    image: "/images/stone-detail.png",
    body: [
      {
        text: "Kitchens and wardrobes are touched every single day, yet they are often planned only from the outside in. Beautiful shutter fronts mean very little if drawers bind or storage misses what you actually own.",
      },
      {
        heading: "Design storage from an inventory first",
        text: "Measure tall appliances, spice pull-outs, saree or coat hanging lengths, and luggage depths before locking cabinet widths. Good joinery removes visual clutter by giving everything a dedicated home.",
      },
      {
        heading: "Prioritise substrates and hardware",
        text: "In Indian kitchens, BWP-grade marine ply carcasses around wet zones, quality edge-banding, and tested soft-close channels matter far more to longevity than trendy surface gimmicks.",
      },
    ],
  },
];

export const getInsight = (slug: string) => insights.find((i) => i.slug === slug);

export const formatDate = (iso: string) =>
  new Date(iso + "T00:00:00").toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

/** General answers only — no prices or timelines are promised. */
export const faqs = [
  {
    q: "Can I hire The Studio R for just one room or service?",
    a: "Yes. You can commission complete turnkey home interiors or engage us for focused scopes such as living room design, bedroom suites, modular kitchens, or walk-in wardrobes.",
  },
  {
    q: "How is the cost of a home interior project determined?",
    a: "Investment depends on home area, extent of civil/MEP changes, material specification, and custom joinery scope. After a first consultation and site review we prepare a transparent specification estimate and refine it with you before fabrication.",
  },
  {
    q: "How long does an interior project typically take?",
    a: "Timelines depend on apartment or villa size and joinery complexity. Once the design and material board are signed off, we issue a stage-by-stage schedule and report progress regularly.",
  },
  {
    q: "Do you work across different cities in India?",
    a: "Yes, we take on residential and selective commercial interior projects across India, planning coordinated site visits, vetted local execution partners, and clear progress reporting.",
  },
  {
    q: "Who coordinates carpentry, lighting, and specialist trades?",
    a: "You work with one dedicated Studio R project lead. We direct specialist fabricators, stone installers, electrical teams, and soft-furnishing partners under one unified drawing set.",
  },
  {
    q: "What should I have ready before starting a conversation?",
    a: "Even a builder floor plan, site location, and an idea of your preferred aesthetic and investment range are enough to begin. Photographs or reference notes are helpful but never required.",
  },
];
