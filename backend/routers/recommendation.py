from fastapi import APIRouter, Depends, Body
from typing import List
from routers.auth import get_current_user
from models.user import User
from services.recommendation import get_job_recommendations, get_project_recommendations, get_course_recommendations

router = APIRouter(prefix="/api/recommendations", tags=["recommendations"])

@router.get("/jobs")
async def recommend_jobs(skills: str, current_user: User = Depends(get_current_user)):
    skill_list = [s.strip() for s in skills.split(",") if s.strip()]
    jobs = await get_job_recommendations(skill_list)
    return {"jobs": jobs}

@router.get("/projects")
async def recommend_projects(skills: str, current_user: User = Depends(get_current_user)):
    skill_list = [s.strip() for s in skills.split(",") if s.strip()]
    projects = await get_project_recommendations(skill_list)
    return {"projects": projects}

@router.post("/courses")
async def recommend_courses(skills: list[str] = Body(..., embed=True), current_user: User = Depends(get_current_user)):
    courses = await get_course_recommendations(skills)
    return {"courses": courses}
