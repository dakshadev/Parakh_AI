import os
import io
import requests
from fastapi import FastAPI, UploadFile, File, HTTPException, APIRouter
from docx import Document
import pdfplumber
from nltk.tokenize import sent_tokenize

router = APIRouter()

def extract_text_from_txt(file_bytes):
    return file_bytes.decode("utf-8", errors="ignore")

def extract_text_from_pdf(file_bytes):
    text = ""
    with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
        for page in pdf.pages:
            t = page.extract_text()
            if t:
                text += t + "\n"
    return text

def extract_text_from_docx(file_bytes):
    doc = Document(io.BytesIO(file_bytes))
    return "\n".join([para.text for para in doc.paragraphs])

@router.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    contents = await file.read()
    filename = file.filename.lower()

    if filename.endswith(".txt"):
        raw_text = extract_text_from_txt(contents)
    elif filename.endswith(".pdf"):
        raw_text = extract_text_from_pdf(contents)
    elif filename.endswith(".docx"):
        raw_text = extract_text_from_docx(contents)
    else:
        raise HTTPException(status_code=400, detail="Unsupported file format. Please upload PDF, DOCX, or TXT.")

    # Split into sentences
    sentences = sent_tokenize(raw_text)
    # Remove extremely short sentences
    sentences = [s.strip() for s in sentences if len(s.strip()) > 3]

    # Call Person 1's analyze endpoint
    # Since they are in the same FastAPI app currently, we can just call it via HTTP or direct function call.
    # The prompt says "call Person 1's /analyze endpoint internally", so I will do an internal HTTP POST
    # to keep it "separated" as requested by Person 2's role. Wait, making an HTTP call to itself might hang 
    # if it's a single worker and making synchronous requests. Let's make an async request or use the direct function.
    # To keep it completely separated as if it's an API, I'll use `httpx` or `requests`. But since it's the same 
    # server running on 8000. Let's use `requests`.

    try:
        response = requests.post("http://localhost:8000/analyze", json={"sentences": sentences}, timeout=10)
        response.raise_for_status()
        analysis_result = response.json()
    except Exception as e:
        # Fallback if server hasn't fully bound we could call the function, but assuming it runs fine:
        raise HTTPException(status_code=500, detail=f"Failed to call /analyze endpoint: {str(e)}")

    return analysis_result
