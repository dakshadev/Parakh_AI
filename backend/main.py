import os
import pickle
import nltk
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import parser
import report
from pydantic import BaseModel
from typing import List
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression

# Ensure punkt is downloaded for sentence splitting
try:
    nltk.data.find('tokenizers/punkt')
except LookupError:
    nltk.download('punkt')
# Download punkt_tab as well because recent nltk requires it
try:
    nltk.data.find('tokenizers/punkt_tab')
except LookupError:
    nltk.download('punkt_tab')

app = FastAPI()

app.include_router(parser.router)
app.include_router(report.router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MODEL_PATH = "model.pkl"
VECTORIZER_PATH = "vectorizer.pkl"

def get_or_train_model():
    if os.path.exists(MODEL_PATH) and os.path.exists(VECTORIZER_PATH):
        with open(MODEL_PATH, "rb") as f:
            model = pickle.load(f)
        with open(VECTORIZER_PATH, "rb") as f:
            vectorizer = pickle.load(f)
        return model, vectorizer

    # Dummy Training Data
    documents = [
        "This is clearly written by a human. I can tell by the style.",
        "Furthermore, notably, researchers found that this might be AI generated.",
        "In this study we examine the effects. It is a very basic structure.",
        "Delve into the intricate tapestry of notably significant furthermore aspects.",
        "I just went to the store to get some milk.",
        "It is imperative to recognize that furthermore the framework provides a robust solution.",
    ]
    labels = ["Human", "AI", "Human", "AI", "Human", "AI"]

    vectorizer = TfidfVectorizer()
    X = vectorizer.fit_transform(documents)
    
    model = LogisticRegression()
    model.fit(X, labels)

    with open(MODEL_PATH, "wb") as f:
        pickle.dump(model, f)
    with open(VECTORIZER_PATH, "wb") as f:
        pickle.dump(vectorizer, f)

    return model, vectorizer

model, vectorizer = get_or_train_model()
feature_names = vectorizer.get_feature_names_out()

class AnalyzeRequest(BaseModel):
    sentences: List[str]

@app.post("/analyze")
def analyze_text(req: AnalyzeRequest):
    results = []
    if not req.sentences:
        return results

    # Get predictions and probabilities
    X_test = vectorizer.transform(req.sentences)
    preds = model.predict(X_test)
    probs = model.predict_proba(X_test)

    for i, sentence in enumerate(req.sentences):
        label = preds[i]
        # index 0 is AI, index 1 is Human (depends on sorted classes)
        # model.classes_ shows the order. Let's find AI probability
        ai_idx = list(model.classes_).index("AI")
        ai_prob = probs[i][ai_idx] * 100

        # Find top 3 keywords that contributed
        # Get tf-idf values for this sentence
        sentence_vec = X_test[i].toarray()[0]
        # Sort indices by tfidf value
        top_indices = sentence_vec.argsort()[-3:][::-1]
        top_keywords = [feature_names[idx] for idx in top_indices if sentence_vec[idx] > 0]

        # Calculate confidence based on label
        if label == "AI":
            confidence = round(ai_prob, 2)
        else:
            confidence = round((100 - ai_prob), 2)

        results.append({
            "sentence": sentence,
            "label": label,
            "confidence": confidence,
            "keywords": top_keywords
        })

    return results
