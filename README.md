
# InvoiceGuard

### AI-Powered Invoice Extraction and Validation System

InvoiceGuard is a web application designed to help city council clerks review supplier invoices by extracting invoice information, validating calculations, detecting duplicate invoices, and recording human review decisions.

## Problem Statement

Manual invoice processing can be time-consuming and may lead to incorrect totals, missing information, or duplicate payments.

InvoiceGuard helps identify these issues before an invoice moves to the next approval stage.

## Features

- Upload supplier invoices in PDF format.
- Extract vendor, invoice number, invoice dates, totals, and line items.
- AI-powered invoice extraction using the OpenAI API.
- Regex-based fallback extraction when AI is unavailable.
- OCR support for scanned PDF documents.
- Validate line-item calculations and invoice totals.
- Detect duplicate invoices using vendor and invoice number.
- Edit and save extracted invoice information.
- Record human approval or rejection decisions.
- View invoice history and review history.
- Store invoice records using SQLite.

## Technology Stack

### Frontend
- React
- Vite
- JavaScript
- Axios
- CSS

### Backend
- Python
- FastAPI
- SQLite
- PyMuPDF
- Tesseract OCR
- OpenAI API

## Project Structure

```text
InvoiceGuard/
├── backend/
│   ├── main.py
│   └── .gitignore
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   ├── package.json
│   └── .gitignore
├── .gitignore
└── README.md
```

## Prerequisites

- Python 3.12 or compatible version
- Node.js and npm
- Git
- Tesseract OCR installed for scanned PDF support
- OpenAI API key for AI extraction

## Setup and Installation

### 1. Clone the repository

```bash
git clone https://github.com/GanasathyaGangisetti/Invoice-Guard.git
cd Invoice-Guard
```

### 2. Backend setup

```bash
cd backend
python -m venv venv
```

Activate the virtual environment on Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install fastapi uvicorn python-multipart sqlalchemy pydantic pymupdf pytesseract pillow python-dotenv openai
```

Create a `.env` file inside the backend folder:

```env
OPENAI_API_KEY=your_openai_api_key
```

Start the backend:

```bash
uvicorn main:app --reload
```

Backend URL:

http://127.0.0.1:8000

API documentation:

http://127.0.0.1:8000/docs

### 3. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

http://localhost:5173

## Invoice Processing Workflow

1. Upload a supplier invoice PDF.
2. Extract invoice text from the PDF.
3. Use OCR when text extraction is insufficient.
4. Extract structured invoice information using AI when API access is available.
5. Use regex fallback extraction when AI is unavailable.
6. Validate invoice fields, line items, and totals.
7. Detect possible duplicate invoices.
8. Allow the clerk to review and correct extracted information.
9. Save corrections and record the review decision.
10. View invoice and review history.

## Validation and Safety

- Missing or inconsistent invoice information is flagged for review.
- Duplicate invoices are identified using vendor and invoice number.
- Human review decisions are recorded separately.
- Approval for the next step does not automatically initiate payment.
- API keys and sensitive configuration are kept outside source control.

## Current Limitations

- AI extraction requires an active OpenAI API account with available API credits.
- Extraction accuracy depends on invoice quality and layout.
- Scanned document extraction requires Tesseract OCR.
- Human review is required for uncertain or inconsistent invoice data.

## Future Improvements

- Deploy the application online.
- Support additional document formats.
- Improve OCR and extraction accuracy.
- Add authentication and role-based access.
- Add automated invoice analytics and reporting.

## Author

InvoiceGuard Project

## Demo Video

[Watch InvoiceGuard Demo](https://drive.google.com/file/d/138vWBq5Xt8tw8Krx9N7AQm_eA1_opi7S/view?usp=drive_link)