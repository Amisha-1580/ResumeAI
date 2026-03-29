from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException
from sqlalchemy.orm import Session
from typing import Optional
from core.database import get_db
from routers.auth import get_current_user
from models.user import User
from models.resume import Resume
from services.resume_parser import parse_resume

router = APIRouter(prefix="/api/resumes", tags=["resumes"])

@router.post("/upload")
async def upload_resume(
    file: UploadFile = File(...),
    target_job: Optional[str] = Form(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not file.filename.lower().endswith(('.pdf', '.docx', '.txt')):
        raise HTTPException(status_code=400, detail="Only PDF, DOCX, and TXT files are allowed.")
    
    content = await file.read()
    
    try:
        parsed_data = parse_resume(file.filename, content)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error parsing file: {str(e)}")
    
    ats_score = min(100, len(parsed_data["skills"]) * 8 + 20)  # Dummy ATS mock
    
    new_resume = Resume(
        user_id=current_user.id,
        filename=file.filename,
        extracted_text=parsed_data["extracted_text"][:50000], # Prevent massive string storage if unnecessary
        skills=parsed_data["skills"],
        education=parsed_data["education"],
        experience=parsed_data["experience"]
    )
    db.add(new_resume)
    
    if target_job:
        current_user.target_job_role = target_job
        
    db.commit()
    db.refresh(new_resume)
    
    return {
        "message": "Resume uploaded and parsed successfully",
        "resume_id": new_resume.id,
        "parsed_data": parsed_data,
        "ats_score": ats_score
    }
