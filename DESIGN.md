# Sora design system

- Tokens: `apps/web/src/app/globals.css`. Use token classes, never raw palette values.
- Colour: neutral greys (canvas `#FEFEFE`/`#0E0E0E`, surface `#F4F4F4`/`#141414`, sunken `#EBEBEB`/`#1B1B1B`) plus one blue-violet accent (`#7789E6`/`#5266C7`). Accent is for the main action, current selection, focus and progress.
- Contrast: soft ink (`#363636`/`#CCCCCC`) and muted text (`#686868`/`#8E8E8E`); body pairs pass AA. Lines and control borders are capped at 3% opacity (black/3 in light, white/3 in dark). Semantic accent, focus and error borders use 50% opacity. `--track` carries the switch fill.
- Status: mark and label, never colour alone.
- Type: Onest at 30, 24, 16 and 14px. Radius: 24px controls (pill at control height), 28px panels.
- Motion: tokens in `components/motion.tsx` within `MotionConfig reducedMotion="user"`. UI feedback uses 160–200ms with `cubic-bezier(0.23, 1, 0.32, 1)` (hover/press) or springs; drawers use 280ms with `cubic-bezier(0.32, 0.72, 0, 1)`. Hover motion is gated to fine pointers. No hover shadows.
- Components: `components/ds`. Live examples: `/design-system`.
