import httpx

async def get_job_recommendations(skills: list, limit: int = 5):
    query = ",".join(skills[:3])  # use top 3 skills
    url = f"https://remotive.com/api/remote-jobs?search={query}&limit={limit}"
    
    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(url)
            if response.status_code == 200:
                data = response.json()
                jobs = data.get("jobs", [])[:limit]
                return [{"title": j["title"], "company": j["company_name"], "url": j["url"]} for j in jobs]
        except Exception:
            pass
    return []

async def get_project_recommendations(skills: list, limit: int = 5):
    if not skills:
        return []
    query = skills[0]
    url = f"https://api.github.com/search/repositories?q={query}&sort=stars&order=desc"
    
    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(url, headers={"User-Agent": "Resume-Analyzer-App"})
            if response.status_code == 200:
                data = response.json()
                projects = data.get("items", [])[:limit]
                return [{"name": p["name"], "description": p["description"], "url": p["html_url"], "stars": p["stargazers_count"]} for p in projects]
        except Exception:
            pass
    return []

async def get_course_recommendations(missing_skills: list, limit: int = 5):
    courses = []
    for skill in missing_skills[:limit]:
        courses.append({
            "title": f"Master {skill} from Scratch",
            "platform": "Coursera / Udemy",
            "description": f"Learn the fundamentals and advanced concepts of {skill}.",
            "url": f"https://www.coursera.org/search?query={skill}"
        })
    return courses
