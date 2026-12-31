
# InvoiceGuard - Testing and Verification Log

## Test Environment

- Frontend: React + Vite
- Backend: Python + FastAPI
- Database: SQLite
- Browser: Google Chrome
- Operating System: Windows

## Test Cases

| Test ID | Scenario | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| TC01 | Upload valid PDF invoice | Extract invoice details | Pending verification | Pending |
| TC02 | Upload second valid invoice | Save a separate invoice record | Pending verification | Pending |
| TC03 | Upload duplicate invoice | Detect duplicate | Duplicate detected | Pass |
| TC04 | Upload invoice with incorrect total | Flag validation issue | Pending verification | Pending |
| TC05 | Upload scanned invoice | Extract using OCR | Pending verification | Pending |
| TC06 | Edit invoice details | Save corrections to SQLite | Pending verification | Pending |
| TC07 | Approve or reject invoice | Save review decision | Pending verification | Pending |
| TC08 | View review history | Display recorded decisions | Pending verification | Pending |

## Observations

- Backend API started successfully.
- Frontend connected to FastAPI.
- Invoice history loaded successfully.
- Duplicate invoice detection worked for the repeated invoice.
- AI extraction requires an active API balance.
- Regex fallback was used when AI extraction was unavailable.

## Known Limitations

- AI extraction depends on OpenAI API availability and credits.
- OCR requires Tesseract to be installed.
- Invoice extraction may need manual correction for unusual layouts.

## Final Verification

Testing is ongoing. Test results will be updated after each scenario is completed.
