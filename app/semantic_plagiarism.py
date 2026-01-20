from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np

model = SentenceTransformer("all-MiniLM-L6-v2")

def semantic_plagiarism(sentences_by_student, threshold=0.8):
    results = []
    students = list(sentences_by_student.keys())

    for i in range(len(students)):
        for j in range(i + 1, len(students)):
            s1 = students[i]
            s2 = students[j]

            sents1 = sentences_by_student[s1]
            sents2 = sentences_by_student[s2]

            if not sents1 or not sents2:
                continue

            emb1 = model.encode(sents1)
            emb2 = model.encode(sents2)

            sim_matrix = cosine_similarity(emb1, emb2)

            matches = np.where(sim_matrix >= threshold)

            for idx1, idx2 in zip(*matches):
                results.append({
                    "student_1": s1,
                    "student_2": s2,
                    "sentence_1": sents1[idx1],
                    "sentence_2": sents2[idx2],
                    "similarity": round(float(sim_matrix[idx1][idx2]), 3)
                })

    return results

# New helper: summary for dashboard (counts/percentages per pair)
def semantic_summary(sentences_by_student, threshold=0.8):
	"""
	Return a list of per-pair summaries to show on a dashboard:
	[
	  {
	    "student_1": "a",
	    "student_2": "b",
	    "matches": 3,
	    "total_compared": 50,           # number of sentences compared (len(s1)+len(s2) or other metric)
	    "percent_matched": 6.0,         # percent of matched sentences relative to total_compared
	    "max_similarity": 0.92,
	    "avg_similarity": 0.84
	  }, ...
	]
	"""
	summaries = []
	students = list(sentences_by_student.keys())

	for i in range(len(students)):
		for j in range(i + 1, len(students)):
			s1 = students[i]
			s2 = students[j]

			sents1 = sentences_by_student[s1]
			sents2 = sentences_by_student[s2]

			if not sents1 or not sents2:
				continue

			emb1 = model.encode(sents1)
			emb2 = model.encode(sents2)
			sim_matrix = cosine_similarity(emb1, emb2)

			matches_idx = np.where(sim_matrix >= threshold)
			sim_values = [float(sim_matrix[i1][i2]) for i1, i2 in zip(*matches_idx)]

			matches_count = len(sim_values)
			total_compared = len(sents1) + len(sents2)

			summaries.append({
				"student_1": s1,
				"student_2": s2,
				"matches": matches_count,
				"total_compared": total_compared,
				"percent_matched": round((matches_count / total_compared) * 100, 2) if total_compared else 0.0,
				"max_similarity": round(max(sim_values), 3) if sim_values else 0.0,
				"avg_similarity": round(float(np.mean(sim_values)), 3) if sim_values else 0.0
			})

	return summaries

# New helper: return only matches for a specific pair (use when user clicks "semantic plagiarism")
def get_semantic_matches_for_pair(sentences_by_student, student_1, student_2, threshold=0.8):
	"""
	Return the list of matching sentence pairs (with similarity) for a specific pair.
	"""
	sents1 = sentences_by_student.get(student_1, [])
	sents2 = sentences_by_student.get(student_2, [])
	if not sents1 or not sents2:
		return []

	emb1 = model.encode(sents1)
	emb2 = model.encode(sents2)
	sim_matrix = cosine_similarity(emb1, emb2)
	matches = []
	idx_pairs = np.where(sim_matrix >= threshold)
	for idx1, idx2 in zip(*idx_pairs):
		matches.append({
			"student_1": student_1,
			"student_2": student_2,
			"sentence_1": sents1[idx1],
			"sentence_2": sents2[idx2],
			"similarity": round(float(sim_matrix[idx1][idx2]), 3)
		})
	return matches
