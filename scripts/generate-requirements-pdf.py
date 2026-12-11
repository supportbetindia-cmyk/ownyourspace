"""
Generate "Website Requirements Brief.pdf" — the document you send the client who
is paying for the site, to pin down scope before building.

    python scripts/generate-requirements-pdf.py
"""

from reportlab.lib.units import cm
from reportlab.platypus import Paragraph, Spacer

from pdfbuild import (
    AMENITIES,
    CITIES,
    FIELD,
    NOTE,
    PROPERTY_TYPES,
    ROOT,
    build,
    checklist,
    choice,
    fields,
    label,
    section,
    title_block,
    writing_box,
)

OUT = ROOT / "Website Requirements Brief.pdf"

story: list = []
add = story.append
extend = story.extend

extend(title_block(
    "Website Requirements Brief",
    "Real estate portal — scope, content and decisions needed before build. "
    "Answers marked <font color='#c2410c'><b>*</b></font> block the start of work.",
))

# --------------------------------------------------------------------------- #

add(section(1, "Your business"))
add(fields([
    "Business name*", "Contact person*",
    "Mobile*", "Email*",
    "Existing website", "RERA registration no.",
]))
add(choice("You are a*", [
    "Builder / developer", "Brokerage or agency",
    "Property management firm", "Individual investor",
], 2))
add(fields(["Cities you operate in*"]))
add(choice("Roughly how many listings will be live at launch?*", [
    "Under 25", "25 – 100", "100 – 500", "500+",
], 4))
add(Paragraph(
    "This one changes the build. Under a hundred listings needs no search "
    "infrastructure beyond the database; a few thousand does, and that is extra "
    "work and extra cost.", NOTE))
add(Spacer(1, 10))

# --------------------------------------------------------------------------- #

add(section(2, "What the site must do"))
add(choice("Listings are for*", ["Sale only", "Rent only", "Both sale and rent"], 3))
add(choice("Property categories you deal in*",
           [label(t) for t in PROPERTY_TYPES], 4))
add(choice("Features you want — tick what matters, leave the rest", [
    "Map view with search-this-area",
    "Save / shortlist properties",
    "Email alerts for new matches",
    "Compare two properties side by side",
    "Home-loan EMI calculator",
    "Blog or news section",
    "Hindi or regional language",
    "Enquiry forms on every listing",
], 2))
add(Paragraph(
    "Everything in that list is buildable. Each one adds time, so tick what you "
    "will actually use in year one — the rest can be added later without "
    "rebuilding anything.", NOTE))
add(Spacer(1, 10))

# --------------------------------------------------------------------------- #

add(section(
    3, "Who puts listings on the site", "",
    "This decides how much admin tooling gets built, so it is the single "
    "biggest scope question in this document.",
))
add(choice("Listings are added by*", [
    "Only your own team, through an admin panel",
    "Your agents, each with their own login",
    "Property owners submit, you approve before publishing",
], 1))
add(fields([
    "How many people will manage listings?", "Who approves before publishing?",
]))
add(Spacer(1, 10))

# --------------------------------------------------------------------------- #

add(section(
    4, "Details captured per property", "strike out anything you do not want",
    "This is what we plan to store for every listing. Cross out what is "
    "irrelevant to your business, and write in anything missing.",
))
add(checklist("Core", [
    "Title and description", "Monthly rent",
    "Workstations / seats", "Private cabins and meeting rooms",
    "Carpet area (sq.ft)", "Built-up area",
    "Floor number and total floors", "Fit-out status",
    "Furnishing status", "Possession (ready / under construction)",
    "Lock-in period", "Lease duration and notice period",
    "Brokerage", "CAM / maintenance charges",
    "Security deposit", "Rent negotiable flag",
    "Age of building", "Available-from date",
    "City, locality and full address", "Map pin",
    "Photo gallery", f"{sum(len(v) for v in AMENITIES.values())} amenities, in 4 groups",
]))
add(writing_box(1.5 * cm, "Anything else you need stored against a property:"))

# --------------------------------------------------------------------------- #

add(section(5, "How buyers will search"))
add(checklist("Filters to offer", [
    "City", "Locality / area",
    "Budget range", "Bedrooms (BHK)",
    "Property type", "Carpet area range",
    "Furnishing", "Floor number",
    "Facing", "Age of property",
    "Amenities", "Ready to move vs under construction",
]))
add(fields([
    "Most important filter #1*", "#2*",
    "#3*", "Default sort order",
]))
add(Paragraph(
    "The top three get prime position on the page. Everything else goes behind "
    "a 'more filters' panel.", NOTE))
add(Spacer(1, 10))

# --------------------------------------------------------------------------- #

add(section(6, "Visitor accounts"))
add(choice("Must a visitor log in to see the owner's contact number?*",
           ["Yes — capture every lead", "No — show it to everyone"], 2))
add(Paragraph(
    "Requiring login captures more leads but loses some casual visitors. Most "
    "Indian portals require it. We collect a mobile number at sign-up either "
    "way, stored in your own database at no per-message cost.", NOTE))
add(Spacer(1, 8))
add(choice("Sign-in options to offer", [
    "Email and password", "Google", "Both",
], 3))
add(Spacer(1, 10))

# --------------------------------------------------------------------------- #

add(section(7, "Enquiries and leads"))
add(choice("When someone enquires, notify*", [
    "Email", "WhatsApp", "SMS", "A CRM",
], 4))
add(fields([
    "Send notifications to*", "If CRM, which one?",
    "Who follows up on leads?*", "Target response time",
]))
add(Paragraph(
    "WhatsApp and SMS need a paid third-party service and are billed per "
    "message. Email is free. We can start with email and add the others later.",
    NOTE))
add(Spacer(1, 10))

build(story, OUT, "Website Requirements Brief", "Website Requirements Brief")
print(f"  {len(PROPERTY_TYPES)} property types, "
      f"{sum(len(v) for v in AMENITIES.values())} amenities, "
      f"{len(CITIES)} seeded cities (parsed from source)")
