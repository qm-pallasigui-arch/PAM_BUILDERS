# Project portfolio design decisions — /thoughts

Implemented 30 December 2026. `/thoughts` is a conversation shorthand for recording
design choices and alternatives, not an installed application or editor command.

| Decision | Choice and purpose | Other options considered |
| --- | --- | --- |
| Card proportions | Consistent 4:3 frames align the grid; tall portrait photos fit inside the frame to preserve the building. | Fixed pixel heights change proportions by screen size; cropping every image cuts tall buildings; masonry makes scanning less predictable. |
| Cover selection | Second photo for Antipolo, Apartment Renovation and Cistern Float Valve, based on clearer framing. Other covers retain the first photo. | First photo everywhere; owner-selected covers later. No completion or before/after claim is inferred. |
| Card interaction | Updated at the owner?s request: a dedicated View project link uses the same arrow icon, hover and focus treatment as Services. | Whole-card navigation was the previous approach; multiple duplicate links add unnecessary keyboard stops. |
| Detail layout | One uncropped main photo with labeled thumbnails; confirmed facts and one inquiry action alongside on desktop, below on mobile. | Stacked full-size images require more scrolling; automatic slides remove visitor control. |
| Photo viewer | Reuse the existing accessible dialog with visible Close, arrow-key navigation, Escape and focus restoration; original-file link remains available. | New tab only breaks browsing context; another lightbox dependency adds maintenance. |
| Gallery navigation | Previous/Next stop at the ends; count and disabled controls make position clear. Single-photo projects have no redundant controls. | Circular navigation or autoplay can obscure the gallery boundaries. |
| Project information | Show only supplied facts and cities explicitly named in approved titles. Hide empty sections. | Placeholder facts clutter the public page; inferred scope, completion status or categories could misrepresent the work. |
| Homepage selection | Barlington Place, Limcoa Food Processing Plant and Pool Repair & Waterproofing show a varied set of work. Missing/unpublished entries fall back to other published projects. | First three entries are simpler but emphasize similar residential work. |
| Filters | Hide filters until confirmed categories or service links exist. No search or pagination for twelve projects. | An All-only filter adds no function; guessed categories introduce unsupported facts. |
| Styling | Updated at the owner?s request: project cards reuse the service-card gold top border, shared corners, padding and hover/focus styling. Photos remain 4:3 within the card padding. | Edge-to-edge photos preserve more image area but differ from the inset service-card layout. |
| Unfinalized team | Our People is omitted from the public About page while its content is finalized; stored team data remains intact. | Deleting team records would make restoration harder; a public placeholder adds clutter. |

These choices apply consistency, visual hierarchy, progressive disclosure, visitor
control and keyboard accessibility. No dependencies were added. Open content items:
confirmed scope, category, year/status and any additional public locations. Approval
to publish private client details or budgets has not been assumed.

## Softer-corner preview

- Use shared 6px control/photo, 8px card/panel and 12px photo-dialog tokens. This
  keeps service/project cards consistent and separates controls from larger surfaces.
  Alternatives: sharp corners throughout, or more pronounced pill/20px rounding.
- Round the existing contact booking panel to match other contained surfaces; keep
  full-width page sections, header and footer square. Alternative: round entire
  sections, which would change the overall layout.
- Keep the existing hover effects and focus outlines; no new shadows or motion.
- About now uses the owner's selected balanced approach: merge the introduction
  and Who We Are into one short company introduction; keep one sentence per mission
  and vision plus four brief values. Existing sections and typography are reused.
  Alternatives: remove mission/vision for a minimal page, or hide details in an
  expandable section. Keeping concise content visible improves scanning without
  adding interaction. No new company facts or performance claims were added.

## Owner-supplied card redesign (supersedes earlier card styling)

The supplied reference now controls the homepage project section and shared public
project cards: Figtree, 1040px wrapper, 24px grid gap, 12px cards, 4:3 cover-cropped
photos, overlaid photo counts, category pills, 4px gold divider and the exact SVG
arrow. Whole-card navigation, hover shadow/zoom and focus treatment match the source.
No location, year, description or additional card action is displayed.

Implementation decisions only:
- Scoped CSS class names avoid collisions with service cards and portal UI. Browser
  defaults are restored inside this section where the existing CSS reset differs.
  Alternative: global reference class names would affect unrelated components.
- Existing React Router links and original cover files replace reference placeholders.
- Residential, Industrial and Repair are supplied by this reference for its three
  featured projects. The other nine projects have no confirmed tag and omit it;
  inventing categories was rejected. This does not create new filter categories.
- The homepage uses exactly the reference heading and three-card arrangement. The
  full Projects page retains its existing page controls and all twelve entries,
  with the same card/grid styling.
- The prescribed Google Fonts stylesheet is used directly. Font display depends on
  that service being reachable; no substitute font was silently chosen.

## Typography consistency follow-up

- Use the reference's Figtree across the main website, including navigation,
  headings, body copy, forms, footer and photo viewer. Alternative: returning cards
  to Segoe UI would break the supplied reference.
- Share loaded 400/500/700 weights and 32px section, 22px card and 15px action sizes.
  Remove negative heading tracking and the former 650-weight styling; equivalent
  service/project titles and action labels now align. Page titles retain their
  responsive scale and compact form/dialog headings retain their contextual sizes.
- Preserve the reference cards' measured typography and interactions. Existing
  components and the already-loaded font are reused; no additional font request or
  dependency is introduced. This improves consistency and visual hierarchy.

## Owner-supplied service cards and shared arrow

- Apply the supplied service-card CSS to every detailed service card on Services,
  retaining each existing title, description, bullet list, heading and route. Restore
  the list markers and heading defaults suppressed by the application's CSS reset.
- Keep the section headings outside the card-specific typography rules and align
  them with the supplied 840px grid. Project-card styles remain separately scoped.
- Extract the exact 18px SVG path into WebsiteArrow and reuse it in service/project
  cards, homepage card/navigation links and the existing inquiry CTA. Alternative:
  duplicating the SVG would allow the shapes to drift later. Gallery navigation and
  staff portal controls retain their own functional icons.
- Preserve the homepage service summaries' existing content and layout; only their
  arrows change. They do not have the detailed cards' bullet lists or paired actions.
- All service routes were found. No copy, route or service was invented.
