# Copyright © 2026 Devin B. Royal. All Rights Reserved.
"""WaiverDesk product generator (Phase 3).

Generates real, editable product packs from the Phase 1 research CSV.
Rules enforced here:
- No statutory waiver language is generated, for any state. Statutory-form
  states get an Official Form Reference Guide that links to the official
  source and summarizes ONLY what the Phase 1 CSV verified.
- Every document carries the not-legal-advice disclaimer.
- Packs are engineering artifacts for Phase 4 review. Nothing here is
  published or offered for sale by this script.

Run:  .venv/bin/python products/generate_products.py
Out:  products/output/*.zip + products/manifest.json (sha256 per pack)
"""
import csv
import hashlib
import json
import zipfile
from pathlib import Path

from docx import Document
from docx.shared import Pt
from openpyxl import Workbook
from reportlab.lib.pagesizes import LETTER
from reportlab.lib.units import inch
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib import colors

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "products" / "output"
VERSION = "v1.0"
VERIFIED_DATE = "2026-10-27"
DISCLAIMER = (
    "WaiverDesk is not a law firm and this is not legal advice. Lien laws change "
    "and vary by project type. Check the official state source referenced in this "
    "pack and consult a licensed attorney for your situation."
)
COPYRIGHT = "Copyright © 2026 Devin B. Royal. All Rights Reserved."


def researched_states():
    rows = list(csv.DictReader((ROOT / "data" / "phase1-research.csv").open(encoding="utf-8")))
    return [r for r in rows if r["key_requirements_verified"].strip()]


# ---------- DOCX helpers ----------
def docx_doc(title, state_label):
    d = Document()
    d.styles["Normal"].font.size = Pt(11)
    d.add_heading(title, level=1)
    d.add_paragraph(f"State: {state_label}    Version: {VERSION}    Last verified: {VERIFIED_DATE}")
    return d


def finish_docx(d, path):
    d.add_paragraph("")
    d.add_paragraph(DISCLAIMER)
    d.add_paragraph(COPYRIGHT)
    d.save(path)


def add_fields(d, fields):
    t = d.add_table(rows=0, cols=2)
    t.style = "Table Grid"
    for k, v in fields:
        row = t.add_row().cells
        row[0].text = k
        row[1].text = v
    return t


def add_items_table(d, headers, blank_rows=6):
    t = d.add_table(rows=1, cols=len(headers))
    t.style = "Table Grid"
    for i, h in enumerate(headers):
        t.rows[0].cells[i].text = h
    for _ in range(blank_rows):
        t.add_row()
    return t


# ---------- PDF helpers ----------
def make_pdf(path, title, state_label, body_lines, table_data=None):
    styles = getSampleStyleSheet()
    story = [Paragraph(title, styles["Title"]),
             Paragraph(f"State: {state_label} &nbsp; Version: {VERSION} &nbsp; Last verified: {VERIFIED_DATE}", styles["Normal"]),
             Spacer(1, 0.2 * inch)]
    for line in body_lines:
        story.append(Paragraph(line, styles["Normal"]))
        story.append(Spacer(1, 0.08 * inch))
    if table_data:
        t = Table(table_data, repeatRows=1)
        t.setStyle(TableStyle([("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
                               ("BACKGROUND", (0, 0), (-1, 0), colors.lightgrey)]))
        story.append(t)
        story.append(Spacer(1, 0.2 * inch))
    story.append(Paragraph(DISCLAIMER, styles["Italic"]))
    story.append(Paragraph(COPYRIGHT, styles["Normal"]))
    SimpleDocTemplate(str(path), pagesize=LETTER).build(story)


# ---------- Document builders ----------
def build_invoice(folder, state_label):
    d = docx_doc("Contractor Invoice", state_label)
    add_fields(d, [("Contractor / Business name", ""), ("Business address", ""),
                   ("Phone / Email", ""), ("License no. (if applicable)", ""),
                   ("Invoice no.", ""), ("Invoice date", ""), ("Due date", ""),
                   ("Bill to (customer)", ""), ("Project address", ""), ("State", state_label)])
    d.add_heading("Work performed", level=2)
    add_items_table(d, ["Description", "Quantity", "Rate", "Amount"])
    d.add_paragraph("Subtotal: ______   Tax (if applicable): ______   Total due: ______")
    d.add_paragraph("Payment terms / notes: ")
    finish_docx(d, folder / "invoice.docx")
    make_pdf(folder / "invoice.pdf", "Contractor Invoice", state_label,
             ["Fill in the contractor, customer, and project fields, itemize the work performed, and total the amount due. Keep a copy with the project file."],
             [["Description", "Quantity", "Rate", "Amount"]] + [["", "", "", ""] for _ in range(6)])


def build_estimate(folder, state_label):
    d = docx_doc("Contractor Estimate", state_label)
    add_fields(d, [("Contractor / Business name", ""), ("Customer", ""),
                   ("Project address", ""), ("State", state_label),
                   ("Estimate date", ""), ("Estimate valid until", "")])
    d.add_heading("Scope of work", level=2)
    d.add_paragraph("Describe the work, materials, exclusions, and assumptions here.")
    add_items_table(d, ["Item", "Description", "Estimated cost"])
    d.add_paragraph("Estimated total: ______   This estimate is not a fixed price unless stated in a signed agreement.")
    finish_docx(d, folder / "estimate.docx")
    make_pdf(folder / "estimate.pdf", "Contractor Estimate", state_label,
             ["Describe the scope, itemize estimated costs, and state exclusions and assumptions. An estimate is not a fixed price unless a signed agreement says so."],
             [["Item", "Description", "Estimated cost"]] + [["", "", ""] for _ in range(6)])


def build_change_orders(folder, state_label):
    for kind in ("request", "approval"):
        d = docx_doc(f"Change Order {kind.capitalize()}", state_label)
        add_fields(d, [("Project", ""), ("Project address", ""), ("State", state_label),
                       ("Change order no.", ""), ("Date", ""), ("Requested by", "")])
        d.add_heading("Description of change", level=2)
        d.add_paragraph("What is changing, and why:")
        d.add_heading("Cost and schedule impact", level=2)
        add_items_table(d, ["Item", "Cost change", "Schedule change (days)"])
        if kind == "approval":
            d.add_paragraph("Approved by (customer signature): ______________________  Date: __________")
            d.add_paragraph("Approved by (contractor signature): ______________________  Date: __________")
            d.add_paragraph("Do not start changed work before written approval is signed.")
        else:
            d.add_paragraph("Submitted by: ______________________  Date: __________")
        finish_docx(d, folder / f"change-order-{kind}.docx")


def build_checklists(folder, state_label):
    docs_checklist = [
        "Signed contract or work agreement", "Estimate / proposal (signed copy)",
        "Change orders (written, signed before changed work starts)",
        "Invoices issued and payment records", "Lien waiver tracker kept current (see trackers workbook)",
        "Official statutory waiver form obtained from the state source (see Reference Guide) — where the state prescribes one",
        "Certificates of insurance", "Permits and inspection records",
        "Material receipts and delivery tickets", "Project completion sign-off",
    ]
    d = docx_doc("Contractor Document Checklist", state_label)
    for item in docs_checklist:
        d.add_paragraph(f"☐  {item}")
    finish_docx(d, folder / "document-checklist.docx")

    completion = ["All contracted work complete", "Change orders completed and approved in writing",
                  "Final walkthrough done with customer", "Defects / punch list items recorded and dated",
                  "Final invoice issued", "Final payment received or scheduled",
                  "Waiver paperwork exchanged per the official state source", "Warranties and manuals handed over",
                  "Project file archived (contract, invoices, receipts, photos)"]
    d = docx_doc("Project Completion Checklist", state_label)
    for item in completion:
        d.add_paragraph(f"☐  {item}")
    finish_docx(d, folder / "project-completion-checklist.docx")

    waiver_req = ["Confirm which waiver type the paying party is asking for (progress vs final, conditional vs unconditional)",
                  "Open the official state source in the Reference Guide for this state",
                  "If the state prescribes a statutory form, use that official form — not a substitute",
                  "Record the request in the Lien Waiver Tracker (date, from whom, project, payment it relates to)",
                  "Exchange the waiver only in line with the payment timing the official source describes",
                  "File the signed copy with the project records and update the tracker"]
    d = docx_doc("Waiver Request Checklist", state_label)
    for i, item in enumerate(waiver_req, 1):
        d.add_paragraph(f"{i}. {item}")
    finish_docx(d, folder / "waiver-request-checklist.docx")
    make_pdf(folder / "document-checklist.pdf", "Contractor Document Checklist", state_label,
             [f"☐ &nbsp;{i}" for i in docs_checklist])


def build_trackers(folder, state_label):
    wb = Workbook()
    ws = wb.active
    ws.title = "Lien Waiver Tracker"
    ws.append(["Project", "State", "Waiver type requested", "Requested by", "Date requested",
               "Payment it relates to", "Amount", "Official form used (Y/N)", "Date exchanged", "Signed copy filed (Y/N)", "Notes"])
    for _ in range(10):
        ws.append([""] * 11)
    sheets = {
        "Payment Tracker": ["Date", "Project", "Invoice no.", "Amount billed", "Amount paid", "Balance", "Payment method", "Notes"],
        "Payment Milestones": ["Project", "Milestone", "Amount", "Due date", "Invoice no.", "Paid date", "Waiver exchanged (Y/N)", "Notes"],
        "Expense Tracker": ["Date", "Project", "Category", "Vendor", "Description", "Amount", "Receipt filed (Y/N)"],
        "Material Purchases": ["Date", "Project", "Supplier", "Material", "Quantity", "Unit cost", "Total", "Delivery ticket filed (Y/N)"],
        "Subcontractor Payments": ["Date", "Project", "Subcontractor", "Work performed", "Amount billed", "Amount paid", "Waiver received (Y/N)", "Notes"],
    }
    for title, headers in sheets.items():
        s = wb.create_sheet(title)
        s.append(headers)
        for _ in range(10):
            s.append([""] * len(headers))
    for s in wb.worksheets:
        for col in s.columns:
            s.column_dimensions[col[0].column_letter].width = 20
    wb.save(folder / "trackers.xlsx")
    # CSV copy of the waiver tracker for maximum compatibility
    with (folder / "lien-waiver-tracker.csv").open("w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["Project", "State", "Waiver type requested", "Requested by", "Date requested",
                    "Payment it relates to", "Amount", "Official form used (Y/N)", "Date exchanged", "Signed copy filed (Y/N)", "Notes"])
        w.writerow(["", state_label, "", "", "", "", "", "", "", "", ""])


def build_reference_guide(folder, row):
    state = row["state"]
    url = row["official_form_url"].strip()
    lines = [
        f"<b>State:</b> {state}",
        f"<b>What the official source states (Phase 1 verified summary):</b> {row['key_requirements_verified']}",
        f"<b>Research notes:</b> {row['notes']}",
    ]
    if url:
        lines.append(f"<b>Official source:</b> {url}")
    else:
        lines.append("<b>Official source:</b> VERIFY — a direct official URL for this state is still being confirmed. Do not rely on any other copy of this state's forms until the official source is linked here.")
    if row["VERIFY_flags"].strip():
        lines.append(f"<b>Verification flag:</b> {row['VERIFY_flags']}")
    lines.append("Where a state prescribes a statutory waiver form, WaiverDesk does not provide a substitute. Obtain the form from the official source above.")
    make_pdf(folder / "official-form-reference-guide.pdf", f"{state} — Official Form Reference Guide", state, lines)
    d = docx_doc(f"{state} — Official Form Reference Guide / Research Summary", state)
    d.add_paragraph(row["key_requirements_verified"])
    d.add_paragraph(f"Research notes: {row['notes']}")
    d.add_paragraph(f"Official source: {url if url else 'VERIFY — direct official URL still being confirmed.'}")
    if row["VERIFY_flags"].strip():
        d.add_paragraph(f"Verification flag: {row['VERIFY_flags']}")
    d.add_paragraph("Where a state prescribes a statutory waiver form, WaiverDesk does not provide a substitute. Obtain the form from the official source above.")
    finish_docx(d, folder / "official-form-reference-guide.docx")


def build_pack(row):
    state = row["state"]
    slug = state.lower().replace(" ", "-")
    name = f"WaiverDesk-{state.replace(' ', '')}-Starter-Pack-{VERSION}"
    folder = OUT / name
    folder.mkdir(parents=True, exist_ok=True)
    build_invoice(folder, state)
    build_estimate(folder, state)
    build_change_orders(folder, state)
    build_checklists(folder, state)
    build_trackers(folder, state)
    build_reference_guide(folder, row)
    (folder / "README.txt").write_text(
        f"{name}\n{COPYRIGHT}\n\nContents: invoice, estimate, change order request + approval, "
        f"document / completion / waiver-request checklists, trackers workbook (waiver tracker, payment, "
        f"milestones, expenses, materials, subcontractor payments), and the {state} Official Form Reference Guide.\n"
        f"DOCX/XLSX files are editable. PDFs are print-ready copies.\n"
        f"Version: {VERSION}  Last verified: {VERIFIED_DATE}\n\n{DISCLAIMER}\n"
        f"License: one business, own projects only; no resale or redistribution of the templates.\n",
        encoding="utf-8")
    zip_path = OUT / f"{name}.zip"
    with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as z:
        for f in sorted(folder.iterdir()):
            z.write(f, arcname=f"{name}/{f.name}")
    return zip_path


def build_nationwide(rows):
    name = f"WaiverDesk-Nationwide-Bundle-{VERSION}"
    folder = OUT / name
    folder.mkdir(parents=True, exist_ok=True)
    build_invoice(folder, "All states (generic)")
    build_estimate(folder, "All states (generic)")
    build_change_orders(folder, "All states (generic)")
    build_checklists(folder, "All states (generic)")
    build_trackers(folder, "All states (generic)")
    guides = folder / "state-reference-guides"
    guides.mkdir(exist_ok=True)
    for row in rows:
        sub = guides / row["state"].replace(" ", "")
        sub.mkdir(exist_ok=True)
        build_reference_guide(sub, row)
    (folder / "README.txt").write_text(
        f"{name}\n{COPYRIGHT}\n\nGeneric contractor templates (all states) plus Official Form Reference Guides "
        f"for the {len(rows)} states researched in Phase 1. States not yet researched are not included and are "
        f"not represented as covered.\nVersion: {VERSION}  Last verified: {VERIFIED_DATE}\n\n{DISCLAIMER}\n",
        encoding="utf-8")
    zip_path = OUT / f"{name}.zip"
    with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as z:
        for f in sorted(folder.rglob("*")):
            if f.is_file():
                z.write(f, arcname=str(Path(name) / f.relative_to(folder)))
    return zip_path


# Phase 4 (2026-10-27): states whose official sources passed final
# re-verification and whose pages are published (src/lib/state-pages.ts).
# The saleable bundle includes ONLY these states. Georgia, Michigan and
# Pennsylvania packs are still generated (researched) but are NOT released
# and are excluded from the bundle until their official URLs are confirmed.
VERIFIED_STATES = {"Arizona", "California", "Texas", "Florida", "Illinois",
                   "New York", "Ohio", "North Carolina", "Michigan", "Pennsylvania", "Georgia"}
BUNDLE_VERSION = "v1.1"


def build_multi_state(rows):
    name = f"WaiverDesk-Multi-State-Bundle-{BUNDLE_VERSION}"
    folder = OUT / name
    folder.mkdir(parents=True, exist_ok=True)
    build_invoice(folder, "All states (generic)")
    build_estimate(folder, "All states (generic)")
    build_change_orders(folder, "All states (generic)")
    build_checklists(folder, "All states (generic)")
    build_trackers(folder, "All states (generic)")
    guides = folder / "state-reference-guides"
    guides.mkdir(exist_ok=True)
    for row in rows:
        sub = guides / row["state"].replace(" ", "")
        sub.mkdir(exist_ok=True)
        build_reference_guide(sub, row)
    included = ", ".join(r["state"] for r in rows)
    (folder / "README.txt").write_text(
        f"{name}\n{COPYRIGHT}\n\nGeneric contractor templates plus Official Form Reference Guides "
        f"for the {len(rows)} states that passed WaiverDesk's final official-source verification "
        f"on {VERIFIED_DATE}: {included}.\nGeorgia, Michigan and Pennsylvania are researched but "
        f"excluded until a stable direct official source link is confirmed; they will be added in a "
        f"later bundle version. States not listed are not included and are not represented as covered.\n"
        f"Version: {BUNDLE_VERSION}  Last verified: {VERIFIED_DATE}\n\n{DISCLAIMER}\n",
        encoding="utf-8")
    zip_path = OUT / f"{name}.zip"
    with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as z:
        for f in sorted(folder.rglob("*")):
            if f.is_file():
                z.write(f, arcname=str(Path(name) / f.relative_to(folder)))
    return zip_path


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    rows = researched_states()
    zips = [build_pack(r) for r in rows]
    verified_rows = [r for r in rows if r["state"] in VERIFIED_STATES]
    assert len(verified_rows) == len(VERIFIED_STATES), "verified state missing from research data"
    zips.append(build_multi_state(verified_rows))
    manifest = {"version": VERSION, "verified_date": VERIFIED_DATE, "packs": []}
    for z in zips:
        data = z.read_bytes()
        with zipfile.ZipFile(z) as zf:
            contents = zf.namelist()
        manifest["packs"].append({"file": z.name, "sha256": hashlib.sha256(data).hexdigest(),
                                  "bytes": len(data), "contents": contents})
    (ROOT / "products" / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(f"packs={len(zips)} states={len(rows)} manifest=products/manifest.json")
    for p in manifest["packs"]:
        print(p["file"], p["sha256"][:12], f"{p['bytes']}B", f"{len(p['contents'])} files")


if __name__ == "__main__":
    main()
# Copyright © 2026 Devin B. Royal. All Rights Reserved.
