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
    helpfulDetails: [
      "The site location and any known lot or site dimensions",
      "Existing plans or a survey, if available",
      "How you want the finished space to be used",
      "Your target timing and budget range, if known",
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
    helpfulDetails: [
      "The site location and known lot dimensions",
      "A survey or existing drawings, if available",
      "The intended use and spaces you need",
      "Any permit or submission requirements already known",
    ],
  },
  {
    id: "general-construction",
    group: "Plan & build",
    title: "General Construction",
    description:
      "Coordinate the site work, structure, and finishes for residential and commercial spaces.",
    features: ["Site coordination", "Structural work", "Building finishes"],
    helpfulDetails: [
      "Available drawings or specifications",
      "The areas of work and finishes you have in mind",
      "Site access, occupancy, or working-hour constraints",
      "Your desired start or completion timing",
    ],
  },
  {
    id: "fit-outs",
    group: "Improve & finish",
    title: "Interior Fit-outs",
    description:
      "Prepare an interior for the way your business or household needs to use it.",
    features: ["Space preparation", "Interior finishes", "Trade coordination"],
    helpfulDetails: [
      "A current layout or floor plan, if available",
      "How the space needs to function for your home or business",
      "Finishes or equipment you have already selected",
      "Access or operating-hour constraints",
    ],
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
    helpfulDetails: [
      "The rooms or areas you want to change",
      "Current photos or existing plans, if available",
      "Whether the property will be occupied during the work",
      "Your target timing and budget range, if known",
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
    helpfulDetails: [
      "The location and type of work, such as a new wall or a repair",
      "Photos and approximate dimensions of the area",
      "Material or finish preferences, if decided",
      "Any visible damage or other site concerns",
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
    helpfulDetails: [
      "Whether the work is for floors, walls, or a wet area",
      "Approximate dimensions and current surface photos",
      "Tile type, size, or finish preferences, if decided",
      "Any existing moisture or surface concerns",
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
    helpfulDetails: [
      "The location and surfaces, such as interior walls, exterior walls, or a wet area",
      "Approximate area and current photos",
      "Any visible leaks, staining, or peeling",
      "When the issue began and whether repairs have been attempted",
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
