"""
Generate "Office Space Listing Form.pdf" — the sheet a landlord or agent fills
in so an office listing can be published. This is for the site's end users, NOT
for the client commissioning the site (that is generate-requirements-pdf.py).

    python scripts/generate-intake-pdf.py
"""

from reportlab.lib.units import cm
from reportlab.platypus import Paragraph, Spacer

from pdfbuild import (
    AMENITIES,
    BODY,
    FITOUT,
    FIELD,
    FURNISHING,
    POSSESSION,
    NOTE,
    ROOT,
    RUPEE,
    build,
    checklist,
    choice,
    fields,
    label,
    section,
    title_block,
    writing_box,
)

OUT = ROOT / "Office Space Listing Form.pdf"

story: list = []
add = story.append

story.extend(title_block(
    "Office Space Listing Form",
    "Everything we need to publish your space. Fields marked "
    "<font color='#c2410c'><b>*</b></font> are required — a listing cannot go "
    "live without them.",
))

add(section(1, "Your details", "who we contact about enquiries"))
add(fields(["Full name*", "Mobile number*", "Alternate number", "Email address"]))
add(Spacer(1, 6))
add(choice("You are the:", ["Owner", "Agent / broker", "Builder / developer"], 3))

add(section(2, "Listing basics"))
add(choice("Fit-out status*", [label(t) for t in FITOUT], 4))
add(choice("Possession*", [label(p) for p in POSSESSION], 2))
add(Paragraph("Describe the space in your own words — layout, what is already "
              "built out, the building, what is nearby.", FIELD))
add(Spacer(1, 4))
add(writing_box(2.6 * cm))

add(section(3, "Price", f"all figures in {RUPEE} — write the number, not the words"))
add(fields([
    f"Monthly rent ({RUPEE})*", f"CAM / maintenance ({RUPEE} per month)",
    f"Security deposit ({RUPEE})", "Rent per sq.ft (we calculate)",
]))
add(Spacer(1, 6))
add(Paragraph("Quote rent per month for the whole space. CAM is usually billed "
              "separately per sq.ft — give it separately here too.", NOTE))
add(Spacer(1, 6))
add(choice("Is the rent negotiable?", ["Yes", "No"], 2))

add(section(4, "Size & configuration", "leave blank what does not apply"))
add(fields([
    "Workstations / seats", "Private cabins",
    "Meeting rooms", "Carpet area (sq.ft)*",
    "Built-up area (sq.ft)", "Floor number",
    "Total floors in building", "Age of building (years)",
    "Available from (DD/MM/YYYY)", "",
]))
add(Spacer(1, 6))
add(Paragraph(
    "<b>Carpet area</b> is the usable floor area inside your walls — this is the "
    "number tenants filter on, so please give it accurately. Built-up area "
    "includes the walls and common areas. A fitted desk needs roughly "
    "70–110 sq.ft once meeting rooms and circulation are counted.", NOTE))
add(Spacer(1, 10))
add(choice("Furnishing*", [label(f) for f in FURNISHING], 3))
add(section(5, "Lease terms", "months, not dates — how offices are quoted"))
add(fields([
    "Lock-in period (months)*", "Lease duration (months)*",
    "Notice period (months)", "Brokerage",
]))

add(section(6, "Location"))
add(fields([
    "City*", "Locality / area*",
    "Building / business park name", "Nearest landmark",
]))
add(Spacer(1, 8))
add(Paragraph("Full address<font color='#c2410c'>*</font> — not published; used "
              "to place the map pin and for site visits.", FIELD))
add(Spacer(1, 4))
add(writing_box(1.7 * cm))
add(Paragraph(
    "If you can, send us a Google Maps pin for the exact building. It is the "
    "single biggest thing that gets a listing found — most tenants search by "
    "sector and browse the map.", NOTE))
add(Spacer(1, 10))

add(section(7, "Amenities", "tick everything that applies"))
for category, items in AMENITIES.items():
    add(choice(f"<b>{label(category)}</b>", items, 3))

add(section(
    8, "Photos", "the single biggest factor in whether you get enquiries",
    "<b>Minimum 5 photos, 10–20 is much better.</b> Shoot in daylight with the "
    "lights on and the blinds open, hold the phone horizontally, and tidy up "
    "first. Send the originals — do not compress them through WhatsApp, send "
    "them as files or over email.",
))
add(checklist("Shot list — tick what you have sent:", [
    "Building exterior / entrance", "Reception and lobby",
    "Open workstation area", "Each cabin",
    "Conference / meeting rooms", "Pantry or cafeteria",
    "Washrooms", "Server room, if any",
    "Parking area", "Floor plan, if you have one",
]))

add(section(
    9, "Documents", "for verification only — never shown on the site",
    "We check these before a listing goes live. It protects you as much as the "
    "tenant — a verified listing gets taken seriously and saves you fielding "
    "questions later.",
))
add(checklist("Tick what you can provide:", [
    "Title deed or lease deed", "Latest property tax receipt",
    "Approved floor plan", "Occupancy / completion certificate",
    "Fire safety NOC", "Building association NOC",
    "Latest electricity & CAM bill", "Owner ID proof",
]))
add(fields(["RERA number (if any)", "Property tax ID / khata no."]))
add(Spacer(1, 12))

add(section(10, "Confirmation"))
add(Paragraph("I confirm the details above are accurate to the best of my "
              "knowledge, and that I am authorised to let this space.", BODY))
add(Spacer(1, 16))
add(fields(["Signature", "Date"]))
add(Spacer(1, 10))
add(Paragraph(
    "Return this form with your photos to the email or number you were given. We "
    "will come back to you within two working days with the listing draft for "
    "your approval before anything is published.", NOTE))

build(story, OUT, "Office Space Listing Form", "OwnYourSpace — Office Space Listing Form")
print(f"  {len(FITOUT)} fit-out states, {len(POSSESSION)} possession states, "
      f"{len(FURNISHING)} furnishing, "
      f"{sum(len(v) for v in AMENITIES.values())} amenities (parsed from source)")
