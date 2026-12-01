from fastapi import APIRouter, HTTPException, Query

from app.schemas.review import ReviewRequest
from app.services.review_detector import review_detector
from app.database import save_review_analysis, get_review_history


router = APIRouter(
    prefix="/api/reviews",
    tags=["Review Detection"]
)


@router.post("/analyze")
def analyze_review(request: ReviewRequest):
    try:
        # Run the machine learning model
        result = review_detector.analyze(request.review_text)

        # Save the completed analysis to SQLite
        saved_report = save_review_analysis(
            request.review_text,
            result
        )

        # Return the analysis and its database ID
        return {
            "success": True,
            "id": saved_report["id"],
            "created_at": saved_report["created_at"],
            "review_text": request.review_text,
            **result
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Review analysis failed: {str(e)}"
        )


@router.get("/history")
def review_history(
    search: str | None = None,
    risk_level: str | None = None,
    limit: int = Query(default=100, ge=1, le=500),
    offset: int = Query(default=0, ge=0)
):
    try:
        reports = get_review_history(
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
            detail=f"Could not retrieve review history: {str(e)}"
        )
