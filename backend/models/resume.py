from sqlalchemy import Column, Integer, String, ForeignKey, JSON
from sqlalchemy.orm import relationship
from core.database import Base

class Resume(Base):
    __tablename__ = "resumes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    filename = Column(String)
    extracted_text = Column(String)
    skills = Column(JSON)
    education = Column(JSON)
    experience = Column(JSON)
    
    # relationship can be added if needed
    # owner = relationship("User", back_populates="resumes")
