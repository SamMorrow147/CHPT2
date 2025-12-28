# Testing Guide

## Quick Start

1. Start the development server:
   ```bash
   npm run dev
   ```

2. Open http://localhost:3000 (or the port shown in terminal)

3. Follow the test scenarios below

## Test Scenarios

### 1. Resting State Verification

**Goal**: Confirm pages look flat and full-bleed when not interacting

**Steps**:
1. Load the page
2. Observe the "Introduction" section
3. **Expected**: 
   - No visible border radius
   - No shadow
   - No visible offset or rotation
   - Fills entire viewport
   - Looks like a normal website section

**Pass Criteria**: ✅ Page is indistinguishable from a traditional full-screen section

---

### 2. Card Styling During Drag

**Goal**: Verify card styling appears only while dragging

**Steps**:
1. Click and drag down slightly (~5px)
2. **Expected**: No visual change yet
3. Continue dragging (~15px total)
4. **Expected**: 
   - Border radius appears
   - Subtle shadow fades in
   - Page scales down slightly
   - Very subtle rotation
5. Release without committing (stay under 140px)
6. **Expected**: Card styling animates back to flat

**Pass Criteria**: 
- ✅ No styling before 10px threshold
- ✅ Styling appears after threshold
- ✅ Styling disappears on snap-back

---

### 3. Swipe Navigation - Distance Threshold

**Goal**: Verify 140px distance commits navigation

**Steps**:
1. Swipe up slowly ~150px
2. Release
3. **Expected**: 
   - Navigation commits to "Work" section
   - Current page slides up and off screen
   - New page enters with brief deal motion
   - New page settles to flat full-bleed

**Pass Criteria**: 
- ✅ Navigation commits at threshold
- ✅ One swipe = one section
- ✅ Smooth transition

---

### 4. Swipe Navigation - Velocity Threshold

**Goal**: Verify fast swipes commit even if distance is small

**Steps**:
1. Quick flick up (~80px but fast)
2. **Expected**: Navigation commits despite short distance
3. Try slow drag of 80px
4. **Expected**: Snaps back (doesn't commit)

**Pass Criteria**: 
- ✅ Fast swipes commit
- ✅ Slow short swipes don't commit

---

### 5. Oscillating Deal Path

**Goal**: Verify entrance animation oscillates left ↔ right

**Steps**:
1. Start at "Introduction"
2. Swipe up to "Work"
3. **Observe**: Page enters from top-right area
4. Swipe up to "Services"
5. **Observe**: Page enters from slightly more left
6. Swipe up to "Contact"
7. **Observe**: Page enters from even more left
8. Swipe down back through sections
9. **Observe**: Entry positions gradually move right

**Pass Criteria**: 
- ✅ Each entrance has slightly different X offset
- ✅ Pattern oscillates smoothly
- ✅ No hard reset to starting position
- ✅ Motion is subtle (not dramatic)

**Visual Pattern**:
```
Swipe 1: →  (right)
Swipe 2:  → (right-center)
Swipe 3:   →(center)
Swipe 4:  ← (left-center)
Swipe 5: ←  (left)
Swipe 6:  ← (left-center)
Swipe 7:   ←(center)
Swipe 8:  → (right-center)
Swipe 9: →  (right)
```

---

### 6. Entrance Animation Timing

**Goal**: Verify entrance is quick and doesn't linger

**Steps**:
1. Navigate to any section
2. Time the entrance animation
3. **Expected**: 
   - Animation completes in ~250ms
   - Page is fully flat immediately after
   - No lingering card styling

**Pass Criteria**: 
- ✅ Animation is brief
- ✅ Page settles quickly to normal state

---

### 7. Keyboard Navigation

**Goal**: Verify arrow keys work

**Steps**:
1. Press ↓ (down arrow)
2. **Expected**: Navigate to next section
3. Press ↑ (up arrow)
4. **Expected**: Navigate to previous section
5. Hold ↓ repeatedly
6. **Expected**: Stops at last section (no overflow)

**Pass Criteria**: 
- ✅ Arrow keys navigate correctly
- ✅ Respects boundaries
- ✅ Same animations as swipe

---

### 8. URL Synchronization

**Goal**: Verify URL reflects current section

**Steps**:
1. Load page
2. **Expected**: URL shows `/?card=intro`
3. Navigate to "Work"
4. **Expected**: URL updates to `/?card=work`
5. Copy URL and open in new tab
6. **Expected**: New tab opens directly to "Work"
7. Refresh page
8. **Expected**: Stays on "Work" section

**Pass Criteria**: 
- ✅ URL updates on navigation
- ✅ Deep links work
- ✅ Refresh maintains position

---

### 9. Boundary Behavior

**Goal**: Verify behavior at first/last sections

**Steps**:
1. At "Introduction" (first section)
2. Try swiping down
3. **Expected**: Page drags but snaps back (no navigation)
4. Navigate to "Contact" (last section)
5. Try swiping up
6. **Expected**: Page drags but snaps back

**Pass Criteria**: 
- ✅ Can't navigate beyond boundaries
- ✅ Visual feedback (drag) still works
- ✅ Smooth snap-back

---

### 10. Snap-Back Animation

**Goal**: Verify non-committed swipes return smoothly

**Steps**:
1. Drag up ~100px (below threshold)
2. Release
3. **Expected**: 
   - Page springs back to position
   - Card styling animates away
   - Smooth spring animation

**Pass Criteria**: 
- ✅ Smooth return animation
- ✅ No jarring snap
- ✅ Feels natural

---

### 11. Reduced Motion

**Goal**: Verify accessibility for motion-sensitive users

**Steps**:
1. Open DevTools
2. Open Command Palette (Cmd+Shift+P / Ctrl+Shift+P)
3. Type "Emulate CSS prefers-reduced-motion"
4. Select "prefers-reduced-motion: reduce"
5. Navigate between sections
6. **Expected**: 
   - No rotation effects
   - Smoother, less bouncy animations
   - Still functional

**Pass Criteria**: 
- ✅ Rotation disabled
- ✅ Animations still work
- ✅ Navigation still smooth

---

### 12. Touch Gestures (Mobile)

**Goal**: Verify touch works on mobile devices

**Steps**:
1. Open on mobile device or use DevTools device emulation
2. Swipe up with finger
3. **Expected**: Same behavior as mouse drag
4. Try various swipe speeds
5. **Expected**: Velocity threshold works correctly

**Pass Criteria**: 
- ✅ Touch gestures work
- ✅ Thresholds feel natural on mobile
- ✅ No scroll conflicts

---

### 13. Performance Check

**Goal**: Verify smooth 60fps animations

**Steps**:
1. Open DevTools Performance tab
2. Start recording
3. Perform several swipe navigations
4. Stop recording
5. **Expected**: 
   - Consistent 60fps during animations
   - No layout thrashing
   - No long tasks

**Pass Criteria**: 
- ✅ Smooth animations
- ✅ No frame drops
- ✅ Efficient rendering

---

### 14. Multiple Rapid Swipes

**Goal**: Verify animation queueing works correctly

**Steps**:
1. Quickly swipe up multiple times in succession
2. **Expected**: 
   - Only one navigation at a time
   - Subsequent swipes ignored during animation
   - No broken states

**Pass Criteria**: 
- ✅ Animations don't overlap
- ✅ State remains consistent
- ✅ No visual glitches

---

### 15. Visual Mode Transitions

**Goal**: Verify clean transitions between three modes

**Steps**:
1. **Resting → Dragging**:
   - Start dragging
   - **Expected**: Smooth transition to card styling
2. **Dragging → Resting** (snap-back):
   - Release without committing
   - **Expected**: Smooth return to flat
3. **Dragging → Entering** (commit):
   - Commit navigation while dragging
   - **Expected**: Exit animation, then enter animation
4. **Entering → Resting**:
   - Wait for enter animation to complete
   - **Expected**: Smooth settle to flat

**Pass Criteria**: 
- ✅ All transitions are smooth
- ✅ No mode confusion
- ✅ No visual artifacts

---

## Acceptance Checklist

Use this checklist to verify all requirements:

### Core Functionality
- [ ] At rest, page looks like a normal website section (no card styling)
- [ ] One swipe always moves exactly one section
- [ ] Card styling appears only while dragging (after 10px threshold)
- [ ] Entry motion is subtle and quick (~250ms)
- [ ] Deal path oscillates smoothly left ↔ right
- [ ] No hard resets of deal position
- [ ] No visible card stack at any time

### Navigation
- [ ] Swipe up navigates to next section
- [ ] Swipe down navigates to previous section
- [ ] Distance threshold (140px) commits navigation
- [ ] Velocity threshold (1000px/s) commits navigation
- [ ] Small swipes snap back smoothly
- [ ] Boundaries are respected (no overflow)

### URL & State
- [ ] URL reflects current section (`?card=section-id`)
- [ ] Deep links work correctly
- [ ] Page refresh maintains position
- [ ] Browser back/forward work (via URL)

### Accessibility
- [ ] Keyboard navigation works (↑/↓ arrow keys)
- [ ] Reduced motion is respected
- [ ] Touch gestures work on mobile
- [ ] No scroll conflicts

### Performance
- [ ] Smooth 60fps animations
- [ ] Only 1-2 pages mounted at once
- [ ] No layout thrashing
- [ ] Fast initial load

### Polish
- [ ] Animations feel natural and restrained
- [ ] Card effect is subtle, not flashy
- [ ] Deal motion is editorial, not gimmicky
- [ ] Overall experience feels premium

---

## Common Issues & Solutions

### Issue: Page doesn't look flat at rest
**Solution**: Check browser DevTools, ensure no inline styles are applied when `isDragging === false` and `direction === null`

### Issue: Navigation feels too sensitive
**Solution**: Increase `DRAG_THRESHOLD` in SwipeDeck.tsx (try 180px)

### Issue: Deal motion too dramatic
**Solution**: Reduce `DEAL_X_RANGE` and `DEAL_ROTATION_MAX` in SwipeDeck.tsx

### Issue: Animations feel sluggish
**Solution**: Increase spring `stiffness` or reduce `damping` in transition configs

### Issue: Touch gestures don't work
**Solution**: Verify `touchAction: "none"` is applied to container

### Issue: URL doesn't update
**Solution**: Check Next.js router is properly imported and `useSearchParams` is wrapped in Suspense

---

## Browser Testing Matrix

Test in these browsers to ensure compatibility:

- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)
- [ ] Mobile Safari (iOS)
- [ ] Chrome Mobile (Android)

---

## Reporting Issues

When reporting issues, include:

1. Browser and version
2. Device type (desktop/mobile)
3. Steps to reproduce
4. Expected vs actual behavior
5. Screenshots or screen recording
6. Console errors (if any)

