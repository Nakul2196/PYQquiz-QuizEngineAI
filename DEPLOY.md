# 🚀 Vercel Deployment Guide

## ✅ Pre-Deployment Checklist

Your project is **ready to deploy**! All files are configured:

- ✅ Frontend built in `dist/` folder
- ✅ Python serverless functions in `api/` directory
- ✅ `vercel.json` configured for full-stack deployment
- ✅ `requirements.txt` with all Python dependencies
- ✅ Code pushed to GitHub

---

## 📋 Step-by-Step Deployment

### **Step 1: Go to Vercel**

1. Open your browser and go to: **https://vercel.com**
2. Click **"Sign Up"** or **"Log In"**
3. Choose **"Continue with GitHub"**
4. Authorize Vercel to access your GitHub repositories

---

### **Step 2: Import Your Repository**

1. Click **"Add New..."** → **"Project"**
2. Find your repository: **`Resume_project`** (or whatever you named it)
3. Click **"Import"**

---

### **Step 3: Configure Your Project**

On the deployment configuration page:

#### **Framework Preset:**
- Select: **Vite**

#### **Build & Output Settings:**
- Build Command: `npm run build` (should be auto-detected)
- Output Directory: `dist` (should be auto-detected)
- Install Command: `npm install` (should be auto-detected)

#### **Root Directory:**
- Leave as: `./` (root)

---

### **Step 4: Add Environment Variables** ⚠️ **IMPORTANT!**

Click **"Environment Variables"** section and add:

| Name | Value |
|------|-------|
| `GEMINI_API_KEY` | `your_actual_api_key_here` |

**How to get your Gemini API Key:**
1. Go to: https://makersuite.google.com/app/apikey
2. Click **"Create API Key"**
3. Copy the key
4. Paste it in Vercel

**Note:** Make sure to add this for:
- ✅ Production
- ✅ Preview
- ✅ Development

---

### **Step 5: Deploy!**

1. Click **"Deploy"**
2. Wait 2-5 minutes for the build to complete
3. You'll see:
   - ✅ Building frontend (npm run build)
   - ✅ Installing Python dependencies
   - ✅ Deploying serverless functions
   - ✅ Deployment successful!

---

## 🎉 Post-Deployment

### **Your URLs:**

After deployment, you'll get:
- **Live URL:** `https://your-project-name.vercel.app`
- **API Endpoints:**
  - `https://your-project-name.vercel.app/api/` (root)
  - `https://your-project-name.vercel.app/api/parse-pdf` (PDF parsing)
  - `https://your-project-name.vercel.app/api/parse-images` (Image parsing)
  - `https://your-project-name.vercel.app/api/health` (Health check)

### **Test Your Deployment:**

1. Visit your live URL
2. Upload a PDF or images
3. Enable AI predictions
4. Take a test
5. Check results!

---

## 🔄 Future Updates

To deploy updates:

1. **Make changes locally**
2. **Commit and push to GitHub:**
   ```bash
   git add .
   git commit -m "Your update message"
   git push origin main
   ```
3. **Vercel auto-deploys!** ✨

Every push to your `main` branch triggers an automatic deployment.

---

## 🐛 Troubleshooting

### **Build Failed:**

Check the Vercel build logs. Common issues:
- Missing environment variable (add `GEMINI_API_KEY`)
- TypeScript errors (run `npm run build` locally first)
- Dependency issues (check `package.json` and `requirements.txt`)

### **API Not Working:**

1. Check if environment variables are set in Vercel dashboard
2. Check Vercel Functions logs: Dashboard → Functions → View Logs
3. Verify Python dependencies in `requirements.txt`

### **Frontend Works But Backend Fails:**

- Go to Vercel Dashboard → Settings → Environment Variables
- Ensure `GEMINI_API_KEY` is set
- Redeploy: Deployments → ... → Redeploy

### **CORS Errors:**

The serverless functions already have CORS enabled. If you still see errors:
- Check browser console
- Verify API endpoints are being called correctly
- Check Network tab in DevTools

---

## 📊 Vercel Dashboard Features

### **Deployments:**
- View all deployments
- Rollback to previous versions
- Preview deployments for PR branches

### **Analytics:**
- Page views
- Response times
- Error rates

### **Functions:**
- View serverless function logs
- Monitor execution time
- Check invocation count

### **Domains:**
- Add custom domain
- Configure DNS
- SSL certificates (automatic)

---

## 💡 Pro Tips

1. **Custom Domain:**
   - Go to Settings → Domains
   - Add your custom domain
   - Follow DNS configuration steps

2. **Performance:**
   - Vercel automatically optimizes images
   - CDN caching for static assets
   - Global edge network

3. **Preview Deployments:**
   - Every PR gets a unique preview URL
   - Test before merging to main
   - Share with team for review

4. **Environment Variables:**
   - Use different keys for preview vs production
   - Never commit API keys to Git
   - Update in Vercel dashboard anytime

---

## 🎯 Quick Commands

```bash
# Build locally to test
npm run build

# Preview production build locally
npm run preview

# Push changes
git add .
git commit -m "Update"
git push origin main
```

---

## 📚 Resources

- **Vercel Docs:** https://vercel.com/docs
- **Python Serverless:** https://vercel.com/docs/functions/serverless-functions/runtimes/python
- **Vite Deployment:** https://vitejs.dev/guide/static-deploy.html
- **Gemini AI:** https://ai.google.dev/docs

---

## ✨ Success!

Your app is now **live and globally available**! 🌍

Share your URL with students and help them ace their JEE/NEET exams! 🎓

---

**Made with ❤️ for JEE/NEET aspirants**

**Questions?** Check Vercel's support or community forums.

