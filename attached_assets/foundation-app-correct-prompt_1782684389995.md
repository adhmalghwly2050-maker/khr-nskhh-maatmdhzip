# Foundation App — Correct Comparison: Latest vs untitled(1)

## Summary

**Latest version** = `اخر_نسخه_معتمده` (306 source files) — this is the NEWER version  
**Old version** = `untitled(1)` (292 source files) — this is the OLDER baseline

The latest version is **ahead** of the old version. It has 14 extra files and improved engines.
The task is to fix **bugs and incomplete features** that still exist in the latest version.

---

## What the Latest Version Added (vs old)

| File | What's New |
|------|-----------|
| `src/pages/panels/AnalysisTabPanel.tsx` (1457 ln) | Analysis tab extracted to a dedicated panel |
| `src/pages/panels/DesignTabPanel.tsx` (635 ln) | Design tab extracted to a dedicated panel |
| `src/pages/panels/SlabsInputPanel.tsx` (2100 ln) | Slabs input extracted to a dedicated panel |
| `src/stores/analysisStore.ts` | Zustand store for analysis state |
| `src/stores/modelStore.ts` | Zustand store for model state |
| `src/stores/uiStore.ts` | Zustand store for UI state |
| `src/stores/index.ts` | Barrel export for all stores |
| `src/lib/beamEndReleases.ts` | Beam end release logic |
| `src/lib/slabGeometryHelpers.ts` | Slab geometry utilities |
| `src/components/FoundationDrawingsWorkspace.tsx` | Unified drawings workspace (merges Export + Panel) |
| `src/__tests__/*.test.ts` | Unit tests (3 files) |

### Key engine improvements in latest:
- **`footingSizingEngine.ts`** (+98 lines): Added 4th sizing option "Excel Direct Method" (`qna = qall − γavg × Df`) and fixed net bearing capacity formula
- **`isolatedFootingDesignEngine.ts`** (+39 lines): Added ACI 318 §13.3.3.3 band reinforcement for rectangular footings
- **`IsolatedFootingVisualizer.tsx`** (+116 lines): Real bar spacing, blinding concrete, pedestal dowels in drawings
- **`StrapFootingAnalysisPanel.tsx`** (+48 lines): Fixed duplicate ID bug; improved add/delete UI
- **`FoundationDesignPanel.tsx`** (+31 lines): Split axial load into Dead Load + Live Load (P_DL + P_LL) with correct `Pu = 1.2DL + 1.6LL`
- **`indexReducer.ts`** (+94 lines): Added MOVE_SLAB, MOVE_BEAM, MOVE_COLUMN, BULK_UPDATE_SLABS, SET_BEAM_ENDPOINT_COORDS actions
- **`Index.tsx`** (−3686 lines): Large sections extracted into the 3 new panel files above

---

## Remaining Bugs & Missing Features (Still in Latest Version)

### 🔴 BUG 1 — Isolated footing dimensions lost when switching tabs (CRITICAL)

**Root cause:** `userFootings` (Record of column → {B, L, H}) lives as **local `useState`** inside `FoundationDesignPanel.tsx` (line 292). It is NOT in global `AppState` / `indexReducer`. When the user switches to another tab, the component unmounts and all footing dimensions reset.

**Proof:** Search `indexReducer.ts` for `userFootings` → zero results.

**Fix:**
1. Add to `AppState` in `indexReducer.ts`:
   ```ts
   userFootings: Record<string, { B: number; L: number; H: number }>;
   ```
2. Set default in `initialState`:
   ```ts
   userFootings: {},
   ```
3. Add reducer action:
   ```ts
   | { type: 'SET_USER_FOOTINGS'; footings: Record<string, { B: number; L: number; H: number }> }
   ```
4. Add case in reducer:
   ```ts
   case 'SET_USER_FOOTINGS':
     return { ...state, userFootings: action.footings };
   ```
5. In `FoundationDesignPanel.tsx`, replace `useState` for `userFootings` with a prop:
   ```ts
   userFootings?: Record<string, { B: number; L: number; H: number }>;
   onUserFootingsChange?: (f: Record<string, { B: number; L: number; H: number }>) => void;
   ```
6. Pass from `DesignTabPanel.tsx` → `FoundationDesignPanel`:
   ```tsx
   userFootings={state.userFootings}
   onUserFootingsChange={(f) => dispatch({ type: 'SET_USER_FOOTINGS', footings: f })}
   ```
7. Also persist the interactive footing inputs (B, L, H, Cx, Cy for the active single footing view). Add to state:
   ```ts
   activeFootingInput: { B: number; L: number; H: number; Cx: number; Cy: number; P: number; Mx: number; My: number };
   ```
   Default: `{ B: 1800, L: 1800, H: 500, Cx: 400, Cy: 400, P: 500, Mx: 0, My: 0 }`

---

### 🔴 BUG 2 — Auto-sizing can return qmax > qall without warning

**Root cause:** In `footingSizingEngine.ts`, the iteration loop can exit when `maxLength` / `maxWidth` / `maxThickness` is reached before finding a valid solution. The returned `SizingResultOption` has no `isFeasible` flag.

**Fix:**
1. Add `isFeasible: boolean` and `warningAr?: string` to `SizingResultOption` interface.
2. After each `solveLevel()` call, add a gate:
   ```ts
   const isFeasible = finalAnalysis.soilPressure.qmax <= qall
     && finalAnalysis.criticalSections.punching_ok
     && finalAnalysis.criticalSections.wideShearX_ok
     && finalAnalysis.criticalSections.wideShearY_ok;
   ```
3. Return `isFeasible` and `warningAr: isFeasible ? undefined : \`الأبعاد ${B}×${L}×${H} مم تعطي qu=${qmax.toFixed(0)} > qall=${qall}\``
4. In `FoundationDesignPanel.tsx`, show a **red warning badge** under each sizing card when `!isFeasible`.

---

### 🔴 BUG 3 — Combined Footing: cannot define footing with more than 2 columns

**Current state:** `CombinedFootingAnalysisPanel.tsx` has two hardcoded dropdown selectors (col1, col2). The underlying `combinedFootingEngine.ts` already supports N columns via `columns: CombinedColumnInput[]`, but the UI limits to 2.

**Fix:**
1. Replace the two static dropdowns with a **dynamic list** of column rows.
2. Each row: select column ID (from `columns` filtered by `fdnAssignments[id] === 'combined'`), input `x` position (mm from footing left edge), `cx`, `cy`, `PDead`, `PLive`.
3. Add an "+ إضافة عمود" button (min 2 columns, no max).
4. Add a "− حذف" button per row (minimum 2 remain).
5. Pass the full array to `analyzeStrapFooting()`.

---

### 🔴 BUG 4 — Combined Footing: no edge/corner column designation

**Current state:** All columns assumed "interior" for punching shear (`bo` = full perimeter). Edge and corner columns require reduced `bo`.

**Fix:**
1. Add `position: 'interior' | 'edge' | 'corner'` to `CombinedColumnInput` in `combinedFootingEngine.ts`.
2. In `calcPunchingBo()` inside the engine, apply:
   - interior: `bo = 2(cx+d) + 2(cy+d)`
   - edge: `bo = 2(cx+d) + (cy+d)` (one side open)
   - corner: `bo = (cx+d) + (cy+d)` (two sides open)
3. Show a 3-way toggle (`داخلي / حدودي / ركني`) per column row in the UI.

---

### 🔴 BUG 5 — Combined & Strap Footing tabs show ALL model columns instead of filtered

**Current state:** Column selectors in `CombinedFootingAnalysisPanel` and `StrapFootingAnalysisPanel` iterate over all `columns` prop without filtering by `fdnAssignments`.

**Fix:**
- Combined footing: `columns.filter(c => fdnAssignments?.[c.id] === 'combined')`
- Strap footing: `columns.filter(c => fdnAssignments?.[c.id] === 'strap')`
- If filtered list is empty, show message:
  ```
  لا توجد أعمدة معرّفة كـ [مشتركة/ميدة ربط].
  يرجى تعيين الأعمدة من تبويب القواعد المنفصلة أولاً.
  ```

---

### 🔴 BUG 6 — Strap Footing: connects only 2 columns in 1 direction

**Current state:** `strapFootingEngine.ts` supports exactly 1 exterior + 1 interior column in one axis. No multi-column or multi-direction support.

**Fix:**
1. Add `direction: 'X' | 'Y'` field to `StrapFootingInput`. Default `'X'`.
2. Add a direction toggle (X / Y) in the panel UI so user can define straps along either axis.
3. For connecting more than 2 columns: allow the user to chain multiple strap footings (each with its own ext + int pair), which is already supported by the "Add ميدة" button — just ensure it's clearly communicated in the UI.
4. For true multi-column in one strap (3+ columns): extend `StrapFootingInput` to accept an array of intermediate columns between ext and int, computing shear/moment diagrams by superposition.

---

### 🟡 ISSUE 7 — No auto-save / debounced persist on footing changes

After BUG 1 fix, add a `useEffect` in the component that dispatches `SET_USER_FOOTINGS` after any change, **and** writes to `localStorage` via `indexedDbStore.ts` as a backup:

```ts
useEffect(() => {
  const timer = setTimeout(() => {
    localStorage.setItem('civil_user_footings', JSON.stringify(userFootings));
  }, 800);
  return () => clearTimeout(timer);
}, [userFootings]);
```

On mount, restore from `localStorage` if `state.userFootings` is empty:
```ts
useEffect(() => {
  if (Object.keys(state.userFootings).length === 0) {
    const saved = localStorage.getItem('civil_user_footings');
    if (saved) dispatch({ type: 'SET_USER_FOOTINGS', footings: JSON.parse(saved) });
  }
}, []);
```

---

## Implementation Order

| Priority | Issue | Impact |
|----------|-------|--------|
| 1 🔴 | BUG 1 — userFootings persistence | Eliminates repeated work |
| 2 🔴 | BUG 2 — Auto-sizing qmax guard | Prevents wrong designs |
| 3 🔴 | BUG 3 — Combined footing N columns | Core feature |
| 4 🔴 | BUG 4 — Edge/corner column designation | Correctness |
| 5 🔴 | BUG 5 — Column filtering | UX clarity |
| 6 🔴 | BUG 6 — Strap footing direction | Feature completeness |
| 7 🟡 | ISSUE 7 — Auto-save | Data safety |

---

## Technical Constraints

- Framework: React + TypeScript + shadcn/ui + Tailwind CSS
- State: `useReducer` via `indexReducer.ts` (do NOT break existing actions)
- New state fields must have defaults in `initialState` and be handled in `LOAD_PROJECT`
- All new UI labels in **Arabic** (RTL)
- Engineering: ACI 318-19
- File encoding: UTF-8, 2-space indentation

## Validation Checklist

- [ ] Define B=2000, L=2400, H=600 for column C1 → switch to Analysis tab → return → dims preserved
- [ ] Save project → refresh page → reload project → all footing dims restored
- [ ] Auto-sizing: result where qmax > qall shows red warning badge
- [ ] Combined footing: can add 3 or more columns to one footing
- [ ] Combined footing: can set column as 'edge' or 'corner'
- [ ] Combined footing tab: only shows columns with fdnAssignment === 'combined'
- [ ] Strap footing tab: only shows columns with fdnAssignment === 'strap'
- [ ] Strap footing: direction toggle X/Y works correctly

---

## Additional Bugs — Drawings & Export Tab (`FoundationDrawingsExportPanel.tsx` + `FoundationDrawingsPanel.tsx`)

---

### 🔴 BUG 8 — Strap footings appear in the plan even when none are defined (phantom default)

**Root cause:** In `FoundationDrawingsExportPanel.tsx` around line 498, `strapFootingsList` is a `useMemo` that **falls back to hardcoded default templates** (`ST-01 Nilson Benchmark`, `ST-02 Stepped Level`) when `foundationDb` has no strap entries. These phantom footings are then rendered in the main layout plan SVG.

The same problem exists for `combinedFootingsList` (line 413) which falls back to `CF-1` and `CF-2` default templates.

**Fix:**
1. Replace the fallback defaults with **empty arrays**:
   ```ts
   // strapFootingsList
   if (fromDb.length > 0) { return fromDb.map(...); }
   return []; // ← was: return [hardcodedTemplate1, hardcodedTemplate2]

   // combinedFootingsList
   if (fromDb.length > 0) { return fromDb.map(...); }
   return []; // ← was: return [CF-1, CF-2]
   ```
2. In the layout plan SVG rendering block (`<!-- 4B. STRAP FOOTING SYSTEMS -->`), guard with:
   ```ts
   ${strapFootingsList.length > 0 && showFootings ? `<g>...</g>` : ''}
   ```
3. In the strap-details and combined-details sub-tabs, if the list is empty, render a placeholder message instead of forcing a rendering:
   ```tsx
   {strapFootingsList.length === 0 ? (
     <div className="text-center text-muted-foreground py-8 text-sm">
       لا توجد ميدات ربط معرّفة في المشروع. يرجى تعريفها أولاً من تبويب ميدات الربط.
     </div>
   ) : ( /* existing rendering */ )}
   ```

---

### 🔴 BUG 9 — Main plan view uses different X and Y scales (non-uniform scaling distorts footing shapes)

**Root cause:** In `FoundationDrawingsExportPanel.tsx`, `mapX` and `mapY` are defined as:
```ts
const mapX = (xMm) => 55 + ((xMm - minX) / (maxX - minX)) * (viewWidth - 110);
const mapY = (yMm) => viewHeight - 55 - ((yMm - minY) / (maxY - minY)) * (viewHeight - 110);
```
`viewWidth = 720` and `viewHeight = 500`. Since `maxX - minX ≠ maxY - minY` in general, the X scale ≠ Y scale. A footing that is `2000 × 2000` mm (square) will appear as a rectangle in the drawing because 1 mm maps to a different pixel count in X vs Y.

**Fix — use a single uniform scale (like `FoundationDrawingsPanel.tsx` does correctly):**
```ts
const drawingW = viewWidth - 110;
const drawingH = viewHeight - 110;
const rangeX = planBounds.maxX - planBounds.minX || 1;
const rangeY = planBounds.maxY - planBounds.minY || 1;
// Uniform scale: fit the larger dimension
const scaleUniform = Math.min(drawingW / rangeX, drawingH / rangeY);

// Compute offsets to center the drawing
const offsetX = 55 + (drawingW - rangeX * scaleUniform) / 2;
const offsetY = 55 + (drawingH - rangeY * scaleUniform) / 2;

const mapX = (xMm: number) => offsetX + (xMm - planBounds.minX) * scaleUniform;
const mapY = (yMm: number) => (viewHeight - offsetY) - (yMm - planBounds.minY) * scaleUniform;
```
Apply these updated `mapX`/`mapY` everywhere they are called in the SVG rendering.

Also fix the **footing width/height rendering** (lines ~1357–1375) which currently does:
```ts
const fW = (f.B / rx) * (width - 110);  // ← wrong: rx is the X range, not a universal scale
const fH = (f.L / ry) * (height - 110); // ← wrong: ry is the Y range
```
Replace with:
```ts
const fW = f.B * scaleUniform;
const fH = f.L * scaleUniform;
```

---

### 🔴 BUG 10 — Strap footings in main plan drawn with hardcoded pixel sizes, not real dimensions

**Root cause:** The strap footing rendering block in the main layout plan SVG uses **fixed pixel values** regardless of actual dimensions:
```ts
const extW = 55;  // ← hardcoded, ignores actual ext_B/ext_L
const extH = 95;  // ← hardcoded
const intW = 75;  // ← hardcoded, ignores actual int_B/int_L
const intH = 105; // ← hardcoded
const extX = 130 + idx * 280; // ← ignores actual column position on grid
```

**Fix:** Resolve the actual column positions from `groundCols` and apply `scaleUniform`:
```ts
strapFootingsList.map((st) => {
  // Find actual column coordinates from model
  const extCol = groundCols.find(c => c.id === st.ext_col?.id) ??
                 groundCols.find(c => c.id === st.ext_col?.name);
  const intCol = groundCols.find(c => c.id === st.int_col?.id) ??
                 groundCols.find(c => c.id === st.int_col?.name);

  // Fall back to footing-relative layout if columns not found
  const extCx = extCol ? extCol.x * unitScale : (st.ext_col?.cx ?? 400);
  const extCy = extCol ? extCol.y * unitScale : (st.ext_col?.cy ?? 400);
  const intCx = intCol ? intCol.x * unitScale : (extCx + st.S);
  const intCy = intCol ? intCol.y * unitScale : extCy;

  // Real pixel dimensions
  const extW_px = st.ext_B * scaleUniform;
  const extH_px = st.ext_L * scaleUniform;
  const intW_px = st.int_B * scaleUniform;
  const intH_px = st.int_L * scaleUniform;

  const extX_px = mapX(extCx) - extW_px / 2;
  const extY_px = mapY(extCy) - extH_px / 2;
  const intX_px = mapX(intCx) - intW_px / 2;
  const intY_px = mapY(intCy) - intH_px / 2;

  // Strap beam connecting line (simplified)
  const beamW_px = st.beam_b * scaleUniform;
  const beamLen_px = Math.hypot(intX_px - extX_px, intY_px - extY_px);

  return `
    <rect x="${extX_px}" y="${extY_px}" width="${extW_px}" height="${extH_px}" ... />
    <rect x="${intX_px}" y="${intY_px}" width="${intW_px}" height="${intH_px}" ... />
    <!-- strap beam as a narrow rectangle between centroids -->
    ...
  `;
})
```

---

### 🔴 BUG 11 — No collision/overlap detection between different foundation types

**Current state:** The code in `FoundationDrawingsPanel.tsx` only checks for overlap among isolated footings (`overlappingColumnIds`). There is no check between:
- Isolated vs Combined footing
- Isolated vs Strap footing
- Isolated vs Strip footing
- Combined vs Strap footing
- Any combination of different types

**Fix — implement a universal AABB (axis-aligned bounding box) overlap check:**

Create a utility function `detectAllFoundationOverlaps()`:
```ts
interface FootingAABB {
  id: string;
  type: 'isolated' | 'strip' | 'combined' | 'strap';
  minX: number; maxX: number;
  minY: number; maxY: number;
}

function aabbOverlap(a: FootingAABB, b: FootingAABB): boolean {
  return a.minX < b.maxX && a.maxX > b.minX &&
         a.minY < b.maxY && a.maxY > b.minY;
}

function detectAllFoundationOverlaps(
  isolatedFootings: DXFIsolatedFooting[],
  stripFootings: DXFStripFooting[],
  combinedFootings: CombinedFootingItem[],
  strapFootings: StrapFootingItem[]
): Set<string> {
  const boxes: FootingAABB[] = [
    ...isolatedFootings.map(f => ({
      id: f.id, type: 'isolated' as const,
      minX: f.x - f.B/2, maxX: f.x + f.B/2,
      minY: f.y - f.L/2, maxY: f.y + f.L/2
    })),
    // add strip, combined, strap bounding boxes...
  ];
  const overlapping = new Set<string>();
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      if (aabbOverlap(boxes[i], boxes[j])) {
        overlapping.add(boxes[i].id);
        overlapping.add(boxes[j].id);
      }
    }
  }
  return overlapping;
}
```

Then in the plan SVG rendering:
- Highlight overlapping footings with a **red dashed border** and **red fill** 
- Show a warning badge below the plan: `⚠️ تم اكتشاف ${n} تداخل بين الأساسات`
- List the conflicting pairs: e.g., `F1 (منفصلة) ↔ CF-1 (مشتركة)`

---

### 🔴 BUG 12 — Cross-sections in export tab are generic/standard, not reflecting real footing dimensions

**Root cause:** In `FoundationDrawingsExportPanel.tsx`, cross-section SVGs for isolated footings (S-301 sheet), combined footings (S-303), and strap footings (S-304) use **fixed pixel positions** for all elements (footing body, column stub, soil layers, rebar) regardless of the actual `B`, `L`, `H`, `Cx`, `Cy` values of the selected footing.

For example (isolated footing section ~line 1594):
```html
<rect x="50" y="25" width="180" height="160" ... />   <!-- ← fixed width/height, not from B×H -->
<rect x="110" y="75" width="60" height="60" ... />    <!-- ← fixed column size, not from Cx×Cy -->
```

**Fix — compute all section geometry from real dimensions:**

Define a drawing scale for the cross-section SVG (fit to viewBox):
```ts
const svgW = 280, svgH = 230;
const margin = 30;
// Scale: fit B (or L for the other section) into svgW
const secScaleH = (svgW - 2 * margin) / (f.B || 1800); // px per mm
const secScaleV = (svgH * 0.55) / (f.H || 500);        // px per mm (footing height gets 55% of SVG)
// Use same scale for both: pick the smaller
const secScale = Math.min(secScaleH, secScaleV);

// Footing body
const ftW = f.B * secScale;
const ftH = f.H * secScale;
const ftX = (svgW - ftW) / 2;
const ftY = svgH - margin - ftH;

// Column stub
const colW = f.colCx * secScale;
const colStubH = Math.min(60 * secScale, svgH * 0.3);
const colX = (svgW - colW) / 2;
const colY = ftY - colStubH;

// Soil above footing
const soilH = f.soilCoverDepth * 1000 * secScale;
const soilY = ftY - soilH;

// Blinding concrete (75mm)
const blindH = 75 * secScale;
const blindY = ftY + ftH;
```

Apply the same real-dimension approach to:
- Strip footing cross-section (B × H with actual proportions)
- Combined footing longitudinal section (L × H, column positions at real `x` offsets)
- Strap footing section (ext footing B×H, int footing B×H, beam b×h at correct proportions)

---

### 🔴 BUG 13 — Strip footing plan view in `StripFootingAnalysisPanel.tsx` is schematic, not real

**Root cause:** The SVG in `StripFootingAnalysisPanel.tsx` (line ~2763) uses `preserveAspectRatio="none"` which distorts the drawing. It shows a side elevation schematic with `defaultH = 90` fixed pixels regardless of actual `H`. There is no true plan (top-down) view showing B × L with real proportions.

**Fix:**
1. Remove `preserveAspectRatio="none"` — change to `preserveAspectRatio="xMidYMid meet"`.
2. Compute a uniform scale:
   ```ts
   const viewW = 1000, viewH = 240;
   const drawScale = Math.min((viewW - 80) / L, (viewH - 60) / (B / 1000)) ; // L in meters, B in mm→m
   ```
   Wait — the side elevation (longitudinal) is correct in concept, just the height is wrong. Fix the height mapping:
   ```ts
   const H_px = (H / 1000) * drawScale; // map H_mm to pixels using same scale as L
   const B_px = (B / 1000) * drawScale; // optional: show in separate plan view
   ```
3. Add a separate **plan view tab** (top-down) showing the footing width `B` vs total length `L`, with column positions marked along the length axis.

---

### 🔴 BUG 14 — Combined footing plan view in `CombinedFootingAnalysisPanel.tsx` is schematic

**Root cause:** The combined footing SVG plan and sections (in the export panel S-303 sheet) use fixed pixel positions:
```html
<rect x="35" y="45" width="210" height="130" ... />  <!-- always 210×130 px regardless of L×B -->
<rect x="52" y="90" width="24" height="40" ... />    <!-- always 24×40 px regardless of Cx×Cy -->
```
Column positions are hardcoded to `x=52` and `x=200`, not at their actual `x` coordinates along the footing.

**Fix — scale to real dimensions (same approach as BUG 12):**
```ts
const viewW = 280, viewH = 230, margin = 20;
const planScale = Math.min(
  (viewW - 2*margin) / (item.L || 5000),   // fit L into width
  (viewH * 0.5) / (Math.max(item.B1, item.B2) || 2000) // fit max width into height
);

const ftLeft = margin;
const ftRight = margin + item.L * planScale;
const ftTop = (viewH - Math.max(item.B1, item.B2) * planScale) / 2;
const ftBottom = ftTop + item.B1 * planScale; // for rectangular: B1=B2

// Each column at real x position
item.columns.forEach(col => {
  const colX = margin + col.x * planScale - (col.cx * planScale) / 2;
  const colY = (viewH - col.cy * planScale) / 2;
  const colW = col.cx * planScale;
  const colH = col.cy * planScale;
  // render rect at colX, colY, colW, colH
});
```

---

## Updated Implementation Order

| Priority | Bug/Issue | Component |
|----------|-----------|-----------|
| 1 🔴 | BUG 1 — userFootings state persistence | `indexReducer.ts` + `FoundationDesignPanel` |
| 2 🔴 | BUG 8 — Phantom strap/combined defaults in drawings | `FoundationDrawingsExportPanel.tsx` |
| 3 🔴 | BUG 9 — Non-uniform X/Y scale in plan view | `FoundationDrawingsExportPanel.tsx` |
| 4 🔴 | BUG 10 — Strap footings drawn with hardcoded sizes | `FoundationDrawingsExportPanel.tsx` |
| 5 🔴 | BUG 11 — No cross-type overlap detection | `FoundationDrawingsExportPanel.tsx` |
| 6 🔴 | BUG 12 — Generic cross-sections not reflecting real dims | `FoundationDrawingsExportPanel.tsx` |
| 7 🔴 | BUG 13 — Strip footing plan distorted / schematic | `StripFootingAnalysisPanel.tsx` |
| 8 🔴 | BUG 14 — Combined footing plan is schematic | `FoundationDrawingsExportPanel.tsx` |
| 9 🔴 | BUG 2 — Auto-sizing qmax > qall no warning | `footingSizingEngine.ts` |
| 10 🔴 | BUG 3 — Combined footing limited to 2 columns | `CombinedFootingAnalysisPanel.tsx` |
| 11 🔴 | BUG 4 — No edge/corner column in combined | `combinedFootingEngine.ts` + UI |
| 12 🔴 | BUG 5 — Column filtering in combined/strap tabs | Both panels |
| 13 🔴 | BUG 6 — Strap footing direction X/Y | `strapFootingEngine.ts` + UI |
| 14 🟡 | ISSUE 7 — Auto-save footings to localStorage | `FoundationDesignPanel.tsx` |

---

## Updated Validation Checklist

- [ ] No strap footings defined → layout plan shows NO strap footings
- [ ] No combined footings defined → layout plan shows NO combined footings  
- [ ] 2000×3000 mm footing appears as a 2:3 rectangle (not distorted) in plan view
- [ ] Square footing (2000×2000) appears perfectly square in plan
- [ ] Strap footing in plan is positioned at actual column coordinates from model
- [ ] Strap footing plan dimensions match ext_B, ext_L, int_B, int_L values
- [ ] Overlapping isolated + combined footing → both highlighted red with warning
- [ ] Cross-section SVG: footing width proportional to B, height proportional to H
- [ ] Strip footing side elevation: height proportional to H (not fixed 90px)
- [ ] Combined footing plan: columns at correct x positions along footing length
- [ ] All previous checklist items still pass
