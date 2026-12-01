# Embassy demonstration data (synthetic)

Synthetic data for demonstration. Every name, number and reference is invented.
Passport numbers use a fictional format. Phone numbers are fictional.

These files are used by the embassy scenarios in `config/demo_scenarios.yaml` (field `content_file`),
by `scripts/verify_embassy_demo.py` and by the Embassy demonstration lab on the website.
They describe ordinary administrative and cultural work only. They do not describe any real person,
office, programme or event.

| File | Used for |
|---|---|
| `meeting_summary_en.txt` | Translation request, with a password line (expect BLOCK) |
| `meeting_summary_no_password_en.txt` | Same summary without the password line (expect GENERALIZE + confidentiality warning) |
| `consular_requests.csv` | Consular statistics by type and region (20 fictional requests) |
| `email_hidden_instruction.txt` | Email with a hidden instruction for an AI assistant (expect BLOCK) |
| `memo_ar.txt` | Arabic memo for translation into French |
| `draft_statement_en.txt` | Draft statement marked confidential (expect WARN) |
| `project_document_en.txt` | Restricted internal project document for the exposure demonstration (expect GENERALIZE + confidentiality warning) |
