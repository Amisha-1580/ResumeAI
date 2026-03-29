from pydantic import BaseModel
from typing import Optional, List, Any

class ResumeBase(BaseModel):
    filename: str

class ResumeCreate(ResumeBase):
    extracted_text: str
    skills: List[str]
    education: List[Any]
    experience: List[Any]

class ResumeOut(ResumeCreate):
    id: int
    user_id: int

    class Config:
        from_attributes = True
