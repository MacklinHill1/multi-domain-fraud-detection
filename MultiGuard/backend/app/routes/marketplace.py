from fastapi import APIRouter, HTTPException, Query

from app.schemas.marketplace import MarketplaceRequest
from app.services.marketplace_detector import analyze_marketplace_listing
from app.database import save_marketplace_analysis, get_marketplace_history


router = APIRouter(
    prefix="/api/marketplace",
    tags=["Marketplace Fraud Detection"]
)


@router.post("/analyze")
def analyze_listing(request: MarketplaceRequest):
    try:
        result = analyze_marketplace_listing(
            title=request.title,
            description=request.description,
            price=request.price,
            category=request.category,
            seller_information=request.seller_information,
            payment_method=request.payment_method,
            urgency_signal=request.urgency_signal
        )

        saved_report = save_marketplace_analysis(
            title=request.title,
            description=request.description,
            price=request.price,
            category=request.category,
            seller_information=request.seller_information,
            payment_method=request.payment_method,
            urgency_signal=request.urgency_signal,
            result=result
        )

        result["id"] = saved_report["id"]
        result["created_at"] = saved_report["created_at"]

        return result

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )


@router.get("/history")
def marketplace_history(
    search: str = None,
    risk_level: str = None,
    limit: int = Query(default=100, ge=1, le=500),
    offset: int = Query(default=0, ge=0)
):
    try:
        reports = get_marketplace_history(
            search=search,
            risk_level=risk_level,
            limit=limit,
            offset=offset
        )

        return {"reports": reports}

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )
