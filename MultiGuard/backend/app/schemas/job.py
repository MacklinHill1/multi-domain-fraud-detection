from pydantic import BaseModel, Field


class JobRequest(BaseModel):
    job_text: str = Field(
        min_length=20,
        max_length=20000,
        description="The job posting text to analyze for potential fraud"
    )
