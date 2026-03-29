# Ai-Powered Resume Analyzer & Career Recommendation System

A full-stack scalable web application designed to parse resumes, match them against job descriptions using ML, and provide actionable career insights, job recommendations, and skill gap analyses.

## Tech Stack
- **Frontend**: React.js (Vite), Recharts, Lucide Icons, Vanilla CSS Glassmorphism Design
- **Backend**: Python 3, FastAPI, SQLAlchemy
- **Database**: PostgreSQL
- **AI/ML**: spaCy, PyPDF2, python-docx, Scikit-learn (TF-IDF & Cosine Similarity)

## Features
- JWT User Authentication
- Drag-and-drop file upload (PDF/DOCX/TXT)
- Automatic text extraction and skill parsing
- ML-based Resume scoring against Job Descriptions
- Extracted Missing Skills & Readiness Analytics
- Interactive Charts via Recharts
- AI Career Assistant Chatbot Endpoint
- External API Integrations (Job & Project Recommendations)

## Prerequisites
- Node.js (v20+)
- Python (v3.9+)
- PostgreSQL running locally or remotely

## Setup Instructions

### 1. Database Setup
Ensure PostgreSQL is running and you have created a database (e.g., `resume_analyzer`).
Create a `.env` file in the `backend/` directory:
```env
# Example .env inside backend/
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/resume_analyzer
SECRET_KEY=your_super_secret_jwt_key
```

### 2. Backend Setup
Navigate to the `backend/` folder and install dependencies:
```bash
cd backend
python -m venv venv
venv\Scripts\activate  # On Windows
pip install -r requirements.txt
python -m spacy download en_core_web_sm
```
Start the FastAPI server:
```bash
uvicorn main:app --reload
```
The API will be available at `http://localhost:8000`.

### 3. Frontend Setup
Navigate to the `frontend/` folder in a new terminal and install dependencies:
```bash
cd frontend
npm install
```
Start the React development server:
```bash
npm run dev
```

Visit `http://localhost:5173` to view the application!
