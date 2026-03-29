from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from core.database import engine, Base
import models.user
import models.resume
import models.analysis
from routers import auth, resume, analysis, recommendation, chatbot

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Resume Analyzer API",
    description="Backend API for Resume Analyzer & Career Recommendation System",
    version="1.0.0"
)

# CORS Setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins, should be updated for prod
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(resume.router)
app.include_router(analysis.router)
app.include_router(recommendation.router)
app.include_router(chatbot.router)

@app.get("/")
def root():
    return {"message": "Welcome to Resume Analyzer & Career Recommendation System API"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
