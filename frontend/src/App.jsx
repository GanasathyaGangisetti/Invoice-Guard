
import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API_URL = "http://127.0.0.1:8000";

function App() {
  const [file, setFile] = useState(null);
  const [invoice, setInvoice] = useState(null);
  const [editDetails, setEditDetails] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [reviewHistory, setReviewHistory] = useState([]);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);

  const [reviewNote, setReviewNote] = useState("");
  const [reviewResult, setReviewResult] = useState(null);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState(null);
  const [isDirty, setIsDirty] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const invoiceId = invoice?.duplicate_check?.database_id;
  const isDuplicate = invoice?.duplicate_check?.is_duplicate ?? false;

  const fetchInvoices = async () => {
    try {
      setHistoryLoading(true);
      const response = await axios.get(`${API_URL}/invoices`);
      setInvoices(response.data.invoices || []);
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to load invoice history.");
    } finally {
      setHistoryLoading(false);
    }
  };

  const fetchReviewHistory = async (id) => {
    try {
      setSelectedInvoiceId(id);
      const response = await axios.get(`${API_URL}/invoices/${id}/reviews`);
      setReviewHistory(response.data.reviews || []);
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to load review history.");
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  const uploadInvoice = async () => {
    if (!file) {
      setError("Please select a PDF invoice first.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      setLoading(true);
      setError("");
      setMessage("");
      setInvoice(null);
      setEditDetails(null);
      setReviewResult(null);
      setReviewNote("");
      setIsDirty(false);

      const response = await axios.post(
        `${API_URL}/upload-invoice`,
        formData
      );

      setInvoice(response.data);
      setEditDetails(response.data.invoice_details);
      setMessage("Invoice uploaded and processed successfully.");
      await fetchInvoices();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.message ||
        "Unable to process invoice."
      );
    } finally {
      setLoading(false);
    }
  };

  const updateField = (field, value) => {
    setEditDetails((prev) => ({ ...prev, [field]: value }));
    setIsDirty(true);
    setReviewResult(null);
  };

  const updateLineItem = (index, field, value) => {
    setEditDetails((prev) => {
      const items = [...(prev.line_items || [])];
      const updated = { ...items[index] };

      if (field === "description") {
        updated.description = value;
      } else {
        updated[field] = value === "" ? null : Number(value);
      }

      if (field === "quantity" || field === "unit_price") {
        const quantity = Number(updated.quantity);
        const price = Number(updated.unit_price);
        updated.line_total =
          Number.isFinite(quantity) && Number.isFinite(price)
            ? Number((quantity * price).toFixed(2))
            : null;
      }

      items[index] = updated;
      return { ...prev, line_items: items };
    });

    setIsDirty(true);
    setReviewResult(null);
  };

  const addLineItem = () => {
    setEditDetails((prev) => ({
      ...prev,
      line_items: [
        ...(prev.line_items || []),
        {
          description: "",
          quantity: 1,
          unit_price: 0,
          line_total: 0
        }
      ]
    }));
    setIsDirty(true);
  };

  const deleteLineItem = (index) => {
    setEditDetails((prev) => ({
      ...prev,
      line_items: prev.line_items.filter((_, i) => i !== index)
    }));
    setIsDirty(true);
  };

  const getEditWarnings = () => {
    if (!editDetails) return [];

    const warnings = [];

    if (!editDetails.vendor?.trim()) {
      warnings.push("Vendor name is required.");
    }
    if (!editDetails.invoice_number?.trim()) {
      warnings.push("Invoice number is required.");
    }
    if (!editDetails.invoice_date?.trim()) {
      warnings.push("Invoice date is required.");
    }

    const total = Number(editDetails.total);
    if (
      editDetails.total === null ||
      editDetails.total === "" ||
      !Number.isFinite(total) ||
      total < 0
    ) {
      warnings.push("Grand total is missing or invalid.");
    }

    const items = editDetails.line_items || [];

    if (items.length === 0) {
      warnings.push("At least one line item is required.");
    }

    items.forEach((item, index) => {
      const quantity = Number(item.quantity);
      const price = Number(item.unit_price);
      const lineTotal = Number(item.line_total);

      if (
        !item.description?.trim() ||
        !Number.isFinite(quantity) ||
        !Number.isFinite(price) ||
        !Number.isFinite(lineTotal) ||
        quantity <= 0 ||
        price < 0
      ) {
        warnings.push(`Line item ${index + 1} has missing or invalid values.`);
      } else if (Math.abs(quantity * price - lineTotal) > 0.01) {
        warnings.push(`Line item ${index + 1} calculation does not match.`);
      }
    });

    if (
      editDetails.subtotal !== null &&
      editDetails.subtotal !== "" &&
      editDetails.tax !== null &&
      editDetails.tax !== "" &&
      editDetails.total !== null &&
      editDetails.total !== "" &&
      Number.isFinite(Number(editDetails.subtotal)) &&
      Number.isFinite(Number(editDetails.tax)) &&
      Number.isFinite(total) &&
      Math.abs(
        Number(editDetails.subtotal) + Number(editDetails.tax) - total
      ) > 0.01
    ) {
      warnings.push("Subtotal plus tax does not match grand total.");
    }

    return warnings;
  };

  const editWarnings = getEditWarnings();

  const saveChanges = async () => {
    if (!invoiceId || isDuplicate) {
      setError("This invoice cannot be edited because it is a duplicate or has no saved ID.");
      return;
    }

    if (editWarnings.length > 0) {
      setError("Please correct the validation warnings before saving.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const payload = {
        vendor: editDetails.vendor,
        invoice_number: editDetails.invoice_number,
        invoice_date: editDetails.invoice_date,
        due_date: editDetails.due_date || null,
        subtotal: editDetails.subtotal === "" ? null : editDetails.subtotal,
        tax: editDetails.tax === "" ? null : editDetails.tax,
        total: Number(editDetails.total),
        line_items: editDetails.line_items || []
      };

      const response = await axios.put(
        `${API_URL}/invoices/${invoiceId}`,
        payload
      );

      const updatedDetails =
        response.data.invoice_details || response.data;

      setEditDetails(updatedDetails);
      setIsDirty(false);
      setReviewResult(null);
      setMessage(response.data.message || "Invoice changes saved successfully.");
      await fetchInvoices();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.message ||
        "Unable to save invoice changes."
      );
    } finally {
      setSaving(false);
    }
  };

  const submitReview = async (decision) => {
    if (!invoiceId || isDuplicate) {
      setError("A duplicate invoice cannot be reviewed against the original record.");
      return;
    }

    if (isDirty) {
      setError("Please save your changes before submitting a review.");
      return;
    }

    if (decision === "APPROVED_FOR_NEXT_STEP" && editWarnings.length > 0) {
      setError("Please correct all validation warnings before approval.");
      return;
    }

    if (!reviewNote.trim()) {
      setError("Please enter a review note.");
      return;
    }

    try {
      setReviewLoading(true);
      setError("");
      setMessage("");

      const response = await axios.post(
        `${API_URL}/invoices/${invoiceId}/review`,
        {
          decision,
          note: reviewNote.trim()
        }
      );

      setReviewResult(response.data);
      setMessage("Review decision saved successfully.");
      await fetchInvoices();
      await fetchReviewHistory(invoiceId);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.message ||
        "Unable to save review."
      );
    } finally {
      setReviewLoading(false);
    }
  };

  const resetUpload = () => {
    setFile(null);
    setInvoice(null);
    setEditDetails(null);
    setReviewResult(null);
    setReviewNote("");
    setReviewHistory([]);
    setSelectedInvoiceId(null);
    setIsDirty(false);
    setError("");
    setMessage("");
  };

  return (
    <div className="app">
      <header className="header">
        <h1>InvoiceGuard</h1>
        <p>Intelligent Invoice Review System</p>
      </header>

      <main className="container">
        <section className="upload-card">
          <h2>Upload Invoice</h2>
          <p>Select a PDF invoice to extract and verify its details.</p>

          <input
            type="file"
            accept=".pdf,application/pdf"
            onChange={(e) => {
              setFile(e.target.files?.[0] || null);
              setError("");
              setMessage("");
            }}
            disabled={loading || saving || reviewLoading}
          />

          {file && <p>Selected: {file.name}</p>}

          <button
            onClick={uploadInvoice}
            disabled={loading || !file}
          >
            {loading ? "Processing invoice..." : "Upload and Process"}
          </button>
        </section>

        {error && <p className="error">{error}</p>}
        {message && <p className="success">{message}</p>}

        {invoice && editDetails && (
          <section className="result-card">
            <div className="section-heading">
              <h2>Invoice Details</h2>
              <button type="button" onClick={resetUpload}>
                New Invoice
              </button>
            </div>

            <p><strong>File:</strong> {invoice.filename}</p>

            <div className="info-panel">
              <p>
                <strong>Extraction method:</strong>{" "}
                {invoice.extraction_method ||
                  editDetails.extraction_method ||
                  "Check backend response"}
              </p>
              <p>
                <strong>OCR used:</strong>{" "}
                {invoice.ocr_used === true ? "Yes" :
                  invoice.ocr_used === false ? "No" : "Not specified"}
              </p>
              <p>
                <strong>Duplicate:</strong> {isDuplicate ? "Yes" : "No"}
              </p>
            </div>

            {isDuplicate && (
              <p className="warning">
                This invoice appears to be a duplicate. Previous invoice ID:{" "}
                {invoice.duplicate_check?.duplicate_of ?? "Unknown"}.
                Editing and review are disabled to protect the original record.
              </p>
            )}

            <p className="edit-hint">
              Check the extracted values and correct them before saving.
            </p>

            <div className="details-grid">
              <label>
                Vendor
                <input
                  value={editDetails.vendor || ""}
                  onChange={(e) => updateField("vendor", e.target.value)}
                  disabled={isDuplicate}
                />
              </label>

              <label>
                Invoice Number
                <input
                  value={editDetails.invoice_number || ""}
                  onChange={(e) => updateField("invoice_number", e.target.value)}
                  disabled={isDuplicate}
                />
              </label>

              <label>
                Invoice Date
                <input
                  value={editDetails.invoice_date || ""}
                  placeholder="DD-MM-YYYY"
                  onChange={(e) => updateField("invoice_date", e.target.value)}
                  disabled={isDuplicate}
                />
              </label>

              <label>
                Due Date
                <input
                  value={editDetails.due_date || ""}
                  placeholder="DD-MM-YYYY"
                  onChange={(e) => updateField("due_date", e.target.value)}
                  disabled={isDuplicate}
                />
              </label>

              <label>
                Subtotal (₹)
                <input
                  type="number"
                  step="0.01"
                  value={editDetails.subtotal ?? ""}
                  onChange={(e) =>
                    updateField("subtotal", e.target.value === "" ? null : Number(e.target.value))
                  }
                  disabled={isDuplicate}
                />
              </label>

              <label>
                Tax (₹)
                <input
                  type="number"
                  step="0.01"
                  value={editDetails.tax ?? ""}
                  onChange={(e) =>
                    updateField("tax", e.target.value === "" ? null : Number(e.target.value))
                  }
                  disabled={isDuplicate}
                />
              </label>

              <label>
                Grand Total (₹)
                <input
                  type="number"
                  step="0.01"
                  value={editDetails.total ?? ""}
                  onChange={(e) =>
                    updateField("total", e.target.value === "" ? null : Number(e.target.value))
                  }
                  disabled={isDuplicate}
                />
              </label>
            </div>

            <div className="section-heading">
              <h3>Line Items</h3>
              <button
                type="button"
                onClick={addLineItem}
                disabled={isDuplicate}
              >
                + Add Item
              </button>
            </div>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Description</th>
                    <th>Quantity</th>
                    <th>Unit Price</th>
                    <th>Line Total</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {(editDetails.line_items || []).map((item, index) => (
                    <tr key={index}>
                      <td>
                        <input
                          value={item.description || ""}
                          onChange={(e) =>
                            updateLineItem(index, "description", e.target.value)
                          }
                          disabled={isDuplicate}
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={item.quantity ?? ""}
                          onChange={(e) =>
                            updateLineItem(index, "quantity", e.target.value)
                          }
                          disabled={isDuplicate}
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={item.unit_price ?? ""}
                          onChange={(e) =>
                            updateLineItem(index, "unit_price", e.target.value)
                          }
                          disabled={isDuplicate}
                        />
                      </td>
                      <td>
                        ₹{Number(item.line_total || 0).toFixed(2)}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="reject-button"
                          onClick={() => deleteLineItem(index)}
                          disabled={isDuplicate}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}

                  {(editDetails.line_items || []).length === 0 && (
                    <tr>
                      <td colSpan="5">No line items available.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <h3>Invoice Validation</h3>

            <p className="status">
              {editWarnings.length === 0
                ? "FRONTEND CHECKS PASSED"
                : "REVIEW REQUIRED"}
            </p>

            {editWarnings.map((warning, index) => (
              <p className="warning" key={index}>• {warning}</p>
            ))}

            {editWarnings.length === 0 && (
              <p>Current editable values passed the frontend checks.</p>
            )}

            {(editDetails.validation?.review_reasons || []).length > 0 && (
              <div>
                <h4>Original Extraction Warnings</h4>
                {editDetails.validation.review_reasons.map((reason, index) => (
                  <p className="warning" key={index}>• {reason}</p>
                ))}
              </div>
            )}

            <div className="save-area">
              <button
                onClick={saveChanges}
                disabled={
                  saving ||
                  loading ||
                  isDuplicate ||
                  !isDirty ||
                  editWarnings.length > 0
                }
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>

              {isDirty && (
                <p className="warning">
                  You have unsaved changes. Save before submitting a review.
                </p>
              )}
            </div>

            <hr />

            <h3>Human Review</h3>
            <p>
              Review the extracted information and validation warnings before
              recording your decision. This does not initiate payment.
            </p>

            {reviewResult ? (
              <div className="review-result">
                <h4>Review decision saved</h4>
                <p><strong>Decision:</strong> {reviewResult.review_decision}</p>
                <p><strong>Status:</strong> {reviewResult.review_status}</p>
                <p><strong>Note:</strong> {reviewResult.review_note}</p>
              </div>
            ) : (
              <>
                <textarea
                  rows="3"
                  placeholder="Enter your review note..."
                  value={reviewNote}
                  onChange={(e) => setReviewNote(e.target.value)}
                  disabled={reviewLoading || isDuplicate}
                />

                <div className="review-actions">
                  <button
                    onClick={() => submitReview("APPROVED_FOR_NEXT_STEP")}
                    disabled={
                      reviewLoading ||
                      isDuplicate ||
                      isDirty ||
                      editWarnings.length > 0
                    }
                  >
                    {reviewLoading ? "Saving..." : "Approve for Next Step"}
                  </button>

                  <button
                    className="reject-button"
                    onClick={() => submitReview("REJECTED")}
                    disabled={reviewLoading || isDuplicate || isDirty}
                  >
                    {reviewLoading ? "Saving..." : "Reject Invoice"}
                  </button>
                </div>
              </>
            )}

            <p className="disclaimer">
              Manual review decisions do not automatically authorize or
              initiate invoice payments.
            </p>
          </section>
        )}

        <section className="card history-section">
          <div className="section-heading">
            <h2>Invoice History</h2>
            <button onClick={fetchInvoices} disabled={historyLoading}>
              {historyLoading ? "Loading..." : "Refresh"}
            </button>
          </div>

          {invoices.length === 0 ? (
            <p>No invoices uploaded yet.</p>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Vendor</th>
                    <th>Invoice Number</th>
                    <th>Date</th>
                    <th>Total</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((item) => (
                    <tr key={item.id}>
                      <td>{item.id}</td>
                      <td>{item.vendor}</td>
                      <td>{item.invoice_number}</td>
                      <td>{item.invoice_date || "N/A"}</td>
                      <td>
                        {item.total != null
                          ? `₹${Number(item.total).toFixed(2)}`
                          : "N/A"}
                      </td>
                      <td>
                        <button onClick={() => fetchReviewHistory(item.id)}>
                          View Reviews
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {selectedInvoiceId !== null && (
            <div className="review-history">
              <h3>Review History — Invoice #{selectedInvoiceId}</h3>

              {reviewHistory.length === 0 ? (
                <p>No review decisions recorded.</p>
              ) : (
                reviewHistory.map((review) => (
                  <div className="review-history-item" key={review.id}>
                    <strong>{review.decision}</strong>
                    <p>{review.note}</p>
                    <small>{review.created_at}</small>
                  </div>
                ))
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
