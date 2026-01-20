from collections import defaultdict

def group_by_student(plagiarism_cases):
    grouped = defaultdict(lambda: defaultdict(list))

    for case in plagiarism_cases:
        s1 = case["student_1"]
        s2 = case["student_2"]

        # store both directions for easy lookup
        grouped[s1][s2].append(case)
        grouped[s2][s1].append({
            **case,
            "student_1": s2,
            "student_2": s1,
            "sentence_1": case["sentence_2"],
            "sentence_2": case["sentence_1"]
        })

    return grouped
