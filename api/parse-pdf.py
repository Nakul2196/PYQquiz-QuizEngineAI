from http.server import BaseHTTPRequestHandler
import json
import io
import os
import re
import sys
from typing import List

# Environment variable for API key
GEMINI_API_KEY = os.environ.get('GEMINI_API_KEY', '')

try:
    import PyPDF2
    import pdfplumber
    import fitz  # PyMuPDF
    from pdfminer.high_level import extract_text as pdfminer_extract_text
    if GEMINI_API_KEY:
        import google.generativeai as genai
        genai.configure(api_key=GEMINI_API_KEY)
except ImportError as e:
    print(f"Import error: {e}")

def parse_multipart(body: bytes, boundary: str):
    """Parse multipart form data"""
    parts = body.split(boundary.encode())
    files = {}
    fields = {}
    
    for part in parts:
        if b'Content-Disposition' in part:
            # Extract field name
            name_match = re.search(rb'name="([^"]+)"', part)
            if not name_match:
                continue
            
            field_name = name_match.group(1).decode()
            
            # Split headers and content
            if b'\r\n\r\n' in part:
                content = part.split(b'\r\n\r\n', 1)[1].rstrip(b'\r\n--')
            elif b'\n\n' in part:
                content = part.split(b'\n\n', 1)[1].rstrip(b'\n--')
            else:
                continue
            
            # Check if it's a file
            if b'filename=' in part:
                files[field_name] = content
            else:
                fields[field_name] = content.decode().strip()
    
    return files, fields

def extract_text_from_pdf(pdf_bytes: bytes) -> tuple:
    """Extract text using multiple strategies"""
    best_text = ""
    is_scanned = False
    
    # Strategy 1: PyMuPDF
    try:
        doc = fitz.open(stream=pdf_bytes, filetype="pdf")
        text = ""
        for page in doc:
            text += page.get_text()
        if len(text) > len(best_text):
            best_text = text
    except:
        pass
    
    # Strategy 2: pdfplumber
    try:
        with pdfplumber.open(io.BytesIO(pdf_bytes)) as pdf:
            text = ""
            for page in pdf.pages:
                text += page.extract_text() or ""
            if len(text) > len(best_text):
                best_text = text
    except:
        pass
    
    # Strategy 3: pdfminer
    try:
        text = pdfminer_extract_text(io.BytesIO(pdf_bytes))
        if len(text) > len(best_text):
            best_text = text
    except:
        pass
    
    # Strategy 4: PyPDF2
    try:
        reader = PyPDF2.PdfReader(io.BytesIO(pdf_bytes))
        text = ""
        for page in reader.pages:
            text += page.extract_text() or ""
        if len(text) > len(best_text):
            best_text = text
    except:
        pass
    
    is_scanned = len(best_text.strip()) < 100
    return best_text, is_scanned

def parse_mcqs_simple(text: str) -> List[dict]:
    """Simple regex-based MCQ parser"""
    questions = []
    lines = text.split('\n')
    current_question = None
    options_buffer = []
    
    for line in lines:
        line = line.strip()
        if not line:
            continue
        
        # Question pattern
        q_match = re.match(r'^(?:Q\.?\s*)?(\d+)[\.\):\s]+(.+)', line, re.IGNORECASE)
        if q_match:
            if current_question and len(options_buffer) >= 2:
                while len(options_buffer) < 4:
                    options_buffer.append({"label": chr(65 + len(options_buffer)), "text": f"Option {chr(65 + len(options_buffer))}"})
                questions.append({
                    "id": f"q-{current_question['number']}",
                    "questionNumber": current_question['number'],
                    "questionText": current_question['text'],
                    "options": options_buffer[:4],
                })
            
            current_question = {"number": int(q_match.group(1)), "text": q_match.group(2)}
            options_buffer = []
            continue
        
        # Option pattern
        opt_match = re.match(r'^\(([A-D])\)\s*(.+)', line, re.IGNORECASE)
        if not opt_match:
            opt_match = re.match(r'^([A-D])[\.\):\s]+(.+)', line, re.IGNORECASE)
        
        if opt_match and current_question:
            options_buffer.append({
                "label": opt_match.group(1).upper(),
                "text": opt_match.group(2)
            })
    
    # Save last question
    if current_question and len(options_buffer) >= 2:
        while len(options_buffer) < 4:
            options_buffer.append({"label": chr(65 + len(options_buffer)), "text": f"Option {chr(65 + len(options_buffer))}"})
        questions.append({
            "id": f"q-{current_question['number']}",
            "questionNumber": current_question['number'],
            "questionText": current_question['text'],
            "options": options_buffer[:4],
        })
    
    return questions

def chunk_text(text: str, chunk_size: int = 10) -> List[str]:
    """Split text into chunks"""
    question_starts = []
    for match in re.finditer(r'(?:^|\n)(?:Q\.?\s*)?\d+[\.\):\s]', text, re.MULTILINE):
        question_starts.append(match.start())
    
    if not question_starts:
        return [text]
    
    question_starts = sorted(set(question_starts))
    chunks = []
    for i in range(0, len(question_starts), chunk_size):
        start = question_starts[i]
        end = question_starts[i + chunk_size] if i + chunk_size < len(question_starts) else len(text)
        chunks.append(text[start:end])
    
    return chunks

async def parse_with_gemini(text: str) -> List[dict]:
    """Parse using Gemini AI"""
    if not GEMINI_API_KEY:
        return parse_mcqs_simple(text)
    
    try:
        chunks = chunk_text(text, chunk_size=10)
        all_questions = []
        model = genai.GenerativeModel('gemini-1.5-flash')
        
        for chunk in chunks:
            prompt = f"""Extract ALL multiple choice questions from this text.

For EACH question provide JSON format:
{{
  "questionNumber": <number>,
  "questionText": "<full text>",
  "options": [
    {{"label": "A", "text": "<text>"}},
    {{"label": "B", "text": "<text>"}},
    {{"label": "C", "text": "<text>"}},
    {{"label": "D", "text": "<text>"}}
  ]
}}

Return JSON array. No markdown.

TEXT:
{chunk}"""
            
            try:
                response = model.generate_content(prompt)
                text_response = response.text.strip()
                text_response = text_response.replace('```json', '').replace('```', '').strip()
                
                parsed = json.loads(text_response)
                if isinstance(parsed, list):
                    for q in parsed:
                        q['id'] = f"q-{q.get('questionNumber', len(all_questions))}-{abs(hash(q['questionText'])) % 10000}"
                        all_questions.append(q)
            except:
                chunk_questions = parse_mcqs_simple(chunk)
                all_questions.extend(chunk_questions)
        
        return all_questions
    except:
        return parse_mcqs_simple(text)

async def predict_answer(question: dict) -> tuple:
    """Predict answer using Gemini"""
    if not GEMINI_API_KEY:
        return "", "unsure"
    
    try:
        model = genai.GenerativeModel('gemini-1.5-flash')
        prompt = f"""You are an expert teacher for JEE/NEET exams.

Question: {question['questionText']}

Options:
(A) {question['options'][0]['text']}
(B) {question['options'][1]['text']}
(C) {question['options'][2]['text']}
(D) {question['options'][3]['text']}

Respond with ONLY the letter: A, B, C, or D"""
        
        response = model.generate_content(prompt)
        text = response.text.strip().upper()
        match = re.search(r'[ABCD]', text)
        
        if match:
            predicted = match.group(0)
            confidence = "high" if len(text) <= 5 else "medium"
            return predicted, confidence
        
        return "", "unsure"
    except:
        return "", "unsure"

class handler(BaseHTTPRequestHandler):
    def do_POST(self):
        try:
            # Get boundary
            content_type = self.headers.get('Content-Type', '')
            boundary = None
            
            if 'boundary=' in content_type:
                boundary = '--' + content_type.split('boundary=')[1]
            
            # Read body
            content_length = int(self.headers.get('Content-Length', 0))
            body = self.rfile.read(content_length)
            
            if not boundary:
                raise Exception("No boundary in multipart form")
            
            # Parse multipart
            files, fields = parse_multipart(body, boundary)
            
            if 'file' not in files:
                raise Exception("No file uploaded")
            
            pdf_bytes = files['file']
            use_ai = fields.get('use_ai', 'false').lower() == 'true'
            
            # Extract text
            text, is_scanned = extract_text_from_pdf(pdf_bytes)
            
            if not text or len(text.strip()) < 10:
                self.send_response(400)
                self.send_header('Content-type', 'application/json')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                
                error = {"success": False, "error": "Could not extract text from PDF"}
                self.wfile.write(json.dumps(error).encode())
                return
            
            # Parse questions
            import asyncio
            questions = asyncio.run(parse_with_gemini(text))
            
            if len(questions) == 0:
                self.send_response(400)
                self.send_header('Content-type', 'application/json')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                
                error = {"success": False, "error": "No questions found"}
                self.wfile.write(json.dumps(error).encode())
                return
            
            # AI predictions
            if use_ai and GEMINI_API_KEY:
                for question in questions:
                    predicted, confidence = asyncio.run(predict_answer(question))
                    if predicted:
                        question['aiPredictedAnswer'] = predicted
                        question['aiConfidence'] = confidence
            
            # Send response
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            
            response = {
                "success": True,
                "questions": questions,
                "total": len(questions),
                "is_scanned": is_scanned,
                "use_ai": use_ai
            }
            
            self.wfile.write(json.dumps(response).encode())
            
        except Exception as e:
            self.send_response(500)
            self.send_header('Content-type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            
            error = {"success": False, "error": str(e)}
            self.wfile.write(json.dumps(error).encode())
    
    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()
