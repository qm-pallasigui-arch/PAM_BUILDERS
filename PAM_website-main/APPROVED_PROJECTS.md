# Approved website portfolio

Owner supplied on 29 December 2026: 12 projects, 20 photos.

The approved titles, display order and expected photo counts are recorded in
`src/app/website/approvedProjects.ts`. The current demo build uses this list;
the homepage features Barlington Place, Limcoa Food Processing Plant and Pool
Repair & Waterproofing. Projects shows all twelve.

Goldilocks Store & Signage, Sir George Salon and La Unica Two-Storey House are
excluded. Legacy sample projects remain excluded from public pages.

## Photos and display

All 20 approved JPEGs are organized under `public/projects/<project-id>/01.jpg`
and, where supplied, `02.jpg`. Antipolo Rest House, Apartment Renovation and Cistern
Float Valve use their second photo as the cover; other projects use the first.
Cards now follow the supplied reference: consistent 4:3 frames with cover cropping.
The detail viewer still shows complete original images without cropping.
The detail page shows an uncropped main photo, selectable thumbnails and an in-page
viewer with arrow keys, Escape, focus restoration and an optional original-file link.
Card images and thumbnails load lazily; dimensions reserve layout space. Image files are unchanged originals,
not recompressed or retouched. No before/after relationship is assumed.

The seven photos belonging to the three excluded projects were preserved in
`local-project-archive/`, outside the published directory and ignored by Git.

Descriptions, categories, dates, budgets and scope remain blank until confirmed.
Locations are limited to cities explicitly named in the approved titles: Antipolo,
Marikina, Makati and Pasig. Category filters appear once confirmed categories or
service associations are supplied. For each project, the owner can provide a short
scope, public location, completion year/status and approved category; omit private
client names, budgets and exact addresses unless expressly approved for publication.
See `PROJECT_DESIGN_DECISIONS.md` for the `/thoughts` decision log.
The coming-soon gate continues to protect project pages and photo URLs until
launch; authenticated previews can load them.

## Backend-enabled portal

The demo build reads the approved list from code. An existing production portal
database has its own website content and must be updated separately. Import the
approved list through the content editor or a reviewed data update when preparing
that release; preserve other company content. The API accepts the approved static
photo paths and preserves gallery metadata on content saves. Do not run development seed commands
against the live database. No live database, deployment or DNS change was made.
