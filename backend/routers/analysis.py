from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.orm import Session
from core.database import get_db
from routers.auth import get_current_user
from models.user import User
from models.resume import Resume
from models.analysis import Analysis
from services.job_matcher import calculate_match_score, analyze_skill_gaps

router = APIRouter(prefix="/api/analysis", tags=["analysis"])

@router.post("/match/{resume_id}")
def match_resume_to_jd(
    resume_id: int, 
    job_description: str = Body(..., embed=True),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    resume = db.query(Resume).filter(Resume.id == resume_id, Resume.user_id == current_user.id).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
        
    overall_match = calculate_match_score(resume.extracted_text, job_description)
    gap_analysis = analyze_skill_gaps(resume.skills, job_description)
    
    ats_score = min(100, len(resume.skills) * 8 + 20)
    readiness_score = (overall_match * 0.5) + (ats_score * 0.5)
    
    analysis_record = Analysis(
        user_id=current_user.id,
        resume_id=resume.id,
        overall_match_percentage=overall_match,
        ats_score=ats_score,
        readiness_score=round(readiness_score, 2),
        gap_analysis=gap_analysis,
        target_job=job_description[:250]
    )
    db.add(analysis_record)
    db.commit()
    db.refresh(analysis_record)
    
    return {
        "overall_match_percentage": overall_match,
        "ats_score": ats_score,
        "readiness_score": round(readiness_score, 2),
        "gap_analysis": gap_analysis,
        "analysis_id": analysis_record.id
    }

@router.get("/history")
def get_user_history(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    analyses = db.query(Analysis).filter(Analysis.user_id == current_user.id).order_by(Analysis.id.desc()).all()
    # Also fetch the resume filename for context
    result = []
    for a in analyses:
        res = db.query(Resume).filter(Resume.id == a.resume_id).first()
        result.append({
            "id": a.id,
            "resume_filename": res.filename if res else "Unknown",
            "overall_match_percentage": a.overall_match_percentage,
            "ats_score": a.ats_score,
            "readiness_score": a.readiness_score,
            "gap_analysis": a.gap_analysis,
            "target_job": a.target_job
        })
    return result
