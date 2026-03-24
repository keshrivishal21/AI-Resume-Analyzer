from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from app.ats_score import calculate_ats_score

app = FastAPI()

class ATSRequest(BaseModel):
    resume: str
    job_description: str
    job_role: str

@app.get("/")
def home():
    return {"message": "ATS ML Service Running"}

@app.post("/analyze")
def analyze(data: ATSRequest):
    result = calculate_ats_score(
        data.resume,
        data.job_description,
        data.job_role
    )
    if isinstance(result, dict) and result.get("error"):
        raise HTTPException(status_code=422, detail=result["error"])
    return result
