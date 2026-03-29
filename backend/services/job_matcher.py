from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import re

def calculate_match_score(resume_text: str, jd_text: str) -> float:
    if not resume_text or not jd_text:
        return 0.0
    
    docs = [resume_text.lower(), jd_text.lower()]
    
    vectorizer = TfidfVectorizer(stop_words='english')
    try:
        tfidf_matrix = vectorizer.fit_transform(docs)
        match_score = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0]
    except ValueError:
        return 0.0
        
    return round(match_score * 100, 2)

def analyze_skill_gaps(resume_skills: list, jd_text: str):
    common_skills = [
        "python", "java", "react", "sql", "aws", "docker", "javascript",
        "machine learning", "data analysis", "fastapi", "html", "css",
        "node.js", "express", "postgresql", "mongodb", "git", "linux", "agile", "scrum", "kubernetes"
    ]
    
    jd_lower = jd_text.lower()
    jd_skills = []
    for skill in common_skills:
        if re.search(r'\b' + re.escape(skill) + r'\b', jd_lower):
            jd_skills.append(skill.upper() if len(skill) <= 3 else skill.title())
            
    resume_skills_lower = [s.lower() for s in resume_skills]
    missing_skills = [s for s in jd_skills if s.lower() not in resume_skills_lower]
    
    return {
        "jd_required_skills": jd_skills,
        "missing_skills": missing_skills
    }
