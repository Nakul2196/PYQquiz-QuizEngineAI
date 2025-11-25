# 🚀 Render Deployment Guide

## ✨ Deploy to Render (100% Free!)

Render is perfect for your full-stack app and completely free!

---

## 📋 Quick Deploy Steps

### **Step 1: Push Your Code to GitHub**

Make sure all latest changes are pushed:

```bash
git add .
git commit -m "Prepare for Render deployment"
git push origin main
```

---

### **Step 2: Create Render Account**

1. Go to: **https://render.com**
2. Click **"Get Started for Free"**
3. Sign up with **GitHub**
4. Authorize Render to access your repositories

---

### **Step 3: Deploy Backend (Python FastAPI)**

1. Click **"New +"** → **"Web Service"**
2. Connect your GitHub repository
3. Configure:
   - **Name:** `pyq-autotest-backend`
   - **Region:** Oregon (US West) - closest free region
   - **Branch:** `main`
   - **Root Directory:** `backend`
   - **Runtime:** `Python 3`
   - **Build Command:** 
     ```
     pip install -r requirements.txt
     ```
   - **Start Command:**
     ```
     uvicorn app:app --host 0.0.0.0 --port $PORT
     ```
   - **Plan:** **Free**

4. **Add Environment Variable:**
   - Click **"Advanced"**
   - Click **"Add Environment Variable"**
   - **Key:** `GEMINI_API_KEY`
   - **Value:** `AIzaSyDEQ2ZGMGyPDq0DR2xbkKLKNRsmzaWwkM4`

5. Click **"Create Web Service"**

6. **Copy the Backend URL** (e.g., `https://pyq-autotest-backend.onrender.com`)

---

### **Step 4: Deploy Frontend (React + Vite)**

1. Click **"New +"** → **"Static Site"**
2. Connect your GitHub repository (same repo)
3. Configure:
   - **Name:** `pyq-autotest`
   - **Branch:** `main`
   - **Root Directory:** (leave empty - root)
   - **Build Command:**
     ```
     npm install && npm run build
     ```
   - **Publish Directory:** `dist`
   - **Plan:** **Free**

4. **Add Environment Variable:**
   - Click **"Advanced"**
   - Click **"Add Environment Variable"**
   - **Key:** `VITE_API_URL`
   - **Value:** Your backend URL from Step 3 (e.g., `https://pyq-autotest-backend.onrender.com`)

5. Click **"Create Static Site"**

---

### **Step 5: Wait for Deployment** ⏳

- Backend: ~3-5 minutes
- Frontend: ~2-3 minutes

You'll get URLs like:
- **Frontend:** `https://pyq-autotest.onrender.com`
- **Backend:** `https://pyq-autotest-backend.onrender.com`

---

## ✅ **Post-Deployment**

### **Test Your App:**

1. Visit your frontend URL
2. Upload a PDF
3. Test AI predictions
4. Take a quiz!

### **Important Notes:**

⚠️ **Free Tier Limitations:**
- Backend spins down after 15 minutes of inactivity
- First request after inactivity takes ~30-60 seconds (cold start)
- 750 free hours/month (more than enough!)
- After that, it's still free but with more cold starts

💡 **Keep Backend Alive (Optional):**
- Use a free service like [UptimeRobot](https://uptimerobot.com) to ping your backend every 14 minutes
- This prevents cold starts

---

## 🔄 **Auto-Deploy Updates**

Every time you push to GitHub:
- ✅ Render automatically rebuilds and deploys
- ✅ Both frontend and backend update
- ✅ Zero downtime deployments

---

## 🐛 **Troubleshooting**

### **Backend Not Starting:**
- Check logs in Render dashboard
- Verify `requirements.txt` is in `backend/` folder
- Ensure `GEMINI_API_KEY` environment variable is set

### **Frontend Can't Connect to Backend:**
- Check if `VITE_API_URL` is set correctly
- Verify backend is running (visit backend URL in browser)
- Check browser console for CORS errors

### **Build Fails:**
- Check build logs in Render dashboard
- Ensure all dependencies are in `package.json`
- Try building locally first: `npm run build`

---

## 📊 **Monitoring**

In Render Dashboard:
- **Logs:** Real-time logs for debugging
- **Metrics:** CPU, Memory, Request counts
- **Events:** Deployment history
- **Shell:** Access to container shell (for debugging)

---

## 💰 **Costs**

**100% FREE!** 🎉

Free tier includes:
- ✅ 750 hours/month (both services combined)
- ✅ Automatic SSL certificates
- ✅ Global CDN
- ✅ DDoS protection
- ✅ Unlimited collaborators
- ✅ Deploy from GitHub
- ✅ Custom domains

---

## 🎯 **Alternative: Single Service Deployment**

If you prefer to deploy everything as one service:

1. Deploy as **Web Service** (not static site)
2. Build Command: `npm install && npm run build && cd backend && pip install -r requirements.txt`
3. Start Command: `uvicorn backend.app:app --host 0.0.0.0 --port $PORT`
4. Add static file serving in `backend/app.py`

---

## 🌐 **Custom Domain (Optional)**

1. Go to your service in Render
2. Click **"Settings"** → **"Custom Domain"**
3. Add your domain (e.g., `pyqautotest.com`)
4. Update DNS records as shown
5. Free SSL certificate automatically provisioned

---

## 📚 **Resources**

- **Render Docs:** https://render.com/docs
- **Python on Render:** https://render.com/docs/deploy-python
- **Static Sites:** https://render.com/docs/static-sites
- **Environment Variables:** https://render.com/docs/environment-variables

---

## ✨ **Success!**

Your app is now live on Render! 🎉

Share your URL and help students ace their exams! 🎓

---

**Questions?** Check Render's excellent documentation or community forums.

