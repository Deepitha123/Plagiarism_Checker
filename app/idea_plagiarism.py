from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.feature_extraction.text import TfidfVectorizer
import nltk
from nltk import sent_tokenize

# Load model once
model = SentenceTransformer("all-MiniLM-L6-v2")
nltk.download('punkt', quiet=True)


def idea_plagiarism(documents, semantic_threshold=0.75, lexical_threshold=0.30):
    """
    documents = {
        "student1.txt": "cleaned text",
        "student2.txt": "cleaned text"
    }
    """

    results = []
    students = list(documents.keys())

    # Encode full documents (ideas)
    embeddings = {
        s: model.encode(documents[s])
        for s in students
    }

    for i in range(len(students)):
        for j in range(i + 1, len(students)):
            s1 = students[i]
            s2 = students[j]

            sem_sim = cosine_similarity(
                [embeddings[s1]],
                [embeddings[s2]]
            )[0][0]

            # Lexical similarity using TF-IDF vectors
            # (reuse cosine similarity on cleaned text)
            vectorizer = TfidfVectorizer()
            tfidf = vectorizer.fit_transform([documents[s1], documents[s2]])
            lex_sim = cosine_similarity(tfidf)[0][1]

            if sem_sim >= semantic_threshold and lex_sim <= lexical_threshold:
                results.append({
                    "student_1": s1,
                    "student_2": s2,
                    "semantic_similarity": round(float(sem_sim), 3),
                    "lexical_similarity": round(float(lex_sim), 3),
                    "note": "Possible idea plagiarism (high semantic similarity with low lexical overlap)"
                })

    return results


# New helper: idea_summary for dashboard (shows per-pair semantic & lexical scores and a structural flag)
def idea_summary(documents, semantic_threshold=0.75, lexical_threshold=0.30):
    """
    Returns:
    [
      {
        "student_1": "a",
        "student_2": "b",
        "semantic_similarity": 0.87,
        "lexical_similarity": 0.12,
        "structural_flag": True
      }, ...
    ]
    """
    students = list(documents.keys())
    summaries = {}

    # Precompute embeddings and tfidf pairs only when needed
    embeddings = {s: model.encode(documents[s]) for s in students}

    for i in range(len(students)):
        for j in range(i + 1, len(students)):
            s1 = students[i]
            s2 = students[j]
            sem_sim = cosine_similarity([embeddings[s1]], [embeddings[s2]])[0][0]

            vectorizer = TfidfVectorizer()
            tfidf = vectorizer.fit_transform([documents[s1], documents[s2]])
            lex_sim = cosine_similarity(tfidf)[0][1]

            summaries.setdefault("pairs", []).append({
                "student_1": s1,
                "student_2": s2,
                "semantic_similarity": round(float(sem_sim), 3),
                "lexical_similarity": round(float(lex_sim), 3),
                "structural_flag": bool(sem_sim >= semantic_threshold and lex_sim <= lexical_threshold)
            })

    return summaries.get("pairs", [])


# New helper: return sentence-level matches for a flagged structural pair (only when clicked)
def get_structural_matches_for_pair(documents, student_1, student_2,
                                    semantic_threshold=0.75, lexical_threshold=0.30,
                                    sentence_threshold=0.8):
    """
    If the pair meets idea_plagiarism thresholds, this returns sentence-level semantic matches
    (same format as semantic_plagiarism matches). Returned only on explicit request (e.g., user clicked).
    """
    text1 = documents.get(student_1, "")
    text2 = documents.get(student_2, "")
    if not text1 or not text2:
        return []

    # Check if pair is flagged at document/idea level
    emb1 = model.encode(text1)
    emb2 = model.encode(text2)
    sem_sim = cosine_similarity([emb1], [emb2])[0][0]

    vectorizer = TfidfVectorizer()
    tfidf = vectorizer.fit_transform([text1, text2])
    lex_sim = cosine_similarity(tfidf)[0][1]

    if not (sem_sim >= semantic_threshold and lex_sim <= lexical_threshold):
        # Not flagged as structural plagiarism -> return empty (no lines shown unless flagged)
        return []

    # Tokenize into sentences and compute sentence-level semantic similarity
    sents1 = sent_tokenize(text1)
    sents2 = sent_tokenize(text2)
    if not sents1 or not sents2:
        return []

    emb_s1 = model.encode(sents1)
    emb_s2 = model.encode(sents2)
    sim_matrix = cosine_similarity(emb_s1, emb_s2)
    matches = []
    import numpy as np
    idx_pairs = np.where(sim_matrix >= sentence_threshold)
    for idx1, idx2 in zip(*idx_pairs):
        matches.append({
            "student_1": student_1,
            "student_2": student_2,
            "sentence_1": sents1[idx1],
            "sentence_2": sents2[idx2],
            "similarity": round(float(sim_matrix[idx1][idx2]), 3)
        })
    return matches
