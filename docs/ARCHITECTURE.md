# PropertyOps AI — System Architecture (Target Design)

Full-cycle automation platform for managing rooms for rent: from applicant intake to deposit return, with multimodal AI, WhatsApp Business and a real-time dashboard.

> **Implementation status (honest).** This document describes the **target architecture
> (design)**, not what has been built. What is **implemented** in the repo is the **Next.js 16
> dashboard** with **static** demo data (`seed.json`) and **local mock authentication** via
> cookie. The multi-service automation layer (Make · GAS · WhatsApp · OpenAI
> · Drive) described below is the **design blueprint and is NOT built** as live
> integrations. In the diagrams, the target persistence layer is represented as **PostgreSQL**
> (the proposed production relational database); in the current build that data lives as a
> static `seed.json`. The diagrams show the proposed flow, not the built one.

---

## Technology stack

| Layer | Technology | Status |
|------|-----------|--------|
| Dashboard | Next.js 16 + TypeScript + Tailwind v4 + Recharts | ✅ Implemented |
| Data | Typed static `seed.json` (`lib/seed.ts`) | ✅ Implemented |
| Auth | Local mock via cookie (`NEXT_PUBLIC_DEMO_AUTH` gate) | ✅ Implemented |
| Production persistence (target) | PostgreSQL | 📐 Design (not built) |
| Orchestration | Make (Integromat) — 5 scenarios | 📐 Design (not built) |
| Business logic | Google Apps Script (GAS) — 7 scripts | 📐 Design (not built) |
| Documents | Google Drive + Google Docs | 📐 Design (not built) |
| Communication | WhatsApp Business Cloud API | 📐 Design (not built) |
| AI | OpenAI GPT-4o + GPT-4o-mini | 📐 Design (not built) |
| E-signature | DocuSign / PandaDoc | 📐 Design (placeholder) |
| Deployment | Vercel | 🎯 Target |

---

## End-to-end flow (proposed design)

```mermaid
flowchart TD
    WF([Web Form]) -->|POST webhook| S01[Scenario 01\nIntake & Scoring]
    S01 -->|GAS doPost| GAS_SCORE[lead_scoring.gs\nScore 0-100]
    GAS_SCORE --> S01
    S01 -->|Create/Update| AT_LEADS[(PostgreSQL\nLeads)]
    S01 -->|CreateFolder| DRIVE[(Google Drive\nCase Files)]
    S01 -->|Template WA| WA[WhatsApp\nBusiness API]

    AT_LEADS -->|Watch Status=Approved| S02[Scenario 02\nOnboarding]
    S02 -->|GAS doPost| GAS_CONT[contract_generator.gs\nContract PDF]
    GAS_CONT --> DRIVE
    S02 -->|Create| AT_CONT[(PostgreSQL\nContracts)]
    S02 -->|Update| AT_ROOMS[(PostgreSQL\nRooms → Occupied)]
    S02 -->|Update| AT_TENANTS[(PostgreSQL\nTenants → Active)]
    S02 -->|Template WA| WA

    WA -->|Inbound message| S03[Scenario 03\nIncident Mgmt]
    S03 -->|GPT-4o-mini NLP| OAI_MINI[OpenAI\nGPT-4o-mini]
    OAI_MINI --> S03
    S03 -->|Create| AT_INC[(PostgreSQL\nIncidents)]
    S03 -->|Search| AT_TECH[(PostgreSQL\nTechnicians)]
    S03 -->|Template WA x2| WA

    DRIVE -->|New photo| S04[Scenario 04\nAI Inspection]
    S04 -->|GAS doPost base64| GAS_INSP[inspection.gs\nGPT-4o Vision]
    GAS_INSP -->|API call| OAI_VISION[OpenAI\nGPT-4o Vision]
    OAI_VISION --> GAS_INSP
    GAS_INSP --> S04
    S04 -->|Create| AT_INSP[(PostgreSQL\nVisual_Inspections)]
    S04 -->|Create| AT_PAY[(PostgreSQL\nPayments)]
    S04 -->|Template WA| WA

    CRON([CRON 07:00]) --> S05[Scenario 05\nKPI Reporting]
    S05 -->|GAS doPost| GAS_KPI[kpi_reporter.gs\n12 KPIs]
    GAS_KPI -->|Read all tables| AT_LEADS & AT_INC & AT_TENANTS & AT_PAY
    GAS_KPI --> S05
    S05 -->|Create| AT_KPI[(PostgreSQL\nDaily_KPIs)]
    S05 -->|HTML email| GMAIL[Gmail\nProperty Manager Summary]

    AT_KPI & AT_INC & AT_TENANTS & AT_ROOMS -->|Static seed| DASH[Next.js Dashboard\nVercel]
```

---

## Dependencies between GAS scripts

```mermaid
graph LR
    subgraph GAS Scripts
        U[utils.gs\nCONFIG · dbRequest\nwriteAuditLog · generateId]
        LS[lead_scoring.gs]
        CG[contract_generator.gs]
        KR[kpi_reporter.gs]
        IN[inspection.gs]
        CO[checkout.gs]
        WN[whatsapp_notifier.gs]
        DM[drive_manager.gs]
    end

    subgraph PostgreSQL Tables
        TL[(Leads)]
        TT[(Tenants)]
        TR[(Rooms)]
        TC[(Contracts)]
        TI[(Incidents)]
        TVI[(Visual_Inspections)]
        TP[(Payments)]
        TK[(Daily_KPIs)]
        TAL[(Audit_Log)]
        TCO[(Check-in/Checkout)]
    end

    U --> LS & CG & KR & IN & CO & WN & DM

    LS -->|Read| TL
    LS -->|Write score| TL
    LS -->|Audit| TAL

    CG -->|Read template| DRIVE_T[(Drive Template)]
    CG -->|Write PDF| DRIVE_C[(Drive Contracts)]
    CG -->|Read| TT & TR
    CG -->|Write| TC
    CG -->|Audit| TAL

    KR -->|Read| TL & TT & TR & TI & TP & TCO
    KR -->|Write| TK
    KR -->|Audit| TAL

    IN -->|Read photo| DRIVE_P[(Drive Inspections)]
    IN -->|OpenAI GPT-4o| OAI[(OpenAI API)]
    IN -->|Read baseline| TVI
    IN -->|Write| TVI
    IN -->|Audit| TAL

    CO -->|Read/Write| TT & TR & TCO & TP
    CO -->|Call| WN
    CO -->|Audit| TAL

    WN -->|WhatsApp API| WA_API[(WA Business Cloud)]
    WN -->|Audit| TAL

    DM -->|Drive API| DRIVE_ROOT[(Drive Root)]
    DM -->|Audit| TAL
```

---

## Make modules and scenarios

| # | Scenario | Trigger | Steps | GAS called |
|---|-----------|---------|-------|-------------|
| 01 | Pre-onboarding & Intake | Webhook POST form | 10 | `lead_scoring.gs` |
| 02 | Tenant Onboarding | DB Watch (Lead=Approved) | 11 | `contract_generator.gs` |
| 03 | Incident Management | WhatsApp Inbound | 12 | `whatsapp_notifier.gs` |
| 04 | AI Visual Inspection | Drive Watch (new photo) | 11 | `inspection.gs` |
| 05 | Daily KPI Reporting | CRON 07:00 | 8 | `kpi_reporter.gs` |

---

## Target database — PostgreSQL (16 tables)

See [DATABASE.md](DATABASE.md) for the full schema with all fields, types and relationships.

**Key relationships:**
```
Properties ──< Rooms ──< Beds
               Rooms ──< Tenants ──< Contracts
               Rooms ──< Incidents ──< Technicians
               Rooms ──< Inventory_Master
               Rooms ──< Visual_Inspections ──< Check-in/Checkout
               Tenants ──< Documents
               Tenants ──< Payments
               Tenants ──< Messages_Comms
```

---

## Frontend dashboard (Next.js 16)

8 dashboard screens, server-rendered on demand and deployed on Vercel:

| Route | Description |
|------|-------------|
| `/dashboard` | Executive KPIs, 14-day occupancy trend, activity feed |
| `/onboarding` | Lead kanban (4 columns) with score badge |
| `/tenants` | Table of active tenants with search |
| `/tenants/[id]` | Tenant file: Summary / Payments / Incidents / Docs |
| `/rooms` | Grid of rooms by property |
| `/rooms/[id]` | Inventory checklist + inspection history |
| `/incidents` | Table with SLA traffic light, filters, row expansion |
| `/checkout` | Move-out list + 4-step wizard |
| `/inspections` | Inspections list with AI score |
| `/inspections/[id]` | Before/after slider, score donut, charges table |
| `/automations` | Status of 5 Make scenarios + error log |

---

## Security and compliance

- **Secrets:** Environment variables in Make + `CONFIG` in GAS. Never in source code.
- **PII:** Drive folders with access restricted per tenant. `shareFileWithTenant()` only adds a viewer.
- **Audit trail:** Every write/update goes through `writeAuditLog()` in `utils.gs` → `Audit_Log` table.
- **Idempotency:** All Make scenarios have an `idempotency_key` with a time window and a guard field in the database.
- **Retries:** `exponential backoff` strategy (3 attempts, starting at 2-5s) in all scenarios.
