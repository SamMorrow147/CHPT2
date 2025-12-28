# Clubhaus PT2 - Full-Screen Swipe Deck

A sophisticated full-screen navigation framework with TikTok-like swipe gestures and subtle oscillating card entrance animations.

## Features

### Core Navigation
- **One swipe = one section**: Vertical swipe gestures for intuitive navigation
- **Snap behavior**: Commits navigation based on distance (140px) or velocity (1000px/s) thresholds
- **Full-screen pages**: Each section fills 100% of viewport at rest
- **Minimal mounting**: Only active + one adjacent page mounted at a time

### Three Visual Modes

1. **Resting State**
   - Flat, full-bleed page
   - No border radius, shadow, scale, or rotation
   - Indistinguishable from traditional full-screen section

2. **Dragging State**
   - Card styling appears after 10px drag threshold
   - Border radius: 0 → 24px
   - Scale: 1 → 0.985
   - Subtle rotation: ±2° based on drag
   - Soft shadow fades in

3. **Entering State**
   - Brief "dealing" motion from oscillating position
   - Duration: ~250ms
   - Settles to flat full-bleed immediately after

### Oscillating Deal Path

The entrance animation follows a ping-pong pattern that never resets:

- **Pattern**: right → center → left → center → right (repeats)
- **X range**: +60px to -60px
- **Y offset**: -30px (consistent)
- **Rotation**: ±1.5° at extremes
- **Steps**: 9 positions before reversing direction

### Accessibility

- **Keyboard navigation**: Arrow keys (↑/↓) for prev/next
- **Reduced motion**: Respects `prefers-reduced-motion` preference
  - Removes rotation effects
  - Uses tween instead of spring animations
- **URL sync**: Deep linkable via `?card=section-id`
- **Touch-friendly**: Optimized drag thresholds for mobile

## Technology Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Animation**: Framer Motion 11
- **Styling**: Tailwind CSS 3

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
npm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
├── app/
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Home page with Suspense wrapper
│   └── globals.css         # Global styles
├── components/
│   └── SwipeDeck.tsx       # Core swipe deck component
└── lib/
    └── sections.ts         # Section data model
```

## Configuration

### Sections

Edit `lib/sections.ts` to add/modify sections:

```typescript
export const SECTIONS: Section[] = [
  {
    id: "intro",
    title: "Introduction",
    description: "Section description",
    backgroundColor: "#f5f5f5",
    textColor: "#000000",
  },
  // ... more sections
];
```

### Thresholds

Adjust in `components/SwipeDeck.tsx`:

```typescript
const DRAG_THRESHOLD = 140;        // Distance to commit (px)
const VELOCITY_THRESHOLD = 1000;   // Velocity to commit (px/s)
const CARD_STYLE_THRESHOLD = 10;   // Distance to show card styling (px)
```

### Deal Path

Customize oscillation in `components/SwipeDeck.tsx`:

```typescript
const DEAL_STEPS = 9;              // Steps before reversing
const DEAL_X_RANGE = 60;           // Max X offset (px)
const DEAL_Y_OFFSET = -30;         // Y offset (px)
const DEAL_ROTATION_MAX = 1.5;     // Max rotation (degrees)
```

## Acceptance Checklist

✅ At rest, pages look like normal website sections  
✅ One swipe always moves exactly one section  
✅ Card styling appears only while dragging  
✅ Entry motion is subtle and quick  
✅ Deal path oscillates smoothly left ↔ right  
✅ No hard resets of deal position  
✅ No visible card stack at any time  
✅ URL reflects current section  
✅ Keyboard navigation works  
✅ Reduced motion is respected  
✅ Only two pages mounted at once  

## Phase 2 Preparation

This framework is designed to accept existing site sections as drop-in content. The SwipeDeck component acts as a navigation wrapper that can contain any React components as section content.

To integrate existing sections:
1. Import your section components
2. Update the `SECTIONS` array to reference them
3. Replace the demo content in the render with your components

