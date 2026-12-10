# MangaMotion Studio — UI & UX Guidelines

## 1. Color System (60-30-10 Studio Palette)

- **60% Neutral Canvas**:
  - Primary Viewport Background: `#0B0C10`
  - Canvas Stage & Media Void: `#08090C`
- **30% Structural Surfaces**:
  - Dock & Card Surface: `#13151B`
  - Elevated Control Surface: `#1A1D26`
  - Hairline Structural Border: `#262A36`
  - Primary Text: `#F4F4F5`
  - Secondary / Muted Metadata: `#9CA3AF`
- **10% Accent & Semantic Budget**:
  - Primary Action Accent (Violet): `#7C3AED` (hover `#6D28D9`)
  - Timeline & Playhead Accent (Electric Blue): `#3B82F6`
  - Semantic States (always paired with explicit text labels):
    - Ready / Active: Emerald `#10B981`
    - Warning / Unsupported Notice: Amber `#F59E0B`
    - Validation Error / Destructive: Crimson `#EF4444`

---

## 2. Typography

- **Display / Headlines**: `Outfit` (tight tracking `-0.02em`, `text-wrap: balance`).
- **UI Controls & Body**: `Plus Jakarta Sans` (`12px–16px`, optical weight balance on dark surfaces).
- **Timecodes & Metrics**: `JetBrains Mono` with `font-variant-numeric: tabular-nums` (`00:04.50`, `1920×1080`, `1.22×`).

---

## 3. Spacing & Component Discipline

- **Single-Level Elevation**: Use flat charcoal surfaces with `1px` borders (`#262A36`) rather than nested cards inside cards or heavy drop shadows.
- **Zero-Pill Metadata**: Render informational labels (`4 pages · 16:9 · 1080p`) as unboxed text separated by `·`. Reserve rounded containers for interactive buttons and segmented controls.
- **Single-Line Controls**: All navigation links, inspector tabs, and buttons use `whitespace-nowrap shrink-0` to avoid multi-line wrapping.
- **No Decorative Clutter**: Avoid mechanical `//` prefixes, pulsing status dots on static labels, or thick left accent bars (`border-l-4`).

---

## 4. Layout Structure

- **Landing Page**: Three-zone top bar (`Wordmark` · `4 Links` · `Primary CTA`), split 12-column hero, asymmetric Bento capabilities, 4-step workflow grid, 3-tier pricing matrix, and minimal footer.
- **Dashboard**: Sticky header with `Import JSON` & `Create New Project`, 4-card creation metrics strip, search + status filter bar, and responsive 3-column project grid.
- **Manga Editor**: Full-height (`h-screen`) 4-region non-linear workspace:
  - Top Header (`56px`)
  - Left Asset & Storyboard Dock (`290px` on desktop)
  - Center Canvas Stage + Transport Bar (`flex-1`)
  - Right Context Inspector (`330px` on desktop)
  - Bottom 5-Track Timeline (`235px`)

---

## 5. Responsive Behavior

- Desktop (`>= 1024px`) renders the classic 3-column + bottom-timeline NLE layout.
- Tablet & narrow viewports stack the Left Dock, Canvas Viewport, and Right Inspector cleanly with vertical scrolling while keeping transport and export controls accessible.

---

## 6. Accessibility

- Maintain WCAG AA contrast (`>= 4.5:1` for text, `>= 3:1` for interactive controls).
- Always provide `alt` attributes and `referrerPolicy="no-referrer"` on artwork `<img>` tags, plus styled fallback states when a project has zero pages.
- Pair all status colors (Ready, Warning, Error) with readable text and icons.
- Provide `aria-label` on icon-only controls and keyboard-accessible upload dropzones (`role="button"`, `tabIndex={0}`).
