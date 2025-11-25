from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import os
import re
from typing import List, Optional, Tuple
import PyPDF2
import pdfplumber
import pytesseract
from pdf2image import convert_from_bytes
from PIL import Image
import io
import fitz  # PyMuPDF
from pdfminer.high_level import extract_text as pdfminer_extract_text
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="PYQ AutoTest API")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure Gemini AI
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)

class MCQOption:
    def __init__(self, label: str, text: str):
        self.label = label
        self.text = text

class MCQQuestion:
    def __init__(self, question_number: int, question_text: str, options: List[MCQOption], 
                 correct_answer: Optional[str] = None):
        self.questionNumber = question_number
        self.questionText = question_text
        self.options = [{"label": opt.label, "text": opt.text} for opt in options]
        self.correctAnswer = correct_answer
        self.id = f"q-{question_number}-{hash(question_text) % 10000}"

def extract_text_from_pdf(file_bytes: bytes) -> Tuple[str, bool]:
    """
    Multi-strategy PDF text extraction with fallbacks
    Tries 4 methods and combines results for best extraction
    """
    all_texts = []
    is_scanned = False
    
    # ============ METHOD 1: PyMuPDF (fitz) - Fast & Comprehensive ============
    try:
        pdf_document = fitz.open(stream=file_bytes, filetype="pdf")
        fitz_text = ""
        for page_num in range(pdf_document.page_count):
            page = pdf_document[page_num]
            page_text = page.get_text("text")
            if page_text:
                fitz_text += f"\n--- Page {page_num + 1} ---\n{page_text}\n"
        
        if fitz_text.strip():
            all_texts.append(("pymupdf", fitz_text))
        
        pdf_document.close()
    except Exception as e:
        pass
    
    # ============ METHOD 2: pdfplumber - Good for tables & complex layouts ============
    try:
        pdf_file = io.BytesIO(file_bytes)
        with pdfplumber.open(pdf_file) as pdf:
            plumber_text = ""
            for page_num, page in enumerate(pdf.pages):
                page_text = page.extract_text()
                if page_text:
                    plumber_text += f"\n--- Page {page_num + 1} ---\n{page_text}\n"
            
            if plumber_text.strip():
                all_texts.append(("pdfplumber", plumber_text))
    except Exception as e:
        pass
    
    # ============ METHOD 3: pdfminer.six - Academic-grade extraction ============
    try:
        pdf_file = io.BytesIO(file_bytes)
        miner_text = pdfminer_extract_text(pdf_file)
        
        if miner_text and miner_text.strip():
            all_texts.append(("pdfminer", miner_text))
    except Exception as e:
        pass
    
    # ============ METHOD 4: PyPDF2 - Fallback ============
    try:
        pdf_file = io.BytesIO(file_bytes)
        pdf_reader = PyPDF2.PdfReader(pdf_file)
        pypdf2_text = ""
        for page_num in range(len(pdf_reader.pages)):
            page = pdf_reader.pages[page_num]
            page_text = page.extract_text()
            if page_text:
                pypdf2_text += f"\n--- Page {page_num + 1} ---\n{page_text}\n"
        
        if pypdf2_text.strip():
            all_texts.append(("pypdf2", pypdf2_text))
    except Exception as e:
        pass
    
    # ============ COMBINE RESULTS ============
    if not all_texts:
        is_scanned = True
        text = ""
    else:
        # Use the longest extraction (usually most complete)
        all_texts.sort(key=lambda x: len(x[1]), reverse=True)
        best_method, best_text = all_texts[0]
        
        # If still too short, it's probably scanned
        if len(best_text.strip()) < 100:
            is_scanned = True
            text = best_text
        else:
            text = best_text
    
    # ============ OCR FALLBACK for Scanned PDFs ============
    if is_scanned or len(text.strip()) < 50:
        try:
            images = convert_from_bytes(file_bytes, dpi=300)  # Higher DPI for better OCR
            ocr_text = ""
            for page_num, img in enumerate(images):
                page_ocr = pytesseract.image_to_string(img, lang='eng', config='--psm 6')
                ocr_text += f"\n--- Page {page_num + 1} ---\n{page_ocr}\n"
            
            if ocr_text.strip():
                text = ocr_text
                is_scanned = True
        except Exception as e:
            pass
    
    return text, is_scanned

def extract_text_from_image(image_bytes: bytes) -> str:
    """Extract text from image using OCR"""
    try:
        image = Image.open(io.BytesIO(image_bytes))
        text = pytesseract.image_to_string(image)
        return text
    except Exception as e:
        return ""

def parse_mcqs(text: str) -> List[dict]:
    """
    Enhanced MCQ parser with multiple strategies
    Handles JEE/NEET/CBSE formats with robust pattern matching
    """
    questions = []
    
    # Clean and normalize text
    text = text.replace('\r\n', '\n').replace('\r', '\n')
    text = re.sub(r'\n\s*\n', '\n\n', text)  # Normalize multiple newlines
    
    # Split into lines
    lines = [line.strip() for line in text.split('\n') if line.strip()]
    
    current_question = None
    options_buffer = []
    question_counter = 0
    
    for i, line in enumerate(lines):
        # ============ DETECT QUESTION START ============
        # Comprehensive patterns for various formats
        question_patterns = [
            # JEE/NEET formats
            r'^Q\.?\s*(\d+)[\.\):\s]+(.+)',           # Q1. Q1) Q.1 Q1:
            r'^(\d+)[\.\):\s]+(.+)',                   # 1. 1) 1:
            r'^Question\s+(\d+)[\.\):\s]*(.+)',        # Question 1.
            r'^\[(\d+)\][\.\):\s]*(.+)',               # [1]
            r'^(\d+)\s+([A-Z].{20,})',                 # "1 The nuclei..."
        ]
        
        question_match = None
        for pattern in question_patterns:
            match = re.match(pattern, line, re.IGNORECASE)
            if match and match.group(2).strip():  # Ensure question text exists
                # Verify it's not just a short label
                question_text = match.group(2).strip()
                if len(question_text) > 10:  # Minimum question length
                    question_match = match
                    break
        
        if question_match:
            # Save previous question if complete
            if current_question and len(options_buffer) >= 2:  # At least 2 options
                # Fill missing options if needed (for True/False questions)
                while len(options_buffer) < 4:
                    options_buffer.append({
                        "label": chr(65 + len(options_buffer)),  # A, B, C, D
                        "text": f"Option {chr(65 + len(options_buffer))}"
                    })
                
                questions.append({
                    "id": f"q-{current_question['number']}-{abs(hash(current_question['text'])) % 10000}",
                    "questionNumber": current_question['number'],
                    "questionText": current_question['text'],
                    "options": options_buffer[:4],  # Limit to 4 options
                    "correctAnswer": current_question.get('answer'),
                })
                question_counter += 1
            
            # Start new question
            try:
                qnum = int(question_match.group(1))
                qtext = question_match.group(2).strip()
                current_question = {
                    'number': qnum,
                    'text': qtext,
                }
                options_buffer = []
            except (ValueError, IndexError) as e:
                pass
            continue
        
        # ============ DETECT OPTIONS ============
        # Multiple option formats
        option_patterns = [
            r'^\(?([A-Da-d])\)[\s:]*(.*)',      # (A) or A)
            r'^\(?([A-Da-d])[\.\s]+(.*)',       # (A. or A.
            r'^([A-Da-d])\s*[:\-]\s*(.*)',      # A: or A-
            r'^\[([A-Da-d])\]\s*(.*)',          # [A]
        ]
        
        option_match = None
        for pattern in option_patterns:
            match = re.match(pattern, line, re.IGNORECASE)
            if match:
                option_match = match
                break
        
        if option_match and current_question:
            label = option_match.group(1).upper()
            option_text = option_match.group(2).strip() if len(option_match.groups()) > 1 else ""
            
            # Valid option must have text
            if option_text and len(option_text) > 0:
                # Check if option is in sequence
                expected_labels = ['A', 'B', 'C', 'D']
                expected_label = expected_labels[len(options_buffer)] if len(options_buffer) < 4 else None
                
                if label == expected_label or len(options_buffer) == 0:  # First option can be any
                    options_buffer.append({"label": label, "text": option_text})
                elif label in expected_labels and expected_labels.index(label) >= len(options_buffer):
                    # Out of order but valid
                    options_buffer.append({"label": label, "text": option_text})
            continue
        
        # ============ DETECT ANSWER KEY ============
        answer_patterns = [
            r'(?:Answer|Ans|Correct|Solution|Key)\s*[:\-]?\s*\(?\s*([A-Da-d])\s*\)?',
            r'(?:Answer|Ans)\s*is\s*\(?\s*([A-Da-d])\s*\)?',
        ]
        
        answer_match = None
        for pattern in answer_patterns:
            match = re.search(pattern, line, re.IGNORECASE)
            if match:
                answer_match = match
                break
        
        if answer_match and current_question:
            current_question['answer'] = answer_match.group(1).upper()
            continue
        
        # ============ CONTINUATION OF QUESTION TEXT ============
        # If we have a question but no options yet, this might be continuation
        if current_question and len(options_buffer) == 0:
            # Check if it's not another question or option
            if not re.match(r'^[Q\d\[\(]', line, re.IGNORECASE):
                # Continuation should be meaningful text
                if len(line) > 5 and not line.startswith('---'):
                    current_question['text'] += ' ' + line
    
    # ============ SAVE LAST QUESTION ============
    if current_question and len(options_buffer) >= 2:
        # Fill missing options
        while len(options_buffer) < 4:
            options_buffer.append({
                "label": chr(65 + len(options_buffer)),
                "text": f"Option {chr(65 + len(options_buffer))}"
            })
        
        questions.append({
            "id": f"q-{current_question['number']}-{abs(hash(current_question['text'])) % 10000}",
            "questionNumber": current_question['number'],
            "questionText": current_question['text'],
            "options": options_buffer[:4],
            "correctAnswer": current_question.get('answer'),
        })
    
    return questions

def chunk_text_by_questions(text: str, chunk_size: int = 10) -> List[str]:
    """Split text into chunks of approximately chunk_size questions"""
    # Split by common question markers
    question_starts = []
    patterns = [
        r'(?:^|\n)Q\.?\s*\d+[\.\):\s]',
        r'(?:^|\n)\d+[\.\):\s]',
        r'(?:^|\n)Question\s+\d+',
    ]
    
    for pattern in patterns:
        for match in re.finditer(pattern, text, re.MULTILINE | re.IGNORECASE):
            question_starts.append(match.start())
    
    if not question_starts:
        return [text]
    
    # Remove duplicates and sort
    question_starts = sorted(set(question_starts))
    
    # Create chunks
    chunks = []
    for i in range(0, len(question_starts), chunk_size):
        start = question_starts[i]
        end = question_starts[i + chunk_size] if i + chunk_size < len(question_starts) else len(text)
        chunks.append(text[start:end])
    
    return chunks

async def parse_with_gemini(text: str) -> List[dict]:
    """Use Gemini AI to parse MCQs from raw text - processes in chunks"""
    if not GEMINI_API_KEY:
        return parse_mcqs(text)
    
    try:
        # Split into manageable chunks (10 questions per chunk)
        chunks = chunk_text_by_questions(text, chunk_size=10)
        
        all_questions = []
        model = genai.GenerativeModel('gemini-1.5-flash')
        
        for chunk_idx, chunk in enumerate(chunks, 1):
            
            prompt = f"""Extract ALL multiple choice questions from this text chunk.

For EACH question provide JSON format:
{{
  "questionNumber": <number>,
  "questionText": "<full text>",
  "options": [
    {{"label": "A", "text": "<text>"}},
    {{"label": "B", "text": "<text>"}},
    {{"label": "C", "text": "<text>"}},
    {{"label": "D", "text": "<text>"}}
  ],
  "correctAnswer": "<A/B/C/D or null>"
}}

Return JSON array. No markdown, no explanations.

TEXT:
{chunk}

JSON:"""
            
            try:
                response = model.generate_content(prompt)
                response_text = response.text.strip()
                
                # Clean response
                response_text = re.sub(r'^```json\s*', '', response_text)
                response_text = re.sub(r'^```\s*', '', response_text)
                response_text = re.sub(r'\s*```$', '', response_text)
                response_text = response_text.strip()
                
                # Parse JSON
                import json
                parsed_questions = json.loads(response_text)
                
                # Ensure it's a list
                if not isinstance(parsed_questions, list):
                    parsed_questions = [parsed_questions]
                
                # Format to our structure
                for q in parsed_questions:
                    all_questions.append({
                        "id": f"q-{q['questionNumber']}-{abs(hash(q['questionText'])) % 10000}",
                        "questionNumber": q['questionNumber'],
                        "questionText": q['questionText'],
                        "options": q['options'],
                        "correctAnswer": q.get('correctAnswer'),
                    })
                
            except Exception as chunk_error:
                # Try regex for this chunk
                chunk_questions = parse_mcqs(chunk)
                all_questions.extend(chunk_questions)
        
        return all_questions
    
    except Exception as e:
        return parse_mcqs(text)

async def predict_answer_with_ai(question: dict) -> tuple[str, str]:
    """Predict answer using Gemini AI"""
    if not GEMINI_API_KEY:
        return "", "unsure"
    
    try:
        model = genai.GenerativeModel('gemini-1.5-flash')
        
        prompt = f"""You are an expert teacher for JEE/NEET exams. Analyze this multiple choice question carefully and determine the correct answer.

Question: {question['questionText']}

Options:
(A) {question['options'][0]['text']}
(B) {question['options'][1]['text']}
(C) {question['options'][2]['text']}
(D) {question['options'][3]['text']}

Instructions:
1. Read the question carefully
2. Analyze all options
3. Choose the MOST CORRECT option
4. Respond with ONLY the letter: A, B, C, or D
5. Do not add explanation, just the letter

Your answer (A, B, C, or D):"""
        
        response = model.generate_content(prompt)
        text = response.text.strip().upper()
        
        # Extract letter
        match = re.search(r'[ABCD]', text)
        if match:
            predicted = match.group(0)
            
            # Determine confidence
            if len(text) <= 5 and re.match(r'^[ABCD]$', text):
                confidence = "high"
            elif len(text) > 100:
                confidence = "low"
            else:
                confidence = "medium"
            
            return predicted, confidence
        
        return "", "unsure"
    
    except Exception as e:
        return "", "unsure"

@app.get("/")
async def root():
    return {"message": "PYQ AutoTest API", "status": "running"}

@app.post("/api/parse-pdf")
async def parse_pdf(
    file: UploadFile = File(...),
    use_ai: bool = Form(False)
):
    """Parse PDF and extract MCQs"""
    try:
        # Read file
        file_bytes = await file.read()
        
        # Extract text
        text, is_scanned = extract_text_from_pdf(file_bytes)
        
        if not text or len(text.strip()) < 10:
            return JSONResponse(
                status_code=400,
                content={
                    "success": False,
                    "error": "Could not extract text from PDF. Please try image upload instead."
                }
            )
        
        # Parse MCQs - Use Gemini if available, fallback to regex
        questions = await parse_with_gemini(text)
        
        if len(questions) == 0:
            return JSONResponse(
                status_code=400,
                content={
                    "success": False,
                    "error": "No MCQ questions found. Please check PDF format.",
                    "extracted_text": text[:500]  # First 500 chars for debugging
                }
            )
        
        # AI predictions if requested
        if use_ai and GEMINI_API_KEY:
            for question in questions:
                predicted, confidence = await predict_answer_with_ai(question)
                if predicted:
                    question['aiPredictedAnswer'] = predicted
                    question['aiConfidence'] = confidence
        
        return {
            "success": True,
            "questions": questions,
            "total": len(questions),
            "is_scanned": is_scanned,
            "use_ai": use_ai
        }
    
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={
                "success": False,
                "error": str(e)
            }
        )

@app.post("/api/parse-images")
async def parse_images(
    files: List[UploadFile] = File(...),
    use_ai: bool = Form(False)
):
    """Parse multiple images and extract MCQs"""
    try:
        # Extract text from all images
        full_text = ""
        for file in files:
            image_bytes = await file.read()
            text = extract_text_from_image(image_bytes)
            full_text += text + "\n\n"
        
        if not full_text or len(full_text.strip()) < 10:
            return JSONResponse(
                status_code=400,
                content={
                    "success": False,
                    "error": "Could not extract text from images. Please check image quality."
                }
            )
        
        # Parse MCQs - Use Gemini if available, fallback to regex
        questions = await parse_with_gemini(full_text)
        
        if len(questions) == 0:
            return JSONResponse(
                status_code=400,
                content={
                    "success": False,
                    "error": "No MCQ questions found in images.",
                    "extracted_text": full_text[:500]
                }
            )
        
        # AI predictions if requested
        if use_ai and GEMINI_API_KEY:
            for question in questions:
                predicted, confidence = await predict_answer_with_ai(question)
                if predicted:
                    question['aiPredictedAnswer'] = predicted
                    question['aiConfidence'] = confidence
        
        return {
            "success": True,
            "questions": questions,
            "total": len(questions),
            "image_count": len(files),
            "use_ai": use_ai
        }
    
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={
                "success": False,
                "error": str(e)
            }
        )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

