# Implementation Details

## Architecture Overview

This swipe deck framework is built as a single-component navigation system that manages full-screen page transitions with gesture-based controls.

### Core Component: SwipeDeck

**Location**: `components/SwipeDeck.tsx`

**Responsibilities**:
- Gesture detection and threshold evaluation
- State management for active page and animation states
- Oscillating deal path calculation
- URL synchronization
- Keyboard navigation
- Accessibility features

## State Management

### Primary State

```typescript
const [activeIndex, setActiveIndex] = useState(0);
const [isDragging, setIsDragging] = useState(false);
const [isAnimating, setIsAnimating] = useState(false);
const [direction, setDirection] = useState<"next" | "prev" | null>(null);
```

- **activeIndex**: Current visible section (0-based)
- **isDragging**: True when user is actively dragging
- **isAnimating**: True during exit/enter transitions
- **direction**: Navigation direction for current transition

### Oscillation State

```typescript
const [dealStep, setDealStep] = useState(0);
const [dealDirection, setDealDirection] = useState(1);
```

- **dealStep**: Current position in oscillation cycle (0 to DEAL_STEPS-1)
- **dealDirection**: 1 = moving left, -1 = moving right

### Motion Values

```typescript
const y = useMotionValue(0);
```

Framer Motion's `useMotionValue` provides a reactive value for drag position without triggering re-renders.

## Three Visual Modes Implementation

### 1. Resting State

**Condition**: `!isDragging && !direction`

**Styling**:
```typescript
style={{
  borderRadius: 0,
  scale: 1,
  rotateX: 0,
  boxShadow: "none",
}}
```

**Result**: Flat, full-bleed page indistinguishable from a traditional section.

### 2. Dragging State

**Condition**: `isDragging === true`

**Styling**: Applied via `useTransform` hooks that respond to drag distance:

```typescript
const dragDistance = useTransform(y, (value) => Math.abs(value));
const borderRadius = useTransform(dragDistance, [0, 10, 100], [0, 0, 24]);
const scale = useTransform(dragDistance, [0, 10, 200], [1, 1, 0.985]);
const rotateX = useTransform(y, [-200, 0, 200], [2, 0, -2]);
const boxShadow = useTransform(dragDistance, [0, 10, 100], [...]);
```

**Thresholds**:
- Card styling starts at 10px drag distance
- Full effect at ~100-200px

### 3. Entering State

**Condition**: `direction !== null` (navigation in progress)

**Animation**:
```typescript
initial={{
  y: dealOffset.y,
  x: dealOffset.x,
  rotate: dealOffset.rotation,
  opacity: 0,
}}
animate={{
  y: 0,
  x: 0,
  rotate: 0,
  opacity: 1,
}}
transition={{
  type: "spring",
  stiffness: 400,
  damping: 30,
}}
```

**Duration**: ~250ms (spring-based, feels natural)

## Oscillating Deal Path Logic

### Calculation Function

```typescript
const calculateDealOffset = (step: number) => {
  const normalizedStep = step / (DEAL_STEPS - 1); // 0 to 1
  const xOffset = DEAL_X_RANGE - (normalizedStep * DEAL_X_RANGE * 2); // 60 to -60
  const rotation = (xOffset / DEAL_X_RANGE) * DEAL_ROTATION_MAX;
  
  return {
    x: xOffset,
    y: DEAL_Y_OFFSET,
    rotation,
  };
};
```

### Ping-Pong Pattern

**Step progression**:
```
Step 0: x=+60px, rotation=+1.5°
Step 1: x=+45px, rotation=+1.125°
Step 2: x=+30px, rotation=+0.75°
Step 3: x=+15px, rotation=+0.375°
Step 4: x=0px,   rotation=0°
Step 5: x=-15px, rotation=-0.375°
Step 6: x=-30px, rotation=-0.75°
Step 7: x=-45px, rotation=-1.125°
Step 8: x=-60px, rotation=-1.5°
```

**Direction reversal**:
```typescript
let newStep = dealStep + 1;
let newDealDirection = dealDirection;

if (newStep >= DEAL_STEPS) {
  newStep = DEAL_STEPS - 2; // Jump back one step
  newDealDirection = -1;     // Reverse direction
}
```

This creates a smooth oscillation without hard resets.

## Gesture Detection

### Drag Handlers

**Start**:
```typescript
const handleDragStart = () => {
  setIsDragging(true);
};
```

**End**:
```typescript
const handleDragEnd = (_: any, info: PanInfo) => {
  setIsDragging(false);
  
  const { offset, velocity } = info;
  const swipeDistance = Math.abs(offset.y);
  const swipeVelocity = Math.abs(velocity.y);
  
  const shouldCommit = 
    swipeDistance > DRAG_THRESHOLD || 
    swipeVelocity > VELOCITY_THRESHOLD;
  
  if (shouldCommit) {
    if (offset.y < 0 && activeIndex < SECTIONS.length - 1) {
      navigate("next"); // Swipe up
    } else if (offset.y > 0 && activeIndex > 0) {
      navigate("prev"); // Swipe down
    }
  } else {
    y.set(0); // Snap back
  }
};
```

### Thresholds

**Distance**: 140px
- Chosen to require deliberate swipe
- Not too sensitive for accidental triggers
- Works well on mobile and desktop

**Velocity**: 1000px/s
- Allows quick flicks to navigate
- Feels responsive and natural

## Navigation Flow

### Commit Sequence

1. **User commits swipe** (threshold exceeded)
2. **Set animation state**:
   ```typescript
   setIsAnimating(true);
   setDirection("next" or "prev");
   ```
3. **Update oscillation state**:
   ```typescript
   setDealStep(newStep);
   setDealDirection(newDealDirection);
   ```
4. **Exit animation plays** (300ms)
5. **Change active index**:
   ```typescript
   setTimeout(() => {
     setActiveIndex(newIndex);
     setDirection(null);
     setIsAnimating(false);
   }, 300);
   ```
6. **Enter animation plays** (250ms)
7. **Page settles to resting state**

### Page Mounting Strategy

Only two pages are mounted at any time:

1. **During rest**: Only active page
2. **During navigation**: 
   - Exiting page (animating out)
   - Entering page (animating in)

This minimizes DOM nodes and improves performance.

## URL Synchronization

### Implementation

```typescript
useEffect(() => {
  const currentCard = searchParams.get("card");
  const activeCard = SECTIONS[activeIndex].id;
  
  if (currentCard !== activeCard) {
    router.replace(`/?card=${activeCard}`, { scroll: false });
  }
}, [activeIndex, router, searchParams]);
```

### Benefits

- **Deep linking**: Share specific sections
- **Refresh persistence**: Page reloads maintain position
- **Browser history**: Back/forward buttons work (with `router.replace`)
- **Analytics ready**: Track section views via URL

## Keyboard Navigation

### Implementation

```typescript
useEffect(() => {
  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      navigate("next");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      navigate("prev");
    }
  };
  
  window.addEventListener("keydown", handleKeyDown);
  return () => window.removeEventListener("keydown", handleKeyDown);
}, [navigate]);
```

### Key Mappings

- **ArrowDown** (↓): Next section
- **ArrowUp** (↑): Previous section

## Accessibility

### Reduced Motion Support

```typescript
const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

useEffect(() => {
  const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  setPrefersReducedMotion(mediaQuery.matches);
  
  const handler = (e: MediaQueryListEvent) => 
    setPrefersReducedMotion(e.matches);
  
  mediaQuery.addEventListener("change", handler);
  return () => mediaQuery.removeEventListener("change", handler);
}, []);
```

**When enabled**:
- Rotation effects disabled (`rotateX: 0`)
- Spring animations replaced with tweens
- Deal rotation set to 0°

### Touch Action

```typescript
<div style={{ touchAction: "none" }}>
```

Prevents browser scroll interference on touch devices.

## Performance Considerations

### Motion Values vs State

Using `useMotionValue` for drag position avoids re-renders:
```typescript
const y = useMotionValue(0);
```

This value updates 60fps without triggering React reconciliation.

### Transform-based Animations

All animations use CSS transforms (not layout properties):
- `translateY` (not `top`)
- `scale` (not `width`/`height`)
- `rotate` (not manual angle calculations)

This ensures GPU acceleration and smooth 60fps animations.

### Conditional Rendering

```typescript
{direction && (
  <motion.div key={`exit-${activeIndex}`}>
    {/* Exiting page */}
  </motion.div>
)}
```

Exit page only renders during navigation, minimizing DOM nodes.

## Tuning Guide

### Feel Too Sensitive?

Increase thresholds:
```typescript
const DRAG_THRESHOLD = 180;
const VELOCITY_THRESHOLD = 1200;
```

### Card Effect Too Subtle?

Increase scale/rotation:
```typescript
const scale = useTransform(dragDistance, [0, 10, 200], [1, 1, 0.97]);
const rotateX = useTransform(y, [-200, 0, 200], [3, 0, -3]);
```

### Deal Motion Too Fast?

Increase spring damping:
```typescript
transition={{
  type: "spring",
  stiffness: 300,  // Lower = slower
  damping: 40,     // Higher = less bounce
}}
```

### Oscillation Too Wide?

Reduce X range:
```typescript
const DEAL_X_RANGE = 40; // Was 60
```

### More Oscillation Steps?

Increase steps:
```typescript
const DEAL_STEPS = 13; // Was 9
```

## Testing Checklist

### Visual Modes
- [ ] At rest: no border radius, shadow, scale, or rotation
- [ ] During drag: card styling appears after 10px
- [ ] During enter: brief deal motion, then flat

### Navigation
- [ ] Swipe up commits at 140px or 1000px/s
- [ ] Swipe down works in reverse
- [ ] Small swipes snap back
- [ ] One swipe = one section

### Oscillation
- [ ] First swipe: enters from top-right
- [ ] Subsequent swipes: gradually move left
- [ ] After ~9 swipes: direction reverses
- [ ] Pattern continues smoothly

### Accessibility
- [ ] Arrow keys navigate
- [ ] URL updates on navigation
- [ ] Reduced motion removes rotation
- [ ] Touch gestures work on mobile

### Performance
- [ ] Smooth 60fps animations
- [ ] No layout thrashing
- [ ] Only 1-2 pages mounted

## Future Enhancements (Phase 2)

### Content Integration

Replace demo content with real sections:

```typescript
// In SwipeDeck.tsx
import IntroSection from "@/components/sections/IntroSection";
import WorkSection from "@/components/sections/WorkSection";

// Map section IDs to components
const SECTION_COMPONENTS = {
  intro: IntroSection,
  work: WorkSection,
  // ...
};

// In render
const SectionComponent = SECTION_COMPONENTS[activeSection.id];
<SectionComponent />
```

### Horizontal Swipe Support

Add X-axis navigation for sub-sections:

```typescript
drag="x"
onDragEnd={(_, info) => {
  if (Math.abs(info.offset.x) > Math.abs(info.offset.y)) {
    // Handle horizontal swipe
  }
}}
```

### Progress Indicator

Add visual progress bar:

```typescript
<div className="fixed top-0 left-0 right-0 h-1 bg-gray-200">
  <motion.div
    className="h-full bg-black"
    style={{ width: `${((activeIndex + 1) / SECTIONS.length) * 100}%` }}
  />
</div>
```

### Preloading

Preload adjacent section images/data:

```typescript
useEffect(() => {
  const nextIndex = activeIndex + 1;
  if (nextIndex < SECTIONS.length) {
    // Preload next section assets
  }
}, [activeIndex]);
```

