#!/bin/bash
# Startup script for Render deployment

# Install system dependencies if needed
# apt-get update && apt-get install -y tesseract-ocr

# Start the FastAPI server
uvicorn app:app --host 0.0.0.0 --port ${PORT:-8000}






