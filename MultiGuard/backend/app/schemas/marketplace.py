from pydantic import BaseModel, Field


class MarketplaceRequest(BaseModel):
    title: str = Field(..., min_length=1)
    description: str = Field(..., min_length=1)
    price: float = Field(..., ge=0)
    category: str = Field(..., min_length=1)
    seller_information: str = Field(..., min_length=1)
    payment_method: str = Field(..., min_length=1)
    urgency_signal: str = Field(..., min_length=1)
