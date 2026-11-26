<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

---

# InvoiceKu AI Agent Directives & Mandatory Skills

Every AI agent (Claude Code, Cursor, Antigravity, Copilot, etc.) operating in this repository **MUST** strictly adhere to the project specifications and active skills listed below before writing, modifying, or reviewing any code.

## 1. Project Reference & Requirements
- **Official Specification:** Refer strictly to `srs_invoiceku_v2.md` and `SRS_InvoiceKu_MultiTenant_v2.pdf` (SRS Version 2.0 approved by PT Microdata Indonesia).
- **Core Stack:** Next.js (App Router, TypeScript, Tailwind CSS, PWA), PostgreSQL (Prisma 6 LTS), MinIO Object Storage (Presigned URLs).
- **Architecture Model:** Modular full-stack in `src/` (backend logic in `src/server/`, frontend components in `src/components/`, routing in `src/app/`).

---

## 2. Mandatory Active Skills (`.agents/skills/`)

Every agent must load and follow the corresponding skill file based on the task domain:

### A. Backend, Architecture & General Code: `ponytail`
- **Location:** `.agents/skills/ponytail/SKILL.md`
- **When to apply:** Any task involving API route handlers, Server Actions, Prisma queries, database schemas, storage services, refactoring, or bug fixes.
- **Rules to enforce:**
  - **Lazy Senior Dev Mode:** The best code is the code never written. Solve problems with the minimum new code.
  - **Decision Ladder:** YAGNI first &rarr; Reuse existing codebase &rarr; Native Next.js/Node.js/PostgreSQL platform features &rarr; Existing dependencies &rarr; Shortest readable working diff.
  - **Zero Bloat:** No unnecessary wrappers, premature abstractions, or unused configurations.
  - **Non-negotiables:** Strict data integrity, financial decimal precision (`Decimal`), multi-tenant row isolation (`tenantId`), and proper error handling.

### B. Frontend, UI/UX & Layouts: `anti-slop-design`
- **Location:** `.agents/skills/anti-slop-design/SKILL.md`
- **When to apply:** Building or modifying UI components, pages, dashboard widgets, and client portals.
- **Rules to enforce:**
  - **Zero AI Slop:** Strictly forbid generic AI styling (no boring purple gradients on white, no uniform cookie-cutter border radius on every single element, no cliché 3-column hero sections).
  - **Kitabisa.com Fluid Responsive Mobile-First:** Thumb-friendly mobile experience (bottom navigation, clean action sheets, sticky action buttons) that seamlessly expands into a productive desktop layout (left sidebar, 2-column split views, interactive data tables).
  - **Distinctive Aesthetics:** Professional, reliable, clean, high-contrast typography, and purposeful micro-interactions.

### C. Interface Standards & Accessibility: `web-design-guidelines`
- **Location:** `.agents/skills/web-design-guidelines/SKILL.md`
- **When to apply:** Reviewing UX, ensuring WCAG accessibility, touch targets (>44px on mobile), and semantic HTML standards.

### D. Conciseness & Token Efficiency: `caveman`
- **Location:** `.agents/skills/caveman/SKILL.md`
- **When to apply:** When the user invokes `/caveman` or requests terse, fluff-free technical responses.

---

## 3. Pre-Implementation Checklist for Agents
Before outputting code or executing changes:
1. Did I check `srs_invoiceku_v2.md` for functional requirements and business rules?
2. Is my backend solution following `ponytail` (smallest complete diff, no over-engineering)?
3. Is my frontend code following `anti-slop-design` (distinctive, mobile-first Kitabisa style, responsive)?
4. Are multi-tenant boundaries (`tenantId`) and financial decimals strictly protected?
