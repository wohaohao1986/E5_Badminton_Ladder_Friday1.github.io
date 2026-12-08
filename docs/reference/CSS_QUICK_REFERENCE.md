# CSS System Quick Reference Guide

## 🎯 Overview
The CSS system is organized into 3 main layers:
1. **Tokens** (Design values) → `src/styles/tokens.css`
2. **Components** (Semantic classes) → `src/styles/components.css`
3. **Utilities** (Functional classes) → `src/styles/utilities.css`

---

## 🎨 DESIGN TOKENS

### How to Use Tokens
Instead of hardcoding colors/spacing:
```css
/* ❌ Bad */
.button { color: #4CAF50; padding: 20px; }

/* ✅ Good */
.button { 
  color: var(--color-primary); 
  padding: var(--spacing-xl); 
}
```

### Common Tokens

#### Colors
```css
/* Primary (Green) */
var(--color-primary)           /* #4CAF50 */
var(--color-primary-dark)      /* #45a049 */
var(--color-primary-light)     /* #e8f5e9 */
var(--color-primary-very-light) /* #f0f7f0 */

/* Secondary (Blue) */
var(--color-secondary)         /* #2196F3 */
var(--color-secondary-light)   /* #e3f2fd */

/* Semantic */
var(--color-warning)           /* #FF9800 */
var(--color-danger)            /* #f44336 */
var(--color-info)              /* #9C27B0 */
var(--color-success)           /* #4CAF50 */

/* Neutrals */
var(--color-white)             /* #ffffff */
var(--color-black)             /* #000000 */
var(--color-gray-dark)         /* #333333 */
var(--color-gray-medium)       /* #666666 */
var(--color-gray-light)        /* #dddddd */
var(--color-gray-very-light)   /* #f5f5f5 */
var(--color-disabled)          /* #e0e0e0 */

/* Text */
var(--color-text-primary)      /* #333333 */
var(--color-text-secondary)    /* #666666 */
var(--color-text-disabled)     /* #999999 */
```

#### Spacing
```css
/* Sizes */
var(--spacing-xs)              /* 4px */
var(--spacing-sm)              /* 8px */
var(--spacing-md)              /* 10px */
var(--spacing-lg)              /* 15px */
var(--spacing-xl)              /* 20px */
var(--spacing-xxl)             /* 25px */
var(--spacing-xxxl)            /* 30px */

/* Gaps (Flexbox/Grid) */
var(--gap-xs)                  /* 4px */
var(--gap-sm)                  /* 6px */
var(--gap-md)                  /* 8px */
var(--gap-lg)                  /* 10px */
var(--gap-xl)                  /* 20px */
```

#### Typography
```css
var(--font-family-base)        /* System fonts */
var(--font-size-xs)            /* 12px */
var(--font-size-sm)            /* 13px */
var(--font-size-base)          /* 14px */
var(--font-size-md)            /* 16px */
var(--font-size-lg)            /* 20px */
var(--font-weight-normal)      /* 400 */
var(--font-weight-semibold)    /* 600 */
var(--font-weight-bold)        /* 700 */
var(--line-height-tight)       /* 1.2 */
var(--line-height-normal)      /* 1.5 */
var(--line-height-relaxed)     /* 1.8 */
```

#### Shadows
```css
var(--shadow-sm)               /* 0 2px 4px rgba... */
var(--shadow-md)               /* 0 4px 8px rgba... */
var(--shadow-lg)               /* 0 4px 20px rgba... */
var(--shadow-xl)               /* 0 8px 24px rgba... */
```

#### Border Radius
```css
var(--radius-xs)               /* 4px */
var(--radius-sm)               /* 5px */
var(--radius-md)               /* 6px */
var(--radius-lg)               /* 8px */
var(--radius-full)             /* 50% */
```

#### Breakpoints
```css
var(--breakpoint-mobile)       /* 320px */
var(--breakpoint-mobile-lg)    /* 480px */
var(--breakpoint-tablet)       /* 768px */
var(--breakpoint-desktop)      /* 1024px */
var(--breakpoint-wide)         /* 1920px */
```

---

## 🧩 COMPONENTS

### Naming Convention
Semantic class names describing what it IS, not what it looks like:
```css
.button          /* Element */
.btn-primary     /* Variant */
.card            /* Component */
.modal-overlay   /* Composite */
```

### Common Components

#### Buttons
```html
<button class="btn-primary">Primary</button>
<button class="btn-secondary">Secondary</button>
<button class="btn-warning">Warning</button>
<button class="btn-danger">Danger</button>
<button class="btn-info">Info</button>
```

#### Cards & Containers
```html
<div class="container">Main layout container (max 1200px)</div>
<div class="card">White box with shadow</div>
<div class="form-group">Input with label wrapper</div>
```

#### Tables
```html
<table>
  <thead>
    <tr>
      <th>Header</th>
    </tr>
  </thead>
  <tbody>
    <tr class="table-striped">
      <td>Data</td>
    </tr>
  </tbody>
</table>
```

#### Modals
```html
<div class="modal-overlay">
  <div class="modal-content">
    <!-- modal content -->
  </div>
</div>
```

#### Match Items
```html
<div class="match-item match-pending">Pending match</div>
<div class="match-item match-completed">Completed match</div>
```

#### Player Items
```html
<div class="player-item">Active player</div>
<div class="player-item player-inactive">Inactive player</div>
<div class="ranking-item">Ranking display</div>
```

#### Lists
```html
<ul>
  <li>Item 1</li>
  <li>Item 2</li>
</ul>

<ol>
  <li>Ordered item 1</li>
  <li>Ordered item 2</li>
</ol>
```

#### Tabs
```html
<button class="tab-btn">Inactive tab</button>
<button class="tab-btn-active">Active tab</button>
```

---

## ⚡ UTILITY CLASSES

### Naming Convention
All utilities start with `u-` and use abbreviated names:
```css
u-{property}-{value}
u-m-lg           /* margin: var(--spacing-lg) */
u-flex-center    /* flex with center alignment */
u-text-primary   /* color: var(--color-primary) */
```

### Quick Reference

#### Display
```html
<div class="u-hidden">Completely hidden</div>
<div class="u-visible">Visible block</div>
<div class="u-block">Display block</div>
<div class="u-inline">Display inline</div>
<div class="u-inline-block">Display inline-block</div>
```

#### Flexbox Layouts
```html
<!-- Row layout (default) -->
<div class="u-flex">Row with gap</div>

<!-- Column layout -->
<div class="u-flex u-flex-col">Column layout</div>

<!-- Centered content -->
<div class="u-flex-center">Centered both ways</div>

<!-- Space between -->
<div class="u-flex u-flex-between">Space between items</div>

<!-- Gap control -->
<div class="u-flex u-flex-gap-md">Gap between items</div>

<!-- Alignment -->
<div class="u-flex u-flex-align-center">Center vertically</div>
<div class="u-flex u-flex-justify-center">Center horizontally</div>

<!-- Flex growth -->
<div class="u-flex">
  <div class="u-flex-1">Grows to fill space</div>
  <div class="u-flex-shrink-0">Doesn't shrink</div>
</div>
```

#### Grid Layouts
```html
<!-- Grid with auto columns -->
<div class="u-grid u-grid-auto">
  <div>Column 1</div>
  <div>Column 2</div>
</div>

<!-- Specific columns -->
<div class="u-grid u-grid-cols-3">
  <div>Col 1 of 3</div>
  <div>Col 2 of 3</div>
  <div>Col 3 of 3</div>
</div>

<!-- Gap -->
<div class="u-grid u-grid-gap-lg">Items with large gap</div>
```

#### Spacing (Margins)
```html
<!-- All sides -->
<div class="u-m-lg">20px margin all around</div>

<!-- Vertical (top + bottom) -->
<div class="u-my-md">10px top and bottom</div>

<!-- Horizontal (left + right) -->
<div class="u-mx-auto">Auto left/right (centers!)</div>

<!-- Individual -->
<div class="u-mt-xl">20px margin top</div>
<div class="u-mb-lg">15px margin bottom</div>
<div class="u-ml-sm">8px margin left</div>
<div class="u-mr-md">10px margin right</div>

<!-- Available: xs, sm, md, lg, xl, xxl, xxxl -->
```

#### Spacing (Padding)
```html
<!-- All sides -->
<div class="u-p-lg">20px padding all around</div>

<!-- Vertical -->
<div class="u-py-md">10px padding top + bottom</div>

<!-- Horizontal -->
<div class="u-px-xl">20px padding left + right</div>

<!-- Individual -->
<div class="u-pt-lg">Top padding</div>
<div class="u-pb-sm">Bottom padding</div>

<!-- Available: xs, sm, md, lg, xl, xxl -->
```

#### Text Utilities
```html
<!-- Alignment -->
<div class="u-text-center">Centered text</div>
<div class="u-text-left">Left aligned</div>
<div class="u-text-right">Right aligned</div>

<!-- Weight & Style -->
<div class="u-text-bold">Bold text</div>
<div class="u-text-semibold">Semibold text</div>
<div class="u-text-normal">Normal weight</div>
<div class="u-text-uppercase">UPPERCASE</div>
<div class="u-text-lowercase">lowercase</div>
<div class="u-text-capitalize">Capitalize</div>

<!-- Sizing -->
<div class="u-text-xs">12px text</div>
<div class="u-text-sm">13px text</div>
<div class="u-text-base">14px text (default)</div>
<div class="u-text-md">16px text</div>
<div class="u-text-lg">20px text</div>

<!-- Colors -->
<div class="u-text-primary">Green text</div>
<div class="u-text-secondary">Blue text</div>
<div class="u-text-warning">Orange text</div>
<div class="u-text-danger">Red text</div>
<div class="u-text-muted">Gray text</div>
<div class="u-text-disabled">Very gray text</div>

<!-- Special -->
<div class="u-text-nowrap">No line break</div>
<div class="u-text-truncate">Truncates with...</div>
```

#### Background Colors
```html
<div class="u-bg-primary">Green background</div>
<div class="u-bg-secondary">Blue background</div>
<div class="u-bg-warning">Orange background</div>
<div class="u-bg-danger">Red background</div>
<div class="u-bg-white">White background</div>
<div class="u-bg-gray-light">Light gray background</div>
<div class="u-bg-primary-light">Light green background</div>
```

#### Borders
```html
<div class="u-border">Border on all sides</div>
<div class="u-border-top">Border top only</div>
<div class="u-border-bottom">Border bottom only</div>
<div class="u-border-left">Border left only</div>
<div class="u-border-right">Border right only</div>

<div class="u-rounded">Rounded corners (6px)</div>
<div class="u-rounded-sm">Small radius (4px)</div>
<div class="u-rounded-lg">Large radius (8px)</div>
<div class="u-rounded-full">Fully rounded (50%)</div>
```

#### Sizing
```html
<div class="u-w-full">Width: 100%</div>
<div class="u-h-full">Height: 100%</div>
<div class="u-w-auto">Width: auto</div>
<div class="u-h-auto">Height: auto</div>
```

#### Overflow
```html
<div class="u-overflow-auto">Auto scroll</div>
<div class="u-overflow-hidden">Hide overflow</div>
<div class="u-overflow-x-auto">Horizontal scroll</div>
<div class="u-overflow-y-auto">Vertical scroll</div>
```

#### Cursor
```html
<div class="u-cursor-pointer">Looks clickable</div>
<div class="u-cursor-move">Looks draggable</div>
<div class="u-cursor-not-allowed">Looks disabled</div>
```

#### Opacity
```html
<div class="u-opacity-50">50% opacity</div>
<div class="u-opacity-75">75% opacity</div>
<div class="u-opacity-100">100% opacity</div>
```

#### Shadows
```html
<div class="u-shadow-sm">Small shadow</div>
<div class="u-shadow-md">Medium shadow</div>
<div class="u-shadow-lg">Large shadow</div>
<div class="u-shadow-xl">Extra large shadow</div>
```

#### Transitions
```html
<div class="u-transition-fast">Fast 150ms</div>
<div class="u-transition-base">Base 300ms</div>
<div class="u-transition-slow">Slow 500ms</div>
```

---

## 🔧 COMMON PATTERNS

### Centered Box
```html
<div class="u-flex-center u-w-full">Centered content</div>
```

### Card with Padding
```html
<div class="card u-p-lg u-shadow-md">
  Card content here
</div>
```

### Button Group
```html
<div class="u-flex u-flex-gap-md">
  <button class="btn-primary">Save</button>
  <button class="btn-secondary">Cancel</button>
</div>
```

### Form Field
```html
<div class="form-group">
  <label>Field Label</label>
  <input type="text">
</div>
```

### Responsive Grid
```html
<div class="u-grid u-grid-auto u-grid-gap-lg">
  <div class="card">Item 1</div>
  <div class="card">Item 2</div>
  <div class="card">Item 3</div>
</div>
```

### Flexbox Row with Space Between
```html
<div class="u-flex u-flex-between u-flex-align-center">
  <h2>Title</h2>
  <button class="btn-primary">Action</button>
</div>
```

### Table with Scrolling
```html
<div class="u-overflow-x-auto">
  <table>
    <!-- table content -->
  </table>
</div>
```

---

## 📱 RESPONSIVE BREAKPOINTS

Breakpoint values ready for media queries in Phase 2:
```css
/* Mobile first (no query needed for base styles) */
.element { /* Mobile first styles */ }

/* Tablet and up */
@media (min-width: var(--breakpoint-tablet)) {
  .element { /* Tablet+ styles */ }
}

/* Desktop and up */
@media (min-width: var(--breakpoint-desktop)) {
  .element { /* Desktop+ styles */ }
}

/* Wide desktop */
@media (min-width: var(--breakpoint-wide)) {
  .element { /* Wide+ styles */ }
}
```

---

## 💡 BEST PRACTICES

1. **Always use tokens for values** - Don't hardcode colors/spacing
2. **Use semantic component names** - `.card` not `.box-20px-blue`
3. **Combine utilities for layouts** - `class="u-flex u-flex-gap-md u-justify-between"`
4. **Don't create new styles** - Extend existing components first
5. **Keep specificity low** - Utilities (0,1,0) → Components (0,1,0) → Tokens
6. **Document custom CSS** - If you add new styles, explain why

---

## 📞 HELP & RESOURCES

- **Tokens Guide:** See src/styles/tokens.css (77 properties)
- **Components:** See src/styles/components.css (50+ classes)
- **Utilities:** See src/styles/utilities.css (100+ classes)
- **Examples:** CSS_STYLES.md documents real usage
- **Phase 2:** Responsive breakpoints coming soon

---

**Last Updated:** 2026-12-07  
**Version:** 1.0 (Design System Foundation)
