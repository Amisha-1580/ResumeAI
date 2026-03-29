from pydantic import BaseModel, EmailStr
from typing import Optional

class UserCreate(BaseModel):
    full_name: str
    email: EmailStr
    password: str
    education: Optional[str] = None
    target_job_role: Optional[str] = None

class UserOut(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    education: Optional[str] = None
    target_job_role: Optional[str] = None
    is_active: bool

    class Config:
        orm_mode = True

    class Config:
        from_attributes = True
