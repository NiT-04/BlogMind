from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from textblob import TextBlob
import nltk
import re
import os

# Download required NLTK data on startup
nltk.download('punkt', quiet=True)
nltk.download('stopwords', quiet=True)
nltk.download('punkt_tab', quiet=True)

app = FastAPI(title="BlogMind AI Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class TextInput(BaseModel):
    text: str

def preprocess(text: str) -> str:
    text = text.lower()
    text = re.sub(r'<[^>]+>', '', text)        # remove HTML tags
    text = re.sub(r'http\S+|www\S+', '', text) # remove URLs
    text = re.sub(r'[^a-z\s]', ' ', text)      # keep only letters
    text = re.sub(r'\s+', ' ', text).strip()
    return text

def classify(polarity: float) -> str:
    if polarity > 0.05:
        return "positive"
    elif polarity < -0.05:
        return "negative"
    else:
        return "neutral"

def get_keywords(text: str, n: int = 5) -> list:
    from nltk.corpus import stopwords
    stop = set(stopwords.words('english'))
    words = [w for w in text.lower().split() if w.isalpha() and w not in stop and len(w) > 3]
    freq = {}
    for w in words:
        freq[w] = freq.get(w, 0) + 1
    return sorted(freq, key=freq.get, reverse=True)[:n]

@app.get("/")
def root():
    return {"message": "BlogMind AI Service is running"}

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/analyze")
def analyze(payload: TextInput):
    if not payload.text or not payload.text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty")

    cleaned = preprocess(payload.text)
    blob = TextBlob(payload.text)

    polarity = round(blob.sentiment.polarity, 4)
    subjectivity = round(blob.sentiment.subjectivity, 4)
    label = classify(polarity)
    keywords = get_keywords(cleaned)

    # Sentence-level breakdown
    sentences = []
    for sentence in blob.sentences:
        pol = round(sentence.sentiment.polarity, 4)
        sentences.append({
            "text": str(sentence)[:100],
            "polarity": pol,
            "label": classify(pol)
        })

    return {
        "label": label,
        "polarity": polarity,
        "subjectivity": subjectivity,
        "keywords": keywords,
        "sentences": sentences[:10],
        "wordCount": len(payload.text.split())
    }

@app.post("/batch")
def batch_analyze(items: list[TextInput]):
    return [analyze(item) for item in items[:20]]

if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=False)
