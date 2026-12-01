/** Dropdown options for the membership application, taken from the client's design file. */

export const APPLY_TITLES = ["Mr", "Mrs", "Ms", "Dr", "Other"] as const;

export const APPLY_TRIPS = ["1 – 10", "10 – 30", "30 – 50", "More than 50"] as const;

export const APPLY_DESTINATIONS = [
  "Abu Dhabi",
  "Algarve",
  "Amalfi Coast",
  "Andermatt",
  "Anguilla",
  "Antigua",
  "Aspen",
  "Australia",
  "Bali",
  "Barbados",
  "Bodrum",
  "Botswana",
  "British Virgin Islands",
  "Cannes",
  "Cap d'Antibes",
  "Cap Ferrat",
  "Cape Town",
  "Capri",
  "Chamonix",
  "Comporta",
  "Corfu",
  "Cortina d'Ampezzo",
  "Costa Smeralda, Sardinia",
  "Courchevel",
  "Crans-Montana",
  "Deer Valley",
  "Dubai",
  "Dubrovnik",
  "Florence",
  "French Polynesia",
  "Gstaad",
  "Hawaii",
  "Hong Kong",
  "Hvar",
  "Ibiza",
  "Jackson Hole",
  "Japan",
  "Kenya",
  "Kitzbühel",
  "Klosters",
  "Koh Samui",
  "Lake Como",
  "Lech",
  "London",
  "Los Cabos",
  "Maldives",
  "Mallorca",
  "Marbella",
  "Marrakech",
  "Mauritius",
  "Megève",
  "Méribel",
  "Miami",
  "Milan",
  "Monaco",
  "Montenegro",
  "Mustique",
  "Mykonos",
  "Napa Valley",
  "New York",
  "New Zealand",
  "Niseko",
  "Paris",
  "Paros",
  "Patagonia",
  "Phuket",
  "Portofino",
  "Positano",
  "Provence",
  "Puglia",
  "Rome",
  "Saint-Tropez",
  "Santorini",
  "Seychelles",
  "Sicily",
  "Singapore",
  "St. Barths",
  "St. Moritz",
  "Tanzania",
  "Telluride",
  "The Bahamas",
  "The Hamptons",
  "Tokyo",
  "Tulum",
  "Turks and Caicos",
  "Tuscany",
  "Vail",
  "Val d'Isère",
  "Venice",
  "Verbier",
  "Vietnam",
  "Whistler",
  "Zermatt",
  "Zürs"
] as const;

export const APPLY_HOTELS = [
  "&Beyond",
  "Airelles",
  "Aman",
  "Amanpuri",
  "Auberge Resorts",
  "Badrutt's Palace",
  "Banyan Tree",
  "Belmond",
  "Bulgari Hotels",
  "Burj Al Arab",
  "Capella",
  "Château Saint-Martin",
  "Cheval Blanc",
  "Claridge's",
  "COMO Hotels",
  "Dorchester Collection",
  "Eden Rock St Barths",
  "Edition",
  "Fairmont",
  "Four Seasons",
  "Grand Hotel Tremezzo",
  "Grand-Hôtel du Cap-Ferrat",
  "Gstaad Palace",
  "Hotel Cala di Volpe",
  "Hotel Caruso",
  "Hotel Cipriani",
  "Hotel Cristallo",
  "Hôtel de Crillon",
  "Hôtel de Paris Monte-Carlo",
  "Hôtel du Cap-Eden-Roc",
  "Hôtel Plaza Athénée",
  "Il San Pietro di Positano",
  "Jumeirah",
  "K2 Collections",
  "Kempinski",
  "L'Apogée Courchevel",
  "La Mamounia",
  "La Réserve",
  "Le Bristol Paris",
  "Le Grand Bellevue",
  "Le Meurice",
  "Le Sereno",
  "Le Sirenuse",
  "Le Strato",
  "Le Toiny",
  "Les Airelles Courchevel",
  "Mandarin Oriental",
  "Oetker Collection",
  "One&Only",
  "Park Hyatt",
  "Passalacqua",
  "Raffles",
  "Relais & Châteaux",
  "Ritz Paris",
  "Ritz-Carlton Reserve",
  "Rocco Forte Hotels",
  "Rosewood",
  "Royal Mansour",
  "Shangri-La",
  "Singita",
  "Six Senses",
  "Soneva",
  "Splendido, Portofino",
  "St. Regis",
  "Suvretta House",
  "The Alpina Gstaad",
  "The Brando",
  "The Chedi Andermatt",
  "The Connaught",
  "The Gritti Palace",
  "The Lanesborough",
  "The Omnia",
  "The Peninsula",
  "The Ritz-Carlton",
  "The Savoy",
  "Villa d'Este",
  "Waldorf Astoria"
] as const;

export const APPLY_HOBBIES = [
  "Art and collecting",
  "Art fairs",
  "Champagne and spirits",
  "Cigars",
  "Classic cars",
  "Cooking",
  "Cycling",
  "Design and architecture",
  "Diving",
  "Equestrian",
  "Family travel",
  "Fashion",
  "Film festivals",
  "Fine dining",
  "Fishing",
  "Fitness and personal training",
  "Football",
  "Golf",
  "Heli-skiing and off-piste",
  "Hiking",
  "History and culture",
  "Horse racing",
  "Hunting",
  "Kitesurfing",
  "Literature",
  "Longevity",
  "Major sporting events",
  "Motorsport and Formula 1",
  "Mountaineering",
  "Music and festivals",
  "Nightlife",
  "Opera and classical music",
  "Padel",
  "Philanthropy",
  "Photography",
  "Polo",
  "Private aviation",
  "Running",
  "Safari and wildlife",
  "Sailing",
  "Shooting",
  "Skiing",
  "Snowboarding",
  "Surfing",
  "Tennis",
  "Theatre",
  "Watches and jewellery",
  "Water sports",
  "Wellness and spa",
  "Wine",
  "Yachting",
  "Yoga"
] as const;

export const APPLY_COUNTRIES = [
  {
    "flag": "🇬🇧",
    "name": "United Kingdom",
    "code": "+44"
  },
  {
    "flag": "🇺🇸",
    "name": "United States",
    "code": "+1"
  },
  {
    "flag": "🇫🇷",
    "name": "France",
    "code": "+33"
  },
  {
    "flag": "🇨🇭",
    "name": "Switzerland",
    "code": "+41"
  },
  {
    "flag": "🇮🇹",
    "name": "Italy",
    "code": "+39"
  },
  {
    "flag": "🇩🇪",
    "name": "Germany",
    "code": "+49"
  },
  {
    "flag": "🇪🇸",
    "name": "Spain",
    "code": "+34"
  },
  {
    "flag": "🇦🇪",
    "name": "United Arab Emirates",
    "code": "+971"
  },
  {
    "flag": "🇸🇦",
    "name": "Saudi Arabia",
    "code": "+966"
  },
  {
    "flag": "🇶🇦",
    "name": "Qatar",
    "code": "+974"
  },
  {
    "flag": "🇰🇼",
    "name": "Kuwait",
    "code": "+965"
  },
  {
    "flag": "🇧🇭",
    "name": "Bahrain",
    "code": "+973"
  },
  {
    "flag": "🇴🇲",
    "name": "Oman",
    "code": "+968"
  },
  {
    "flag": "🇨🇳",
    "name": "China",
    "code": "+86"
  },
  {
    "flag": "🇭🇰",
    "name": "Hong Kong",
    "code": "+852"
  },
  {
    "flag": "🇸🇬",
    "name": "Singapore",
    "code": "+65"
  },
  {
    "flag": "🇯🇵",
    "name": "Japan",
    "code": "+81"
  },
  {
    "flag": "🇰🇷",
    "name": "South Korea",
    "code": "+82"
  },
  {
    "flag": "🇮🇳",
    "name": "India",
    "code": "+91"
  },
  {
    "flag": "🇦🇺",
    "name": "Australia",
    "code": "+61"
  },
  {
    "flag": "🇳🇿",
    "name": "New Zealand",
    "code": "+64"
  },
  {
    "flag": "🇨🇦",
    "name": "Canada",
    "code": "+1"
  },
  {
    "flag": "🇧🇷",
    "name": "Brazil",
    "code": "+55"
  },
  {
    "flag": "🇲🇽",
    "name": "Mexico",
    "code": "+52"
  },
  {
    "flag": "🇦🇷",
    "name": "Argentina",
    "code": "+54"
  },
  {
    "flag": "🇨🇱",
    "name": "Chile",
    "code": "+56"
  },
  {
    "flag": "🇳🇱",
    "name": "Netherlands",
    "code": "+31"
  },
  {
    "flag": "🇧🇪",
    "name": "Belgium",
    "code": "+32"
  },
  {
    "flag": "🇱🇺",
    "name": "Luxembourg",
    "code": "+352"
  },
  {
    "flag": "🇦🇹",
    "name": "Austria",
    "code": "+43"
  },
  {
    "flag": "🇸🇪",
    "name": "Sweden",
    "code": "+46"
  },
  {
    "flag": "🇳🇴",
    "name": "Norway",
    "code": "+47"
  },
  {
    "flag": "🇩🇰",
    "name": "Denmark",
    "code": "+45"
  },
  {
    "flag": "🇫🇮",
    "name": "Finland",
    "code": "+358"
  },
  {
    "flag": "🇮🇪",
    "name": "Ireland",
    "code": "+353"
  },
  {
    "flag": "🇵🇹",
    "name": "Portugal",
    "code": "+351"
  },
  {
    "flag": "🇬🇷",
    "name": "Greece",
    "code": "+30"
  },
  {
    "flag": "🇲🇨",
    "name": "Monaco",
    "code": "+377"
  },
  {
    "flag": "🇵🇱",
    "name": "Poland",
    "code": "+48"
  },
  {
    "flag": "🇨🇿",
    "name": "Czechia",
    "code": "+420"
  },
  {
    "flag": "🇹🇷",
    "name": "Turkey",
    "code": "+90"
  },
  {
    "flag": "🇮🇱",
    "name": "Israel",
    "code": "+972"
  },
  {
    "flag": "🇿🇦",
    "name": "South Africa",
    "code": "+27"
  },
  {
    "flag": "🇳🇬",
    "name": "Nigeria",
    "code": "+234"
  },
  {
    "flag": "🇰🇪",
    "name": "Kenya",
    "code": "+254"
  },
  {
    "flag": "🇪🇬",
    "name": "Egypt",
    "code": "+20"
  },
  {
    "flag": "🇲🇦",
    "name": "Morocco",
    "code": "+212"
  },
  {
    "flag": "🇷🇺",
    "name": "Russia",
    "code": "+7"
  },
  {
    "flag": "🇺🇦",
    "name": "Ukraine",
    "code": "+380"
  },
  {
    "flag": "🇹🇭",
    "name": "Thailand",
    "code": "+66"
  },
  {
    "flag": "🇮🇩",
    "name": "Indonesia",
    "code": "+62"
  },
  {
    "flag": "🇲🇾",
    "name": "Malaysia",
    "code": "+60"
  },
  {
    "flag": "🇵🇭",
    "name": "Philippines",
    "code": "+63"
  },
  {
    "flag": "🇻🇳",
    "name": "Vietnam",
    "code": "+84"
  },
  {
    "flag": "🇮🇸",
    "name": "Iceland",
    "code": "+354"
  },
  {
    "flag": "🇲🇹",
    "name": "Malta",
    "code": "+356"
  },
  {
    "flag": "🇨🇾",
    "name": "Cyprus",
    "code": "+357"
  },
  {
    "flag": "🇱🇮",
    "name": "Liechtenstein",
    "code": "+423"
  }
] as const;
