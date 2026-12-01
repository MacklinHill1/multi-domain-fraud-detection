
from fastapi import APIRouter, HTTPException, Query

from app.schemas.phishing import (
    PhishingEmailRequest,
    PhishingURLRequest
)

from app.services.phishing_email_detector import phishing_email_detector
from app.services.phishing_url_detector import phishing_url_detector

from app.database import (
    save_phishing_email_analysis,
    save_phishing_url_analysis,
    get_phishing_email_history,
    get_phishing_url_history
)


router = APIRouter(
    prefix="/api/phishing",
    tags=["Phishing Detection"]
)


# EMAIL PHISHING ANALYSIS

@router.post("/email/analyze")
def analyze_phishing_email(request: PhishingEmailRequest):
    try:
        result = phishing_email_detector.analyze(request.email_text)

        saved_report = save_phishing_email_analysis(
            request.email_text,
            result
        )

        return {
            "success": True,
            "id": saved_report["id"],
            "created_at": saved_report["created_at"],
            "email_text": request.email_text,
            **result
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Email phishing analysis failed: {str(e)}"
        )


# EMAIL PHISHING HISTORY

@router.get("/email/history")
def phishing_email_history(
    search: str | None = None,
    risk_level: str | None = None,
    limit: int = Query(default=100, ge=1, le=500),
    offset: int = Query(default=0, ge=0)
):
    try:
        reports = get_phishing_email_history(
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
            detail=f"Could not retrieve phishing email history: {str(e)}"
        )


# URL PHISHING ANALYSIS

@router.post("/url/analyze")
def analyze_phishing_url(request: PhishingURLRequest):
    try:
        result = phishing_url_detector.analyze(request.url)

        saved_report = save_phishing_url_analysis(
            request.url,
            result
        )

        return {
            "success": True,
            "id": saved_report["id"],
            "created_at": saved_report["created_at"],
            "url": request.url,
            **result
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"URL phishing analysis failed: {str(e)}"
        )


# URL PHISHING HISTORY

@router.get("/url/history")
def phishing_url_history(
    search: str | None = None,
    risk_level: str | None = None,
    limit: int = Query(default=100, ge=1, le=500),
    offset: int = Query(default=0, ge=0)
):
    try:
        reports = get_phishing_url_history(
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
            detail=f"Could not retrieve phishing URL history: {str(e)}"
        )
