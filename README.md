# 🎯 PYQ AutoTest

**AI-Powered MCQ Test Platform for JEE/NEET Aspirants**

Upload question papers → AI predicts answers → Take timed tests → Improve performance

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)
![Python](https://img.shields.io/badge/Python-3.11-3776AB?logo=python)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3-06B6D4?logo=tailwindcss)

---

## ✨ Features

- 📄 **PDF & Image Upload** - Support for both digital and scanned documents
- 🤖 **AI Answer Prediction** - Powered by Google Gemini AI
- ⏱️ **Timed Tests** - Auto-calculated 2 minutes per question
- 📊 **Performance Analytics** - Detailed stats and charts
- 📱 **Responsive Design** - Works perfectly on all devices
- 🎨 **Modern Dark UI** - Premium glassmorphism design
- 📥 **PDF Export** - Download your test reports

---

## 🛠️ Tech Stack

### Frontend
- **React 18** + **TypeScript** - Modern component architecture
- **Vite** - Lightning-fast build tool
- **TailwindCSS** - Utility-first styling with custom design system
- **Zustand** - Lightweight state management
- **Recharts** - Beautiful analytics charts
- **React Router** - Client-side routing

### Backend
- **Python** + **FastAPI** - High-performance API
- **Google Gemini AI** - Intelligent answer prediction
- **PyMuPDF / pdfplumber** - Advanced PDF parsing
- **Pytesseract** - OCR for scanned documents
- **Docker** - Containerized deployment

---

## 🚀 Quick Start

### Frontend

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Visit: `http://localhost:5173`

### Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run server
uvicorn app:app --reload --port 8000
```

---

## 📦 Project Structure

```
├── src/
│   ├── components/     # Reusable UI components
│   │   ├── Navbar.tsx
│   │   ├── QuestionCard.tsx
│   │   ├── Timer.tsx
│   │   └── ReportCharts.tsx
│   ├── pages/          # Route pages
│   │   ├── Upload.tsx
│   │   ├── Test.tsx
│   │   └── Results.tsx
│   ├── store/          # Zustand state management
│   └── utils/          # Helper functions & API client
├── backend/            # Python FastAPI backend
│   ├── app.py
│   ├── Dockerfile
│   └── requirements.txt
└── render.yaml         # Render deployment config
```

---

## 🎨 Design Highlights

- **Dark Theme** - Modern slate-based color palette
- **Glassmorphism** - Backdrop blur and transparency effects
- **Micro-animations** - Smooth transitions and hover states
- **Responsive** - Mobile-first design approach
- **Accessibility** - Proper contrast ratios and focus states

---

## 🌐 Deployment

Deployed on **Render** with:
- Docker containerized backend
- Static site frontend
- Automatic CI/CD from GitHub

---

## 📄 License

MIT License - feel free to use for personal or commercial projects.

---

**Made with ❤️ by Bharat**
