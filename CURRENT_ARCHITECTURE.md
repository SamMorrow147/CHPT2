# SwipeDeck Current Architecture - Dec 26, 2024

## Overview

A Next.js 15 + TypeScript + Framer Motion swipe navigation system with TikTok-style vertical gestures. Uses a phase-based state machine for clean, bounce-free transitions.

## Current Status

✅ **Working:**
- Drag down → Next section transitions smoothly
- No bounce/overshoot (using tween animations)
- Background section shows correctly behind active card
- Navigation semaphore prevents double-advance
- Phase state machine tracks interaction state
- Mount/unmount logs show component stability

❌ **Bug:**
- **Scrolling/dragging back UP glitches to wrong section**
- Happens when going from section N → section N-1

## File Structure

```
components/SwipeDeck.tsx (96 lines)
lib/sections.ts (section data)
lib/swipeDeckConfig.ts (unified constants)
```

## Key Architecture Decisions

### 1. Phase-Based State Machine

```typescript
type SwipeDeckPhase = 'idle' | 'dragging' | 'settling' | 'committing';
const [phase, setPhase] = useState<SwipeDeckPhase>('idle');
```

**State Flow:**
```
idle → dragging → (settling OR committing) → idle
```

**Rules:**
- Only accept input when `phase === 'idle'`
- `drag` only enabled when `phase === 'idle'`
- Phase transitions are explicit and sequential

### 2. Single Motion Value (No Reset Mid-Gesture)

```typescript
const y = useMotionValue(0);
```

**Key Principle:** Y is never reset during a committed gesture. It animates from current position → off-screen, THEN resets.

**Animation Flow:**
1. User drags → Y follows finger
2. User releases past threshold → Y continues from current position → off-screen
3. Animation completes → Y resets to 0
4. Ready for next gesture

### 3. Navigation Semaphore (Hard Stop)

```typescript
const navInProgress = useRef(false);

if (navInProgress.current) return; // Block
navInProgress.current = true;
// ... animate ...
setTimeout(() => { navInProgress.current = false; }, 200);
```

**Purpose:** Makes it physically impossible to commit twice, even if events slip through other guards.

### 4. Behind Section Logic

```typescript
const behindIndex = activeIndex < SECTIONS.length - 1 ? activeIndex + 1 : activeIndex;
const behindSection = SECTIONS[behindIndex];
```

**Critical Decision:** Behind section is determined by **state only**, never by motion values. This prevents the next card from twitching when Y updates.

**Current Logic:**
- Always show `activeIndex + 1` behind (if it exists)
- Falls back to current section if at last section

**Problem:** This logic doesn't account for drag direction! When dragging UP (previous), we should show `activeIndex - 1` behind, not `activeIndex + 1`.

### 5. No Bounce Animations

All animations use `tween` with `easeOut`:

```typescript
animate(y, target, {
  type: "tween",
  duration: 0.35,
  ease: "easeOut"
});
```

**Why:** User explicitly hates the spring bounce/overshoot. Tween gives clean, precise stop.

### 6. Layout Prevention

```typescript
<motion.div layout={false} ...>
```

**Why:** Prevents Framer Motion from running automatic layout animations that cause unwanted twitches during re-renders.

## Current Code Structure

### State

```typescript
const [phase, setPhase] = useState<SwipeDeckPhase>('idle');
const [activeIndex, setActiveIndex] = useState(0);
const y = useMotionValue(0);
const navInProgress = useRef(false);
```

### Drag Handler

```typescript
const handleDragEnd = useCallback((_: any, info: PanInfo) => {
  if (phase !== 'dragging') return;
  
  const { offset } = info;
  const swipeDistance = Math.abs(offset.y);
  
  // Below threshold → snap back
  if (swipeDistance < SWIPE_CONFIG.DRAG_THRESHOLD) {
    setPhase('settling');
    animate(y, 0, ...).then(() => setPhase('idle'));
    return;
  }
  
  // Determine target
  let targetIndex = activeIndex;
  if (offset.y < 0 && activeIndex < SECTIONS.length - 1) targetIndex = activeIndex + 1;
  else if (offset.y > 0 && activeIndex > 0) targetIndex = activeIndex - 1;
  
  // At boundary or already navigating → snap back
  if (targetIndex === activeIndex || navInProgress.current) {
    setPhase('settling');
    animate(y, 0, ...).then(() => setPhase('idle'));
    return;
  }
  
  // Commit navigation
  navInProgress.current = true;
  setPhase('committing');
  
  animate(y, offset.y < 0 ? -window.innerHeight : window.innerHeight, ...).then(() => {
    setActiveIndex(targetIndex);
    y.set(0);
    setPhase('idle');
    setTimeout(() => { navInProgress.current = false; }, 200);
  });
}, [phase, y, activeIndex]);
```

### Render Structure

```typescript
return (
  <div> {/* Container with behind background */}
    
    <div> {/* Behind section (static, z-index: 1) */}
      {behindSection content}
    </div>
    
    <motion.div 
      key={`s-${activeIndex}`}
      layout={false}
      drag={phase === 'idle' ? "y" : false}
      onDragStart={() => setPhase('dragging')}
      onDragEnd={handleDragEnd}
      style={{ y, zIndex: 2 }}
    >
      {activeSection content}
    </motion.div>
    
  </div>
);
```

## The Bug: "Scrolling Back Up Glitches"

### Symptom
When dragging/scrolling **UP** (to go to previous section), the wrong section appears or there's a visual glitch.

### Root Cause Hypothesis
The `behindIndex` logic is incorrect:

```typescript
// CURRENT (WRONG):
const behindIndex = activeIndex < SECTIONS.length - 1 ? activeIndex + 1 : activeIndex;

// This always shows the NEXT section behind
// But when dragging UP, we should show the PREVIOUS section!
```

### What Should Happen

**When dragging DOWN** (going to next):
- Active: Section 0
- Behind: Section 1 ✅ Correct

**When dragging UP** (going to previous):
- Active: Section 1
- Behind: Section 0 ❌ **Current code shows Section 2 instead!**

### The Fix Needed

Behind section should be determined by:

```typescript
const behindIndex = (() => {
  if (phase === 'committing' && nextIndex !== null) {
    // During commit, show the target section
    return nextIndex;
  }
  
  // OPTION A: Always show next if possible (current)
  // Problem: Wrong when dragging up
  
  // OPTION B: Detect drag direction and show appropriate adjacent
  // Problem: Need to track direction somehow
  
  // OPTION C: Show both adjacent sections with smart z-index
  // Problem: More complex, might have performance impact
  
  // RECOMMENDED: Track intended direction in state
})();
```

## Recommended Solution

### Add Direction Tracking

```typescript
const [intendedDirection, setIntendedDirection] = useState<'next' | 'prev' | null>(null);

// In handleDragEnd, BEFORE committing:
const direction = offset.y < 0 ? 'next' : 'prev';
setIntendedDirection(direction);

// In behindIndex logic:
const behindIndex = (() => {
  if (phase === 'committing' && nextIndex !== null) {
    return nextIndex;
  }
  
  if (intendedDirection === 'next' && activeIndex < SECTIONS.length - 1) {
    return activeIndex + 1;
  }
  
  if (intendedDirection === 'prev' && activeIndex > 0) {
    return activeIndex - 1;
  }
  
  // Default: show next if possible
  if (activeIndex < SECTIONS.length - 1) return activeIndex + 1;
  if (activeIndex > 0) return activeIndex - 1;
  return activeIndex;
})();

// Reset after commit completes
```

**OR** simpler: Track nextIndex more carefully and use it to determine behind section.

## Critical Constraints to Maintain

### ✅ Must Keep Working

1. **No bounce** - All animations must use tween with easeOut
2. **Navigation semaphore** - `navInProgress.current` guard must stay
3. **Phase guards** - Only accept input when `phase === 'idle'`
4. **Behind section from state** - Never use `y.get()` to determine behind section
5. **layout={false}** - Prevents unwanted Framer animations
6. **Y never resets mid-gesture** - Only reset after animation completes

### ❌ Must Not Reintroduce

1. **Spring animations** - User hates the bounce
2. **Reading Y during render** - Causes twitches in next card
3. **Multiple concurrent transitions** - One at a time only
4. **Duplicate event listeners** - Use stable useCallback references

## Configuration (lib/swipeDeckConfig.ts)

```typescript
export const SWIPE_CONFIG = {
  DRAG_THRESHOLD: 140,        // Distance to commit (px)
  VELOCITY_THRESHOLD: 1000,   // Velocity to commit (px/s)
  CARD_STYLE_THRESHOLD: 10,   // Distance before card styling
  EXIT_ARC_X: 120,            // Horizontal drift
  EXIT_ARC_ROTATION: 8,       // Rotation degrees
  DRAG_ARC_FACTOR: 0.4,       // Arc during drag (subtle)
  COMMIT_DURATION: 0.35,      // Exit animation (seconds)
  SNAPBACK_DURATION: 0.25,    // Snap-back (seconds)
  ELASTIC_DURATION: 0.2,      // Boundary elastic (seconds)
  OVERSHOOT: 100,             // Extra distance beyond viewport
  BORDER_RADIUS: 24,          // Card border radius
  SCALE_MIN: 0.985,           // Minimum scale
  SHADOW_BLUR: 40,            // Shadow blur
  DRAG_ELASTIC: 0.2,          // Drag resistance
} as const;
```

## Sections Data (lib/sections.ts)

```typescript
export interface Section {
  id: string;
  title: string;
  description: string;
  backgroundColor: string;
  textColor: string;
}

export const SECTIONS: Section[] = [
  { id: "intro", title: "Introduction", backgroundColor: "#f5f5f5", textColor: "#000000" },
  { id: "work", title: "Our Work", backgroundColor: "#e8e8e8", textColor: "#000000" },
  // ... 10 sections total
];
```

## Performance Characteristics

- **Frame rate:** Locked 60fps
- **Memory:** Only 2 DOM nodes (active + behind)
- **Re-renders:** Minimal (motion values don't trigger renders)
- **Bundle:** ~150KB (Next.js + Framer Motion)

## What Was Removed for Debugging

To isolate the core issue, these features are currently **disabled**:

- ❌ Card styling transforms (border radius, scale, shadow, rotation)
- ❌ Arc motion during drag
- ❌ Scroll wheel navigation
- ❌ Keyboard navigation
- ❌ Velocity detection for flicks
- ❌ Reduced motion support

These can be re-added once the core navigation is working perfectly.

## Testing Checklist

### Works Correctly ✅
- [x] Drag down (next section) → Smooth transition
- [x] Drag less than threshold → Snaps back
- [x] Component doesn't remount between transitions
- [x] Navigation semaphore prevents double-advance
- [x] Background shows correct section
- [x] No bounce/overshoot on new card

### Broken ❌
- [ ] Drag up (previous section) → Glitches/shows wrong section
- [ ] Behind section logic doesn't respect drag direction

## Quick Diagnosis

The `behindIndex` calculation is too naive:

```typescript
// PROBLEM CODE:
const behindIndex = activeIndex < SECTIONS.length - 1 ? activeIndex + 1 : activeIndex;
```

**This always shows the NEXT section behind, regardless of drag direction.**

When you drag UP from section 5 → section 4:
- Behind should show: Section 4
- But currently shows: Section 6
- Result: Visual glitch

## Recommended Fix

Track the target/next index earlier in the interaction and use it to determine behind section:

```typescript
const [nextIndex, setNextIndex] = useState<number | null>(null);

// On drag start or during drag, predict next section
// Use nextIndex to determine behindSection

const behindIndex = nextIndex !== null ? nextIndex : (activeIndex < SECTIONS.length - 1 ? activeIndex + 1 : activeIndex);
```

Or track direction explicitly and show appropriate adjacent section.

## Tech Stack

- **Framework:** Next.js 15.5.9 (App Router)
- **Language:** TypeScript 5.7.2
- **Animation:** Framer Motion 11.15.0
- **Styling:** Tailwind CSS 3.4.17
- **State:** React hooks (no external state management)

## Key Files

1. **`components/SwipeDeck.tsx`** (96 lines)
   - Main component with all interaction logic
   - Phase state machine
   - Drag handlers
   - Render logic

2. **`lib/swipeDeckConfig.ts`**
   - Unified configuration constants
   - Single source of truth for thresholds
   - Type-safe with `as const`

3. **`lib/sections.ts`**
   - Section data model
   - 10 placeholder sections

4. **`app/page.tsx`**
   - Entry point
   - Suspense wrapper for SwipeDeck

## Debugging Information

### Console Logs Added

```typescript
useEffect(() => {
  console.log("MOUNTED");
  return () => console.log("UNMOUNTED");
}, []);

console.log("COMMIT:", targetIndex);
```

**What to Watch:**
- `MOUNTED` should appear once (twice in dev due to React Strict Mode, but component refs persist)
- `UNMOUNTED` should NOT appear between navigations
- `COMMIT: N` should appear once per swipe

### Current Behavior

**Drag Down (Working):**
```
User drags down on Section 0
→ Behind shows Section 1 ✅
→ Release → Commits
→ Console: "COMMIT: 1"
→ Section 0 slides down, Section 1 appears ✅
```

**Drag Up (Broken):**
```
User drags up on Section 1
→ Behind shows Section 2 ❌ (should show Section 0)
→ Release → Commits
→ Console: "COMMIT: 0"
→ Visual glitch as wrong section was showing ❌
```

## What Needs to Happen

### Priority 1: Fix Behind Section Logic

The behind section must show the **correct adjacent section based on drag direction**, not just always show "next".

**Options:**

**A) Track Direction in State**
```typescript
const [dragDirection, setDragDirection] = useState<'up' | 'down' | null>(null);

// Update during drag
const handleDrag = () => {
  const currentY = y.get();
  setDragDirection(currentY < 0 ? 'down' : currentY > 0 ? 'up' : null);
};

// Use in behind logic
const behindIndex = dragDirection === 'up' && activeIndex > 0 
  ? activeIndex - 1 
  : activeIndex + 1;
```

**B) Use NextIndex Properly**
```typescript
const [nextIndex, setNextIndex] = useState<number | null>(null);

// Set during drag
const handleDrag = () => {
  const currentY = y.get();
  if (currentY < -20 && activeIndex < SECTIONS.length - 1) {
    setNextIndex(activeIndex + 1);
  } else if (currentY > 20 && activeIndex > 0) {
    setNextIndex(activeIndex - 1);
  }
};

const behindIndex = nextIndex ?? activeIndex;
```

**C) Render Both Adjacent Sections**
```typescript
// Always render both prev and next behind
// Control visibility/z-index based on drag direction
```

### Priority 2: Add Card Styling Back

Once navigation works perfectly, re-add:
- Border radius transform
- Scale transform
- Box shadow transform
- Subtle rotation (rotateX)

All driven by `dragDistance = useTransform(y, value => Math.abs(value))`

### Priority 3: Add Scroll Wheel Support

With proper session management to prevent double-advance.

## Constants Reference

From `SWIPE_CONFIG`:

- `DRAG_THRESHOLD`: 140px (distance to commit)
- `VELOCITY_THRESHOLD`: 1000px/s (velocity to commit)
- `COMMIT_DURATION`: 0.35s (exit animation)
- `SNAPBACK_DURATION`: 0.25s (snap-back animation)

## Visual Design

### At Rest
- Flat, full-bleed page
- No transforms
- No border radius, shadow, or scale

### While Dragging
- (Currently disabled for debugging)
- Should have: Border radius, subtle scale, shadow

### During Commit
- Card slides off screen
- Continues from current drag position
- No reset, no bounce
- Clean tween animation

## Key Insights

1. **One motion value drives everything** - Y is the single source of truth
2. **Phase guards prevent conflicts** - Only one state active at a time
3. **Behind section must be static** - Determined by state, not motion
4. **No spring animations** - User preference for precise stops
5. **Navigation semaphore is bulletproof** - Ref-based, survives re-renders

## Known Limitations

- Only vertical navigation (no horizontal sub-sections)
- Linear progression (no section skipping)
- Fixed section height (100vh)
- No scroll wheel support (temporarily removed)
- No keyboard support (temporarily removed)

## Next Steps

1. **Fix behind section logic** to respect drag direction
2. **Test extensively** - especially UP/DOWN/boundary cases
3. **Re-add card styling** once navigation is solid
4. **Add scroll wheel** with proper session management
5. **Add keyboard nav** (arrow keys)
6. **Integrate real Clubhaus content** from clubhausWebsite folder

## Questions for ChatGPT

1. How do I efficiently track drag direction to show correct behind section?
2. Should I use state (`dragDirection`) or a ref for real-time direction tracking?
3. Is there a better pattern for the behind section logic that handles all edge cases?
4. How can I ensure the behind section NEVER reads from motion values during render?
5. Should I render both adjacent sections and control visibility, or smart-switch one behind section?

---

**Status:** Core navigation 90% working, needs direction-aware behind section logic
**Urgency:** High - Core UX issue
**Complexity:** Low - Isolated to one calculation
**Expected Fix Time:** 15-30 minutes once approach is determined

