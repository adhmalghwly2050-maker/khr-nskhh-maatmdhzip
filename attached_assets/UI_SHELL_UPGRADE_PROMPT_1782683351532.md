# UI Shell Upgrade — Integrate StructuralMasterNav Design System

## Project Overview

You are working on **"Structural Master Pro"** — a React + TypeScript (Vite + Capacitor) structural engineering app. The current UI uses a basic `AppHeader.tsx` (36 lines) and `BottomNav.tsx` (40 lines) with minimal styling. 

A new professional UI shell has been designed in `StructuralMasterNav.jsx` (provided below). Your task is to **extract and integrate its visual design system** into the existing app without touching any business logic, calculation engines, or analysis components.

---

## The Design File

The file `StructuralMasterNav.jsx` contains a complete self-contained UI shell with:

- **Color palette** (`C` object): deep navy `#0F1E3C`, amber accent `#F59E0B`, teal `#0EA5E9`, clean backgrounds
- **Sidebar** (`Sidebar` component): collapsible left-rail nav (220px expanded / 60px collapsed) with section groups, sub-items, color-coded active states, badges, right-click context menu
- **Header** (`Header` component): 52px top bar with sidebar toggle, section icon + title, "Run Analysis" button, notification/search/avatar icons
- **StatusBar** (`StatusBar` component): thin info bar showing live counts (columns, beams, slabs), analysis status, warnings count, ACI standard tag
- **Breadcrumb** (`Breadcrumb` component): path trail showing current section > sub-item
- **SubNavChips** (`SubNavChips` component): horizontal scrollable pill chips for sub-navigation (replaces the current `TabsList` horizontal tab bar)
- **BottomNav** (`BottomNav` component): mobile-only fixed bottom navigation with 5 items and color indicator dots
- **NAV structure**: full navigation tree matching the app's existing sections

The `ContentArea` component in that file is a **demo placeholder** — do NOT use it. All existing tab content in `Index.tsx` must be preserved exactly.

---

## Current App Navigation Structure

The app currently uses:
- `mainTab: MainTab` state (type: `'reports' | 'inputs' | 'modeling' | 'projects' | 'solver' | 'foundations'`) to switch between major sections
- `activeTab` in the reducer to switch between sub-tabs within each section
- `<BottomNav>` for mobile section switching (currently in `src/components/BottomNav.tsx`)
- `<AppHeader>` for the top bar (currently in `src/components/AppHeader.tsx`)
- `<Tabs>` from shadcn/ui for sub-navigation chips/tabs within each section
- `Index.tsx` renders everything inside a single component

The existing sub-tab IDs that must continue to work:

**reports:** `design`, `results`, `export`  
**inputs:** `input`, `slabs`, `loads-input`, `building`, `auto-design`, `ribbed`, `support-manager`  
**modeling:** `modeler`, `view`, `analysis`, `slabs-main`, `beam-loads`, `load-compare`, `fem`, `etabs`, `etabs-full`, `etabs-edb`, `etabs-analysis`, `ai-assistant`, `generative`  
**solver:** `solver`, `beam-design`, `col-design`, `slab-design`, `design-comparison`, `boq`, `takeoff`, `ribbed-drawings`, `advanced`  
**foundations:** `foundation`, `foundation-drawings`, `strip-footing`, `foundation-group`, `foundation-settlement`, `foundation-data-model`  
**projects:** `projects`

---

## What To Build

### Step 1 — Extract the Design System into a CSS/Token file

Create `src/styles/design-tokens.css` with CSS custom properties derived from the `C` color palette:

```css
:root {
  --color-navy: #0F1E3C;
  --color-navy-mid: #1A3060;
  --color-navy-light: #243D73;
  --color-amber: #F59E0B;
  --color-amber-dim: #D97706;
  --color-teal: #0EA5E9;
  --color-bg: #F4F6FA;
  --color-surface: #FFFFFF;
  --color-border: #DDE3EF;
  --color-border-dark: #C5CEDF;
  --color-text: #0F1E3C;
  --color-text-mid: #4A5578;
  --color-text-light: #8492B0;
  --color-success: #16A34A;
  --color-warn: #D97706;
  --color-danger: #DC2626;
  --sidebar-width: 220px;
  --sidebar-width-collapsed: 60px;
  --header-height: 52px;
  --statusbar-height: 30px;
  --nav-height: 62px;
}
```

Import this file in `src/main.tsx` (or `src/index.css`).

---

### Step 2 — Rewrite `src/components/AppHeader.tsx`

Replace it entirely with a TypeScript version of the `Header` component from the design file. Requirements:

```typescript
interface AppHeaderProps {
  section?: { id: string; label: string; icon: string; color: string } | null;
  sub?: { id: string; label: string; icon: string } | null;
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  onRunAnalysis?: () => void;
  analyzed?: boolean;
  warnings?: number;
}
```

- Logo strip: amber gradient circle with HardHat icon + "Structural" / "Master Pro" text (hidden when sidebar is collapsed)
- Sidebar toggle button (hamburger icon, 34×34px, rounded-lg with border)
- Section icon badge (colored circle with icon) + title/subtitle
- Right side: "تشغيل التحليل" button (navy bg), bell icon button, search icon button, avatar circle "م.أ"
- Use lucide-react icons: `HardHat`, `Bell`, `Search`, `Menu`, `Play`
- Style with inline styles matching the design file's `Header` component (not Tailwind classes, to avoid conflicts)

---

### Step 3 — Create `src/components/StatusBar.tsx`

New component derived from `StatusBar` in the design file:

```typescript
interface StatusBarProps {
  columnsCount: number;
  beamsCount: number;
  slabsCount: number;
  analyzed: boolean;
  warningsCount?: number;
}
```

- Thin bar (30px height) with `background: #EEF1F8`, `border-bottom: 1px solid var(--color-border)`
- Shows: columns count (navy), beams count (teal), slabs count (purple), ✓ analyzed / not analyzed, warnings badge
- Right side: "ACI 318-19" label in light text
- Use inline styles, RTL layout

---

### Step 4 — Create `src/components/AppSidebar.tsx`

New component derived from `Sidebar` in the design file. This is **desktop-only** (hidden on mobile).

The `NAV` structure must map to the existing `mainTab` + `activeTab` system:

```typescript
interface NavSection {
  id: string;           // maps to mainTab value
  label: string;        // Arabic label
  icon: string;         // SVG path string
  color: string;        // accent color
  subs: NavSubItem[] | null;
}

interface NavSubItem {
  id: string;           // maps to activeTab value
  label: string;
  icon: string;
  badge?: string | null;
}

interface AppSidebarProps {
  mainTab: string;
  activeTab: string;
  collapsed: boolean;
  onNavigate: (sectionId: string, subId: string | null) => void;
}
```

Use this exact NAV structure (matching `StructuralMasterNav.jsx` but with corrected IDs):

```javascript
const NAV = [
  {
    id: 'projects',
    label: 'المشاريع',
    icon: 'M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z',
    color: '#4A5578',
    subs: null,
  },
  {
    id: 'inputs',
    label: 'المدخلات',
    icon: 'M12 20h9 M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z',
    color: '#7C3AED',
    subs: [
      { id: 'input',          label: 'المواد والأقسام',       badge: null },
      { id: 'loads-input',    label: 'الأحمال',               badge: null },
      { id: 'ribbed',         label: 'بلاطات هوردي',           badge: 'جديد' },
      { id: 'auto-design',    label: 'تصميم تلقائي',           badge: null },
      { id: 'building',       label: 'مبنى متعدد الطوابق',      badge: null },
    ],
  },
  {
    id: 'modeling',
    label: 'النمذجة',
    icon: 'M2 12L12 2l10 10M5 9v11h14V9',
    color: '#0EA5E9',
    subs: [
      { id: 'modeler',         label: 'رسم النموذج',            badge: null },
      { id: 'view',            label: 'العرض ثلاثي الأبعاد',    badge: null },
      { id: 'slabs-main',      label: 'الجسور والأعمدة',         badge: null },
      { id: 'support-manager', label: 'المساند والركائز',        badge: null },
      { id: 'ai-assistant',    label: 'المساعد الذكي',           badge: 'AI' },
    ],
  },
  {
    id: 'solver',
    label: 'التصميم',
    icon: 'M12 2L2 7l10 5 10-5-10-5 M2 17l10 5 10-5 M2 12l10 5 10-5',
    color: '#1D4ED8',
    subs: [
      { id: 'analysis',        label: 'التحليل الرئيسي',        badge: null },
      { id: 'beam-design',     label: 'تصميم الجسور',           badge: null },
      { id: 'col-design',      label: 'تصميم الأعمدة',          badge: null },
      { id: 'slab-design',     label: 'تصميم البلاطات',          badge: null },
      { id: 'etabs',           label: 'استيراد ETABS',           badge: null },
      { id: 'boq',             label: 'جدول الكميات',            badge: null },
    ],
  },
  {
    id: 'foundations',
    label: 'الأساسات',
    icon: 'M3 21h18 M5 21V10 M19 21V10 M8 21v-5h8v5 M12 3L2 10h20L12 3',
    color: '#D97706',
    subs: [
      { id: 'foundation',          label: 'قواعد منفردة',          badge: null },
      { id: 'strip-footing',       label: 'أساسات شريطية',          badge: null },
      { id: 'foundation-settlement',label: 'حسابات الهبوط',          badge: null },
      { id: 'foundation-group',    label: 'تصنيف الأساسات',          badge: null },
      { id: 'foundation-drawings', label: 'الرسومات التنفيذية',      badge: null },
    ],
  },
  {
    id: 'reports',
    label: 'التقارير',
    icon: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4 M7 10l5 5 5-5 M12 15V3',
    color: '#BE185D',
    subs: [
      { id: 'export',          label: 'تصدير PDF/DXF',          badge: null },
      { id: 'design',          label: 'التقرير الإنشائي',         badge: null },
      { id: 'results',         label: 'النتائج التفصيلية',        badge: null },
    ],
  },
];
```

Sidebar behavior:
- Expanded (220px): shows icon + label + chevron for sections with subs
- Collapsed (60px): shows icon only with tooltip via `title` attribute
- Active section: `background: rgba(255,255,255,0.10)`, right border `3px solid sectionColor`
- Active sub-item: gradient background `${sectionColor}22 → ${sectionColor}10`, right border `2px solid sectionColor`
- Sub items expand/collapse on section click with smooth height transition
- Bottom "الإعدادات" button when not collapsed
- Use inline styles (not Tailwind) to match the design file exactly

---

### Step 5 — Rewrite `src/components/BottomNav.tsx`

Replace with TypeScript version of `BottomNav` from design file. Requirements:

```typescript
export type MainTab = 'reports' | 'inputs' | 'modeling' | 'projects' | 'solver' | 'foundations';

interface BottomNavProps {
  activeTab: MainTab;
  onTabChange: (tab: MainTab) => void;
}
```

Mobile items (5): المشاريع, المدخلات, النمذجة, التصميم, الأساسات  
- Fixed bottom, height 62px, navy background
- Active indicator: colored top bar (3px, rounded bottom, positioned above icon)
- Use inline SVG paths from the `icons` object in the design file
- Color per section from NAV structure above

---

### Step 6 — Create `src/components/Breadcrumb.tsx`

New component:

```typescript
interface BreadcrumbProps {
  sectionLabel: string;
  sectionColor: string;
  subLabel?: string | null;
}
```

Thin bar (32px), light gray background `#F4F6FA`, border-bottom.  
Shows: "Structural Master" → SectionLabel (colored) → SubLabel (dark, bold)  
Chevron separator between items. Font size 11px. RTL.

---

### Step 7 — Wire everything into `src/pages/Index.tsx`

**Do NOT rewrite Index.tsx.** Apply these surgical changes only:

**7a. Add new state** (near existing `mainTab` state, around line 309):
```typescript
const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false);
const isMobile = /* keep existing mobile detection logic or add: */ 
  typeof window !== 'undefined' && window.innerWidth < 768;
```

**7b. Update imports** — add:
```typescript
import AppSidebar from "@/components/AppSidebar";
import StatusBar from "@/components/StatusBar";
import Breadcrumb from "@/components/Breadcrumb";
```

**7c. Replace the `<AppHeader>` usage** with the new props signature:
```tsx
<AppHeader
  section={NAV.find(s => s.id === mainTab) ?? null}
  sub={/* find active sub from NAV */}
  sidebarCollapsed={sidebarCollapsed}
  onToggleSidebar={() => setSidebarCollapsed(p => !p)}
  onRunAnalysis={() => { /* trigger existing analysis */ }}
  analyzed={hasDesignResults}
  warningsCount={0}
/>
```

**7d. Add `<StatusBar>` directly below `<AppHeader>`**:
```tsx
<StatusBar
  columnsCount={columns.length}
  beamsCount={beams.filter(b => !b.isRemoved).length}
  slabsCount={slabs.length}
  analyzed={hasDesignResults}
  warningsCount={0}
/>
```

**7e. Wrap the body in a flex row** to accommodate the sidebar. The current structure is roughly:
```tsx
<div className="flex-1 overflow-hidden" style={{ marginBottom: ... }}>
  <Tabs ...>
    {/* TabsList for sub-navigation */}
    {/* TabsContent panels */}
  </Tabs>
</div>
```

Change it to:
```tsx
<div style={{ flex: 1, display: 'flex', overflow: 'hidden', paddingBottom: isMobile ? 62 : 0 }}>
  {/* Sidebar — desktop only */}
  {!isMobile && (
    <AppSidebar
      mainTab={mainTab}
      activeTab={activeTab}
      collapsed={sidebarCollapsed}
      onNavigate={(sectionId, subId) => {
        setMainTab(sectionId as MainTab);
        if (subId) dispatch({ type: 'SET_ACTIVE_TAB', tab: subId });
      }}
    />
  )}

  {/* Content column */}
  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
    <Breadcrumb
      sectionLabel={/* current section label */}
      sectionColor={/* current section color */}
      subLabel={/* current sub label */}
    />

    {/* Existing Tabs component with TabsList and TabsContent — keep as-is */}
    <Tabs value={activeTab} onValueChange={...} className="h-full flex flex-col">
      {/* existing TabsList blocks for sub-navigation */}
      {/* existing TabsContent panels — DO NOT TOUCH */}
    </Tabs>
  </div>
</div>
```

**7f. The `<BottomNav>` call** at the bottom — keep it but it will now use the new styled component. The `onTabChange` handler should also call the new sidebar navigation:
```tsx
<BottomNav
  activeTab={mainTab}
  onTabChange={(tab) => {
    setMainTab(tab);
    const sec = NAV.find(s => s.id === tab);
    if (sec?.subs?.[0]) dispatch({ type: 'SET_ACTIVE_TAB', tab: sec.subs[0].id });
  }}
/>
```

---

## Style Rules

- **Sidebar and Header**: use inline styles (the design file's approach) to avoid Tailwind specificity conflicts
- **Content area**: keep existing Tailwind classes untouched
- **Body background**: set `background: var(--color-bg)` on the outer container (`dir="rtl"` div)
- **RTL**: the app is RTL. In the design file, "right" means the start edge (logical right in RTL = visual left). The sidebar should be on the RIGHT side visually in RTL layout. Use `dir="rtl"` on the root, and swap any `border-right` to `border-left` if needed visually.
- **Font**: `font-family: system-ui, -apple-system, 'Segoe UI', Arial, sans-serif` for new components
- **Transitions**: sidebar width transition `0.25s cubic-bezier(0.4,0,0.2,1)`

---

## What NOT to Change

- Any file in `src/lib/` — no changes
- Any file in `src/core/` — no changes  
- Any file in `src/slabFEMEngine/` — no changes
- Any `TabsContent` panel content in `Index.tsx` — no changes
- Any calculation or dispatch logic in `Index.tsx` — no changes
- `src/pages/indexReducer.ts` — no changes
- All existing component files except `AppHeader.tsx` and `BottomNav.tsx`

---

## Verification Checklist

After applying all changes:

- [ ] Desktop: sidebar visible on right side (RTL), collapsible via hamburger
- [ ] Desktop: clicking a sidebar section expands sub-items and navigates
- [ ] Desktop: clicking a sub-item updates `mainTab` + `activeTab` and content renders
- [ ] Mobile: sidebar hidden, bottom nav shows 5 items with color indicators
- [ ] StatusBar shows live counts from app state
- [ ] Breadcrumb updates on navigation
- [ ] Header "تشغيل التحليل" button triggers existing analysis
- [ ] All existing tab content panels render correctly (no regressions)
- [ ] `npm run build` passes with no TypeScript errors

---

## Reference: The Design File

Paste the full content of `StructuralMasterNav.jsx` here before sending this prompt to the coding assistant. The assistant should extract the visual logic from it — colors, layout, hover states, transitions — and adapt it to TypeScript with the app's existing state system. The `ContentArea` and demo data (`STATUS`, mock items) should be ignored entirely.
