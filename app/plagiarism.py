from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np


def compute_plagiarism(documents: dict):
    """
    documents = {
        "student1.txt": "clean text ...",
        "student2.txt": "clean text ..."
    }
    """

    filenames = list(documents.keys())
    texts = list(documents.values())

    vectorizer = TfidfVectorizer()
    tfidf_matrix = vectorizer.fit_transform(texts)

    similarity_matrix = cosine_similarity(tfidf_matrix)

    results = []

    for i in range(len(filenames)):
        for j in range(i + 1, len(filenames)):
            score = similarity_matrix[i][j]

            if score >= 0.7:
                results.append({
                    "student_1": filenames[i],
                    "student_2": filenames[j],
                    "similarity": round(float(score), 3),
                    "level": "HIGH" if score >= 0.8 else "SUSPICIOUS"
                })

    return similarity_matrix.tolist(), results, filenames
