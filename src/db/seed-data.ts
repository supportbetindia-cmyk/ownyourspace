/**
 * Static reference data for the seed.
 *
 * OwnYourSpace leases commercial office space in Noida. `rentPsf` is a ballpark
 * rupees-per-sq.ft-per-month figure and `m` is a per-locality multiplier — they
 * exist so the budget filter has a realistic spread to work against, not as
 * accurate market data.
 */

export type LocalitySeed = { name: string; m?: number };

export type CitySeed = {
  name: string;
  state: string;
  lat: number;
  lng: number;
  rentPsf: number;
  localities: LocalitySeed[];
};

/**
 * Sector 63 is the client's home turf and carries most of the stock. The other
 * sectors are the commercial belts they'd realistically expand into, so the
 * city/locality filter has something to do.
 */
export const CITIES: CitySeed[] = [
  {
    name: "Noida",
    state: "Uttar Pradesh",
    lat: 28.5355,
    lng: 77.391,
    rentPsf: 60,
    localities: [
      { name: "Sector 63", m: 1.0 },
      { name: "Sector 62", m: 1.15 },
      { name: "Sector 64", m: 0.95 },
      { name: "Sector 65", m: 0.95 },
      { name: "Sector 58", m: 0.9 },
      { name: "Sector 59", m: 0.88 },
      { name: "Sector 16", m: 1.35 },
      { name: "Sector 18", m: 1.45 },
      { name: "Sector 125", m: 1.3 },
      { name: "Sector 132", m: 1.2 },
      { name: "Sector 142", m: 1.1 },
      { name: "Sector 135", m: 1.05 },
    ],
  },
  {
    name: "Greater Noida",
    state: "Uttar Pradesh",
    lat: 28.4744,
    lng: 77.504,
    rentPsf: 38,
    localities: [
      { name: "Knowledge Park V", m: 1.1 },
      { name: "Alpha Commercial Belt", m: 1.0 },
      { name: "Techzone IV", m: 0.92 },
      { name: "Pari Chowk", m: 1.05 },
    ],
  },
];

export type AmenitySeed = {
  name: string;
  icon: string;
  category: "workspace" | "building" | "security" | "nearby";
};

/**
 * Commercial office amenities. `icon` values are lucide-react icon names, used
 * directly in the UI.
 *
 * Reception, pantry, washrooms, parking, power backup and internet live here
 * rather than as columns on `properties` — they are yes/no facts that belong in
 * the same filterable set as everything else the client listed.
 */
export const AMENITIES: AmenitySeed[] = [
  { name: "Furnished Workstations", icon: "Armchair", category: "workspace" },
  { name: "Private Cabins", icon: "DoorClosed", category: "workspace" },
  { name: "Conference Room", icon: "Presentation", category: "workspace" },
  { name: "Meeting Rooms", icon: "Users", category: "workspace" },
  { name: "Reception Area", icon: "ConciergeBell", category: "workspace" },
  { name: "Pantry / Cafeteria", icon: "CupSoda", category: "workspace" },
  { name: "Server Room", icon: "Server", category: "workspace" },
  { name: "Phone Booths", icon: "PhoneCall", category: "workspace" },
  { name: "Breakout Zone", icon: "Sofa", category: "workspace" },
  { name: "Training Room", icon: "GraduationCap", category: "workspace" },

  { name: "Leased-line Internet", icon: "Wifi", category: "building" },
  { name: "100% Power Backup", icon: "BatteryCharging", category: "building" },
  { name: "Central Air Conditioning", icon: "AirVent", category: "building" },
  { name: "Lifts", icon: "ArrowUpDown", category: "building" },
  { name: "Reserved Car Parking", icon: "Car", category: "building" },
  { name: "Visitor Parking", icon: "CircleParking", category: "building" },
  { name: "Common Washrooms", icon: "Bath", category: "building" },
  { name: "Housekeeping", icon: "Sparkles", category: "building" },
  { name: "Water Purifier", icon: "Droplets", category: "building" },
  { name: "Waste Disposal", icon: "Trash2", category: "building" },
  { name: "Wheelchair Access", icon: "Accessibility", category: "building" },

  { name: "24x7 Access", icon: "Clock", category: "security" },
  { name: "Manned Security", icon: "ShieldCheck", category: "security" },
  { name: "CCTV Surveillance", icon: "Cctv", category: "security" },
  { name: "Biometric Entry", icon: "Fingerprint", category: "security" },
  { name: "Fire Safety Certified", icon: "FireExtinguisher", category: "security" },
  { name: "Visitor Management", icon: "ClipboardCheck", category: "security" },

  { name: "Near Metro Station", icon: "TrainFront", category: "nearby" },
  { name: "Food Court Nearby", icon: "UtensilsCrossed", category: "nearby" },
  { name: "Bank / ATM Nearby", icon: "Landmark", category: "nearby" },
  { name: "Hotel Nearby", icon: "BedDouble", category: "nearby" },
  { name: "On Main Road", icon: "Signpost", category: "nearby" },
];
