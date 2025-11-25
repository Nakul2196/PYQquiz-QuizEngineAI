# 🎯 PYQ AutoTest

**AI-Powered MCQ Test Platform for JEE/NEET Aspirants**

Upload question papers → AI predicts answers → Take timed tests → Improve performance

---

## ✨ Features

- 📄 **PDF & Image Upload** - Support for both digital and scanned documents
- 🤖 **AI Answer Prediction** - Powered by Google Gemini AI
- ⏱️ **Timed Tests** - Auto-calculated 2 minutes per question
- 📊 **Performance Analytics** - Detailed stats and charts
- 📱 **Responsive Design** - Works perfectly on all devices
- 🎨 **Premium UI** - Custom-coded with modern design
- 💾 **Local Storage** - No backend required for basic features
- 🚀 **Fast & Lightweight** - Optimized for performance

---

## 🚀 Quick Start

### **1. Install Dependencies**

```bash
npm install
```

### **2. Run Development Server**

```bash
npm run dev
```

Visit: `http://localhost:5173`

### **3. Build for Production**

```bash
npm run build
```

Output: `dist/` folder

---

## 🔧 Environment Variables (Optional)

Create `.env` file for AI features:

```env
VITE_GEMINI_API_KEY=your_gemini_api_key_here
```

Get your API key: https://makersuite.google.com/app/apikey

---

## 📦 Tech Stack

### **Frontend:**
- React 18 + TypeScript
- Vite (Build tool)
- TailwindCSS (Styling)
- Zustand (State management)
- React Router (Navigation)

### **Libraries:**
- PDF.js (PDF parsing)
- Tesseract.js (OCR)
- Recharts (Analytics charts)
- jsPDF (PDF export)
- Google Generative AI (Answer prediction)

### **Backend (Optional):**
- Python + FastAPI
- PyMuPDF, pdfplumber (PDF parsing)
- PIL, pytesseract (Image OCR)

---

## 🌐 Deployment

### **Deploy to Render (100% Free) - 3 Simple Steps:**

#### **1. Deploy Backend:**
- Go to: https://render.com → New + → Web Service
- Build: `pip install -r requirements.txt`
- Start: `cd backend && uvicorn app:app --host 0.0.0.0 --port $PORT`
- Add env: `GEMINI_API_KEY` = Your API key
- Copy the backend URL

#### **2. Deploy Frontend:**
- New + → Static Site
- Build: `npm install && npm run build`
- Publish: `dist`
- Add env: `VITE_API_URL` = Your backend URL

#### **3. Test!**
- Visit your frontend URL
- Upload PDF and take a quiz!

### **📖 Complete Guide:**

See **`DEPLOYMENT_RENDER.md`** for detailed step-by-step instructions with all commands!

---

## 📖 Usage

### **1. Upload Question Paper**
- Choose PDF or Image format
- Upload your JEE/NEET question paper
- Enable AI prediction (optional)

### **2. Processing**
- AI extracts all questions
- Predicts correct answers
- Generates timed test

### **3. Take Test**
- Attempt all questions
- Auto-submit when time expires
- Track your progress

### **4. Review Results**
- View your score
- Compare with AI predictions
- Analyze performance
- Export report as PDF

---

## 🎨 Design System

- **Colors:** Black & white base with electric indigo accent (#6366F1)
- **Typography:** Apple-inspired SF Pro Display style
- **Animations:** Smooth micro-interactions
- **Effects:** Glassmorphism, backdrop blur
- **Layout:** iOS-inspired sleek design

---

## 🤖 AI Integration

### **Answer Prediction:**
Uses Google Gemini 1.5 Flash to:
- Analyze each question
- Predict correct answers
- Provide confidence scores
- Enable auto-evaluation

### **Parsing:**
- Chunked processing for large PDFs
- Multi-format support
- Fallback to regex parser

---

## 🔐 Security

- Client-side processing (no data stored on servers)
- localStorage for session data
- API keys in environment variables
- No user authentication required

---

## 📱 Browser Support

- Chrome/Edge (recommended)
- Firefox
- Safari
- Mobile browsers

---

## 🛠️ Development

### **Project Structure:**

```
├── src/
│   ├── components/     # Reusable components
│   ├── pages/          # Route pages
│   ├── store/          # State management
│   └── utils/          # Helper functions
├── api/                # Vercel serverless functions
├── backend/            # Python backend (optional)
├── public/             # Static assets
└── dist/               # Production build
```

### **Available Scripts:**

```bash
npm run dev        # Development server
npm run build      # Production build
npm run preview    # Preview production build
npm run lint       # Run ESLint
```

---

## 🐛 Troubleshooting

### **Build fails:**
```bash
rm -rf node_modules dist
npm install
npm run build
```

### **PDF not parsing:**
- Check PDF format (digital vs scanned)
- Try image upload instead
- Ensure backend is running (if using)

### **AI not working:**
- Verify `VITE_GEMINI_API_KEY` is set
- Check API key is valid
- Review browser console for errors

---

## 🤝 Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

---

## 📄 License

MIT License - feel free to use for personal or commercial projects.

---

## 🙏 Acknowledgments

- Google Gemini AI for answer prediction
- PDF.js for PDF parsing
- Tesseract.js for OCR
- Tailwind CSS for styling
- React community

---

## 📧 Contact

For issues or questions, please open an issue on GitHub.

---

**Made with ❤️ for JEE/NEET aspirants**

**Star ⭐ this repo if you find it helpful!**
