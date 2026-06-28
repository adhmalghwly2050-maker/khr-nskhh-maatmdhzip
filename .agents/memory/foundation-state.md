---
name: Foundation state persistence
description: userFootings must be in AppState/indexReducer, not local useState in FoundationDesignPanel
---

**Rule:** userFootings (Record<colId, {B,L,H}>) belongs in AppState (indexReducer.ts), not as local useState in FoundationDesignPanel.

**Why:** FoundationDesignPanel unmounts on tab switch, losing all manually-set footing dimensions. Storing in global state preserves them across tab switches and project saves.

**How to apply:**
- AppState has `userFootings: Record<string, { B: number; L: number; H: number }>`
- Action: `SET_USER_FOOTINGS` (non-undoable)
- FoundationDesignPanel accepts optional `userFootings` + `onUserFootingsChange` props; falls back to local state if not provided
- localStorage backup via debounced useEffect (key: 'civil_user_footings')
- DesignTabPanel passes state.userFootings + dispatch(SET_USER_FOOTINGS) to FoundationDesignPanel
