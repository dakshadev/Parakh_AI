from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
import parser
import report
import analyzer

app = FastAPI(title="Parakh AI API")

# Add middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers with prefix
app.include_router(parser.router, prefix="/api")
app.include_router(report.router, prefix="/api")

class AnalyzeRequest(BaseModel):
    sentences: List[str]

@app.post("/api/analyze")
def analyze_text(req: AnalyzeRequest):
    return analyzer.analyze_sentences(req.sentences)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
