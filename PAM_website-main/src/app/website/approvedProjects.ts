import type { WebsiteProject } from "../portal/content";

function project(
  id: string,
  title: string,
  photos: [alt: string, width: number, height: number][],
) {
  return {
    id,
    title,
    photoCount: photos.length,
    gallery: photos.map(([alt, width, height], index) => ({
      src: `/projects/${id}/${String(index + 1).padStart(2, "0")}.jpg`,
      alt,
      width,
      height,
    })),
  };
}

// Owner-approved portfolio and original photos, in the supplied order.
export const approvedProjectManifest = [
  project("antipolo-rest-house", "Antipolo Rest House", [
    [
      "Antipolo Rest House exterior with scaffolding and a pitched roof",
      1582,
      1434,
    ],
    [
      "Side view of Antipolo Rest House with large windows and a terrace",
      1536,
      1152,
    ],
  ]),
  project("apartment-renovation", "Apartment Renovation", [
    [
      "Apartment exterior with exposed blockwork and construction materials",
      1462,
      1380,
    ],
    [
      "Apartment street frontage with painted walls and a metal fence",
      1530,
      1394,
    ],
  ]),
  project("barlington-place", "Barlington Place", [
    [
      "Barlington Place exterior with timber-look cladding, a balcony and a carport",
      1485,
      673,
    ],
  ]),
  project("cistern-float-valve", "Cistern Float Valve", [
    ["Float valve and metal float inside a cistern", 1120, 1492],
    [
      "View through the cistern access hatch during float valve work",
      1492,
      1120,
    ],
  ]),
  project("limcoa-food-processing-plant", "Limcoa Food Processing Plant", [
    [
      "Limcoa Food Processing Plant exterior with blue trim and loading entrances",
      1280,
      960,
    ],
    ["Limcoa Food Processing Plant yard and side entrance", 1280, 960],
  ]),
  project("mec-building-marikina", "MEC Building, Marikina", [
    [
      "MEC Building in Marikina with shopfronts and upper-floor windows",
      1461,
      684,
    ],
  ]),
  project("makati-residential-building", "Makati Residential Building", [
    ["Street view of the multi-storey Makati Residential Building", 1800, 2400],
  ]),
  project("marikina-medical-doctors", "Marikina Medical Doctors", [
    [
      "Marikina Medical Doctors clinic and laboratory signage on a teal wall",
      1992,
      1120,
    ],
    [
      "Glass entrance and reception area at Marikina Medical Doctors",
      1992,
      1120,
    ],
  ]),
  project("pasig-three-storey-house", "Pasig Three-Storey House", [
    [
      "Pasig Three-Storey House street frontage with balconies and metal railings",
      1540,
      1488,
    ],
    [
      "Pasig Three-Storey House entrance and work area illuminated at night",
      1568,
      1470,
    ],
  ]),
  project("pool-repair-waterproofing", "Pool Repair & Waterproofing", [
    ["Swimming pool illuminated at night", 1492, 1120],
    [
      "Pool repair work area with protective coverings and equipment",
      1492,
      1120,
    ],
  ]),
  project("sikh-temple-marikina", "Sikh Temple, Marikina", [
    ["Sikh Temple in Marikina illuminated at night", 1465, 682],
  ]),
  project(
    "us-logistic-naval-command-center",
    "US Logistic Naval Command Center",
    [
      [
        "Construction team gathered beneath a steel roof at the US Logistic Naval Command Center project",
        2048,
        1536,
      ],
      [
        "Excavator working on a concrete floor beneath the steel roof",
        1600,
        900,
      ],
    ],
  ),
] as const;

export const approvedProjectAssetUrls = new Set(
  approvedProjectManifest.flatMap(({ gallery }) =>
    gallery.map(({ src }) => src),
  ),
);

// Locations explicitly included in the owner-approved titles; no street addresses inferred.
const locations: Record<string, string> = {
  "antipolo-rest-house": "Antipolo",
  "mec-building-marikina": "Marikina",
  "makati-residential-building": "Makati",
  "marikina-medical-doctors": "Marikina",
  "pasig-three-storey-house": "Pasig",
  "sikh-temple-marikina": "Marikina",
};
const secondPhotoCovers = new Set([
  "antipolo-rest-house",
  "apartment-renovation",
  "cistern-float-valve",
]);

export const approvedProjects: WebsiteProject[] = approvedProjectManifest.map(
  ({ id, title, gallery }, order) => ({
    id,
    title,
    order,
    description: "",
    image: gallery[secondPhotoCovers.has(id) ? 1 : 0].src,
    gallery,
    location: locations[id],
    category: "",
    color: null,
    published: true,
    linkedProjectId: null,
    showClient: false,
    showBudget: false,
    showLocation: false,
  }),
);
