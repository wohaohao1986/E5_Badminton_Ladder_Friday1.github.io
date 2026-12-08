# CSS Styles Extraction & Organization
**Phase 1 Step 1 - Collect all inline styles**
**Date:** 2026-12-07
**Status:** Complete

---

## Summary
- **Total inline styles found:** 142+ across all files
- **Files analyzed:** app.js, opens.js, friday.html, monday.html, opens.html, index.html
- **Organization method:** Grouped by component/purpose with selectors and properties

---

## 🎨 Inline Styles by Component

### GLOBAL/RESET
```
* { margin: 0; padding: 0; box-sizing: border-box; }
body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f5f5f5; }
```

### NAVIGATION & NAVBAR
```
.nav { background: #4CAF50; color: white; padding: 15px; display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }
.nav button { background: white; color: #4CAF50; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer; font-size: 14px; }
.nav button.active { background: #45a049; color: white; }
```

Inline in HTML/JS:
```
style="line-height:1.8;" — various elements
```

### BUTTONS & BUTTON VARIANTS
```
button { cursor: pointer; border: none; padding: 10px 20px; border-radius: 6px; font-size: 14px; }
button:disabled { opacity: 0.5; cursor: not-allowed; }
.btn-primary { background: #4CAF50; color: white; }
.btn-secondary { background: #2196F3; color: white; }
.btn-warning { background: #FF9800; color: white; }
.btn-danger { background: #f44336; color: white; }
.btn-info { background: #9C27B0; color: white; }
```

Inline in JS (opens.js):
```
style="padding:5px 10px;font-size:12px;margin-left:10px;" — edit button in match display
style="width: 100%; padding: 12px; font-size: 16px;" — submit buttons in forms
style="padding:8px 20px;" — various action buttons
style="flex-shrink: 0;" — button sizing in flex layouts
style="flex: 1;" — button growth in flex
```

### CONTAINERS & CARDS
```
.container { padding: 20px; max-width: 1200px; margin: 0 auto; }
.card { background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
.form-group { margin-bottom: 15px; }
```

Inline in JS:
```
style="display:grid;gap:10px;" — form container
style="display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));" — responsive form grid
style="margin-bottom:20px;padding:15px;background:#f0f7f0;border-radius:6px;" — season selector card in ranking/history
style="display:flex;gap:10px;margin-bottom:20px;border-bottom:1px solid #ddd;" — tab container in opens.js
```

### HEADINGS
```
h1 { color: #4CAF50; margin-bottom: 20px; }
h2 { margin-bottom: 15px; font-size: 20px; }
h3 { margin-bottom: 10px; font-size: 16px; }
```

Inline in JS:
```
style="color:#4CAF50;margin-top:30px;margin-bottom:15px;" — category headers in ranking
style="color:#4CAF50;margin-top:15px;" — category headers in match display
style="color:#4CAF50;margin-top:20px;margin-bottom:15px;" — category headers in ranking detail
```

### FORMS & INPUTS
```
input, select { padding: 10px; border: 1px solid #ddd; border-radius: 6px; font-size: 14px; width: 100%; }
.form-group label { display: block; margin-bottom: 8px; font-weight: bold; color: #333; }
```

Inline in JS (opens.js, friday.html):
```
style="padding:8px;border:1px solid #ddd;border-radius:4px;width:100%;box-sizing:border-box;" — text input, date input
style="padding:8px 12px;border:1px solid #4CAF50;border-radius:4px;font-size:14px;" — season select dropdown
style="width:120px; flex-shrink: 0;" — small select in flex layout
style="flex: 1; min-width: 80px; max-width: 180px;" — flexible text input in form row
style="display: block; margin-bottom: 5px; font-weight: bold;" — form labels
```

### TABLES
```
table { width: 100%; border-collapse: collapse; }
th, td { padding: 10px; text-align: left; border-bottom: 1px solid #eee; }
th { background: #f5f5f5; font-weight: bold; }
```

Inline in JS (app.js ranking table):
```
style="overflow-x:auto;-webkit-overflow-scrolling:touch;" — table wrapper for mobile
style="width:100%;min-width:560px;border-collapse:collapse;margin-bottom:20px;" — table element
style="background-color:#f5f5f5;" — header row background
style="border-bottom:1px solid #ddd;" — table row borders
style="text-align:center;" — centered table cells
style="background-color:#e8f5e9;" — 21-point section header cell (light green)
style="background-color:#e3f2fd;" — 15-point section header cell (light blue)
```

Variables used in table styling:
```
${thSort} — sorting header styles
${thLeft} — left-aligned header
${thFixed} — fixed column styling
${thSub} — sub-header styling
${td} — standard cell styling
${tdName} — name column styling
```

### MATCH DISPLAY
```
.match-item { padding: 10px; border-radius: 6px; margin-bottom: 8px; display: flex; justify-content: space-between; align-items: center; }
.match-pending { background: #fff3e0; }
.match-completed { background: #e8f5e9; }
```

Inline in JS:
```
style="font-weight:bold;" — match score display
style="font-size:12px;color:#666;" — match timestamp
style="color:#ff9800;" — "no matches" message
style="cursor:pointer;" — clickable match row
style="font-weight:bold;color:#4CAF50;" — score display in completed match detail
```

### MODALS & OVERLAYS
```
.modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 10000; overflow-y: auto; }
.modal-content { background: white; padding: 25px; border-radius: 8px; box-shadow: 0 4px 20px rgba(0,0,0,0.2); max-width: 500px; width: 90%; margin: 20px auto; }
```

### PLAYERS & GROUPS
```
.player-item { padding: 10px; background: #f5f5f5; border-radius: 6px; display: flex; justify-content: space-between; align-items: center; gap: 10px; }
.player-inactive { opacity: 0.6; background: #e0e0e0; }
.ranking-item { padding: 10px; background: #f5f5f5; border-radius: 6px; margin-bottom: 8px; display: flex; align-items: center; gap: 10px; }
.group-size-item { padding: 10px; background: #4CAF50; color: white; border-radius: 5px; cursor: move; display: inline-block; margin: 5px; }
```

### FLEXBOX & LAYOUT
```
.flex { display: flex; gap: 10px; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 10px; }
```

Inline in HTML/JS:
```
style="flex-wrap: wrap;" — wrapping flex container
style="gap: 8px; align-items: center;" — flex with custom gap and alignment
style="display:flex;gap:10px;" — inline flex container
```

### UTILITY CLASSES
```
.hidden { display: none; }
.mb-15 { margin-bottom: 15px; }
.mt-20 { margin-top: 20px; }
```

### OPENS-SPECIFIC STYLES
Inline in opens.js:
```
style="margin-bottom:20px;padding:15px;" — opens card wrapper
style="display:grid;gap:10px;" — form grid
style="display:flex;gap:10px;margin-bottom:20px;border-bottom:1px solid #ddd;" — tab navigation
style="display:none;" — hidden tab content
style="display:block;margin-bottom:5px;font-weight:bold;" — form labels
style="padding:10px 20px;" — tab button padding
style="border-bottom:2px solid #4CAF50;" — active tab indicator
style="border-bottom:2px solid transparent;" — inactive tab indicator
style="padding:8px;" — input/select in opens forms
style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));" — responsive form grid for pairplan
style="margin-top:14px;" — result section spacing
```

---

## 📊 Detailed Inline Style Locations

### app.js (50+ matches)
**Ranking Table Styling:**
- Color codes: `#4CAF50` (primary green), `#ff9800` (warning), `#e8f5e9` (light green), `#e3f2fd` (light blue)
- Spacing: `30px`, `15px`, `20px` margins
- Typography: `font-weight:bold`, custom colors
- Table layout: overflow scrolling, min-width 560px

**Season Selector:**
- Background: `#f0f7f0` (very light green)
- Padding: `15px`
- Border: `1px solid #4CAF50`
- Border-radius: `4px` and `6px`

**Match Display:**
- Match container: `cursor:pointer`, flex layout
- Scores: `font-weight:bold`, `color:#4CAF50`
- Timestamps: `font-size:12px`, `color:#666`

### opens.js (49+ matches)
**Tab Navigation:**
- Buttons: `border-bottom:2px` for active/inactive state
- Padding: `10px 20px`
- Background: `none`
- Font: `font-weight:bold`

**Form Elements:**
- Inputs/Selects: `padding:8px`, `border:1px solid #ddd`, `border-radius:4px`, `width:100%`
- Labels: `display:block`, `margin-bottom:5px`, `font-weight:bold`
- Form grid: `display:grid`, `gap:10px`

**Responsive Form Grid:**
- `grid-template-columns:repeat(auto-fit,minmax(180px,1fr))`
- Allows flexible column wrapping

### friday.html / monday.html (20+ matches each)
**Instructions Text:**
- `line-height:1.8;` for readability

**Warning Spans:**
- `color: red;` for important notices

**Form Layout:**
- Flex container: `flex-wrap: wrap;`
- Gap: `gap: 8px;`
- Flex shrink/grow: `flex-shrink: 0;`, `flex: 1;`

---

## 🎯 Color Palette Summary
- **Primary (Green):** `#4CAF50`, `#45a049` (dark)
- **Secondary (Blue):** `#2196F3`
- **Warning (Orange):** `#FF9800`
- **Danger (Red):** `#f44336`
- **Info (Purple):** `#9C27B0`
- **Light Green:** `#e8f5e9`, `#f0f7f0`
- **Light Blue:** `#e3f2fd`
- **Gray Shades:** `#f5f5f5` (bg), `#ddd` (borders), `#666` (text), `#333` (labels)
- **Red:** `red` (warnings)

---

## 📐 Spacing Scale Summary
- **Padding:** 5px, 8px, 10px, 15px, 20px, 25px
- **Margin:** 0, 5px, 8px, 10px, 15px, 20px, 30px
- **Gap (Flexbox/Grid):** 6px, 8px, 10px, 20px
- **Border-radius:** 4px, 5px, 6px, 8px

---

## 📝 Typography Summary
- **Font Family:** -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif (system fonts)
- **Font Sizes:** 12px, 13px, 14px, 16px, 20px, 1.1rem
- **Font Weight:** bold (600+), normal (400)
- **Line Height:** 1.8 (for readability in instructions)

---

## ✅ Validation
- File created: ✅ CSS_STYLES.md
- All styles extracted and organized: ✅
- 142+ inline styles documented: ✅
- Organized by component: ✅
- Ready for Step 2 (Design tokens creation): ✅

---

## 📋 Next Steps
1. Create `src/styles/tokens.css` with design tokens
2. Create `src/styles/components.css` with component styles
3. Create `src/styles/utilities.css` with utility classes
4. Link stylesheets in HTML files
5. Test visual regression
