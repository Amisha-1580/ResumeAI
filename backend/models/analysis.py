from sqlalchemy import Column, Integer, String, Float, ForeignKey, JSON
from core.database import Base

class Analysis(Base):
    __tablename__ = "analysis_results"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    resume_id = Column(Integer, ForeignKey("resumes.id"))
    overall_match_percentage = Column(Float)
    ats_score = Column(Float)
    readiness_score = Column(Float)
    gap_analysis = Column(JSON)
    target_job = Column(String)
