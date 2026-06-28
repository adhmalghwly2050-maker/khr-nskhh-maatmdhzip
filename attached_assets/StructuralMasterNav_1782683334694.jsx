import { useState } from "react";

// ── Icons (inline SVG to avoid import issues) ─────────────────────────────
const Icon = ({ d, size = 20, stroke = 1.8 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
    {Array.isArray(d) ? d.map((p, i) => <path key={i} d={p} />) : <path d={d} />}
  </svg>
);

const icons = {
  project:    "M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z M3 7l9 6 9-6",
  input:      ["M12 20h9","M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"],
  model:      "M2 12L12 2l10 10M5 9v11h14V9",
  analysis:   ["M3 3v18h18","M7 16l4-4 4 4 4-8"],
  design:     ["M12 2L2 7l10 5 10-5-10-5","M2 17l10 5 10-5","M2 12l10 5 10-5"],
  foundation: ["M3 21h18","M5 21V10","M19 21V10","M8 21v-5h8v5","M12 3L2 10h20L12 3"],
  export:     ["M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4","M7 10l5 5 5-5","M12 15V3"],
  chevronRight: "M9 18l6-6-6-6",
  chevronDown: "M6 9l6 6 6-6",
  check:      "M20 6L9 17l-5-5",
  warning:    ["M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z","M12 9v4","M12 17h.01"],
  info:       ["circle cx=12 cy=12 r=10","M12 16v-4","M12 8h.01"],
  search:     ["circle cx=11 cy=11 r=8","M21 21l-4.35-4.35"],
  undo:       "M3 7v6h6 M3 13A9 9 0 1 0 5.5 5",
  bell:       ["M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9","M13.73 21a2 2 0 0 1-3.46 0"],
  settings:   ["circle cx=12 cy=12 r=3","M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"],
  hardhat:    ["M2 20h20","M12 4a8 8 0 0 1 8 8H4a8 8 0 0 1 8-8z","M12 4v2"],
  layers:     ["M12 2L2 7l10 5 10-5-10-5","M2 17l10 5 10-5","M2 12l10 5 10-5"],
  cpu:        ["rect x=4 y=4 width=16 height=16 rx=2","rect x=9 y=9 width=6 height=6","M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 15h3M1 9h3M1 15h3"],
  beam:       ["M3 12h18","M6 8l-3 4 3 4","M18 8l3 4-3 4"],
  slab:       ["M2 5h20v14H2z","M2 9h20","M2 13h20"],
  column:     ["M8 3h8v18H8z","M5 3h14","M5 21h14"],
  bar:        ["M3 3v18h18","M7 16l4-4 4 4 4-8"],
  folder:     "M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z",
  etabs:      ["M4 4h16v4H4z","M4 10h7v10H4z","M13 10h7v10h-7z"],
  draw:       ["M3 21h18","M3 10l5-7 5 7 5-7","M3 14h18"],
};

// ── Color palette ──────────────────────────────────────────────────────────
// Engineering-grade: deep navy + amber accent, minimal, precise
const C = {
  navy:     "#0F1E3C",
  navyMid:  "#1A3060",
  navyLight:"#243D73",
  amber:    "#F59E0B",
  amberDim: "#D97706",
  teal:     "#0EA5E9",
  bg:       "#F4F6FA",
  surface:  "#FFFFFF",
  border:   "#DDE3EF",
  borderDark:"#C5CEDF",
  text:     "#0F1E3C",
  textMid:  "#4A5578",
  textLight:"#8492B0",
  success:  "#16A34A",
  warn:     "#D97706",
  danger:   "#DC2626",
  successBg:"#F0FDF4",
  warnBg:   "#FFFBEB",
  dangerBg: "#FEF2F2",
};

// ── Navigation structure ───────────────────────────────────────────────────
const NAV = [
  {
    id: "projects",
    label: "المشاريع",
    icon: icons.folder,
    color: C.textMid,
    subs: null,
  },
  {
    id: "inputs",
    label: "المدخلات",
    icon: icons.input,
    color: "#7C3AED",
    subs: [
      { id: "input-main",    label: "المواد والأقسام", icon: icons.settings, badge: null },
      { id: "input-loads",   label: "الأحمال",         icon: icons.warning,  badge: null },
      { id: "input-ribbed",  label: "بلاطات هوردي",    icon: icons.slab,     badge: "جديد" },
      { id: "input-auto",    label: "تصميم تلقائي",    icon: icons.cpu,      badge: null },
      { id: "input-building",label: "مبنى متعدد الطوابق", icon: icons.model, badge: null },
    ],
  },
  {
    id: "modeling",
    label: "النمذجة",
    icon: icons.model,
    color: "#0EA5E9",
    subs: [
      { id: "modeler",        label: "رسم النموذج",         icon: icons.draw,     badge: null },
      { id: "view",           label: "العرض ثلاثي الأبعاد", icon: icons.layers,   badge: null },
      { id: "slabs-beams",    label: "الجسور",              icon: icons.beam,     badge: null },
      { id: "slabs-cols",     label: "الأعمدة",             icon: icons.column,   badge: null },
      { id: "slabs-slabs",    label: "البلاطات",            icon: icons.slab,     badge: null },
      { id: "slabs-supports", label: "المساند والركائز",    icon: icons.foundation, badge: null },
      { id: "slabs-ai",       label: "المساعد الذكي",       icon: icons.cpu,      badge: "AI" },
    ],
  },
  {
    id: "analysis",
    label: "التحليل",
    icon: icons.analysis,
    color: "#0D9488",
    subs: [
      { id: "analysis-main",      label: "التحليل الرئيسي",     icon: icons.cpu,    badge: null },
      { id: "analysis-slab",      label: "تحليل البلاطات (FEM)",icon: icons.slab,   badge: null },
      { id: "analysis-biaxial",   label: "الأعمدة ثنائية المحور",icon: icons.column, badge: null },
      { id: "analysis-beam-loads",label: "أحمال الجسور",        icon: icons.beam,   badge: null },
      { id: "analysis-compare",   label: "مقارنة الأحمال",      icon: icons.bar,    badge: null },
      { id: "analysis-etabs",     label: "استيراد ETABS",       icon: icons.etabs,  badge: null },
    ],
  },
  {
    id: "design",
    label: "التصميم",
    icon: icons.design,
    color: "#1D4ED8",
    subs: [
      { id: "design-beams",      label: "الجسور",           icon: icons.beam,    badge: null },
      { id: "design-cols",       label: "الأعمدة",          icon: icons.column,  badge: null },
      { id: "design-slabs",      label: "البلاطات",         icon: icons.slab,    badge: null },
      { id: "design-comparison", label: "مقارنة التصاميم",  icon: icons.bar,     badge: null },
    ],
  },
  {
    id: "foundations",
    label: "الأساسات",
    icon: icons.foundation,
    color: C.amberDim,
    subs: [
      { id: "found-isolated",    label: "قواعد منفردة",       icon: icons.foundation, badge: null },
      { id: "found-strip",       label: "أساسات شريطية",     icon: icons.beam,       badge: null },
      { id: "found-settlement",  label: "حسابات الهبوط",     icon: icons.bar,        badge: null },
      { id: "found-group",       label: "تصنيف الأساسات",    icon: icons.layers,     badge: null },
      { id: "found-drawings",    label: "الرسومات التنفيذية", icon: icons.draw,      badge: null },
    ],
  },
  {
    id: "export",
    label: "التقارير",
    icon: icons.export,
    color: "#BE185D",
    subs: [
      { id: "export-pdf",   label: "تقرير PDF",      icon: icons.export, badge: null },
      { id: "export-excel", label: "جداول Excel",    icon: icons.layers, badge: null },
      { id: "export-dxf",   label: "رسومات DXF",     icon: icons.draw,   badge: null },
      { id: "export-boq",   label: "جدول الكميات",   icon: icons.folder, badge: null },
    ],
  },
];

// ── Status bar data (mock) ─────────────────────────────────────────────────
const STATUS = { cols: 12, beams: 28, slabs: 6, analyzed: true, warnings: 2 };

// ── Breadcrumb ─────────────────────────────────────────────────────────────
function Breadcrumb({ section, sub }) {
  if (!section) return null;
  return (
    <div style={{ display:"flex", alignItems:"center", gap:6, padding:"6px 16px",
      borderBottom:`1px solid ${C.border}`, background:C.bg, fontSize:11,
      color:C.textMid, fontFamily:"system-ui" }}>
      <span style={{ color:C.textLight }}>Structural Master</span>
      <Icon d={icons.chevronRight} size={12} stroke={2} />
      <span style={{ color: section.color, fontWeight:600 }}>{section.label}</span>
      {sub && <>
        <Icon d={icons.chevronRight} size={12} stroke={2} />
        <span style={{ color:C.text, fontWeight:600 }}>{sub.label}</span>
      </>}
    </div>
  );
}

// ── Status bar ─────────────────────────────────────────────────────────────
function StatusBar() {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:0,
      padding:"5px 16px", background:"#EEF1F8",
      borderBottom:`1px solid ${C.border}`, fontSize:11, color:C.textMid,
      fontFamily:"system-ui", overflowX:"auto", whiteSpace:"nowrap" }}>
      <StatusChip label="أعمدة" value={STATUS.cols} color={C.navy} />
      <Divider />
      <StatusChip label="جسور" value={STATUS.beams} color={C.teal} />
      <Divider />
      <StatusChip label="بلاطات" value={STATUS.slabs} color="#7C3AED" />
      <Divider />
      <div style={{ display:"flex", alignItems:"center", gap:4,
        color: STATUS.analyzed ? C.success : C.textLight }}>
        {STATUS.analyzed
          ? <><Icon d={icons.check} size={12} stroke={2.5} /><span>تم التحليل</span></>
          : <span>لم يُحلَّل</span>}
      </div>
      {STATUS.warnings > 0 && <>
        <Divider />
        <div style={{ display:"flex", alignItems:"center", gap:4, color:C.warn }}>
          <Icon d={icons.warning} size={12} stroke={2} />
          <span>{STATUS.warnings} تحذير</span>
        </div>
      </>}
      <div style={{ marginRight:"auto" }} />
      <div style={{ color:C.textLight, fontSize:10 }}>ACI 318-19</div>
    </div>
  );
}
function StatusChip({ label, value, color }) {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:5, padding:"2px 8px 2px 0" }}>
      <span style={{ fontWeight:700, color }}>{value}</span>
      <span>{label}</span>
    </div>
  );
}
function Divider() {
  return <span style={{ width:1, height:12, background:C.borderDark, margin:"0 8px", flexShrink:0 }} />;
}

// ── Context Menu (right-click on sub item, desktop) ───────────────────────
function ContextMenu({ x, y, item, onClose, onNavigate }) {
  return (
    <div onClick={onClose} style={{ position:"fixed", inset:0, zIndex:200 }}>
      <div onClick={e => e.stopPropagation()} style={{
        position:"fixed", left:x, top:y, zIndex:201,
        background:C.surface, border:`1px solid ${C.border}`,
        borderRadius:10, boxShadow:"0 8px 32px rgba(0,0,0,0.18)",
        minWidth:180, padding:"6px 0", fontFamily:"system-ui", fontSize:13 }}>
        <div onClick={() => { onNavigate(item); onClose(); }}
          style={{ padding:"8px 16px", cursor:"pointer", color:C.text,
            display:"flex", alignItems:"center", gap:8 }}
          onMouseEnter={e => e.currentTarget.style.background = C.bg}
          onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
          <Icon d={icons.chevronRight} size={14} /> فتح
        </div>
        <div style={{ height:1, background:C.border, margin:"4px 0" }} />
        <div style={{ padding:"8px 16px", cursor:"pointer", color:C.textMid,
          display:"flex", alignItems:"center", gap:8 }}
          onMouseEnter={e => e.currentTarget.style.background = C.bg}
          onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
          <Icon d={icons.layers} size={14} /> تثبيت في الشريط الجانبي
        </div>
      </div>
    </div>
  );
}

// ── Sidebar ────────────────────────────────────────────────────────────────
function Sidebar({ activeSection, activeSub, onNavigate, collapsed }) {
  const [expanded, setExpanded] = useState(activeSection?.id ?? "design");
  const [ctx, setCtx] = useState(null);

  const handleSectionClick = (sec) => {
    if (sec.subs) {
      setExpanded(prev => prev === sec.id ? null : sec.id);
      if (sec.subs.length > 0 && (!activeSub || activeSub.id !== sec.subs[0].id)) {
        onNavigate(sec, sec.subs[0]);
      }
    } else {
      onNavigate(sec, null);
    }
  };

  return (
    <aside style={{
      width: collapsed ? 60 : 220,
      background: C.navy,
      borderLeft: `1px solid rgba(255,255,255,0.07)`,
      display:"flex", flexDirection:"column",
      transition:"width 0.25s cubic-bezier(0.4,0,0.2,1)",
      overflow:"hidden", flexShrink:0, fontFamily:"system-ui",
      position:"relative"
    }}>
      {/* Logo strip */}
      <div style={{ padding: collapsed ? "16px 0" : "16px 14px",
        display:"flex", alignItems:"center", gap:10,
        borderBottom:"1px solid rgba(255,255,255,0.08)",
        justifyContent: collapsed ? "center" : "flex-start" }}>
        <div style={{ width:32, height:32, borderRadius:9, flexShrink:0,
          background:`linear-gradient(135deg, ${C.amber} 0%, ${C.amberDim} 100%)`,
          display:"flex", alignItems:"center", justifyContent:"center", color:C.navy }}>
          <Icon d={icons.hardhat} size={18} stroke={2} />
        </div>
        {!collapsed && (
          <div>
            <div style={{ color:"white", fontWeight:800, fontSize:14, lineHeight:1.2,
              letterSpacing:0.3 }}>Structural</div>
            <div style={{ color:C.amber, fontWeight:700, fontSize:10,
              letterSpacing:1.5, textTransform:"uppercase" }}>Master Pro</div>
          </div>
        )}
      </div>

      {/* Nav items */}
      <nav style={{ flex:1, overflowY:"auto", padding:"8px 0" }}>
        {NAV.map(sec => {
          const isActive = activeSection?.id === sec.id;
          const isOpen   = expanded === sec.id && !collapsed;

          return (
            <div key={sec.id}>
              {/* Section row */}
              <button
                onClick={() => handleSectionClick(sec)}
                title={collapsed ? sec.label : undefined}
                style={{
                  width:"100%", display:"flex",
                  alignItems:"center",
                  gap:10,
                  padding: collapsed ? "10px 0" : "9px 14px",
                  justifyContent: collapsed ? "center" : "flex-start",
                  background: isActive ? "rgba(255,255,255,0.10)" : "transparent",
                  border:"none", cursor:"pointer",
                  borderRight: isActive ? `3px solid ${sec.color}` : "3px solid transparent",
                  transition:"all 0.15s",
                  position:"relative"
                }}
                onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = "rgba(255,255,255,0.05)"; }}
                onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = "transparent"; }}
              >
                <span style={{ color: isActive ? sec.color : "rgba(255,255,255,0.55)",
                  flexShrink:0, transition:"color 0.15s" }}>
                  <Icon d={sec.icon} size={19} stroke={isActive ? 2.2 : 1.7} />
                </span>
                {!collapsed && (
                  <>
                    <span style={{ color: isActive ? "white" : "rgba(255,255,255,0.65)",
                      fontSize:13, fontWeight: isActive ? 700 : 500, flex:1,
                      textAlign:"right", transition:"color 0.15s" }}>
                      {sec.label}
                    </span>
                    {sec.subs && (
                      <span style={{ color:"rgba(255,255,255,0.3)",
                        transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                        transition:"transform 0.2s" }}>
                        <Icon d={icons.chevronDown} size={13} stroke={2} />
                      </span>
                    )}
                  </>
                )}
                {collapsed && isActive && (
                  <span style={{ position:"absolute", right:0, top:"50%",
                    transform:"translateY(-50%)", width:3, height:24,
                    background:sec.color, borderRadius:"3px 0 0 3px" }} />
                )}
              </button>

              {/* Sub items */}
              {isOpen && sec.subs && (
                <div style={{ background:"rgba(0,0,0,0.15)",
                  borderBottom:"1px solid rgba(255,255,255,0.05)" }}>
                  {sec.subs.map(sub => {
                    const isSubActive = activeSub?.id === sub.id;
                    return (
                      <button
                        key={sub.id}
                        onClick={() => onNavigate(sec, sub)}
                        onContextMenu={e => { e.preventDefault(); setCtx({ x:e.clientX, y:e.clientY, item:{sec, sub} }); }}
                        style={{
                          width:"100%", display:"flex", alignItems:"center",
                          gap:9, padding:"7px 14px 7px 20px",
                          background: isSubActive
                            ? `linear-gradient(90deg, ${sec.color}22, ${sec.color}10)`
                            : "transparent",
                          border:"none",
                          borderRight: isSubActive ? `2px solid ${sec.color}` : "2px solid transparent",
                          cursor:"pointer", transition:"all 0.12s"
                        }}
                        onMouseEnter={e => { if (!isSubActive) e.currentTarget.style.background = "rgba(255,255,255,0.05)"; }}
                        onMouseLeave={e => { if (!isSubActive) e.currentTarget.style.background = "transparent"; }}
                      >
                        <span style={{ color: isSubActive ? sec.color : "rgba(255,255,255,0.35)", flexShrink:0 }}>
                          <Icon d={sub.icon} size={14} stroke={isSubActive ? 2.2 : 1.6} />
                        </span>
                        <span style={{ color: isSubActive ? "white" : "rgba(255,255,255,0.55)",
                          fontSize:12, fontWeight: isSubActive ? 600 : 400,
                          flex:1, textAlign:"right", transition:"color 0.12s" }}>
                          {sub.label}
                        </span>
                        {sub.badge && (
                          <span style={{ fontSize:9, fontWeight:700, padding:"1px 5px",
                            borderRadius:10, background: sub.badge === "AI" ? "#7C3AED" :
                              sub.badge === "جديد" ? C.teal : C.amber,
                            color:"white", letterSpacing:0.3 }}>
                            {sub.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Bottom actions */}
      {!collapsed && (
        <div style={{ padding:"12px 14px", borderTop:"1px solid rgba(255,255,255,0.07)",
          display:"flex", flexDirection:"column", gap:6 }}>
          <button style={{ display:"flex", alignItems:"center", gap:8, padding:"7px 10px",
            borderRadius:8, border:"none", background:"rgba(255,255,255,0.06)",
            color:"rgba(255,255,255,0.5)", cursor:"pointer", fontSize:12, fontFamily:"system-ui" }}>
            <Icon d={icons.settings} size={14} />
            <span>الإعدادات</span>
          </button>
        </div>
      )}

      {ctx && (
        <ContextMenu x={ctx.x} y={ctx.y} item={ctx.item}
          onClose={() => setCtx(null)}
          onNavigate={({ sec, sub }) => onNavigate(sec, sub)} />
      )}
    </aside>
  );
}

// ── Top header bar ─────────────────────────────────────────────────────────
function Header({ section, sub, onToggleSidebar, sidebarCollapsed }) {
  return (
    <header style={{
      height:52, display:"flex", alignItems:"center",
      padding:"0 16px", gap:12,
      background:C.surface,
      borderBottom:`1px solid ${C.border}`,
      boxShadow:"0 1px 4px rgba(0,0,0,0.06)",
      fontFamily:"system-ui", flexShrink:0
    }}>
      {/* Toggle sidebar */}
      <button onClick={onToggleSidebar}
        style={{ width:34, height:34, borderRadius:8, border:`1px solid ${C.border}`,
          background:C.bg, cursor:"pointer", display:"flex",
          alignItems:"center", justifyContent:"center", color:C.textMid, flexShrink:0 }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <line x1="3" y1="6" x2="21" y2="6"/>
          <line x1="3" y1="12" x2="21" y2="12"/>
          <line x1="3" y1="18" x2="21" y2="18"/>
        </svg>
      </button>

      {/* Section badge + title */}
      {section && (
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <div style={{ width:30, height:30, borderRadius:8, flexShrink:0,
            background:`${section.color}18`,
            display:"flex", alignItems:"center", justifyContent:"center",
            color:section.color }}>
            <Icon d={section.icon} size={16} stroke={2} />
          </div>
          <div>
            <div style={{ fontSize:15, fontWeight:700, color:C.text,
              lineHeight:1.2 }}>{sub?.label ?? section.label}</div>
            {sub && <div style={{ fontSize:11, color:C.textLight,
              marginTop:1 }}>{section.label}</div>}
          </div>
        </div>
      )}

      {/* Spacer */}
      <div style={{ flex:1 }} />

      {/* Quick actions */}
      <div style={{ display:"flex", alignItems:"center", gap:6 }}>
        <button style={{ display:"flex", alignItems:"center", gap:6,
          padding:"0 12px", height:32, borderRadius:8,
          background:C.navy, border:"none", cursor:"pointer",
          color:"white", fontSize:12, fontWeight:600, fontFamily:"system-ui" }}>
          <Icon d={icons.cpu} size={14} stroke={2} />
          <span>تشغيل التحليل</span>
        </button>
        <button style={{ width:32, height:32, borderRadius:8, border:`1px solid ${C.border}`,
          background:C.bg, cursor:"pointer", display:"flex",
          alignItems:"center", justifyContent:"center", color:C.textMid }}>
          <Icon d={icons.bell} size={15} />
        </button>
        <button style={{ width:32, height:32, borderRadius:8, border:`1px solid ${C.border}`,
          background:C.bg, cursor:"pointer", display:"flex",
          alignItems:"center", justifyContent:"center", color:C.textMid }}>
          <Icon d={icons.search} size={15} />
        </button>
        <div style={{ width:32, height:32, borderRadius:"50%",
          background:`linear-gradient(135deg, ${C.navy}, ${C.navyMid})`,
          display:"flex", alignItems:"center", justifyContent:"center",
          color:"white", fontSize:12, fontWeight:700, cursor:"pointer" }}>م.أ</div>
      </div>
    </header>
  );
}

// ── Mobile bottom nav ──────────────────────────────────────────────────────
function BottomNav({ activeSection, onNavigate }) {
  const mobileItems = [
    NAV[0], // projects
    NAV[2], // modeling
    NAV[4], // design
    NAV[5], // foundations
    NAV[6], // export
  ];
  return (
    <nav style={{
      position:"fixed", bottom:0, left:0, right:0, zIndex:100,
      background:C.navy,
      borderTop:"1px solid rgba(255,255,255,0.08)",
      display:"flex", height:62,
      boxShadow:"0 -4px 20px rgba(0,0,0,0.25)",
      fontFamily:"system-ui"
    }}>
      {mobileItems.map(sec => {
        const isActive = activeSection?.id === sec.id;
        return (
          <button key={sec.id}
            onClick={() => onNavigate(sec, sec.subs?.[0] ?? null)}
            style={{ flex:1, display:"flex", flexDirection:"column",
              alignItems:"center", justifyContent:"center", gap:4,
              background:"transparent", border:"none", cursor:"pointer",
              padding:"8px 0", position:"relative" }}>
            {isActive && (
              <span style={{ position:"absolute", top:0, left:"50%",
                transform:"translateX(-50%)",
                width:28, height:3, borderRadius:"0 0 4px 4px",
                background:sec.color }} />
            )}
            <span style={{ color: isActive ? sec.color : "rgba(255,255,255,0.4)",
              transition:"color 0.15s" }}>
              <Icon d={sec.icon} size={20} stroke={isActive ? 2.2 : 1.7} />
            </span>
            <span style={{ fontSize:10, fontWeight: isActive ? 700 : 400,
              color: isActive ? sec.color : "rgba(255,255,255,0.4)",
              transition:"color 0.15s" }}>
              {sec.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}

// ── Foundation sub-nav (horizontal chips) ─────────────────────────────────
function SubNavChips({ section, activeSub, onNavigate }) {
  if (!section?.subs) return null;
  return (
    <div style={{ display:"flex", gap:6, padding:"10px 16px",
      overflowX:"auto", borderBottom:`1px solid ${C.border}`,
      background:C.surface, flexShrink:0,
      scrollbarWidth:"none" }}>
      {section.subs.map(sub => {
        const isActive = activeSub?.id === sub.id;
        return (
          <button key={sub.id}
            onClick={() => onNavigate(section, sub)}
            style={{
              display:"flex", alignItems:"center", gap:6,
              padding:"5px 12px", borderRadius:20, whiteSpace:"nowrap",
              border: isActive ? "none" : `1px solid ${C.border}`,
              background: isActive
                ? `linear-gradient(135deg, ${section.color}, ${section.color}CC)`
                : C.bg,
              color: isActive ? "white" : C.textMid,
              fontSize:12, fontWeight: isActive ? 700 : 500,
              cursor:"pointer", transition:"all 0.15s",
              boxShadow: isActive ? `0 2px 8px ${section.color}44` : "none",
              fontFamily:"system-ui", flexShrink:0
            }}>
            <Icon d={sub.icon} size={13} stroke={isActive ? 2.2 : 1.7} />
            {sub.label}
            {sub.badge && (
              <span style={{ fontSize:9, fontWeight:700, padding:"1px 5px",
                borderRadius:10,
                background: isActive ? "rgba(255,255,255,0.25)" : (
                  sub.badge === "AI" ? "#7C3AED" : C.teal),
                color:"white" }}>{sub.badge}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

// ── Content placeholder ────────────────────────────────────────────────────
function ContentArea({ section, sub }) {
  const items = section?.id === "foundations" ? [
    { label:"التحمل المسموح للتربة", value:"150 kN/m²", status:"ok" },
    { label:"عمق الأساس (Df)",        value:"1.2 م",     status:"ok" },
    { label:"اللانمركزية (ex)",       value:"0.12 م",    status:"warn" },
    { label:"ضغط التربة الفعلي",     value:"138 kN/m²", status:"ok" },
    { label:"القص الثاقب (Punching)", value:"✓ آمن",     status:"ok" },
    { label:"القص الواسع (Wide)",     value:"✓ آمن",     status:"ok" },
    { label:"حديد الشبك X",          value:"Ø16@150",   status:"ok" },
    { label:"حديد الشبك Y",          value:"Ø16@150",   status:"ok" },
  ] : [];

  return (
    <main style={{ flex:1, overflowY:"auto", padding:20, background:C.bg,
      fontFamily:"system-ui" }}>
      {/* Page title card */}
      <div style={{ background:C.surface, borderRadius:12, padding:"16px 20px",
        marginBottom:16, border:`1px solid ${C.border}`,
        boxShadow:"0 1px 4px rgba(0,0,0,0.05)",
        display:"flex", alignItems:"center", gap:14 }}>
        {section && (
          <div style={{ width:44, height:44, borderRadius:12, flexShrink:0,
            background:`${section.color}15`,
            display:"flex", alignItems:"center", justifyContent:"center",
            color:section.color }}>
            <Icon d={sub?.icon ?? section.icon} size={22} stroke={2} />
          </div>
        )}
        <div>
          <h1 style={{ margin:0, fontSize:18, fontWeight:800, color:C.text }}>
            {sub?.label ?? section?.label ?? "اختر قسماً"}
          </h1>
          <p style={{ margin:"3px 0 0", fontSize:12, color:C.textLight }}>
            {section?.id === "foundations"
              ? "تحليل وتصميم القواعد المنفردة • ACI 318-19"
              : "حدد الوحدة من الشريط الجانبي أو التنقل العلوي"}
          </p>
        </div>
        {section?.id === "foundations" && (
          <div style={{ marginRight:"auto", display:"flex", gap:8 }}>
            <div style={{ padding:"4px 12px", borderRadius:20, fontSize:11,
              fontWeight:700, background:C.successBg, color:C.success,
              border:`1px solid ${C.success}44` }}>
              ✓ تصميم مكتمل
            </div>
          </div>
        )}
      </div>

      {/* Results grid – only for foundations demo */}
      {section?.id === "foundations" && items.length > 0 && (
        <>
          <div style={{ fontSize:12, fontWeight:700, color:C.textMid,
            marginBottom:8, letterSpacing:0.5, textTransform:"uppercase" }}>
            نتائج التحليل — F1
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(200px, 1fr))",
            gap:10, marginBottom:20 }}>
            {items.map((item, i) => (
              <div key={i} style={{ background:C.surface, borderRadius:10,
                padding:"12px 14px", border:`1px solid ${C.border}`,
                borderRight: `3px solid ${item.status === "ok" ? C.success :
                  item.status === "warn" ? C.warn : C.danger}`,
                boxShadow:"0 1px 3px rgba(0,0,0,0.04)" }}>
                <div style={{ fontSize:11, color:C.textLight, marginBottom:4 }}>{item.label}</div>
                <div style={{ fontSize:16, fontWeight:700,
                  color: item.status === "ok" ? C.text :
                    item.status === "warn" ? C.warn : C.danger }}>{item.value}</div>
              </div>
            ))}
          </div>

          {/* Footing sketch */}
          <div style={{ background:C.surface, borderRadius:12, padding:20,
            border:`1px solid ${C.border}`, marginBottom:16,
            boxShadow:"0 1px 4px rgba(0,0,0,0.05)" }}>
            <div style={{ fontSize:13, fontWeight:700, color:C.text, marginBottom:14 }}>
              مسقط القاعدة المنفردة F1
            </div>
            <svg viewBox="0 0 320 220" style={{ width:"100%", maxWidth:380,
              display:"block", margin:"0 auto" }}>
              {/* Ground line */}
              <line x1="0" y1="40" x2="320" y2="40"
                stroke={C.borderDark} strokeWidth="1.5" strokeDasharray="6,4" />
              <text x="8" y="36" fontSize="9" fill={C.textLight}>منسوب الأرض</text>

              {/* Column */}
              <rect x="135" y="40" width="50" height="60" rx="2"
                fill={`${C.navy}20`} stroke={C.navy} strokeWidth="1.5" />
              <text x="160" y="76" textAnchor="middle" fontSize="10"
                fontWeight="700" fill={C.navy}>300×400</text>

              {/* Footing body */}
              <rect x="70" y="100" width="180" height="80" rx="4"
                fill={`${C.amberDim}18`} stroke={C.amberDim} strokeWidth="2" />

              {/* Rebar grid (X) */}
              {[115,128,141,154,167,180,193,206,219].map((x,i) => (
                <line key={"x"+i} x1={x} y1="108" x2={x} y2="172"
                  stroke={C.danger} strokeWidth="1.5" opacity="0.7" />
              ))}
              {/* Rebar grid (Y) */}
              {[108,120,132,144,156,168].map((y,i) => (
                <line key={"y"+i} x1="78" y1={y} x2="242" y2={y}
                  stroke={C.teal} strokeWidth="1.5" opacity="0.7" />
              ))}

              {/* Dimensions */}
              <line x1="70" y1="195" x2="250" y2="195"
                stroke={C.textMid} strokeWidth="1" markerEnd="url(#arrow)" />
              <text x="160" y="210" textAnchor="middle" fontSize="11"
                fontWeight="700" fill={C.textMid}>B = 2.2 م</text>
              <line x1="260" y1="100" x2="260" y2="180"
                stroke={C.textMid} strokeWidth="1" />
              <text x="275" y="145" textAnchor="middle" fontSize="11"
                fontWeight="700" fill={C.textMid} transform="rotate(-90,275,145)">L = 2.2 م</text>

              {/* Legend */}
              <line x1="70" y1="205" x2="84" y2="205" stroke={C.danger} strokeWidth="2" />
              <text x="88" y="208" fontSize="9" fill={C.textMid}>حديد X</text>
              <line x1="120" y1="205" x2="134" y2="205" stroke={C.teal} strokeWidth="2" />
              <text x="138" y="208" fontSize="9" fill={C.textMid}>حديد Y</text>
            </svg>
          </div>
        </>
      )}

      {/* Empty state for other sections */}
      {section?.id !== "foundations" && (
        <div style={{ textAlign:"center", padding:"60px 20px",
          color:C.textLight }}>
          <div style={{ width:64, height:64, borderRadius:16, margin:"0 auto 16px",
            background:C.border, display:"flex", alignItems:"center",
            justifyContent:"center", color:C.textLight }}>
            {section && <Icon d={section.icon} size={28} stroke={1.5} />}
          </div>
          <div style={{ fontSize:16, fontWeight:600, color:C.textMid,
            marginBottom:8 }}>
            {sub?.label ?? section?.label ?? "اختر قسماً من الشريط الجانبي"}
          </div>
          <div style={{ fontSize:13 }}>محتوى هذا القسم سيظهر هنا</div>
        </div>
      )}
    </main>
  );
}

// ── Main App ───────────────────────────────────────────────────────────────
export default function App() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [activeSection, setActiveSection] = useState(NAV[5]); // foundations
  const [activeSub, setActiveSub] = useState(NAV[5].subs[0]);

  // Responsive check
  useState(() => {
    const handler = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  });

  const handleNavigate = (section, sub) => {
    setActiveSection(section);
    setActiveSub(sub ?? null);
    if (section.subs && expanded !== section.id) {
      // handled inside Sidebar
    }
  };

  // Fake "expanded" for mobile (always collapsed sidebar on mobile)
  const collapsed = isMobile ? true : sidebarCollapsed;

  return (
    <div dir="rtl" style={{ display:"flex", flexDirection:"column",
      height:"100vh", overflow:"hidden", fontFamily:"system-ui",
      background:C.bg }}>

      {/* Header */}
      <Header
        section={activeSection}
        sub={activeSub}
        onToggleSidebar={() => setSidebarCollapsed(p => !p)}
        sidebarCollapsed={sidebarCollapsed}
      />
      <StatusBar />

      {/* Body */}
      <div style={{ flex:1, display:"flex", overflow:"hidden",
        paddingBottom: isMobile ? 62 : 0 }}>

        {/* Sidebar (desktop only) */}
        {!isMobile && (
          <Sidebar
            activeSection={activeSection}
            activeSub={activeSub}
            onNavigate={handleNavigate}
            collapsed={collapsed}
          />
        )}

        {/* Content column */}
        <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden" }}>
          <Breadcrumb section={activeSection} sub={activeSub} />

          {/* Horizontal chip sub-nav */}
          <SubNavChips
            section={activeSection}
            activeSub={activeSub}
            onNavigate={handleNavigate}
          />

          <ContentArea section={activeSection} sub={activeSub} />
        </div>
      </div>

      {/* Mobile bottom nav */}
      {isMobile && (
        <BottomNav
          activeSection={activeSection}
          onNavigate={handleNavigate}
        />
      )}
    </div>
  );
}
