# 🚀 Deploy to Render - Simple 3-Step Guide

## ✨ Your Project is 100% Ready!

Everything is configured. Just follow these 3 steps:

---

## 📋 Step 1: Push to GitHub

```bash
git add .
git commit -m "Ready for Render deployment"
git push origin main
```

---

## 🔧 Step 2: Deploy Backend

1. Go to **https://render.com** → Sign in with GitHub
2. Click **"New +"** → **"Web Service"**
3. Select repository: **`PYQquiz`**
4. Fill in EXACTLY as shown:

```
Name: pyq-backend
Region: Oregon (US West)
Branch: main
Runtime: Python 3

Build Command:
pip install -r requirements.txt

Start Command:
cd backend && uvicorn app:app --host 0.0.0.0 --port $PORT

Plan: Free
```

5. Click **"Advanced"** → **"Add Environment Variable"**
   - **Key:** `GEMINI_API_KEY`
   - **Value:** `AIzaSyDEQ2ZGMGyPDq0DR2xbkKLKNRsmzaWwkM4`

6. Click **"Create Web Service"**

7. Wait 3-4 minutes. **COPY THE URL** (e.g., `https://pyq-backend.onrender.com`)

---

## 🎨 Step 3: Deploy Frontend

1. Click **"New +"** → **"Static Site"**
2. Select repository: **`PYQquiz`**
3. Fill in EXACTLY as shown:

```
Name: pyq-autotest
Branch: main

Build Command:
npm install && npm run build

Publish Directory:
dist

Plan: Free
```

4. Click **"Advanced"** → **"Add Environment Variable"**
   - **Key:** `VITE_API_URL`
   - **Value:** Your backend URL from Step 2 (e.g., `https://pyq-backend.onrender.com`)

5. Click **"Create Static Site"**

6. Wait 2-3 minutes. **COPY THE URL** (e.g., `https://pyq-autotest.onrender.com`)

---

## 🎉 DONE!

Your app is now live at:
- **Frontend:** `https://pyq-autotest.onrender.com`
- **Backend:** `https://pyq-backend.onrender.com`

---

## 🧪 Test Your App

1. Visit your frontend URL
2. Upload a PDF
3. Enable AI predictions
4. Take a quiz!

---

## ⚠️ Important Notes

### Free Tier:
- Backend sleeps after 15 minutes of inactivity
- First request takes ~30-60 seconds to wake up
- After that, it's fast!

### Auto-Deploy:
- Every GitHub push triggers automatic deployment
- Both frontend & backend update automatically

### Keep Backend Alive (Optional):
- Use [UptimeRobot](https://uptimerobot.com) (free)
- Ping your backend URL every 14 minutes
- Prevents cold starts

---

## 🐛 Troubleshooting

### Build Failed?
- Check logs in Render dashboard
- Verify environment variables are set
- Try deploying again (sometimes first deploy fails)

### Can't Connect to Backend?
- Make sure `VITE_API_URL` is set in frontend
- Check backend is running (visit backend URL)
- Check browser console for errors

### Still Issues?
- Delete services and recreate
- Make sure you copied URLs correctly
- Check GEMINI_API_KEY is valid

---

## 💰 Cost

**100% FREE!** 🎉

No credit card needed. No limits on:
- Number of deploys
- Number of users
- Data transfer
- Custom domains

---

## 🎯 Summary

**What you deployed:**
- ✅ Full-stack Python + React app
- ✅ AI-powered MCQ testing platform
- ✅ PDF & image parsing
- ✅ Gemini AI integration
- ✅ Auto-scaling
- ✅ Global CDN
- ✅ Free SSL certificates

**Total deployment time:** ~5-7 minutes

---

**Questions?** Check Render docs: https://render.com/docs

**Your app is ready to help students ace JEE/NEET exams!** 🎓






