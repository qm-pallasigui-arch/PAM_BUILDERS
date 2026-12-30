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
| Styling | Updated at the owner?s request: project cards reuse the service-card gold top border, square corners, padding and hover/focus styling. Photos remain 4:3 within the card padding. | Edge-to-edge photos preserve more image area but differ from the inset service-card layout. |
| Unfinalized team | Our People is omitted from the public About page while its content is finalized; stored team data remains intact. | Deleting team records would make restoration harder; a public placeholder adds clutter. |

These choices apply consistency, visual hierarchy, progressive disclosure, visitor
control and keyboard accessibility. No dependencies were added. Open content items:
confirmed scope, category, year/status and any additional public locations. Approval
to publish private client details or budgets has not been assumed.
