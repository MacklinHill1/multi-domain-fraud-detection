from fastapi import APIRouter, HTTPException, Query

from app.schemas.job import JobRequest
from app.services.job_detector import job_detector
from app.database import save_job_analysis, get_job_history


router = APIRouter(
    prefix="/api/jobs",
    tags=["Job Detection"]
)


@router.post("/analyze")
def analyze_job(request: JobRequest):
    try:
        # Analyze the submitted job posting
        result = job_detector.analyze(request.job_text)

        # Save the analysis to the database
        saved_report = save_job_analysis(
            request.job_text,
            result
        )

        return {
            "success": True,
            "id": saved_report["id"],
            "created_at": saved_report["created_at"],
            "job_text": request.job_text,
            **result
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Job analysis failed: {str(e)}"
        )


@router.get("/history")
def job_history(
    search: str | None = None,
    risk_level: str | None = None,
    limit: int = Query(default=100, ge=1, le=500),
    offset: int = Query(default=0, ge=0)
):
    try:
        # Retrieve saved job analyses
        reports = get_job_history(
            search=search,
            risk_level=risk_level,
            limit=limit,
            offset=offset
        )

        return {
            "success": True,
            "count": len(reports),
            "reports": reports
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Could not retrieve job history: {str(e)}"
        )
