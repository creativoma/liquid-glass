---
name: liquid-glass
description: Adds liquid glass UI to a React app with the @creativoma/liquid-glass npm package. Use when the user asks for liquid glass, glassmorphism, frosted or refracting glass, Apple-style glass, or glass buttons, cards, navbars or modals in React.
---

# Liquid Glass

Install the package and import from it. Never re-implement the SVG filters by hand.

```bash
npm install @creativoma/liquid-glass
```

```tsx
import { LiquidGlass, GlassButton, GlassCard } from '@creativoma/liquid-glass'
```

Use the project's package manager (pnpm, yarn or bun) if it is not npm.

## Pick a component

| Need                                      | Use           |
| ----------------------------------------- | ------------- |
| An action or a link                       | `GlassButton` |
| A block of content                        | `GlassCard`   |
| Navbar, modal, toolbar or anything custom | `LiquidGlass` |

## Things that are easy to get wrong

1. Layout classes (`flex`, `grid`, `gap-*`) go on `contentClassName`, not `className`.
2. The border radius goes on `className` or `style` of the component itself.
3. `disabled` on `LiquidGlass` and `GlassCard` turns off the effect. On `GlassButton` it disables the button; use `effect={false}` to remove its glass.
4. Glass is invisible over a flat colour. Put it over an image, gradient or content.
5. `refraction` (0 to 1) only renders in Chromium. Never make the design depend on it.
6. No CSS import, provider or `"use client"` wrapper is needed.

## Full reference

Read `node_modules/@creativoma/liquid-glass/public/llms.txt` after installing, or https://liquid-glass-tan.vercel.app/llms.txt.
