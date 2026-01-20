# app/drive_loader.py

import gdown
import os
import logging
import shutil

def download_drive_folder(folder_url, output_dir="uploads"):
    # 🔥 CLEAN uploads folder first
    if os.path.exists(output_dir):
        shutil.rmtree(output_dir)
    os.makedirs(output_dir, exist_ok=True)

    print("Starting Drive download...")

    try:
        gdown.download_folder(
            url=folder_url,
            output=output_dir,
            quiet=False,
            use_cookies=False
        )
    except Exception as e:
        logging.warning("Some Drive files were skipped due to permissions")

    # Collect whatever actually exists on disk
    files = []
    for root, _, filenames in os.walk(output_dir):
        for name in filenames:
            files.append(os.path.join(root, name))

    print(f"Downloaded {len(files)} files")

    return files
