
from scipy.spatial.distance import euclidean

def extract_structure(text):
    """
    Extracts paragraph list and sentence counts for each paragraph.

    Returns:
        paragraphs: list[str]
        counts: list[int]
    """
    paragraphs = [p.strip() for p in text.split('\n') if p.strip()]
    counts = [len([s for s in p.replace('?', '.').replace('!', '.').split('.') if s.strip()]) for p in paragraphs]
    return paragraphs, counts



def structural_plagiarism(documents, threshold=0.85):
    """
    documents: dict of {filename: full_text}
    Compares structure based on paragraph/sentence patterns.
    """
    results = []
    students = list(documents.keys())
    # Extract paragraphs and sentence counts for each document
    structures = {s: extract_structure(documents[s]) for s in students}

    from sklearn.feature_extraction.text import TfidfVectorizer

    para_threshold = 0.6  # threshold for paragraph-level similarity

    for i in range(len(students)):
        for j in range(i + 1, len(students)):
            s1, s2 = students[i], students[j]
            paras1, counts1 = structures[s1]
            paras2, counts2 = structures[s2]
            if not paras1 or not paras2:
                continue

            max_len = max(len(counts1), len(counts2))
            v1 = counts1 + [0]*(max_len - len(counts1))
            v2 = counts2 + [0]*(max_len - len(counts2))
            # Base similarity from paragraph counts
            base_sim = 1 / (1 + euclidean(v1, v2))

            # Compute paragraph-level lexical similarity matrix
            vec = TfidfVectorizer().fit(paras1 + paras2)
            tf1 = vec.transform(paras1)
            tf2 = vec.transform(paras2)
            sim_matrix = (tf1 @ tf2.T).toarray()

            matches = []
            for idx1 in range(len(paras1)):
                for idx2 in range(len(paras2)):
                    sim = float(sim_matrix[idx1][idx2])
                    if sim >= para_threshold:
                        matches.append({
                            "para_idx_1": idx1,
                            "para_idx_2": idx2,
                            "similarity": round(sim, 3),
                            "text_1": paras1[idx1],
                            "text_2": paras2[idx2]
                        })

            # Combine base similarity with proportion of paragraph matches
            match_factor = (len(matches) / max(1, min(len(paras1), len(paras2))))
            combined_sim = (base_sim * 0.6) + (match_factor * 0.4)

            if combined_sim >= threshold or matches:
                results.append({
                    "student_1": s1,
                    "student_2": s2,
                    "structural_similarity": round(float(combined_sim), 3),
                    "matches": matches
                })
    return results
