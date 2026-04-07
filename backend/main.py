from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
<<<<<<< HEAD
import parser
import report
import analyzer

app = FastAPI(title="Parakh AI API")

# Add middleware
=======
import joblib
import numpy as np

app = FastAPI()

>>>>>>> 58fbb30997be2c4de1f4867d3c4ab7480baabb8e
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

<<<<<<< HEAD
# Include routers with prefix
app.include_router(parser.router, prefix="/api")
app.include_router(report.router, prefix="/api")
=======
try:
    model = joblib.load('model.pkl')
    vectorizer = joblib.load('vectorizer.pkl')
except FileNotFoundError:
    raise RuntimeError("Run train.py first.")
>>>>>>> 58fbb30997be2c4de1f4867d3c4ab7480baabb8e

class AnalyzeRequest(BaseModel):
    sentences: List[str]

<<<<<<< HEAD
@app.post("/api/analyze")
def analyze_text(req: AnalyzeRequest):
    return analyzer.analyze_sentences(req.sentences)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
=======
@app.post("/analyze")
def analyze(request: AnalyzeRequest):
    results = []
    if not request.sentences:
        return results

    X_vec = vectorizer.transform(request.sentences)
    predictions = model.predict(X_vec)
    probabilities = model.predict_proba(X_vec)
    feature_names = vectorizer.get_feature_names_out()
    
    for i, sentence in enumerate(request.sentences):
        label = predictions[i]
        
        class_index = list(model.classes_).index(label)
        confidence = round(probabilities[i][class_index] * 100, 1)
        
        sent_vec = X_vec[i].toarray()[0]
        non_zero_indices = np.nonzero(sent_vec)[0]
        
        if len(non_zero_indices) == 0:
            keywords = []
        else:
            top_indices = non_zero_indices[np.argsort(sent_vec[non_zero_indices])][::-1]
            top_3_indices = top_indices[:3]
            keywords = [feature_names[idx] for idx in top_3_indices]
            
        results.append({
            "sentence": sentence,
            "label": str(label),
            "confidence": float(confidence),
            "keywords": keywords
        })

    return results

@app.get("/health")
def health():
    return {"status": "ok"}
>>>>>>> 58fbb30997be2c4de1f4867d3c4ab7480baabb8e
