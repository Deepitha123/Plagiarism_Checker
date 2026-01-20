# 🎓 AI-Based Assignment Evaluation System

An AI-powered full-stack web application that evaluates student assignments for **AI-generated content** and multiple forms of **plagiarism**, designed for **educational and academic use**.

---

## 🚀 Features

### 🔍 AI Content Detection
- Sentence-level AI detection
- AI usage percentage per student
- Confidence levels: **LOW** / **MEDIUM** / **HIGH**

### 📄 Plagiarism Detection Types
- **Lexical Plagiarism** (TF-IDF + Cosine Similarity)
- **Semantic Plagiarism** (Sentence Embeddings)
- **Mosaic Plagiarism** (content from multiple sources)
- **Structural Plagiarism** (layout and structure similarity)
- **Idea Plagiarism** (concept-level similarity)

### 🎯 Advanced Capabilities
- Multi-file upload
- One-vs-all plagiarism analysis
- Visual sentence highlighting (Red / Yellow)
- Teacher-friendly analysis output

---

## 🧠 Tech Stack

### Backend
- Python
- FastAPI
- scikit-learn
- Sentence Transformers
- HuggingFace Transformers
- PyPDF2, python-docx

### Frontend
- React (Vite)
- TypeScript
- Fetch API

---

## 📂 Project Structure

```
ai_assignment_evaluator/
│
├── app/                   # FastAPI backend
├── frontend/              # React frontend
├── uploads/               # Uploaded assignments (gitignored)
├── requirements.txt       # Backend dependencies
├── .gitignore
└── README.md
```

---

## ⚙️ Step-by-Step Setup & Execution Guide

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/Balamurali-006/Plagiarism_detector_.git
cd ai-assignment-evaluation-system
```

---

## 🐍 Backend Setup (FastAPI)

### 2️⃣ Create Virtual Environment

```bash
python -m venv venv
```

### 3️⃣ Activate Virtual Environment

**Windows:**
```bash
venv\Scripts\activate
```

**Mac / Linux:**
```bash
source venv/bin/activate
```

### 4️⃣ Install Backend Dependencies

```bash
pip install -r requirements.txt
```

### 5️⃣ Run Backend Server

```bash
uvicorn app.main:app
```

Backend will run at:
```
http://127.0.0.1:8000
```

Swagger API Documentation:
```
http://127.0.0.1:8000/docs
```

⚠️ **Keep this terminal running.**

---

## ⚛️ Frontend Setup (React)

### 6️⃣ Open a New Terminal and Navigate to Frontend Folder

```bash
cd frontend
```

### 7️⃣ Install Frontend Dependencies

```bash
npm install
```

### 8️⃣ Run Frontend Development Server

```bash
npm run dev
```

Frontend will run at:
```
http://localhost:5173
```

---

## 🧪 How to Use the Application

1. Open the frontend in a browser
2. Upload **2 or more** assignment files (TXT / PDF / DOCX)
3. Click **Evaluate**
4. View:
   - AI usage percentage & confidence
   - Semantic plagiarism with highlighted sentences
   - One-vs-all plagiarism analysis
   - Structural and idea plagiarism details

---

## 🎓 Educational Use Disclaimer

- This system is intended for **educational and academic integrity analysis only**.
- The results should be used as **decision-support**, not for automatic punishment.

---

## 📌 Future Enhancements

- PDF / Excel report generation
- Class-level analytics dashboard
- Performance optimization (caching, background tasks)
- Cloud deployment

---

## ⭐ Viva / Interview Highlight

> "The system combines lexical, semantic, structural, and idea plagiarism detection with explainable AI techniques using a full-stack architecture."

---

## 👨‍💻 Author

Developed as an academic AI/ML project demonstrating:
- Natural Language Processing
- Machine Learning
- Full-stack development
- Explainable AI

---

## ✅ FINAL STEP: PUSH UPDATED README

```bash
git add README.md
git commit -m "Enhance README with clear step-by-step setup and run instructions"
git push
```

---

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## 🙏 Acknowledgments

- HuggingFace for transformer models
- Sentence Transformers for semantic analysis
- FastAPI and React communities

---

**⭐ If you find this project helpful, please give it a star on GitHub!**