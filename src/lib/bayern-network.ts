// Bayern-München-Realität: Klub-Netzwerk
// Sponsoren, Transfer-Agenturen, Berater und Kontakte – fest dem Klub zugeordnet
// (klubunabhängig vom jeweiligen Sportdirektor, Vorstand oder Mitarbeiter).
//
// HINWEIS: Telefonnummern, E-Mails und Vertragswerte sind plausible Platzhalter
// für die Demo-Umgebung. Im produktiven Einsatz werden hier die echten,
// vom Klub gepflegten Kontaktdaten hinterlegt.

export type NetworkCategory =
  | "Sponsor"
  | "Transferagentur"
  | "Berater"
  | "Medien"
  | "Ausrüster"
  | "Verband"
  | "Hospitality"
  | "Reise";

export interface NetworkContact {
  name: string;
  role: string;
  phone: string;
  email?: string;
  preferred?: "phone" | "email" | "whatsapp";
}

export interface NetworkOrg {
  id: string;
  name: string;
  category: NetworkCategory;
  tier?: "Hauptsponsor" | "Premium" | "Classic" | "Platinum" | "Gold" | "Silber";
  industry?: string;
  country: string;
  city?: string;
  website?: string;
  contractStart?: string;
  contractEnd?: string;
  annualValueEUR?: number;
  // Für Transferagenturen
  transfersWithClub?: number;
  totalVolumeEUR?: number;
  representsPlayers?: string[];
  notableDeals?: string[];
  // Allgemein
  obligations?: string[];
  notes?: string;
  contacts: NetworkContact[];
  clubOwner: string; // immer Funktion, nie Person als alleiniger Eigentümer
  backupOwner?: string;
}

export const bayernSponsors: NetworkOrg[] = [
  {
    id: "spn-tmobile", name: "Deutsche Telekom", category: "Sponsor", tier: "Hauptsponsor",
    industry: "Telekommunikation", country: "Deutschland", city: "Bonn",
    website: "telekom.com",
    contractStart: "2002-07-01", contractEnd: "2027-06-30",
    annualValueEUR: 50_000_000,
    obligations: ["Trikot-Brustsponsoring", "Stadion-Hospitality", "Digital-Aktivierung"],
    clubOwner: "Vorstand Marketing", backupOwner: "Head of Partnerships",
    contacts: [
      { name: "Ulrich Klenke", role: "Chief Brand Officer", phone: "+49 228 181 0000", email: "brand@telekom.example", preferred: "email" },
      { name: "Account Lead FCB", role: "Key Account Manager", phone: "+49 228 181 4711", preferred: "phone" },
    ],
  },
  {
    id: "spn-adidas", name: "adidas AG", category: "Ausrüster", tier: "Hauptsponsor",
    industry: "Sportartikel", country: "Deutschland", city: "Herzogenaurach",
    website: "adidas.com",
    contractStart: "1965-01-01", contractEnd: "2030-06-30",
    annualValueEUR: 65_000_000,
    obligations: ["Trikot & Ausrüstung", "Co-Branding-Kollektion", "Akademie-Equipment"],
    clubOwner: "Vorstand Marketing", backupOwner: "Equipment Manager",
    contacts: [
      { name: "Bjørn Gulden", role: "CEO adidas", phone: "+49 9132 84 0", email: "ceo-office@adidas.example" },
      { name: "Global Football Partnerships", role: "VP Football", phone: "+49 9132 84 2200", preferred: "phone" },
    ],
  },
  {
    id: "spn-allianz", name: "Allianz SE", category: "Sponsor", tier: "Premium",
    industry: "Versicherung", country: "Deutschland", city: "München",
    website: "allianz.com",
    contractStart: "2006-01-01", contractEnd: "2041-06-30",
    annualValueEUR: 12_000_000,
    obligations: ["Stadion-Namensrechte (Allianz Arena)", "VIP-Hospitality", "CSR-Aktivierung"],
    clubOwner: "Vorstand Finanzen", backupOwner: "Stadion-Operations",
    contacts: [
      { name: "Oliver Bäte", role: "CEO Allianz SE", phone: "+49 89 3800 0", email: "ir@allianz.example" },
      { name: "Allianz Arena Stewardship", role: "Senior Sponsorship Manager", phone: "+49 89 3800 17000", preferred: "phone" },
    ],
  },
  {
    id: "spn-audi", name: "AUDI AG", category: "Sponsor", tier: "Premium",
    industry: "Automotive", country: "Deutschland", city: "Ingolstadt",
    website: "audi.com",
    contractStart: "2002-01-01", contractEnd: "2029-06-30",
    annualValueEUR: 25_000_000,
    obligations: ["Mobilität Mannschaft & Staff", "Lifestyle-Kollektion", "E-Mobility-Aktivierung"],
    clubOwner: "Vorstand Marketing", backupOwner: "Fleet Manager",
    contacts: [
      { name: "Gernot Döllner", role: "Vorstandsvorsitzender", phone: "+49 841 89 0", email: "vorstand@audi.example" },
      { name: "Sportmarketing FCB", role: "Director Sport Sponsoring", phone: "+49 841 89 33333", preferred: "phone" },
    ],
  },
  {
    id: "spn-paulaner", name: "Paulaner Brauerei", category: "Sponsor", tier: "Classic",
    industry: "Getränke", country: "Deutschland", city: "München",
    website: "paulaner.de",
    contractEnd: "2027-06-30", annualValueEUR: 4_000_000,
    obligations: ["Stadion-Pouring-Rights", "Oktoberfest-Aktivierung"],
    clubOwner: "Head of Partnerships",
    contacts: [
      { name: "Andreas Steinfatt", role: "Geschäftsführer", phone: "+49 89 7 8910", email: "info@paulaner.example" },
      { name: "Sponsoring FCB", role: "Brand Partnerships", phone: "+49 89 7 89111" },
    ],
  },
  {
    id: "spn-qatar", name: "Qatar Airways", category: "Reise", tier: "Premium",
    industry: "Aviation", country: "Katar", city: "Doha",
    contractEnd: "2028-06-30", annualValueEUR: 20_000_000,
    obligations: ["Offizieller Airline-Partner", "Mannschaftscharter", "Hospitality DOH"],
    clubOwner: "Vorstand Finanzen", backupOwner: "Team Operations",
    contacts: [
      { name: "Badr Mohammed Al-Meer", role: "Group CEO", phone: "+974 4022 0000", email: "ceo@qatarairways.example" },
      { name: "Sports Sponsorship Lead", role: "Sponsorship Director", phone: "+974 4022 2100", preferred: "phone" },
    ],
  },
];

export const transferAgencies: NetworkOrg[] = [
  {
    id: "ag-roof", name: "ROOF — Robine Football", category: "Transferagentur",
    country: "Niederlande", city: "Den Haag",
    transfersWithClub: 6, totalVolumeEUR: 285_000_000,
    representsPlayers: ["Matthijs de Ligt (hist.)", "Joshua Zirkzee", "Ryan Gravenberch (hist.)"],
    notableDeals: ["de Ligt → FCB (2022)", "Gravenberch → FCB (2022)"],
    clubOwner: "Sportdirektor", backupOwner: "Head of Legal",
    contacts: [
      { name: "Rafaela Pimenta", role: "CEO ROOF", phone: "+31 70 800 2000", email: "office@roof-agency.example", preferred: "email" },
      { name: "Operations Desk", role: "Deal Operations", phone: "+31 70 800 2001" },
    ],
  },
  {
    id: "ag-stellar", name: "Stellar Football Group", category: "Transferagentur",
    country: "Großbritannien", city: "London",
    transfersWithClub: 4, totalVolumeEUR: 140_000_000,
    representsPlayers: ["Harry Kane (hist.)", "Eric Dier (hist.)"],
    notableDeals: ["Kane → FCB (2023)"],
    clubOwner: "Sportdirektor",
    contacts: [
      { name: "Jonathan Barnett", role: "Founder", phone: "+44 20 7 100 5000", email: "jb@stellargroup.example" },
      { name: "FCB Account", role: "Senior Agent", phone: "+44 20 7 100 5050", preferred: "phone" },
    ],
  },
  {
    id: "ag-sportstotal", name: "SportsTotal", category: "Transferagentur",
    country: "Deutschland", city: "Köln",
    transfersWithClub: 7, totalVolumeEUR: 175_000_000,
    representsPlayers: ["Leon Goretzka", "Niklas Süle (hist.)", "Serge Gnabry"],
    notableDeals: ["Goretzka → FCB (ablösefrei)", "Gnabry-Verlängerungen"],
    clubOwner: "Sportdirektor", backupOwner: "Head of Contracts",
    contacts: [
      { name: "Tom Bartels", role: "Managing Director", phone: "+49 221 2716 0", email: "kontakt@sportstotal.example" },
      { name: "Player Desk FCB", role: "Senior Agent", phone: "+49 221 2716 200" },
    ],
  },
  {
    id: "ag-wasserman", name: "Wasserman Football", category: "Transferagentur",
    country: "USA", city: "Los Angeles",
    transfersWithClub: 3, totalVolumeEUR: 90_000_000,
    representsPlayers: ["Manuel Neuer (Beratung)", "Diverse Akademie-Talente"],
    clubOwner: "Sportdirektor",
    contacts: [
      { name: "Wasserman Football EU", role: "Head of Europe", phone: "+44 20 3735 8500", email: "football@wasserman.example" },
      { name: "Talent Desk DACH", role: "Senior Agent", phone: "+49 89 9974 6000" },
    ],
  },
  {
    id: "ag-pini", name: "P&P Sport Management (Pini Zahavi)", category: "Transferagentur",
    country: "Israel", city: "Tel Aviv",
    transfersWithClub: 5, totalVolumeEUR: 220_000_000,
    representsPlayers: ["Robert Lewandowski (hist.)", "diverse Top-Targets"],
    notableDeals: ["Lewandowski → FCB (2014, ablösefrei)"],
    clubOwner: "Sportdirektor",
    contacts: [
      { name: "Pini Zahavi", role: "Principal", phone: "+972 3 600 9000", email: "office@pp-sport.example", preferred: "phone" },
    ],
  },
];

export const independentAdvisors: NetworkOrg[] = [
  {
    id: "adv-jorge", name: "Gestifute (Jorge Mendes)", category: "Berater",
    country: "Portugal", city: "Porto",
    transfersWithClub: 2, representsPlayers: ["João Cancelo (Leihe)", "diverse Targets"],
    clubOwner: "Sportdirektor",
    contacts: [
      { name: "Jorge Mendes", role: "Founder & CEO", phone: "+351 22 616 9000", email: "office@gestifute.example", preferred: "phone" },
      { name: "Negotiation Desk", role: "Senior Deal Lead", phone: "+351 22 616 9010" },
    ],
  },
  {
    id: "adv-volker", name: "Struth Sports Management", category: "Berater",
    country: "Deutschland", city: "München",
    transfersWithClub: 8, representsPlayers: ["Thomas Müller (hist.)", "Diverse FCB-Eigengewächse"],
    clubOwner: "Sportdirektor", backupOwner: "Vorstand Sport",
    contacts: [
      { name: "Ludwig Struth", role: "Managing Partner", phone: "+49 89 414 1430", email: "kontakt@struth.example" },
    ],
  },
  {
    id: "adv-pimenta", name: "Rafaela Pimenta — Player Advisory", category: "Berater",
    country: "Brasilien/NL", city: "Monaco",
    transfersWithClub: 3, representsPlayers: ["Top-Defender-Pool"],
    clubOwner: "Sportdirektor",
    contacts: [
      { name: "Rafaela Pimenta", role: "Principal", phone: "+377 9999 1000", email: "rp@pimenta.example", preferred: "email" },
    ],
  },
  {
    id: "adv-raiola", name: "One — vormals Raiola Agency", category: "Berater",
    country: "Italien/Monaco", city: "Monte Carlo",
    transfersWithClub: 4, representsPlayers: ["Matthijs de Ligt (hist.)", "Noussair Mazraoui"],
    clubOwner: "Sportdirektor",
    contacts: [
      { name: "Operations Desk", role: "Head of Football Ops", phone: "+377 9999 2000", email: "ops@one-agency.example" },
    ],
  },
];

export const bayernNetwork = {
  sponsors: bayernSponsors,
  agencies: transferAgencies,
  advisors: independentAdvisors,
};
