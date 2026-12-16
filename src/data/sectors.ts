import type { Sector } from "@/types";

export const sectors: Sector[] = [
  {
    slug: "apartments",
    title: "Apartments",
    tagline: "Refined urban residences and penthouses.",
    description:
      "Intelligent space planning, acoustic calm, custom storage, and seamless modular kitchens designed to make city apartments feel expansive and serene.",
    image: "/images/villa-day.png",
    focus: ["High-rise apartments", "Duplex penthouses", "Builder-floor upgrades", "Compact urban homes"],
  },
  {
    slug: "independent-houses",
    title: "Independent Houses",
    tagline: "Multi-level family homes tailored to daily rituals.",
    description:
      "Warm, cohesive interiors across living floors, kitchens, puja rooms, and private family lounges — unified by timeless materials and craftsmanship.",
    image: "/images/interior-warm.png",
    focus: ["Multi-generational homes", "Townhouses", "Bungalow renovations", "Custom staircases & foyers"],
  },
  {
    slug: "luxury-villas",
    title: "Luxury Villas",
    tagline: "Expansive residences and courtyard retreats.",
    description:
      "Double-height living volumes, indoor-outdoor courtyard transitions, custom stone hearths, and bespoke suites crafted at villa scale.",
    image: "/images/resort-dusk.png",
    focus: ["Private villas", "Courtyard residences", "Holiday homes", "Double-height living rooms"],
  },
  {
    slug: "residential-spaces",
    title: "Residential Spaces",
    tagline: "Focused room-by-room transformations.",
    description:
      "Targeted design and execution for living rooms, master suites, modular kitchens, dining rooms, and walk-in wardrobes with complete material coordination.",
    image: "/images/interior-light.png",
    focus: ["Living & dining suites", "Master bedrooms", "Modular kitchens", "Walk-in wardrobes"],
  },
  {
    slug: "commercial-interiors",
    title: "Commercial Interiors",
    tagline: "Executive studios, lounges, and boutique workplaces.",
    description:
      "Selective commercial interior environments planned with the same architectural discipline — pairing brand clarity, acoustic performance, and refined finishes.",
    image: "/images/tower-day.png",
    focus: ["Executive offices", "Design boutiques & showrooms", "Client reception lounges", "Studio workplaces"],
  },
];

export const getSector = (slug: string) => sectors.find((s) => s.slug === slug);
