# Quick Reference Card

## 🚀 Start Development

```bash
npm run dev
```

Open: http://localhost:3001

---

## 🎮 Navigation

| Action | Method |
|--------|--------|
| Next section | Swipe up OR ↓ key |
| Previous section | Swipe down OR ↑ key |
| Commit navigation | Drag 140px OR flick fast |
| Cancel swipe | Drag < 140px slowly |

---

## 🎨 Visual Modes

| Mode | When | Appearance |
|------|------|------------|
| **Resting** | No interaction | Flat, full-bleed, no card styling |
| **Dragging** | User dragging | Border radius, shadow, scale, rotation |
| **Entering** | New page arrives | Brief deal motion from oscillating position |

---

## ⚙️ Key Thresholds

```typescript
DRAG_THRESHOLD = 140          // Distance to commit (px)
VELOCITY_THRESHOLD = 1000     // Velocity to commit (px/s)
CARD_STYLE_THRESHOLD = 10     // Distance to show card (px)

DEAL_STEPS = 9                // Oscillation cycle length
DEAL_X_RANGE = 60             // Max X offset (px)
DEAL_Y_OFFSET = -30           // Y offset (px)
DEAL_ROTATION_MAX = 1.5       // Max rotation (degrees)
```

**Location**: `components/SwipeDeck.tsx` (lines 9-17)

---

## 📝 Add/Edit Sections

**File**: `lib/sections.ts`

```typescript
export const SECTIONS: Section[] = [
  {
    id: "unique-id",           // Used in URL: ?card=unique-id
    title: "Section Title",    // Large heading
    description: "Description", // Paragraph text
    backgroundColor: "#f5f5f5", // Hex color
    textColor: "#000000",       // Hex color
  },
  // ... more sections
];
```

---

## 🔧 Common Adjustments

### Make Less Sensitive
```typescript
const DRAG_THRESHOLD = 180;
const VELOCITY_THRESHOLD = 1200;
```

### Make Card Effect More Dramatic
```typescript
const scale = useTransform(dragDistance, [0, 10, 200], [1, 1, 0.97]);
const rotateX = useTransform(y, [-200, 0, 200], [3, 0, -3]);
```

### Slower Animations
```typescript
transition={{
  type: "spring",
  stiffness: 250,  // Lower = slower
  damping: 40,     // Higher = less bounce
}}
```

### Wider Oscillation
```typescript
const DEAL_X_RANGE = 80;  // Was 60
```

---

## 🧪 Quick Test

1. ✅ At rest: No border radius or shadow
2. ✅ Drag 15px: Card styling appears
3. ✅ Drag 150px: Navigation commits
4. ✅ Quick flick: Commits even if short
5. ✅ Press ↓: Next section
6. ✅ Multiple swipes: Entry position oscillates
7. ✅ URL: Updates to `?card=section-id`

---

## 📁 File Structure

```
├── app/
│   ├── page.tsx              # Entry point
│   └── layout.tsx            # Root layout
├── components/
│   └── SwipeDeck.tsx         # Core component ⭐
├── lib/
│   └── sections.ts           # Section data ⭐
└── [docs]                    # README, TESTING, etc.
```

⭐ = Files you'll edit most

---

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| Port in use | Change port: `PORT=3002 npm run dev` |
| Touch not working | Check `touchAction: "none"` in container |
| Animations sluggish | Reduce `damping`, increase `stiffness` |
| Too sensitive | Increase `DRAG_THRESHOLD` |
| Not sensitive enough | Decrease `DRAG_THRESHOLD` |

---

## 📊 Acceptance Checklist

- [ ] At rest: flat, full-bleed
- [ ] One swipe = one section
- [ ] Card styling only while dragging
- [ ] Entry motion subtle and quick
- [ ] Deal path oscillates left ↔ right
- [ ] No hard resets
- [ ] No visible stack
- [ ] URL syncs
- [ ] Keyboard works
- [ ] Reduced motion respected
- [ ] Only 1-2 pages mounted

---

## 🔗 Deep Links

Share specific sections:
- `/?card=intro`
- `/?card=work`
- `/?card=services`
- `/?card=contact`

---

## 📚 Full Documentation

- **README.md**: Features, setup, configuration
- **IMPLEMENTATION.md**: Technical deep-dive
- **TESTING.md**: 15 test scenarios
- **PROJECT_SUMMARY.md**: Complete overview

---

## 🎯 Phase 2 Integration

Replace demo content with real sections:

```typescript
// 1. Create section component
// components/sections/IntroSection.tsx
export default function IntroSection() {
  return <div>{/* Your content */}</div>;
}

// 2. Import in SwipeDeck.tsx
import IntroSection from "@/components/sections/IntroSection";

// 3. Map and render
const SECTION_COMPONENTS = {
  intro: IntroSection,
  // ...
};

const SectionComponent = SECTION_COMPONENTS[activeSection.id];
<SectionComponent />
```

---

**Version**: 1.0.0  
**Status**: ✅ Production Ready  
**Server**: http://localhost:3001

