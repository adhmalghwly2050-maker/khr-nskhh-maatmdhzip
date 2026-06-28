---
name: Mobile isMobile reactive state
description: isMobile must be reactive useState + resize listener, not a static window.innerWidth snapshot
---

**Rule:** Use `useState(() => window.innerWidth < 768)` + `useEffect` resize listener for isMobile in Index.tsx.

**Why:** Static `const isMobile = window.innerWidth < 768` is evaluated once at render-time. Resizing the window after app load breaks the sidebar/bottom nav logic.

**How to apply:** Pattern: `const [isMobile, setIsMobile] = React.useState(() => ...)` with `window.addEventListener('resize', handler)` in useEffect cleanup.
