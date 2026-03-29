import spacy
import docx
import PyPDF2
from io import BytesIO

# Attempt to load spacy model
try:
    nlp = spacy.load("en_core_web_sm")
except OSError:
    nlp = None

def extract_text_from_pdf(file_bytes: bytes) -> str:
    reader = PyPDF2.PdfReader(BytesIO(file_bytes))
    text = ""
    for page in reader.pages:
        extracted = page.extract_text()
        if extracted:
            text += extracted + "\n"
    return text

def extract_text_from_docx(file_bytes: bytes) -> str:
    doc = docx.Document(BytesIO(file_bytes))
    text = "\n".join([para.text for para in doc.paragraphs])
    return text

def parse_resume(filename: str, file_bytes: bytes):
    if filename.lower().endswith(".pdf"):
        text = extract_text_from_pdf(file_bytes)
    elif filename.lower().endswith(".docx"):
        text = extract_text_from_docx(file_bytes)
    else:
        # Fallback for plain text
        text = file_bytes.decode("utf-8", errors="ignore")
    
    # Basic skill extraction for demo purposes
    common_skills = [
        "python", "java", "react", "sql", "aws", "docker", "javascript",
        "machine learning", "data analysis", "fastapi", "html", "css",
        "node.js", "express", "postgresql", "mongodb", "git", "linux"
    ]
    
    extracted_skills = []
    text_lower = text.lower()
    for skill in common_skills:
        # Avoid partial word matches using basic boundary check
        import re
        if re.search(r'\b' + re.escape(skill) + r'\b', text_lower):
            extracted_skills.append(skill.upper() if len(skill) <= 3 else skill.title())
    
    # Simple mock heuristics for education and experience mapping
    education = []
    if "bachelor" in text_lower or "bsc" in text_lower or "b.s." in text_lower:
        education.append("Bachelor's Degree")
    if "master" in text_lower or "msc" in text_lower or "m.s." in text_lower:
        education.append("Master's Degree")

    experience = []
    if "engineer" in text_lower: experience.append("Engineering Role")
    if "intern" in text_lower: experience.append("Internship")
    if "manager" in text_lower: experience.append("Management Role")

    return {
        "filename": filename,
        "extracted_text": text.strip(),
        "skills": extracted_skills,
        "education": education,
        "experience": experience
    }
