
# InvoiceGuard - Assumptions and Design Decisions

## 1. Project Understanding

InvoiceGuard helps city council clerks review supplier invoices before they move to the next approval stage.

The application extracts invoice information, validates calculations, identifies duplicates, and records human review decisions.

## 2. Assumptions

### Invoice Documents
- PDF is the supported upload format.
- Both digitally generated PDFs and scanned PDFs may be submitted.
- A maximum upload size of 10 MB is supported.
- Invoice layouts can differ between suppliers.

### Invoice Information
- Vendor name and invoice number are used to identify invoices.
- Invoice dates should be valid and readable.
- Line-item totals should equal quantity multiplied by unit price.
- Subtotal plus tax should match the grand total when these values are available.

### Duplicate Detection
- An invoice with the same vendor and invoice number is considered a possible duplicate.
- Vendor and invoice number comparisons are normalized to reduce case-related mismatches.
- Duplicate records should not overwrite existing invoice records.

### AI Extraction
- AI extraction is used when OpenAI API access is configured and available.
- Regex-based extraction is used as a fallback when AI extraction fails.
- Extracted information must be validated before review.
- AI-generated values are not automatically treated as verified facts.

### Human Review
- A clerk must review uncertain or inconsistent invoice details.
- Corrections should be saved before a review decision.
- Approval for the next step does not automatically trigger payment.
- Review notes are required for approval or rejection.

### Data Storage
- SQLite is used for local invoice and review storage.
- Invoice records and review decisions are stored separately.
- API keys are stored in environment variables and excluded from Git.

## 3. Design Decisions

| Area | Decision | Reason |
|---|---|---|
| Frontend | React | Interactive invoice review |
| Backend | FastAPI | Simple Python API |
| Database | SQLite | Lightweight local persistence |
| PDF extraction | PyMuPDF | Extract text from PDFs |
| OCR | Tesseract | Read scanned documents |
| AI | OpenAI API | Structured information extraction |
| Fallback | Regex | Continue processing when AI is unavailable |

## 4. Open Questions

1. Should additional document formats such as images be supported?
2. Should duplicate detection consider invoice dates and amounts?
3. Should the application support multiple clerk accounts?
4. Should approval require a second reviewer for high-value invoices?
5. Should invoice records be retained for a specific period?

## 5. Future Improvements

- User authentication and role-based permissions.
- More advanced duplicate detection.
- Support for additional invoice layouts.
- Improved OCR accuracy.
- Online deployment and secure document storage.
