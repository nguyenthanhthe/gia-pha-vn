---
name: gia-pha
description: Guided Vietnamese genealogy digitization skill (inspired by rodokmen-skill) with elder consent, Hán-Nôm/Quốc ngữ transcription, source citation tracking, and Maker-Checker approval workflow.
---

# Gia Phả Việt Nam — Digitization Skill

Use this skill when digitizing physical *gia phả* books, hand-drawn family charts, *sắc phong*, or elder interviews into `data/<branch>/family.json`.

## 1. Consent & Attribution (Mandatory First Step)
Before digitizing any physical document:
1. Record who granted permission (e.g., *Trưởng tộc*, *Trưởng chi*) and the source book's title, year, and custodian.
2. Store raw high-resolution scans in `sources/<book-slug>/` (never commit raw scans of living-person PII to public repos).

## 2. Transcription & Citation Rules
- **Quốc ngữ & Hán-Nôm**: Preserve original *tên húy*, *tên tự*, *thụy hiệu* in `otherNames`.
- **Dates**: Record both `lunar` (e.g. `20/09 Nhâm Tuất`) and `solar` if known. Lunar death date (*ngày giỗ*) is primary.
- **Every fact needs a source**: Populate `sources[]` with `{ title, page, imagePath, excerpt }`.
- **Never overwrite `approved` records**: New or AI-extracted entries MUST have `"approvalStatus": "draft"` and `"audit.draftedBy": "<name/agent>"`.

## 3. Validation & Maker-Checker Handoff
1. Run `npm run validate` to check schema, cycle detection, and generation consistency.
2. Generate a reviewable proof (`npm run print:tree`) or open the Web UI in `family` mode for the *Trưởng tộc / Trưởng chi* to review and mark `approved`.
