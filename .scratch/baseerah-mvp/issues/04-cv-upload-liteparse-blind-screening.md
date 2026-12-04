# 04: CV Upload, liteparse_parser Extraction & Blind Screening

**What to build:** Deliver the multi-CV ingestion and **Blind Screening** pipeline for an approved job. Before uploading PDF or DOCX files, HR checks a consent confirmation acknowledging candidate consent or synthetic demo data usage. Each uploaded file is stored privately in Supabase Storage under the **Workspace**, processed individually with live per-file status updates, extracted on the server via `liteparse_parser` (supporting Arabic, English, and mixed-language CVs while flagging corrupt, empty, or duplicate files instead of failing silently), and passed through **Blind Screening** redaction to strip personal and demographic identifiers and isolate prompt-injection text before AI evaluation.

**Blocked by:** 02: AI Intake Consultant, Job Description & Evaluation Matrix Approval

**Status:** done

- [x] Upload flow enforces the candidate-consent / synthetic-data confirmation before accepting PDF or DOCX files.
- [x] Original CV files are saved privately in Supabase Storage scoped to the HR **Workspace** and job.
- [x] Each CV displays live per-file status transitions (`parsing` → `ready` or `error`) without one corrupt file blocking valid files in the same batch.
- [x] Server-side `liteparse_parser` extracts text from Arabic, English, and mixed-language PDF/DOCX fixtures and explicitly flags unreadable/empty files and duplicate uploads.
- [x] **Blind Screening** strips personal and demographic identifiers (name, contact details, photo cues, gender, age/DOB, nationality, religion, marital status) and wraps the text as untrusted data before downstream AI consumption.
- [x] Real E2E and fixture integration tests upload real Arabic, English, duplicate, and corrupt PDF/DOCX files and verify storage, status transitions, duplicate/error flagging, and PII removal.
