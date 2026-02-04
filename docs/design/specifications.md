# Design Specifications

## Display Target

| Property | Value |
|----------|-------|
| Resolution | 1920 × 1080 (Full HD) |
| Aspect Ratio | 16:9 |
| Target Device | Projector / Large TV |
| Viewing Distance | 3-10 meters |

---

## Color Palette

### Primary Colors

| Name | Hex | Usage |
|------|-----|-------|
| **Background Dark** | `#1A1A2E` | Main background |
| **Track Green** | `#2D5016` | Race track dark |
| **Track Light** | `#4A7C2E` | Race track gradient |

### Accent Colors

| Name | Hex | Usage |
|------|-----|-------|
| **Gold** | `#E6B800` | Winner, highlights |
| **Silver** | `#C0C0C0` | 2nd place |
| **Bronze** | `#CD7F32` | 3rd place |
| **Danger Red** | `#C0392B` | Urgent, excitement |

### UI Colors

| Name | Hex | Usage |
|------|-----|-------|
| **White** | `#FFFFFF` | Text on dark |
| **Gray Light** | `#FFFFFF30` | Lane dividers |
| **Gray Text** | `#A0A0A0` | Secondary text |
| **Success Green** | `#27AE60` | Checkmarks |

---

## Typography

### Font Stack

```css
font-family: 'Inter', 'Roboto', 'Segoe UI', system-ui, sans-serif;
```

### Sizes (for 1080p projection)

| Element | Size | Weight |
|---------|------|--------|
| Countdown Number | 200px | Bold |
| Winner Name | 72px | Bold |
| Section Title | 48px | Semi-bold |
| Horse Name | 32px | Medium |
| Body Text | 24px | Normal |
| Small Label | 18px | Normal |

---

## Spacing

### Grid System

```
┌──────────────────────────────────────────────────────────────┐
│  Padding: 40px                                                │
│  ┌──────────────────────────────────────────────────────────┐│
│  │  Content Area: 1840 × 1000                               ││
│  │                                                          ││
│  └──────────────────────────────────────────────────────────┘│
└──────────────────────────────────────────────────────────────┘
```

| Spacing | Value |
|---------|-------|
| Page Padding | 40px |
| Section Gap | 32px |
| Card Padding | 24px |
| Element Gap | 16px |
| Tight Gap | 8px |

---

## Components

### Buttons

```
┌───────────────────────────────┐
│   🏇  BẮT ĐẦU ĐUA            │  Primary: Gold bg, dark text
└───────────────────────────────┘

┌───────────────────────────────┐
│      📋 Xem lịch sử          │  Secondary: Transparent, white border
└───────────────────────────────┘
```

| State | Style |
|-------|-------|
| Default | bg-gold, text-dark |
| Hover | brightness 1.1, scale 1.02 |
| Active | brightness 0.9 |
| Disabled | opacity 0.5 |

### Cards

```
┌──────────────────────────────────────┐
│  Border-radius: 12px                  │
│  Background: rgba(255,255,255,0.05)  │
│  Border: 1px solid rgba(255,255,255,0.1) │
└──────────────────────────────────────┘
```

### Avatar

| Size | Usage |
|------|-------|
| 128px | Winner spotlight |
| 96px | Podium 2nd, 3rd |
| 48px | List item |
| 32px | Racing lane |

---

## Animation Timing

| Animation | Duration | Easing |
|-----------|----------|--------|
| Page transition | 300ms | ease-out |
| Button hover | 150ms | ease |
| Countdown | 1000ms each | linear |
| Horse movement | continuous | bezier |
| Confetti | 8000ms | gravity |
| Podium rise | 500ms | ease-out |
| Victory flash | 100ms | linear |

---

## Responsive Breakpoints

| Screen | Behavior |
|--------|----------|
| 1920×1080 | Full design |
| 1280×720 | Scale 0.67× |
| Below 1280 | Warning message |
