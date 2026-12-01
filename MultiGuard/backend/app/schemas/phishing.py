from pydantic import BaseModel, Field


class PhishingEmailRequest(BaseModel):
    email_text: str = Field(
        ...,
        min_length=1,
        description="Email or message text to analyze"
    )


class PhishingURLRequest(BaseModel):
    url: str = Field(
        ...,
        min_length=1,
        description="URL to analyze"
    )
