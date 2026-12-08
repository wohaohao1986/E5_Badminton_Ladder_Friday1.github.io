# UI Design Skill — E5 Badminton Ladder

Use this guide when building or updating UI in the Ladder or Opens pages.

## 1) Mobile-First Approach

### What to do
- Write base styles for small screens first.
- Add enhancements with media queries for tablet/desktop.

### Breakpoint pattern
```css
/* Base: mobile first */
.card {
  padding: 12px;
  border-radius: 8px;
}

@media (min-width: 480px) {
  .card {
    padding: 16px;
  }
}

@media (min-width: 768px) {
  .card {
    padding: 20px;
  }
}
```

### When to use
- Any new component or layout.

### Common pitfalls
- Starting from desktop and patching mobile later.
- Fixed widths that overflow on phones.

## 2) CSS Custom Properties

### What to do
- Define tokens in `:root` for color, spacing, radius, and typography.
- Override only what is needed in media queries.

### Token pattern
```css
:root {
  --color-primary: #4CAF50;
  --color-danger: #f44336;
  --space-2: 8px;
  --space-3: 12px;
  --radius-md: 8px;
}

.btn-primary {
  background: var(--color-primary);
  border-radius: var(--radius-md);
  padding: var(--space-2) var(--space-3);
}
```

### Media override pattern
```css
@media (min-width: 768px) {
  :root {
    --space-3: 14px;
  }
}
```

### When to use
- Shared UI values across multiple pages/components.

### Common pitfalls
- Hardcoding the same hex values in many files.
- Overriding too many tokens per breakpoint, causing drift.

## 3) Component Patterns

### Buttons
```html
<button class="btn-primary">保存</button>
<button class="btn-info">编辑</button>
<button class="btn-danger">删除</button>
```
- Use clear action hierarchy: primary for main action, danger for destructive.

### Modals
```html
<div class="modal-overlay">
  <div class="modal-content">
    <h3>管理员验证</h3>
    <!-- form fields -->
  </div>
</div>
```
- Keep one clear primary action and one cancel action.

### Tables
```html
<div style="overflow-x:auto;">
  <table>
    <thead><tr><th>排名</th><th>选手</th></tr></thead>
    <tbody><!-- rows --></tbody>
  </table>
</div>
```
- Always wrap in horizontal-scroll container for mobile safety.

### Forms
```html
<label for="new-player-name">选手姓名</label>
<input id="new-player-name" type="text" />
```
- Prefer explicit labels and consistent spacing.

### When to use
- Reuse these patterns before inventing new component structures.

### Common pitfalls
- Clickable `<div>` in place of `<button>`.
- Missing table overflow wrapper on small screens.

## 4) Responsive Design

### What to do
- Keep touch targets at least `44x44px`.
- Use `flex-wrap: wrap` for button rows and controls.
- Use fluid sizing (`%`, `min-width`, `flex`) over fixed-width containers.

### Example
```css
.toolbar {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.toolbar button {
  min-height: 44px;
}
```

### Overflow handling
```css
.table-wrap {
  overflow-x: auto;
}
```

### Common pitfalls
- Tiny tap targets.
- Non-wrapping control rows that clip on phone screens.

## 5) Accessibility Guidelines

### Color contrast
- Maintain minimum contrast ratio ~4.5:1 for normal text.
- Do not rely on color alone for meaning.

### Keyboard navigation
- Ensure all interactive controls are reachable via keyboard.
- Preserve visible focus styling.

### Screen reader support
- Use semantic controls (`button`, `label`, `input`, `table`, headings).
- Provide `aria-label` for icon-only buttons.

### Example
```html
<button type="button" aria-label="关闭">×</button>
```

### Common pitfalls
- Missing labels for inputs.
- Icon buttons without text alternative.
- Low-contrast text in status badges.

