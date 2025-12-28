# Deployment Guide - Clubhaus PT2 to Vercel

## Pre-Deployment Checklist

✅ **Code is Production-Ready**
- All console.logs removed
- Debug UI (phase indicator) removed
- Clean, optimized SwipeDeck component
- Proper error handling in place

✅ **Configuration Files**
- `package.json` - Build scripts configured
- `vercel.json` - Vercel settings configured
- `.gitignore` - Excludes node_modules, .next, .vercel
- `next.config.js` - Next.js configuration ready

✅ **Dependencies**
- All packages in package.json with proper versions
- No dev dependencies in production bundle

---

## Step 1: Prepare Git Repository

### Initialize Git (if not already done)

```bash
cd "/Users/sammorrow/Documents/Local Web Builds/CHPT2/Clubhaus PT2"
git init
```

### Add All Files

```bash
git add .
```

### Commit

```bash
git commit -m "Initial commit: SwipeDeck navigation with arc motion"
```

---

## Step 2: Push to GitHub

### Create New Repository on GitHub
1. Go to https://github.com/new
2. Repository name: `clubhaus-pt2` (or your preferred name)
3. Keep it **Private** or **Public** (your choice)
4. **DO NOT** initialize with README, .gitignore, or license (we have them already)
5. Click **Create repository**

### Link Local to GitHub

```bash
# Replace YOUR_USERNAME and YOUR_REPO with your GitHub details
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git branch -M main
git push -u origin main
```

---

## Step 3: Deploy to Vercel

### Option A: Via Vercel Dashboard (Recommended)

1. Go to https://vercel.com/dashboard
2. Click **"Add New..."** → **"Project"**
3. Click **"Import Git Repository"**
4. Select your GitHub repository
5. **Configure Project:**
   - Framework Preset: **Next.js** (auto-detected)
   - Root Directory: `./` (default)
   - Build Command: `npm run build` (auto-detected)
   - Output Directory: `.next` (auto-detected)
   - Install Command: `npm install` (auto-detected)
6. Click **"Deploy"**

### Option B: Via Vercel CLI

```bash
# Install Vercel CLI globally
npm install -g vercel

# Login to Vercel
vercel login

# Deploy (from project directory)
cd "/Users/sammorrow/Documents/Local Web Builds/CHPT2/Clubhaus PT2"
vercel

# Follow prompts:
# - Set up and deploy? Yes
# - Which scope? (Your account)
# - Link to existing project? No
# - What's your project's name? clubhaus-pt2
# - In which directory is your code located? ./
# - Want to override settings? No
```

---

## Step 4: Verify Deployment

### Check Build Logs
- Vercel will show build logs in real-time
- Look for: `✓ Compiled successfully`
- Deployment typically takes 1-2 minutes

### Test Your Site
1. Vercel will provide a URL: `https://clubhaus-pt2-xxxxx.vercel.app`
2. Test all interactions:
   - ✅ Click & drag navigation
   - ✅ Touchpad/wheel scrolling
   - ✅ Arc motion (corner pivot effect)
   - ✅ URL parameters (`?card=work`)
   - ✅ Browser back/forward buttons

---

## Environment Variables (If Needed Later)

If you need to add API keys or environment variables:

1. Go to Vercel Dashboard → Your Project
2. Click **"Settings"** → **"Environment Variables"**
3. Add variables:
   - Variable name: `NEXT_PUBLIC_API_KEY`
   - Value: `your-key-here`
4. Redeploy for changes to take effect

---

## Custom Domain (Optional)

### Add Your Domain

1. Go to Vercel Dashboard → Your Project
2. Click **"Settings"** → **"Domains"**
3. Enter your domain: `clubhaus.com`
4. Follow DNS configuration instructions
5. Vercel provides SSL automatically

### DNS Configuration

Add these records to your DNS provider:

**For apex domain (clubhaus.com):**
```
Type: A
Name: @
Value: 76.76.21.21
```

**For www subdomain:**
```
Type: CNAME
Name: www
Value: cname.vercel-dns.com
```

---

## Continuous Deployment

Once linked to GitHub, Vercel automatically:
- ✅ Deploys on every push to `main` branch
- ✅ Creates preview deployments for PRs
- ✅ Runs build checks before deploying
- ✅ Provides deployment URLs for each commit

---

## Build Settings

**Vercel auto-detects these from package.json:**

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  }
}
```

**Build Command:** `npm run build`
**Output Directory:** `.next`
**Install Command:** `npm install`
**Development Command:** `npm run dev`

---

## Troubleshooting

### Build Fails

**Check:**
- All dependencies in `package.json`
- No TypeScript errors: `npm run lint`
- Build locally first: `npm run build`

### Deployment Succeeds But Site Doesn't Work

**Check:**
- Browser console for JavaScript errors
- Network tab for failed asset loads
- Vercel function logs for server errors

### Navigation Not Working

**Check:**
- Touch events on mobile devices
- Wheel events on desktop
- Console for any runtime errors

---

## Performance Optimization (After Deployment)

### Vercel automatically provides:
- ✅ Edge CDN (global distribution)
- ✅ Image optimization
- ✅ Automatic HTTPS
- ✅ Compression (gzip/brotli)
- ✅ Caching headers

### Additional optimizations you can add:
- Add ISR (Incremental Static Regeneration) if using dynamic data
- Enable Vercel Analytics
- Add Vercel Speed Insights
- Configure caching strategies

---

## Quick Commands Reference

```bash
# Local development
npm run dev

# Build for production locally
npm run build
npm start

# Deploy to Vercel
vercel

# Deploy to production
vercel --prod

# View deployment logs
vercel logs

# List deployments
vercel ls
```

---

## Current Project Status

✅ **Ready for Deployment**
- SwipeDeck component: Production-ready (251 lines)
- Configuration: Complete
- Dependencies: All specified
- TypeScript: No errors
- Build: Ready

**What's Working:**
- Vertical swipe navigation (drag & wheel)
- Arc motion with corner pivot effect
- Phase-based state machine
- No bounce animations (tween-based)
- URL synchronization
- Proper behind section rendering

**Known Issues (to fix post-launch):**
- Minor: Sometimes wheel scroll can get "stuck" (rare)
- Enhancement: Need to add keyboard navigation back
- Enhancement: Need to add card styling (border radius, shadow, scale)

---

## Post-Deployment TODO

1. Monitor Vercel analytics for errors
2. Test on multiple devices (mobile, tablet, desktop)
3. Test on different browsers (Chrome, Safari, Firefox)
4. Add remaining features (keyboard nav, card styling)
5. Integrate real Clubhaus content from clubhausWebsite folder

---

## Support

**Vercel Documentation:** https://vercel.com/docs
**Next.js Documentation:** https://nextjs.org/docs
**Deployment Help:** https://vercel.com/support

---

**Ready to deploy!** 🚀

