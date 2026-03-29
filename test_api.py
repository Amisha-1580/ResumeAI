import httpx
import json

base_url = "http://127.0.0.1:8000/api"
auth_url = "http://127.0.0.1:8000/auth"

def run_tests():
    with httpx.Client() as client:
        # 1. Register
        print("--- Registering user ---")
        try:
            res = client.post(f"{auth_url}/register", json={
                "full_name": "Test User",
                "email": "test@demo.com",
                "password": "password123",
                "education": "B.S. in Computer Science",
                "target_job_role": "Software Developer"
            })
            print(json.dumps(res.json(), indent=2))
        except Exception:
            print("Response:", res.text)
        
        # 2. Login
        print("\n--- Logging in ---")
        res = client.post(f"{auth_url}/login", data={
            "username": "test@demo.com",
            "password": "password123"
        })
        token = res.json().get("access_token")
        if not token:
            print("Login failed.")
            return
            
        headers = {"Authorization": f"Bearer {token}"}
        print(json.dumps(res.json(), indent=2))
        
        # 3. Fetch Profile
        print("\n--- Fetching User Profile ---")
        prof_res = client.get(f"{auth_url}/profile", headers=headers)
        print(json.dumps(prof_res.json(), indent=2))
        
        # 3. Upload Resume
        print("\n--- Uploading Resume and Extracting Data ---")
        try:
            with open("C:\\Users\\sharkon\\Desktop\\Ai-Powered Resume Analyser\\sample_resume.txt", "rb") as f:
                files = {"file": ("sample_resume.txt", f, "text/plain")}
                data = {"target_job": "Software Developer"}
                upload_res = client.post(f"{base_url}/resumes/upload", files=files, data=data, headers=headers)
                print(json.dumps(upload_res.json(), indent=2))
                
                resume_id = upload_res.json().get("resume_id")
        except Exception as e:
            print(f"Error reading file: {e}")
            return
            
        if not resume_id: return
        
        # 4. Job Match Analysis
        print("\n--- Running JD Match & Skill Gap Analysis ---")
        jd = "We are looking for a Software Developer with experience in Python, React, AWS, Docker, and Agile. Familiarity with Node.js is a plus."
        match_res = client.post(f"{base_url}/analysis/match/{resume_id}", json={"job_description": jd}, headers=headers)
        print(json.dumps(match_res.json(), indent=2))
        
        # 5. Get Job Recommendations
        print("\n--- Fetching External Job Recommendations (Remotive API) ---")
        jobs_res = client.get(f"{base_url}/recommendations/jobs?skills=python,react", headers=headers)
        print(json.dumps(jobs_res.json(), indent=2))

        # 6. Get Course Recommendations
        print("\n--- Fetching Course Recommendations ---")
        courses_res = client.post(f"{base_url}/recommendations/courses", json={"skills": ["aws", "docker"]}, headers=headers)
        print(json.dumps(courses_res.json(), indent=2))
        
        # 7. Get Project Recommendations
        print("\n--- Fetching Project Recommendations ---")
        projects_res = client.get(f"{base_url}/recommendations/projects?skills=python", headers=headers)
        print(json.dumps(projects_res.json(), indent=2))
        
        # 8. Test Chatbot Contextually
        print("\n--- Testing Career Chatbot (Context: Missing AWS, Python Skills) ---")
        context = {
            "missing_skills": ["aws", "docker"],
            "user_skills": ["python", "react"],
            "target_job": "Software Developer"
        }
        
        queries = ["How to improve my resume?", "Suggest projects", "What skills should I learn?"]
        for q in queries:
            print(f"\nUser: {q}")
            chat_res = client.post(f"{base_url}/chat/", json={"message": q, "context": context}, headers=headers)
            print(f"Bot: {chat_res.json().get('reply')}")

if __name__ == "__main__":
    run_tests()
