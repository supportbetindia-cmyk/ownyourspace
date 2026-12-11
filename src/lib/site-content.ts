import {
  CalendarClock,
  Hammer,
  Handshake,
  ListChecks,
  Scale,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

/** Shared between the home "What we do" section and the /services page. */
export const SERVICES: { Icon: LucideIcon; title: string; text: string }[] = [
  {
    Icon: Handshake,
    title: "Tenant representation",
    text: "We act for you, not the landlord — the advice stays on your side of the table.",
  },
  {
    Icon: ListChecks,
    title: "Curated shortlists",
    text: "Three to five floors that fit your seats, budget and commute. No spray-and-pray.",
  },
  {
    Icon: CalendarClock,
    title: "Viewings, coordinated",
    text: "Back-to-back site visits lined up around your team's calendar, not ours.",
  },
  {
    Icon: Scale,
    title: "Lease negotiation",
    text: "Rent, lock-in, notice, escalation and fit-out contribution — negotiated line by line.",
  },
  {
    Icon: Hammer,
    title: "Fit-out & handover",
    text: "From bare-shell to plug-and-play, we help scope the build and hand over the keys.",
  },
  {
    Icon: ShieldCheck,
    title: "Due diligence",
    text: "Title, CAM, power backup and building compliance checked before you sign.",
  },
];

/** "Search by your requirements" — the filters tenants actually search on. */
export const REQUIREMENTS: { title: string; lead: string; text: string }[] = [
  {
    title: "Location",
    lead: "Choose where you want to work.",
    text: "Search office spaces by locality or area in Noida.",
  },
  {
    title: "Budget",
    lead: "Stay within your range.",
    text: "Set your preferred monthly rental budget and find spaces that fit.",
  },
  {
    title: "Carpet Area",
    lead: "Get the space you actually need.",
    text: "Choose an area range based on your team and workspace requirements.",
  },
  {
    title: "Furnishing",
    lead: "Choose your preferred setup.",
    text: "Find office spaces based on their available furnishing options.",
  },
  {
    title: "Amenities",
    lead: "Look for the features that matter.",
    text: "Filter office spaces based on the amenities available at the property.",
  },
];

/** Full FAQ list from the client's content brief. */
export const FAQS: { q: string; a: string }[] = [
  {
    q: "What is OwnYourSpace?",
    a: "OwnYourSpace helps you find office space for rent in Noida based on your location, budget, carpet area, furnishing preferences and required amenities.",
  },
  {
    q: "How can I find office space for rent in Noida?",
    a: "You can search available office spaces in Noida by selecting your preferred location, budget and carpet area. You can then narrow your options using the available property filters.",
  },
  {
    q: "What should I look for when choosing an office space?",
    a: "Consider the factors that matter to your business, such as location, monthly rent, carpet area, furnishing, floor, availability and amenities. These details can help you compare spaces based on your actual requirements.",
  },
  {
    q: "How much does office space for rent in Noida cost?",
    a: "Office rent varies depending on factors such as location, carpet area, furnishing and property features. You can set your preferred budget while searching to find spaces within your range.",
  },
  {
    q: "How much office space does my business need?",
    a: "The right office size depends on your team, workspace requirements and how you plan to use the space. You can use the carpet-area filter to search for office spaces that match your requirements.",
  },
  {
    q: "Can I find furnished office space for rent in Noida?",
    a: "Yes. Furnishing status is included in the property details, allowing you to look for office spaces based on the furnishing options available.",
  },
  {
    q: "What details are available for an office listing?",
    a: "Depending on the property, you can find details such as monthly rent, carpet area, built-up area, floor, furnishing, availability, amenities and location before making an enquiry.",
  },
  {
    q: "Can I search for office space based on amenities?",
    a: "Yes. Amenities are included among the available search filters, so you can narrow down office spaces according to the facilities you need.",
  },
  {
    q: "Can I enquire about an office space online?",
    a: "Yes. You can submit an enquiry for an available property and share your contact details and requirements with the OwnYourSpace team.",
  },
  {
    q: "What happens after I submit an enquiry?",
    a: "Your enquiry is sent to the OwnYourSpace sales team, who follow up with you about the property and your requirement — with a target follow-up time of within 15 minutes during working hours.",
  },
  {
    q: "Can I search for office space by location in Noida?",
    a: "Yes. You can search by locality or area in Noida to narrow down available office spaces according to your preferred location.",
  },
  {
    q: "Who can use OwnYourSpace?",
    a: "OwnYourSpace is for anyone looking for office space for rent in Noida. You can search according to your own budget, location, space and workspace requirements.",
  },
  {
    q: "What is the easiest way to start looking for an office in Noida?",
    a: "Start with three things: where you want to be, how much you want to spend and how much space you need. OwnYourSpace lets you use these requirements to narrow down available office spaces.",
  },
];
