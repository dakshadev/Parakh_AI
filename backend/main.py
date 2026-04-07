from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
import joblib
import numpy as np

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

try:
    model = joblib.load('model.pkl')
    vectorizer = joblib.load('vectorizer.pkl')
except FileNotFoundError:
    raise RuntimeError("Run train.py first.")

class AnalyzeRequest(BaseModel):
    sentences: List[str]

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
