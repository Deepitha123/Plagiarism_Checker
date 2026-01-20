from fastapi import APIRouter, UploadFile, File, HTTPException
from typing import List
import os

from pydantic import BaseModel

from app.extract import extract_text
from app.preprocess import preprocess_text
from app.plagiarism import compute_plagiarism
from app.ai_detection import detect_ai_usage
from app.semantic_plagiarism import semantic_plagiarism
from app.structural_plagiarism import structural_plagiarism
from app.idea_plagiarism import idea_plagiarism
from app.plagiarism_utils import group_by_student
from app.drive_loader import download_drive_folder


# -------------------------
# Models
# -------------------------

class DriveInput(BaseModel):
    drive_link: str


# -------------------------
# Helpers
# -------------------------

def ai_confidence(ai_percent: float) -> str:
    if ai_percent < 25:
        return "LOW"
    elif ai_percent < 60:
        return "MEDIUM"
    else:
        return "HIGH"


# -------------------------
# Router
# -------------------------

router = APIRouter(prefix="/upload", tags=["Upload"])

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


# -------------------------
# Local File Upload
# -------------------------

@router.post("/")
async def upload_files(files: List[UploadFile] = File(...)):
    documents = {}
    ai_results = []
    sentences_by_student = {}

    for file in files:
        path = os.path.join(UPLOAD_DIR, file.filename)

        with open(path, "wb") as f:
            f.write(await file.read())

        raw_text = extract_text(path)
        clean_text, _, raw_sentences = preprocess_text(raw_text)

        documents[file.filename] = clean_text
        sentences_by_student[file.filename] = raw_sentences

        ai_percentage = detect_ai_usage(raw_sentences)

        ai_results.append({
            "filename": file.filename,
            "ai_percentage": ai_percentage,
            "confidence": ai_confidence(ai_percentage),
            "total_sentences": len(raw_sentences)
        })

    similarity_matrix, plagiarism_cases, filenames = compute_plagiarism(documents)
    semantic_cases = semantic_plagiarism(sentences_by_student)
    semantic_grouped = group_by_student(semantic_cases)
    structural_cases = structural_plagiarism(documents)
    idea_cases = idea_plagiarism(documents)

    return {
        "message": "Assignment evaluation completed",
        "ai_analysis": ai_results,
        "plagiarism": {
            "lexical": {
                "students": filenames,
                "similarity_matrix": similarity_matrix,
                "flagged_cases": plagiarism_cases
            },
            "semantic": semantic_cases,
            "semantic_grouped": semantic_grouped,
            "structural": structural_cases,
            "idea": idea_cases
        }
    }


# -------------------------
# Google Drive Upload
# -------------------------

@router.post("/drive")
async def upload_from_drive(data: DriveInput):
    documents = {}
    ai_results = []
    sentences_by_student = {}

    file_paths = download_drive_folder(data.drive_link)

   
    if not file_paths:
        return {
        "message": "Drive processed, but no readable files were found.",
        "ai_analysis": [],
        "plagiarism": {}
    }


    for path in file_paths:
        filename = os.path.basename(path)

        raw_text = extract_text(path)
        clean_text, _, raw_sentences = preprocess_text(raw_text)

        documents[filename] = clean_text
        sentences_by_student[filename] = raw_sentences

        ai_percentage = detect_ai_usage(raw_sentences)

        ai_results.append({
            "filename": filename,
            "ai_percentage": ai_percentage,
            "confidence": ai_confidence(ai_percentage),
            "total_sentences": len(raw_sentences)
        })

    similarity_matrix, plagiarism_cases, filenames = compute_plagiarism(documents)
    semantic_cases = semantic_plagiarism(sentences_by_student)
    semantic_grouped = group_by_student(semantic_cases)
    structural_cases = structural_plagiarism(documents)
    idea_cases = idea_plagiarism(documents)

    return {
        "message": "Drive assignment evaluation completed",
        "ai_analysis": ai_results,
        "plagiarism": {
            "lexical": {
                "students": filenames,
                "similarity_matrix": similarity_matrix,
                "flagged_cases": plagiarism_cases
            },
            "semantic": semantic_cases,
            "semantic_grouped": semantic_grouped,
            "structural": structural_cases,
            "idea": idea_cases
        }
    }
