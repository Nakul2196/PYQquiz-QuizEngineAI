# 🚀 Deploy to Railway.app (5 Minutes)

## ✅ Why Railway?
- **Easiest deployment** (no config needed!)
- **Better Python support** than Render
- **Free tier** with 500 hours/month
- **Auto-detects everything**

---

## 📋 Step-by-Step (FAST!)

### 1️⃣ **Push to GitHub** (Already done! ✅)

### 2️⃣ **Deploy Backend to Railway**

1. Go to: https://railway.app/
2. Click **"Start a New Project"**
3. Select **"Deploy from GitHub repo"**
4. Choose: `PYQquiz` repository
5. Railway auto-detects Python and deploys!

### 3️⃣ **Add Environment Variable**

In Railway dashboard:
1. Go to **Variables** tab
2. Add: `GEMINI_API_KEY` = `your_key_here`
3. Click **"Deploy"**

### 4️⃣ **Get Backend URL**

1. Go to **Settings** tab
2. Click **"Generate Domain"**
3. Copy the URL (e.g., `https://your-app.railway.app`)

### 5️⃣ **Update Frontend**

Update `src/utils/apiClient.ts` line 3:
```typescript
const API_BASE_URL = 'https://your-app.railway.app';
```

### 6️⃣ **Deploy Frontend to Vercel**

```bash
npm install -g vercel
vercel --prod
```

When asked:
- **Set up and deploy?** → Yes
- **Which scope?** → Your account
- **Link to existing project?** → No
- **Project name?** → pyq-autotest
- **Directory?** → ./
- **Override settings?** → No

**DONE!** ✅

---

## 🎯 Your URLs

- **Frontend:** `https://pyq-autotest.vercel.app`
- **Backend:** `https://your-app.railway.app`

---

## 🔥 Why This Works

- ✅ Python 3.11 (all packages work!)
- ✅ Railway handles system dependencies
- ✅ No compilation errors
- ✅ 5 minute deployment
- ✅ Free tier for both platforms

---

## 🆘 Alternative: All on Railway

You can also deploy frontend on Railway:
1. Add another service
2. Point to same repo
3. Railway auto-detects React
4. Done!

---

**START NOW:** https://railway.app/new





