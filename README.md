# 🧾 BillFlow AI & Statement Studio

**BillFlow AI** is a professional-grade financial automation platform built with **Next.js 15**. It is designed to streamline high-volume business workflows (150+ documents daily) by combining **AI-powered Vision** for complex receipts and **Deterministic Parsing** for structured bank statements.

---

## 🚀 Premium Features

### 1. Intelligent Batch Processing
- **Multi-Format Upload:** Supports JPG, PNG, PDF, and ZIP files.
- **Sequential AI Loop:** Efficiently processes large batches while respecting AI rate limits.
- **PDF Splitting:** Automatically splits multi-page PDF documents into individual single-page invoices.
- **ZIP Extraction:** Extract and process multiple images/documents from compressed archives automatically.

### 2. Side-by-Side Review Lab
- **Real-time Verification:** A full-screen premium modal allowing users to compare the original document (Image or PDF) against AI-extracted data.
- **Live Sync:** Any corrections made during review are instantly synced back to the batch table.
- **Document Evidence:** Native browser PDF viewing and optimized image scaling for maximum clarity.

### 3. Statement Studio (Deterministic Engine)
- **Zero-AI Cost:** High-speed parsing for Bank of Scotland/UK Standard statements.
- **Pattern Matching:** Extracts transaction dates, descriptions, and balances with 100% accuracy using regex tokenization.
- **Smart Mapping:** Automatically categorizes "Money In" and "Money Out" based on transaction types (FPI, DD, DEB, etc.).

### 4. Professional Dashboard
- **Live Filtering:** Instant date-range filtering using derived state management.
- **Bulk Actions:** Select multiple records for batch deletion or targeted Excel exports.
- **NextAuth Security:** Secure login system with Bcrypt-protected credentials and middleware route guards.

---

## 🛠 Tech Stack

- **Frontend:** Next.js 15 (App Router), Tailwind CSS v4, Framer Motion.
- **Backend:** Node.js (API Routes), MySQL (mysql2).
- **AI Engine:** Mistral AI SDK (`mistral-ocr-latest`, `pixtral-12b`, `mistral-large`).
- **Processing:** `pdf-lib` (Splitting), `unpdf` (Extraction), `adm-zip` (Unzipping).
- **Export:** `xlsx` (SheetJS).

---

## 📦 Installation & Setup

1. **Clone & Install:**
   ```bash
   git clone https://github.com/your-username/billflow.git
   cd billflow
   npm install