export const services = [
  {
    id: "design-build",
    group: "Plan & build",
    title: "Design and Build",
    description:
      "Bring design, planning, and construction together around one project brief.",
    features: [
      "Project planning",
      "Design coordination",
      "Construction delivery",
    ],
  },
  {
    id: "building-plans",
    group: "Plan & build",
    title: "Building Plans",
    description:
      "Turn your requirements into drawings that guide the next stage of your project.",
    features: [
      "Architectural drawings",
      "Construction documents",
      "Permit documentation",
    ],
  },
  {
    id: "general-construction",
    group: "Plan & build",
    title: "General Construction",
    description:
      "Coordinate the site work, structure, and finishes for residential and commercial spaces.",
    features: ["Site coordination", "Structural work", "Building finishes"],
  },
  {
    id: "fit-outs",
    group: "Improve & finish",
    title: "Interior Fit-outs",
    description:
      "Prepare an interior for the way your business or household needs to use it.",
    features: ["Space preparation", "Interior finishes", "Trade coordination"],
  },
  {
    id: "renovation",
    group: "Improve & finish",
    title: "Renovation",
    description:
      "Adapt an existing property to new needs, from individual rooms to a broader renovation.",
    features: [
      "Home improvements",
      "Kitchen and bathroom works",
      "Space alterations",
    ],
  },
  {
    id: "masonry",
    group: "Specialist works",
    title: "Masonry Works",
    description:
      "Block, brick, and stonework for structural and finishing requirements.",
    features: [
      "Block and brickwork",
      "Stone finishes",
      "Repairs and restoration",
    ],
  },
  {
    id: "tiling",
    group: "Specialist works",
    title: "Tiling Works",
    description:
      "Floor and wall finishes with attention to preparation, layout, and detailing.",
    features: [
      "Floor and wall tiles",
      "Bathrooms and wet areas",
      "Surface preparation",
    ],
  },
  {
    id: "painting-waterproofing",
    group: "Specialist works",
    title: "Painting and Waterproofing",
    description:
      "Finish and protect surfaces with painting and waterproofing work suited to the site.",
    features: [
      "Interior and exterior painting",
      "Surface preparation",
      "Waterproofing works",
    ],
  },
];

export const serviceGroups = [
  "Plan & build",
  "Improve & finish",
  "Specialist works",
];
export const serviceChoices = [
  {
    id: "plan-build",
    group: "Plan & build",
    title: "Build a new space",
    description:
      "Plan and build a new home or commercial space, from drawings to construction.",
  },
  {
    id: "improve-finish",
    group: "Improve & finish",
    title: "Renovate an existing space",
    description:
      "Update a property or prepare an interior for your home or business.",
  },
  {
    id: "specialist-works",
    group: "Specialist works",
    title: "Repair or finish specific areas",
    description: "Get help with masonry, tiling, painting, or waterproofing.",
  },
];
export const inquiryUrl = (service: string) =>
  `/contact?service=${encodeURIComponent(service)}`;
export const processSteps = [
  {
    title: "Share your plans",
    description:
      "Tell us about your site, priorities, and the work you have in mind.",
  },
  {
    title: "Define the scope",
    description:
      "Discuss requirements, available plans, and the next steps for an estimate.",
  },
  {
    title: "Agree on the work",
    description:
      "Review the proposed scope, responsibilities, and schedule before proceeding.",
  },
];
