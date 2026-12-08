# xgGaffer design system

Keep the dark football identity and use the shared green accent for actions, links and visible focus. Lead with the user's task, such as finding a fixture or reading a result.

## Colour

The source for global tokens is [global.css](../src/web-frontend/src/styles/global.css). The values below describe the current shared palette.

| Token | Value | Use |
| --- | --- | --- |
| `--brand-light-green` | `#000c09` | Page background |
| `--brand-card-green` | `#030f0c` | Card background |
| `--color-nav-surface` | `#101b16` | Solid navigation and control surfaces |
| `--color-nav-hover` | `#20362a` | Navigation interaction surface |
| `--color-text` | `#f4fff9` | Primary text |
| `--color-text-muted` | `#a6bdb2` | Secondary text |
| `--color-border` | `#31473c` | Dividers and borders |
| `--color-accent` | `#54ff98` | Primary action, selected link and focus |

Use labels alongside status colours and chart legends. Check contrast against the actual surface, including overlays and disabled controls.

## Layout and typography

- Keep the system font stack in [index.css](../src/web-frontend/src/index.css). Use semantic page headings and readable body sizes and line lengths.
- Match nearby spacing and corner radii. Shared spacing and typography tokens can be introduced as part of a coordinated design change.
- The [sidebar](../src/web-frontend/src/components/Navigation/css/SideBar.css) narrows at 768 px. Verify short and narrow layouts with a touch-sized viewport and at a desktop width. Keep the current page and keyboard focus visible.

## Reusable components

| Component | Use |
| --- | --- |
| `Sidebar` | Shared navigation with an explicit open/close control |
| `SearchBar` | Search with a connected submit action, an accessible label and a clear path back |
| `SectionSkeleton` | A section that is loading |
| `InlineRetry` | A section that failed and can be retried |
| `NullStatePlaceholder` | A dataset that is unavailable or empty |
| `FreshnessBadge` | Show the age of a dataset when its timestamp is available |

Use sentence case and UK/Irish spelling. Distinguish stale or missing data from an error. A score, result or kickoff should remain useful when odds or lineup data is unavailable. Target WCAG 2.2 AA with keyboard access, visible focus, accessible names and usable touch targets.
