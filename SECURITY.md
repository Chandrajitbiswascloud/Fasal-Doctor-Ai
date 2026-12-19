# Security Policy

## Reporting a Vulnerability

Please **do not** open a public GitHub issue for security vulnerabilities.
Instead, report vulnerabilities privately to `[security@your-domain.example]` with:

- A clear description of the issue and affected files/endpoints.
- Steps to reproduce or a minimal proof of concept.
- Potential impact on farmer data, API keys, or agricultural safety guidance.

## Key Security Principles

- `GEMINI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `DATA_GOV_IN_API_KEY` are strictly server-side.
- `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are intentionally public and rely on PostgreSQL Row Level Security (RLS).
- Leaf scan uploads validate MIME type, size (≤ 10 MB), and file magic bytes.
- Never commit `.env*` files (except `.env.example`). Enable `.githooks/pre-commit` with `git config core.hooksPath .githooks`.
- Run `gitleaks detect --config .gitleaks.toml` before pushing.
