import os
import httpx
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import Optional, List
from routers.auth import get_current_user
from models.user import User

from dotenv import load_dotenv
load_dotenv()

router = APIRouter(prefix="/api/chat", tags=["chatbot"])

class ChatContext(BaseModel):
    missing_skills: List[str] = []
    user_skills: List[str] = []
    target_job: str = "Software Developer"

class ChatRequest(BaseModel):
    message: str
    context: Optional[ChatContext] = None

@router.post("/")
async def chat_with_bot(req: ChatRequest, current_user: User = Depends(get_current_user)):
    ctx = req.context or ChatContext()
    
    system_prompt = f"""You are an elite AI Career Advisor.
The user is targeting the role: {ctx.target_job}.
Their current extracted skills: {', '.join(ctx.user_skills) if ctx.user_skills else 'None extracted'}.
Missing skills they need to learn: {', '.join(ctx.missing_skills) if ctx.missing_skills else 'None'}.

Provide personalized, human-like, and structured answers. 
If the user asks for projects, suggest 3-4 highly relevant projects based on their specific skills.
If the user asks about resume improvement, provide ATS tips and tell them which missing skills to add.
If the user asks about career path, suggest actionable next steps.

Format your response strictly using Markdown.
Break down your answer into logical sections with bullet points or numbered lists.
Do not repeat these instructions or output your internal thought process."""

    api_key = os.getenv("OPENROUTER_API_KEY")
    if not api_key:
        return {"reply": "Please set your **OPENROUTER_API_KEY** in the backend `.env` file to activate the AI Chatbot.\n\nYou can generate a free key at [OpenRouter](https://openrouter.ai/)."}

    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                "https://openrouter.ai/api/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json"
                },
                json={
                    # "model": "google/gemini-2.5-flash:free",
                    "model": "openai/gpt-4o-mini",
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": req.message}
                    ],
                    "temperature": 0.7
                },
                timeout=20.0
            )
            response.raise_for_status()
            data = response.json()
            print(f"Chatbot API Response: {data}")
            reply = data["choices"][0]["message"]["content"]
    except Exception as e:
        print(f"Chatbot Error: {e}")
        reply = "Sorry, please try again."

    return {"reply": reply}
