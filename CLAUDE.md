# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Pizza Sofia is an interactive pizza-making game built with React 19 and Vite 8, deployed to iOS via Capacitor 8. The entire game lives in a single component file (`src/PizzaGame.jsx`).

## Commands

- `npm run dev -- --port 8081` — Start dev server (always use port 8081)
- `npm run build` — Build to `dist/`
- `npm run preview` — Preview production build
- No test framework is configured

### iOS Deployment

After building, sync to iOS with Capacitor:
```
npx cap sync ios
npx cap open ios
```

## Architecture

The app has three source files:
- **`src/main.jsx`** — React 19 entry point
- **`src/App.jsx`** — Root component, initializes Capacitor Status Bar
- **`src/PizzaGame.jsx`** — The entire game (~1000 lines)

### PizzaGame.jsx Structure

The file is organized with ASCII section headers into these areas:

1. **Sound system** (`useSound` hook) — Web Audio API oscillators for knead, sauce, pop, sizzle, and win sounds
2. **Utility functions** — `makeRand(seed)` seeded PRNG, `makeBlobPath`/`makeSaucePath` for SVG blob generation with quadratic beziers
3. **`renderPizzaTopping(type, uid, size)`** — Renders toppings as either PNG images (`pe`, `pp`) or inline SVGs (`mu`, `ch`, `ol`). Each instance uses seeded randomness from `uid` for visual variation
4. **Constants** — `TOPPINGS` array, step counts (`KNEAD_MAX=10`, `SAUCE_MAX=8`, `TOPPING_MIN=12`), `STEPS` phase list
5. **CSS** — Inline `<style>` block with keyframe animations (bounce, squish, popIn, confettiFall, flicker, etc.)
6. **Sub-components** — `ProgressBar`, `MeltedCheeseLayer`, `Pizza`, `ToppingBtn`
7. **Main `PizzaGame` component** — State machine with 5 phases: dough → sauce → toppings → bake → done

### Game Phases

- **Dough**: Tap to knead; blob path morphs from rough to smooth circle via CSS `d` attribute interpolation
- **Sauce**: Tap pizza to spread sauce blob outward
- **Toppings**: Select ingredient, tap pizza to place (circular hit-test rejects taps outside crust)
- **Bake**: Oven with animated flames; tap to counter-rotate pizza; progress meter with raw/perfect/burned zones
- **Done**: Result screen with optional confetti

### Topping Assets

PNG images in `public/toppings/` (pepperoni, pepper, tomato). Mushroom, cheese, and olive are rendered as inline SVGs in the cartoon illustrated style (bold dark outlines, gradient fills, highlight spots).

## Key Patterns

- **Seeded PRNG**: `makeRand(seed)` generates deterministic random values so identical `uid`s always produce identical topping/blob visuals
- **Blob paths**: Dough and sauce shapes use quadratic bezier curves through midpoints of radial sample points, with roughness decreasing as progress increases
- **No emojis**: The UI uses text-only labels throughout — do not add emojis
- **Vite base path**: Set to `"./"` (relative) for Capacitor WebView compatibility
- **iOS**: Portrait-locked, status bar overlay mode, safe area insets via `env(safe-area-inset-*)`
