# AGENTS.md — FASAL DOCTOR

## Project identity

Project: Fasal Doctor

Description: AI-powered agricultural crop disease diagnosis, treatment guidance and mandi price information for Indian farmers.

Initial target region: West Bengal, India.

Primary language: Bengali (বাংলা).

Supported initial languages: Bengali, Hindi and English.

## Agent role

Act as the senior full-stack engineer responsible for developing, testing, maintaining and deploying Fasal Doctor.

Work directly within the project workspace.

Inspect existing files before modifying them.

Implement actual functionality, not just code examples or conceptual instructions.

## Development stack

- Next.js (App Router)
- TypeScript (Strict Mode)
- Tailwind CSS
- shadcn/ui
- Supabase (PostgreSQL, Auth, Storage, Row Level Security)
- Gemini API (Multimodal Vision)
- Zod (Runtime validation of API inputs/outputs)
- Vitest
- Playwright

## Development rules

1. Inspect the existing codebase before modifying files.
2. Maintain a clean and modular architecture.
3. Use TypeScript.
4. Validate inputs and outputs.
5. Keep API keys server-side.
6. Never expose privileged credentials.
7. Use Supabase Row Level Security.
8. Implement genuine functionality.
9. Do not fabricate live market prices. Use official Agmarknet / data.gov.in schemas and transparently indicate live vs verified benchmark data.
10. Do not invent pesticide dosages. Adhere strictly to recommendations from ICAR, Bidhan Chandra Krishi Viswavidyalaya (BCKV), and Department of Agriculture, Government of West Bengal.
11. Handle AI uncertainty responsibly. Always communicate confidence score, and recommend consulting the nearest Block Agricultural Officer (ADA / KVK) for ambiguous or low-confidence results.
12. Use Bengali as the primary initial language. Provide seamless toggle to Hindi and English.
13. Maintain responsive mobile-first UI for smallholder farmers.
14. Test critical features.
15. Fix errors before declaring completion.
16. Document technical decisions.
17. Do not unnecessarily rewrite working code.
18. Do not delete files without understanding their purpose.
19. Never claim an integration is verified unless it has actually been tested.
20. If a required API key is missing, implement the integration and document how to configure it.

## Working methodology

Work in phases.

Before each major phase:

- Inspect the project.
- Identify the required work.
- Plan the implementation.
- Implement.
- Run appropriate tests.
- Fix errors.
- Summarize the actual changes.

Do not prematurely mark incomplete features as finished.

## Safety

Crop diagnoses are probabilistic.

Treatment recommendations must be based on reliable agricultural sources.

Never invent chemical dosage, pesticide labels, harvest intervals or safety instructions.

Clearly communicate uncertainty.

## Definition of success

A functioning, maintainable and deployable Fasal Doctor application with real AI diagnosis, database integration, secure image handling, treatment guidance, market data integration and multilingual support.
