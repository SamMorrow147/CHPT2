# Deploy Clubhaus PT2 to Vercel - Quick Guide

## Your GitHub Repo
**Repository:** https://github.com/SamMorrow147/CHPT2.git

---

## Step 1: Push to GitHub (Run These Commands)

```bash
# Navigate to project
cd "/Users/sammorrow/Documents/Local Web Builds/CHPT2/Clubhaus PT2"

# Initialize git (if not already done)
git init

# Add all files
git add .

# Commit
git commit -m "Production-ready SwipeDeck with arc motion and touchpad support"

# Link to your GitHub repo
git remote add origin https://github.com/SamMorrow147/CHPT2.git

# Push to main branch
git branch -M main
git push -u origin main
```

---

## Step 2: Deploy to Vercel

### Quick Deploy (Easiest)

1. Go to **https://vercel.com/new**
2. Click **"Import Git Repository"**
3. Find and select: **`SamMorrow147/CHPT2`**
4. Vercel auto-detects Next.js settings:
   - Framework: **Next.js** ✅
   - Build Command: `npm run build` ✅
   - Output Directory: `.next` ✅
5. Click **"Deploy"** 🚀

**That's it!** Vercel will:
- Install dependencies
- Build the project
- Deploy to production
- Give you a live URL

---

## Your Live Site Will Be:

`https://chpt2-xxxxx.vercel.app` (or custom domain)

---

## What's Deployed

✅ **SwipeDeck Navigation System**
- Vertical swipe gestures (drag & scroll)
- Corner pivot arc motion
- 10 demo sections
- URL synchronization
- No-bounce tween animations

✅ **Features Working**
- Click & drag with real-time tracking
- Touchpad/wheel scrolling
- Arc motion: UP/right, DOWN/left
- Phase-based state machine
- Proper behind section rendering

---

## Quick Test After Deploy

Visit your Vercel URL and test:

1. **Desktop Mouse:** Click and drag up/down
2. **Touchpad:** Two-finger scroll up/down
3. **URL:** Try `?card=work` parameter
4. **Navigation:** Should move one section per gesture
5. **Arc Motion:** Card should pivot from corners

---

## If You Want to Update Later

```bash
# Make changes to your code
# Then:

git add .
git commit -m "Your update message"
git push

# Vercel auto-deploys on push! No manual steps needed.
```

---

## Custom Domain (Optional)

After deployment, you can add your domain:

1. Vercel Dashboard → Your Project → **Settings** → **Domains**
2. Add domain: `clubhaus.com`
3. Follow DNS instructions
4. SSL certificate added automatically

---

## Production Features

Vercel automatically provides:
- ✅ Global CDN
- ✅ Automatic HTTPS
- ✅ Zero-config deployment
- ✅ Preview deployments for branches
- ✅ Auto-scaling
- ✅ Performance analytics

---

## Ready to Deploy?

**Just run these 5 commands:**

```bash
cd "/Users/sammorrow/Documents/Local Web Builds/CHPT2/Clubhaus PT2"
git init
git add .
git commit -m "Initial deployment"
git remote add origin https://github.com/SamMorrow147/CHPT2.git
git branch -M main
git push -u origin main
```

Then go to **https://vercel.com/new** and import your repo!

---

**Time to deploy:** ~5 minutes total
**Your code is ready!** 🚀

