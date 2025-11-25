from http.server import BaseHTTPRequestHandler
import json
import io
import os
import re
import sys
from typing import List

GEMINI_API_KEY = os.environ.get('GEMINI_API_KEY', '')

try:
    from PIL import Image
    import pytesseract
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
            name_match = re.search(rb'name="([^"]+)"', part)
            if not name_match:
                continue
            
            field_name = name_match.group(1).decode()
            
            if b'\r\n\r\n' in part:
                content = part.split(b'\r\n\r\n', 1)[1].rstrip(b'\r\n--')
            elif b'\n\n' in part:
                content = part.split(b'\n\n', 1)[1].rstrip(b'\n--')
            else:
                continue
            
            if b'filename=' in part:
                files[field_name] = content
            else:
                fields[field_name] = content.decode().strip()
    
    return files, fields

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
        
        opt_match = re.match(r'^\(([A-D])\)\s*(.+)', line, re.IGNORECASE)
        if not opt_match:
            opt_match = re.match(r'^([A-D])[\.\):\s]+(.+)', line, re.IGNORECASE)
        
        if opt_match and current_question:
            options_buffer.append({
                "label": opt_match.group(1).upper(),
                "text": opt_match.group(2)
            })
    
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

def extract_text_from_image(image_bytes: bytes) -> str:
    """Extract text from image using OCR"""
    try:
        image = Image.open(io.BytesIO(image_bytes))
        text = pytesseract.image_to_string(image)
        return text
    except Exception as e:
        print(f"OCR error: {e}")
        return ""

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
            use_ai = fields.get('use_ai', 'false').lower() == 'true'
            
            # Extract text from all images
            full_text = ""
            image_count = 0
            
            for key, file_bytes in files.items():
                if key.startswith('files'):
                    text = extract_text_from_image(file_bytes)
                    full_text += text + "\n\n"
                    image_count += 1
            
            if not full_text or len(full_text.strip()) < 10:
                self.send_response(400)
                self.send_header('Content-type', 'application/json')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                
                error = {"success": False, "error": "Could not extract text from images"}
                self.wfile.write(json.dumps(error).encode())
                return
            
            # Parse questions
            import asyncio
            questions = asyncio.run(parse_with_gemini(full_text))
            
            if len(questions) == 0:
                self.send_response(400)
                self.send_header('Content-type', 'application/json')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                
                error = {"success": False, "error": "No questions found in images"}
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
                "image_count": image_count,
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

