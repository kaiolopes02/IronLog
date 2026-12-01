---
name: IronLog
description: A warm-paper training ledger for offline strength logging.
colors:
  ground: "#141311"
  surface: "#1D1B17"
  raised: "#27231C"
  line: "#3B352B"
  ink: "#F6F1E6"
  muted: "#ADA595"
  rust: "#E06A57"
  rust-deep: "#AC3729"
  success: "#7FC79A"
  danger: "#F08A7F"
  danger-strong: "#B23A2B"
  on-danger: "#FFF6F2"
  ground-light: "#F6F2E9"
  surface-light: "#FFFDF7"
  raised-light: "#F0EADB"
  line-light: "#E0D9C9"
  ink-light: "#1C1A15"
  muted-light: "#6F6A5E"
  success-light: "#2F6B4F"
  danger-light: "#A32B20"
typography:
  display:
    fontFamily: "Spectral, Georgia, serif"
    fontSize: "30px"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Source Sans 3, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Source Sans 3, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "0.14em"
  caption:
    fontFamily: "Source Sans 3, system-ui, sans-serif"
    fontSize: "10px"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "0.08em"
  micro:
    fontFamily: "Source Sans 3, system-ui, sans-serif"
    fontSize: "8px"
    fontWeight: 500
    lineHeight: 1.25
    letterSpacing: "0.04em"
  month:
    fontFamily: "Source Sans 3, system-ui, sans-serif"
    fontSize: "9px"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "0.06em"
  title:
    fontFamily: "Source Sans 3, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: 1.35
  session-title:
    fontFamily: "Spectral, Georgia, serif"
    fontSize: "22px"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.02em"
rounded:
  sm: "8px"
  md: "10px"
  lg: "14px"
  xl: "18px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  2xl: "24px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
    rounded: "{rounded.md}"
    padding: "14px 18px"
    height: "48px"
  button-danger:
    backgroundColor: "{colors.danger-strong}"
    textColor: "{colors.on-danger}"
    rounded: "{rounded.md}"
    padding: "14px 18px"
    height: "48px"
  button-outline:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "14px 18px"
    height: "48px"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "16px"
  input:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "48px"
  bottom-nav:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.muted}"
    height: "64px"
---

# Design System: IronLog

## Overview

**Creative North Star: "The Training Ledger"**

IronLog looks like the notebook a serious lifter would keep: warm paper, black ink, a single rust margin, and numbers that line up. The interface is a working tool first. Its character comes from the record itself — ruled rows, tabular numerals, a date stamp, a line that shows the week travelled — not from decoration.

The system is deliberately flat and quiet. There are no gradients, glass panels, neon glows, mascots, or gamified badges. Depth comes from tonal paper surfaces and one-pixel rules. The serif display face gives the product a durable, editorial voice; the sans body and labels keep the gym-floor task fast.

**Key Characteristics:**
- Warm ink or warm paper ground, never pure black or pure white.
- Rust marks state, route, margin, and destruction; it never fills the primary action.
- Spectral speaks in headings and large figures; Source Sans 3 does the work.
- Horizontal rules, dotted leaders, and tabular numbers carry the ledger metaphor.
- One authored motion: the weekly route line draws itself on mount.

## Colors

A two-paper palette: warm charcoal for night training and uncoated paper for daylight. The single rust accent behaves like a margin mark.

### Primary

- **Rust** (#E06A57 dark / #AC3729 light): active navigation, focus rings, the route line, current stations, selected filters, and destructive emphasis. It is the margin, not the wallpaper.

### Neutral

- **Warm Ink** (#141311): the dark ground; the app's default identity.
- **Charcoal Sheet** (#1D1B17): cards and sheets on the dark ground.
- **Raised Charcoal** (#27231C): inputs, steppers, and pressed surfaces.
- **Warm Paper** (#F6F2E9): the light ground.
- **Paper White** (#FFFDF7): cards on the light ground.
- **Raised Paper** (#F0EADB): inputs and inactive segments in light mode.
- **Rule** (#3B352B dark / #E0D9C9 light): every hairline, separator, and chart track.
- **Ink** (#F6F1E6 dark / #1C1A15 light): primary text.
- **Muted Ink** (#ADA595 dark / #6F6A5E light): labels, metadata, and secondary rows.

### Named Rules

**The Red Margin Rule.** Rust never fills the primary action. Primary buttons are ink on paper (or paper on ink); rust belongs to state, route, focus, and the destructive edge.

**The No Pure Extremes Rule.** Never use #000000 or #FFFFFF as a ground or a text color. The warm paper and warm ink pair is the identity.

## Typography

**Display Font:** Spectral (with Georgia, serif)
**Body Font:** Source Sans 3 (with system-ui, sans-serif)
**Label Font:** Source Sans 3, uppercase, tracked

**Character:** A printed training log, not a magazine. Spectral gives headings and large figures their authority; Source Sans 3 keeps dense lists, controls, and labels legible at speed.

### Hierarchy

- **Display** (600, 30px, 1.05, -0.025em): screen titles and the session name. One per screen.
- **Headline** (600, 24px, 1.1): large stat values and the route total. Spectral.
- **Title** (600, 14–16px, 1.3): card titles, exercise names, row labels. Source Sans 3.
- **Body** (400, 14–16px, 1.5): descriptions, settings copy, exercise metadata. Maximum measure is the app column, not a reading column.
- **Label** (600, 10–11px, 1.4, 0.14em, uppercase): section eyebrows, column headers, badges, and station labels. Source Sans 3.

### Named Rules

**The Serif Speaks Rule.** Spectral is for headings and numerals that deserve weight. Never set controls, labels, body copy, or table rows in Spectral.

**The Aligned Digits Rule.** Every number that can change uses `font-variant-numeric: tabular-nums`. Volume, loads, reps, timers, and chart values must not jitter.

## Layout

The app is a single mobile column capped at 36rem (576px) and centred on wide screens. At 1024px and above the shell widens to `max-w-5xl` and Home becomes a two-column ledger: a working column with the brand, greeting, ledger, route and actions, and a 20rem rail with a compact weekly-sets card, routines, recent history and the privacy note. Focused task screens (session, settings, editor) stay a 36rem column centred inside the wide shell. Gutters are 16px; the internal rhythm is 4px, with 12–20px between blocks. Screens use the same shell: a screen header, a scrolling content area, and a fixed five-item bottom navigation 64px tall plus the device safe area.

Density is comfortable rather than airy: lists use 48px rows, cards use 12–16px padding, and settings groups separate at 24px. The active-workout screen is the densest surface and is allowed to stack controls vertically; elsewhere, two-column rows are preferred over nested cards.

## Elevation & Depth

The system is flat. Depth is tonal: ground, surface, raised, and rule lines. There are no ambient shadows on cards, buttons, or inputs. A modal sheet earns a single black 75% backdrop; that is the only overlay. Focus is a 2px rust outline offset by 2px, not a glow.

## Shapes

Corners are soft but not pill-shaped: 8px for small controls, 10px for buttons and inputs, 14px for cards, 18px for sheets. Badges and status pills are fully round. Borders are always 1px and always full rectangles; never a coloured bar down one side of a box. The route chart uses 3px round-capped lines and circles, the only intentionally drawn geometry in the system.

## Components

### Buttons

- **Shape:** 10px radius, 48px minimum height, 14–18px horizontal padding.
- **Primary:** ink background with ground-coloured text. In light mode this is near-black on paper; in dark mode it is paper on ink. This is the only filled action.
- **Danger:** deep rust background with warm white text. Reserved for discard and erase.
- **Outline / Ghost:** surface or transparent ground with a 1px rule; text in ink or muted.
- **Focus:** 2px rust outline, 2px offset. Disabled controls drop to 40% opacity.

### Chips and Badges

- **Style:** fully rounded, 10–11px label text, 1px rule border.
- **State:** selected filters use rust text and a rust border; neutral badges use muted text on raised ground. A primary badge uses a rust border with a 10% rust tint.

### Cards and Containers

- **Corner:** 14px.
- **Ground:** surface; never nested cards.
- **Border:** 1px rule.
- **Padding:** 12–16px.
- **Depth:** tone only; no shadow.

### Inputs and Steppers

- **Style:** 48px minimum height, 10px radius, raised ground, 1px rule.
- **Focus:** rule shifts to rust plus the global focus outline.
- **Stepper:** minus and plus targets are 48px; the value sits in tabular numerals; typing is a fallback path.

### Navigation

Fixed bottom navigation, five equal items, 64px plus safe area. Icons are 20px line drawings. The active item is rust; inactive items are muted. Labels are 10px sans, sentence case. The app shell never uses a hamburger or a drawer.

### Signature: The Route

The weekly volume route is the product's one graphic gesture. A muted track runs across the period; the travelled portion is a 3px rust line; stations are small circles; the current station is larger and filled. On mount the rust line draws once in 900ms with an ease-out curve. Reduced motion removes the draw and shows the finished line. The route is always accompanied by a text total and an accessible label.

### Ledger Stats

On the Home screen, weekly values use dotted leaders: label on the left, flexible dotted rule, tabular value on the right. This is the ledger's most literal moment and replaces a row of three generic stat cards.

## Do's and Don'ts

### Do:

- **Do** use the warm paper/ink pair for every surface; check both themes before shipping.
- **Do** keep primary actions ink-filled and rust for state, route, focus, and destruction.
- **Do** set changing numbers in tabular numerals.
- **Do** keep touch targets at 48px and respect `prefers-reduced-motion`.
- **Do** use the route chart for time-based progress; it is the signature, not a decoration.
- **Do** write labels as actions ("Adicionar série", "Finalizar") and errors as problem plus recovery.

### Don't:

- **Don't** use pure black or pure white.
- **Don't** use gradients, glass, blur, neon, or zero-offset coloured halos.
- **Don't** put Spectral in controls, labels, or body copy.
- **Don't** nest cards or use a card grid as the page structure.
- **Don't** use a coloured bar down one side of a rounded box.
- **Don't** use rust as a large background field; its rarity is the point.
- **Don't** animate every section; the route draw is the one authored moment.
