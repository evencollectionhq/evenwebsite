// @ts-nocheck
// Catalog data lifted verbatim from the even-luxury bundle (src/lib/*.ts).
// Image ids point at the assets extracted from the same bundle.
// __R reads the bundler's inlined blob URL when published, else the project path.
import { INVENTORY } from "./inventory";
import { CHALET_FAQS, VILLA_FAQS } from "@/lib/stayFaqs";

const __R = (_id: string, path: string) => path.startsWith("/") ? path : `/${path}`;
const even_logo_dark_default = __R("a-even-logo-dark", "assets/even-logo-dark.webp");
const even_logo_white_default = __R("a-even-logo-white", "assets/even-logo-white.webp");
const exp_f1_monaco_default = __R("a-exp-f1-monaco", "assets/exp-f1-monaco.webp");
const exp_restaurant_1_default = __R("a-exp-restaurant-1", "assets/exp-restaurant-1.webp");
const exp_restaurant_summer_default = __R("a-exp-restaurant-summer", "assets/exp-restaurant-summer.webp");
const exp_ski_event_default = __R("a-exp-ski-event", "assets/exp-ski-event.webp");
const exp_spa_default = __R("a-exp-spa", "assets/exp-spa.webp");
const exp_yacht_default = __R("a-exp-yacht", "assets/exp-yacht.webp");
const lifestyle_coastal_default = __R("a-lifestyle-coastal", "assets/lifestyle-coastal.webp");
const lifestyle_events_default = __R("a-lifestyle-events", "assets/lifestyle-events.webp");
const lifestyle_family_default = __R("a-lifestyle-family", "assets/lifestyle-family.webp");
const lifestyle_ski_default = __R("a-lifestyle-ski", "assets/lifestyle-ski.webp");
const move_car_default = __R("a-move-car", "assets/move-car.webp");
const move_helicopter_default = __R("a-move-helicopter", "assets/move-helicopter.webp");
const move_jet_default = __R("a-move-jet", "assets/move-jet.webp");
const property_summer_1_default = __R("a-property-summer-1", "assets/property-summer-1.webp");
const property_summer_2_default = __R("a-property-summer-2", "assets/property-summer-2.webp");
const property_winter_1_default = __R("a-property-winter-1", "assets/property-winter-1.webp");
const property_winter_2_default = __R("a-property-winter-2", "assets/property-winter-2.webp");
const stay_apartment_1_default = __R("a-stay-apartment-1", "assets/stay-apartment-1.webp");
const stay_chalet_2_default = __R("a-stay-chalet-2", "assets/stay-chalet-2.webp");
const stay_hotel_1_default = __R("a-stay-hotel-1", "assets/stay-hotel-1.webp");
const stay_hotel_summer_1_default = __R("a-stay-hotel-summer-1", "assets/stay-hotel-summer-1.webp");
const stay_villa_summer_1_default = __R("a-stay-villa-summer-1", "assets/stay-villa-summer-1.webp");

function slugify(s) {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}
var WINTER_SERVICES = [
  "Daily housekeeping",
  "Private concierge service",
  "Mid-stay clean",
  "Linen & towels",
  "In-resort shuttle service",
  "Firewood delivery",
  "Welcome basket",
  "Chalet management",
  "Bath products"
];
var SUMMER_SERVICES = [
  "Daily housekeeping",
  "Private concierge service",
  "Mid-stay clean",
  "Linen & towels",
  "Chauffeured transfers",
  "Pool maintenance",
  "Welcome basket",
  "Villa management",
  "Bath products"
];
var WINTER_AVAILABILITY = (price) => [
  { range: "5 Dec \u2013 12 Dec", price, status: "Available" },
  { range: "12 Dec \u2013 19 Dec", price, status: "Booked" },
  { range: "9 Jan \u2013 16 Jan", price, status: "Available" },
  { range: "16 Jan \u2013 23 Jan", price, status: "Available" },
  { range: "23 Jan \u2013 30 Jan", price, status: "Booked" },
  { range: "6 Feb \u2013 13 Feb", price, status: "Available" },
  { range: "13 Mar \u2013 20 Mar", price, status: "Available" },
  { range: "20 Mar \u2013 27 Mar", price, status: "Available" },
  { range: "27 Mar \u2013 3 Apr", price, status: "Available" },
  { range: "3 Apr \u2013 10 Apr", price, status: "Available" },
  { range: "10 Apr \u2013 17 Apr", price, status: "Booked" },
  { range: "17 Apr \u2013 24 Apr", price, status: "Available" }
];
var SUMMER_AVAILABILITY = (price) => [
  { range: "1 Jun \u2013 8 Jun", price, status: "Available" },
  { range: "8 Jun \u2013 15 Jun", price, status: "Booked" },
  { range: "15 Jun \u2013 22 Jun", price, status: "Available" },
  { range: "22 Jun \u2013 29 Jun", price, status: "Available" },
  { range: "1 Jul \u2013 8 Jul", price, status: "Booked" },
  { range: "8 Jul \u2013 15 Jul", price, status: "Available" },
  { range: "19 Aug \u2013 26 Aug", price, status: "Booked" },
  { range: "26 Aug \u2013 1 Sep", price, status: "Available" },
  { range: "1 Sep \u2013 8 Sep", price, status: "Available" },
  { range: "8 Sep \u2013 15 Sep", price, status: "Available" },
  { range: "15 Sep \u2013 22 Sep", price, status: "Available" },
  { range: "22 Sep \u2013 29 Sep", price, status: "Available" }
];
function build(p) {
  const isWinter = /chalet|courchevel|verbier|zermatt|megève|st\.|cortina|altitude|mont blanc|engadina|glacier/i.test(p.location + p.title);
  const services = isWinter ? WINTER_SERVICES : SUMMER_SERVICES;
  return {
    slug: slugify(p.title),
    title: p.title,
    location: p.location,
    price: p.price,
    guests: p.guests,
    bedrooms: p.bedrooms,
    bathrooms: p.bathrooms,
    size: p.size,
    image: p.image,
    overview: p.overview,
    gallery: [p.image, p.alt, p.alt2, p.alt, p.alt2, p.image],
    keyFeatures: p.keyFeatures,
    servicesIncluded: services,
    availability: isWinter ? WINTER_AVAILABILITY(p.price) : SUMMER_AVAILABILITY(p.price),
    faqs: isWinter ? CHALET_FAQS : VILLA_FAQS,
    locationLine: p.location,
    mapLabel: p.location
  };
}
var BASE_CHALETS = [
  build({
    title: "Chalet Blanc",
    location: "Courchevel 1850, France",
    price: "From \u20AC120,000 / week",
    guests: 12,
    bedrooms: 6,
    bathrooms: 6,
    size: 850,
    image: property_winter_1_default,
    alt: stay_chalet_2_default,
    alt2: property_winter_2_default,
    overview: "Chalet Blanc blends traditional alpine architecture with refined contemporary interiors. Set in a quiet enclave above Courchevel, it offers ski-in / ski-out access and breathtaking views over the Three Valleys, a discreet retreat for families and groups seeking comfort, privacy and effortless access to the slopes.",
    keyFeatures: ["Ski-in / Ski-out", "Wood fireplace", "Indoor pool", "Spa & sauna", "Ski room", "Boots heater", "Cinema room", "Wine cellar"]
  }),
  build({
    title: "Chalet \xC9toile",
    location: "Verbier, Switzerland",
    price: "From \u20AC95,000 / week",
    guests: 10,
    bedrooms: 5,
    bathrooms: 5,
    size: 720,
    image: stay_chalet_2_default,
    alt: property_winter_1_default,
    alt2: property_winter_2_default,
    overview: "Chalet \xC9toile sits on the south-facing slopes above Verbier, offering panoramic views over the Combins. A warm, layered interior plays old timber against modern stone, creating a residence that feels both grounded and cinematic.",
    keyFeatures: ["Ski-in / Ski-out", "Wood fireplace", "Sauna", "Hammam", "Ski room", "Boots heater", "Wine cellar"]
  }),
  build({
    title: "Chalet Alpina",
    location: "Zermatt, Switzerland",
    price: "From \u20AC150,000 / week",
    guests: 14,
    bedrooms: 7,
    bathrooms: 7,
    size: 1100,
    image: property_winter_2_default,
    alt: property_winter_1_default,
    alt2: stay_chalet_2_default,
    overview: "Facing the Matterhorn directly, Chalet Alpina is one of Zermatt's most architecturally significant residences. Floor-to-ceiling glazing, hand-hewn beams and a private wellness floor define a timeless alpine sanctuary.",
    keyFeatures: ["Matterhorn views", "Wood fireplace", "Indoor pool", "Spa & sauna", "Hammam", "Gym", "Ski room", "Cinema room"]
  }),
  build({
    title: "Chalet Mont d'Or",
    location: "Meg\xE8ve, France",
    price: "From \u20AC85,000 / week",
    guests: 10,
    bedrooms: 5,
    bathrooms: 5,
    size: 680,
    image: property_winter_1_default,
    alt: stay_chalet_2_default,
    alt2: property_winter_2_default,
    overview: "An understated Meg\xE8ve classic, old wood, generous fireplaces and a quiet position close to the village. Perfect for slow alpine weeks and family gatherings.",
    keyFeatures: ["Wood fireplace", "Sauna", "Ski room", "Boots heater", "Garden", "Parking space"]
  }),
  build({
    title: "Chalet Cervino",
    location: "Cortina d'Ampezzo, Italy",
    price: "From \u20AC70,000 / week",
    guests: 8,
    bedrooms: 4,
    bathrooms: 4,
    size: 540,
    image: stay_chalet_2_default,
    alt: property_winter_1_default,
    alt2: property_winter_2_default,
    overview: "Tucked into the Dolomites above Cortina, Chalet Cervino combines Italian craftsmanship with alpine ease. South-facing terraces capture the late afternoon sun.",
    keyFeatures: ["Wood fireplace", "Sauna", "Ski room", "Wine cellar", "Garden", "Parking space"]
  }),
  build({
    title: "Chalet Bergland",
    location: "St. Moritz, Switzerland",
    price: "From \u20AC110,000 / week",
    guests: 12,
    bedrooms: 6,
    bathrooms: 6,
    size: 900,
    image: property_winter_2_default,
    alt: property_winter_1_default,
    alt2: stay_chalet_2_default,
    overview: "Engadin views, vaulted ceilings and a private spa floor, Chalet Bergland is the discreet residence many guests return to year after year.",
    keyFeatures: ["Wood fireplace", "Indoor pool", "Spa & sauna", "Hammam", "Ski room", "Boots heater", "Wine cellar"]
  })
];
var BASE_APARTMENTS = [
  build({
    title: "Penthouse Altitude",
    location: "Courchevel 1850, France",
    price: "From \u20AC45,000 / week",
    guests: 8,
    bedrooms: 4,
    bathrooms: 4,
    size: 380,
    image: stay_apartment_1_default,
    alt: property_winter_1_default,
    alt2: stay_chalet_2_default,
    overview: "A duplex penthouse in the heart of Courchevel 1850, with sweeping piste views, a private wellness suite and direct access to the slopes via a dedicated ski concierge.",
    keyFeatures: ["Slope views", "Wood fireplace", "Sauna", "Ski locker", "Boots heater", "Parking space"]
  }),
  build({
    title: "R\xE9sidence Mont Blanc",
    location: "Meg\xE8ve, France",
    price: "From \u20AC28,000 / week",
    guests: 6,
    bedrooms: 3,
    bathrooms: 3,
    size: 240,
    image: property_winter_1_default,
    alt: stay_apartment_1_default,
    alt2: stay_chalet_2_default,
    overview: "An elegant village apartment minutes from the Place du Village, blending traditional savoyard finishes with refined contemporary comfort.",
    keyFeatures: ["Wood fireplace", "Ski locker", "Boots heater", "Parking space", "Concierge service"]
  }),
  build({
    title: "Suite Engadina",
    location: "St. Moritz, Switzerland",
    price: "From \u20AC35,000 / week",
    guests: 6,
    bedrooms: 3,
    bathrooms: 3,
    size: 290,
    image: stay_chalet_2_default,
    alt: stay_apartment_1_default,
    alt2: property_winter_2_default,
    overview: "A serene Engadin retreat overlooking the lake, with handcrafted timber details and a private wellness corner.",
    keyFeatures: ["Lake views", "Sauna", "Ski locker", "Boots heater", "Parking space"]
  }),
  build({
    title: "Penthouse Glacier",
    location: "Verbier, Switzerland",
    price: "From \u20AC40,000 / week",
    guests: 8,
    bedrooms: 4,
    bathrooms: 4,
    size: 350,
    image: stay_apartment_1_default,
    alt: stay_chalet_2_default,
    alt2: property_winter_1_default,
    overview: "A modern alpine penthouse with a private terrace facing the Combins, ideal for active groups looking for both energy and privacy.",
    keyFeatures: ["Mountain views", "Wood fireplace", "Sauna", "Ski locker", "Boots heater", "Parking space"]
  }),
  build({
    title: "Appartement Jardin Alpin",
    location: "Courchevel 1850, France",
    price: "From \u20AC32,000 / week",
    guests: 4,
    bedrooms: 2,
    bathrooms: 2,
    size: 185,
    image: stay_apartment_1_default,
    alt: property_winter_2_default,
    alt2: property_winter_1_default,
    overview: "A bright alpine apartment set above the Jardin Alpin piste, finished in pale stone and warm timber with private ski-in access and a sun-facing balcony.",
    keyFeatures: ["Ski-in / Ski-out", "Slope views", "Ski locker", "Boots heater", "Concierge service"]
  }),
  build({
    title: "R\xE9sidence Verbier Centre",
    location: "Verbier, Switzerland",
    price: "From \u20AC38,000 / week",
    guests: 6,
    bedrooms: 3,
    bathrooms: 3,
    size: 270,
    image: property_winter_2_default,
    alt: stay_apartment_1_default,
    alt2: stay_chalet_2_default,
    overview: "A spacious village apartment in the heart of Verbier, steps from the main gondola and the finest apr\xE8s-ski. Warm, contemporary interiors with a south-facing living room and open views of the Combins.",
    keyFeatures: ["Village location", "Mountain views", "Ski locker", "Boots heater", "Parking space"]
  }),
  build({
    title: "Suite Kirchmatten",
    location: "Zermatt, Switzerland",
    price: "From \u20AC30,000 / week",
    guests: 4,
    bedrooms: 2,
    bathrooms: 2,
    size: 200,
    image: stay_chalet_2_default,
    alt: property_winter_1_default,
    alt2: stay_apartment_1_default,
    overview: "A serene Zermatt apartment in the quiet Kirchmatten district, with filtered Matterhorn views and an unhurried pace that makes it ideal for those seeking calm alongside the mountain.",
    keyFeatures: ["Matterhorn views", "Sauna access", "Ski locker", "Boots heater", "Concierge service"]
  }),
  build({
    title: "Appartement Silvaplana",
    location: "St. Moritz, Switzerland",
    price: "From \u20AC22,000 / week",
    guests: 4,
    bedrooms: 2,
    bathrooms: 2,
    size: 170,
    image: property_winter_1_default,
    alt: stay_chalet_2_default,
    alt2: stay_apartment_1_default,
    overview: "A refined Engadin apartment in the lakeside village of Silvaplana, offering direct access to Corvatsch and a peaceful alternative to St. Moritz proper.",
    keyFeatures: ["Lake views", "Ski locker", "Boots heater", "Parking space", "Concierge service"]
  })
];
var BASE_VILLAS = [
  build({
    title: "Villa Aegea",
    location: "Mykonos, Greece",
    price: "From \u20AC85,000 / week",
    guests: 12,
    bedrooms: 6,
    bathrooms: 6,
    size: 720,
    image: stay_villa_summer_1_default,
    alt: property_summer_1_default,
    alt2: property_summer_2_default,
    overview: "Carved into a Mykonian hillside above the Aegean, Villa Aegea is a study in white-washed restraint. Long horizontal lines, polished stone and a 25-metre infinity pool framing endless sea views.",
    keyFeatures: ["Sea views", "Infinity pool", "Private chef", "Beach access", "Outdoor dining", "Garden", "Gym"]
  }),
  build({
    title: "Palazzo Mare",
    location: "Amalfi Coast, Italy",
    price: "From \u20AC110,000 / week",
    guests: 14,
    bedrooms: 7,
    bathrooms: 7,
    size: 950,
    image: property_summer_1_default,
    alt: stay_villa_summer_1_default,
    alt2: property_summer_2_default,
    overview: "A historic clifftop palazzo above Positano, restored with reverence for its frescoes and tilework, paired with discreet contemporary comforts.",
    keyFeatures: ["Sea views", "Infinity pool", "Private dock", "Outdoor dining", "Frescoed salons", "Garden", "Wine cellar"]
  }),
  build({
    title: "Casa Paradiso",
    location: "Ibiza, Spain",
    price: "From \u20AC75,000 / week",
    guests: 14,
    bedrooms: 7,
    bathrooms: 7,
    size: 800,
    image: property_summer_2_default,
    alt: property_summer_1_default,
    alt2: stay_villa_summer_1_default,
    overview: "A barefoot-luxury finca above San Josep, layered around mature olive trees, sun-bleached stone and a 30-metre pool, quiet, private, deeply Mediterranean.",
    keyFeatures: ["Sea views", "Infinity pool", "Outdoor cinema", "Private chef", "Garden", "Gym", "Yoga deck"]
  }),
  build({
    title: "Villa Azur",
    location: "Saint-Tropez, France",
    price: "From \u20AC130,000 / week",
    guests: 16,
    bedrooms: 8,
    bathrooms: 8,
    size: 1200,
    image: stay_villa_summer_1_default,
    alt: property_summer_1_default,
    alt2: property_summer_2_default,
    overview: "A walled estate minutes from Pampelonne with manicured gardens, a private tennis court and a serene pool pavilion. Built for entertaining, designed for privacy.",
    keyFeatures: ["Beach access", "Infinity pool", "Tennis court", "Outdoor dining", "Wine cellar", "Garden", "Gym"]
  }),
  build({
    title: "Villa Sardinia",
    location: "Costa Smeralda, Italy",
    price: "From \u20AC95,000 / week",
    guests: 12,
    bedrooms: 6,
    bathrooms: 6,
    size: 850,
    image: property_summer_1_default,
    alt: stay_villa_summer_1_default,
    alt2: property_summer_2_default,
    overview: "Granite, sea pine and turquoise water, a Costa Smeralda residence shaped by Sardinian craftsmanship and oriented around the cove below.",
    keyFeatures: ["Sea views", "Infinity pool", "Private dock", "Beach access", "Outdoor dining", "Garden"]
  }),
  build({
    title: "Casa Blanca",
    location: "Mallorca, Spain",
    price: "From \u20AC60,000 / week",
    guests: 12,
    bedrooms: 6,
    bathrooms: 6,
    size: 700,
    image: property_summer_2_default,
    alt: stay_villa_summer_1_default,
    alt2: property_summer_1_default,
    overview: "A serene island residence between Dei\xE0 and S\xF3ller, with terraced gardens, sea-stone terraces and a quiet pool overlooking the Tramuntana.",
    keyFeatures: ["Mountain & sea views", "Infinity pool", "Outdoor dining", "Garden", "Library", "Gym"]
  })
];
var CATALOG = {
  winter: { chalets: BASE_CHALETS, apartments: BASE_APARTMENTS },
  summer: { villas: BASE_VILLAS }
};
function findProperty(season, category, slug) {
  const base = CATALOG[season]?.[category] ?? [];
  const cleaned = slug.replace(/-(ii|iii)$/i, "");
  return base.find((p) => p.slug === cleaned);
}
function relatedProperties(season, category, currentSlug, n = 3) {
  const base = CATALOG[season]?.[category] ?? [];
  return base.filter((p) => p.slug !== currentSlug).slice(0, n);
}
function categoryLabel(category) {
  return category === "chalets" ? "Chalets" : category === "apartments" ? "Apartments" : "Villas";
}

function slugify2(s) {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}
// Hotels come from the Business Inventory guides (lib/inventory.ts).
var CATALOG2 = {
  winter: INVENTORY.hotels.winter as any[],
  summer: INVENTORY.hotels.summer as any[]
};
function findHotel(season, slug) {
  const cleaned = slug.replace(/-(ii|iii)$/i, "");
  return CATALOG2[season].find((h) => h.slug === cleaned);
}
function relatedHotels(season, currentSlug, n = 3) {
  const cleaned = currentSlug.replace(/-(ii|iii)$/i, "");
  return CATALOG2[season].filter((h) => h.slug !== cleaned).slice(0, n).map((h) => ({
    slug: h.slug,
    title: h.title,
    location: h.location,
    price: h.price ? `From ${h.price} / ${h.priceUnit}` : "Price on request",
    image: h.gallery.main
  }));
}

function slugify3(s) {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}
var RESTAURANT_FAQ = [
  { q: "Do you handle the reservation directly?", a: "Yes, our concierge secures your table, communicates dietary needs and confirms timing personally with the venue." },
  { q: "Can dietary preferences be accommodated?", a: "All requests (vegetarian, vegan, allergies) are passed to the chef ahead of your arrival." },
  { q: "Is there a dress code?", a: "Smart-casual is the standard. Black tie or formal attire is required only for select tasting events; we will advise in advance." },
  { q: "Can transfers be arranged?", a: "Yes, private car or chauffeur can be arranged door-to-door alongside your reservation." }
];
var ACTIVITY_FAQ = [
  { q: "How long does the experience last?", a: "Typical sessions run 2 to 4 hours, with bespoke half-day or full-day formats on request." },
  { q: "What is the level of difficulty?", a: "All experiences are tailored to your group's level. Briefings and equipment are provided." },
  { q: "Is equipment included?", a: "Yes, all technical equipment, instruction and safety gear are included unless stated otherwise." },
  { q: "Can children join?", a: "Most activities are family-friendly. Age and skill recommendations are confirmed before booking." }
];
var EVENT_FAQ = [
  { q: "What does the access include?", a: "Curated tickets, hospitality, transfers and concierge presence throughout the event." },
  { q: "Are private suites or boxes available?", a: "Yes, for select events we secure private boxes, terraces or yacht moorings." },
  { q: "How early should I book?", a: "Marquee events sell out months ahead, early enquiry is strongly recommended." },
  { q: "Can dining be arranged around the event?", a: "Of course, we curate full evenings including pre-event dinner and after-parties." }
];
function makeActivity(p) {
  return {
    slug: slugify3(p.title),
    kind: "activities",
    season: p.season,
    title: p.title,
    location: p.location,
    image: p.image,
    gallery: p.gallery,
    overview: p.overview,
    offers: p.offers,
    faqs: ACTIVITY_FAQ,
    price: p.price
  };
}
var winterActivities = [
  makeActivity({
    title: "Dog Sledding",
    location: "Courchevel, France",
    season: "winter",
    price: "On request",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1796120169/even/activities/winter/dog-sledding-courchevel/01.webp",
    gallery: ["https://res.cloudinary.com/ahi26wg0/image/upload/v1796120169/even/activities/winter/dog-sledding-courchevel/01.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120170/even/activities/winter/dog-sledding-courchevel/02.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120171/even/activities/winter/dog-sledding-courchevel/03.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120172/even/activities/winter/dog-sledding-courchevel/04.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120174/even/activities/winter/dog-sledding-courchevel/05.webp"],
    overview: "A guided husky sled ride through the snow-covered forests around Courchevel, with time to meet the dogs and their musher.",
    offers: ["Outdoor","Family Friendly","Snow","Guided"]
  }),
  makeActivity({
    title: "Hot Air Balloon Flight",
    location: "Courchevel, France",
    season: "winter",
    price: "On request",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1796120175/even/activities/winter/hot-air-balloon-courchevel/01.webp",
    gallery: ["https://res.cloudinary.com/ahi26wg0/image/upload/v1796120175/even/activities/winter/hot-air-balloon-courchevel/01.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120177/even/activities/winter/hot-air-balloon-courchevel/02.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120178/even/activities/winter/hot-air-balloon-courchevel/03.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120179/even/activities/winter/hot-air-balloon-courchevel/04.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120181/even/activities/winter/hot-air-balloon-courchevel/05.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120182/even/activities/winter/hot-air-balloon-courchevel/06.webp"],
    overview: "A private hot air balloon flight over the Trois Vallées, drifting above snow-covered peaks and valleys in the quiet of the morning.",
    offers: ["Outdoor","Panoramic Flight","For Couples","Private"]
  }),
  makeActivity({
    title: "Tandem Paragliding",
    location: "Courchevel, France",
    season: "winter",
    price: "On request",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1796120184/even/activities/winter/paragliding-courchevel/01.webp",
    gallery: ["https://res.cloudinary.com/ahi26wg0/image/upload/v1796120184/even/activities/winter/paragliding-courchevel/01.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120186/even/activities/winter/paragliding-courchevel/02.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120187/even/activities/winter/paragliding-courchevel/03.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120188/even/activities/winter/paragliding-courchevel/04.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120189/even/activities/winter/paragliding-courchevel/05.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120190/even/activities/winter/paragliding-courchevel/06.webp"],
    overview: "A tandem paragliding flight with a certified pilot, taking off from the slopes above Courchevel for a panoramic glide over the resort.",
    offers: ["Outdoor","Tandem Flight","Certified Pilot","No Experience Needed"]
  }),
  makeActivity({
    title: "Snowmobile Ride",
    location: "Courchevel, France",
    season: "winter",
    price: "On request",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1796120192/even/activities/winter/snowmobile-courchevel/01.webp",
    gallery: ["https://res.cloudinary.com/ahi26wg0/image/upload/v1796120192/even/activities/winter/snowmobile-courchevel/01.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120193/even/activities/winter/snowmobile-courchevel/02.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120195/even/activities/winter/snowmobile-courchevel/03.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120196/even/activities/winter/snowmobile-courchevel/04.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120197/even/activities/winter/snowmobile-courchevel/05.webp"],
    overview: "An evening snowmobile outing on marked trails above Courchevel, led by an instructor once the slopes have closed.",
    offers: ["Outdoor","Guided","Snow","Evening"]
  }),
  makeActivity({
    title: "Tobogganing",
    location: "Courchevel, France",
    season: "winter",
    price: "On request",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1796120197/even/activities/winter/tobogganing-courchevel/01.webp",
    gallery: ["https://res.cloudinary.com/ahi26wg0/image/upload/v1796120197/even/activities/winter/tobogganing-courchevel/01.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120198/even/activities/winter/tobogganing-courchevel/02.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120199/even/activities/winter/tobogganing-courchevel/03.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120201/even/activities/winter/tobogganing-courchevel/04.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120202/even/activities/winter/tobogganing-courchevel/05.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120203/even/activities/winter/tobogganing-courchevel/06.webp"],
    overview: "An evening on the toboggan run, a light-hearted descent through the forest that suits families and groups alike.",
    offers: ["Outdoor","Family Friendly","Fun","Snow"]
  }),
  makeActivity({
    title: "Zip Line",
    location: "Courchevel, France",
    season: "winter",
    price: "On request",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1796120204/even/activities/winter/zip-line-courchevel/01.webp",
    gallery: ["https://res.cloudinary.com/ahi26wg0/image/upload/v1796120204/even/activities/winter/zip-line-courchevel/01.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120205/even/activities/winter/zip-line-courchevel/02.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120206/even/activities/winter/zip-line-courchevel/03.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120207/even/activities/winter/zip-line-courchevel/04.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120208/even/activities/winter/zip-line-courchevel/05.webp"],
    overview: "A high-speed zip line ride above the slopes, with sweeping views across the Trois Vallées.",
    offers: ["Outdoor","Fun","Mountain Views","Thrill"]
  }),
  makeActivity({
    title: "First Tracks & Sunrise Skiing – SunRisa",
    location: "Dolomites, Italy",
    season: "winter",
    price: "On request",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1796120209/even/activities/winter/first-tracks-sunrise-skiing-sunrisa-dolomites/01.webp",
    gallery: ["https://res.cloudinary.com/ahi26wg0/image/upload/v1796120209/even/activities/winter/first-tracks-sunrise-skiing-sunrisa-dolomites/01.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120210/even/activities/winter/first-tracks-sunrise-skiing-sunrisa-dolomites/02.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120211/even/activities/winter/first-tracks-sunrise-skiing-sunrisa-dolomites/03.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120212/even/activities/winter/first-tracks-sunrise-skiing-sunrisa-dolomites/04.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120213/even/activities/winter/first-tracks-sunrise-skiing-sunrisa-dolomites/05.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120214/even/activities/winter/first-tracks-sunrise-skiing-sunrisa-dolomites/06.webp"],
    overview: "Ride the lifts before opening to watch the sunrise over the Dolomites, then carve first tracks on freshly groomed pistes before anyone else.",
    offers: ["Outdoor","Ski","Sunrise","Early Access"]
  }),
  makeActivity({
    title: "Heliskiing Experience – Cortina 360",
    location: "Dolomites, Italy",
    season: "winter",
    price: "On request",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1796120215/even/activities/winter/heliskiing-experience-cortina-360-dolomites/01.webp",
    gallery: ["https://res.cloudinary.com/ahi26wg0/image/upload/v1796120215/even/activities/winter/heliskiing-experience-cortina-360-dolomites/01.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120216/even/activities/winter/heliskiing-experience-cortina-360-dolomites/02.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120216/even/activities/winter/heliskiing-experience-cortina-360-dolomites/03.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120217/even/activities/winter/heliskiing-experience-cortina-360-dolomites/04.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120218/even/activities/winter/heliskiing-experience-cortina-360-dolomites/05.webp"],
    overview: "A heliskiing day above Cortina d'Ampezzo with a certified mountain guide, reaching descents beyond the lift system.",
    offers: ["Outdoor","Heliskiing","Certified Guide","Off-Piste"]
  }),
  makeActivity({
    title: "Lagazuoi Hidden Valley Ski Run",
    location: "Dolomites, Italy",
    season: "winter",
    price: "On request",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1796120219/even/activities/winter/lagazuoi-hidden-valley-ski-experience-dolomites/01.webp",
    gallery: ["https://res.cloudinary.com/ahi26wg0/image/upload/v1796120219/even/activities/winter/lagazuoi-hidden-valley-ski-experience-dolomites/01.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120220/even/activities/winter/lagazuoi-hidden-valley-ski-experience-dolomites/02.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120221/even/activities/winter/lagazuoi-hidden-valley-ski-experience-dolomites/03.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120223/even/activities/winter/lagazuoi-hidden-valley-ski-experience-dolomites/04.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120224/even/activities/winter/lagazuoi-hidden-valley-ski-experience-dolomites/05.webp"],
    overview: "The Hidden Valley run from the Lagazuoi summit, one of the Dolomites' most scenic descents, finishing with a horse-drawn tow back to the lifts.",
    offers: ["Outdoor","Ski","Scenic Run","Guided"]
  }),
  makeActivity({
    title: "Private Helicopter Flight over the Dolomites",
    location: "Dolomites, Italy",
    season: "winter",
    price: "On request",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1796120226/even/activities/winter/private-helicopter-scenic-flight-over-the-dolomites-dolomites/01.webp",
    gallery: ["https://res.cloudinary.com/ahi26wg0/image/upload/v1796120226/even/activities/winter/private-helicopter-scenic-flight-over-the-dolomites-dolomites/01.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120227/even/activities/winter/private-helicopter-scenic-flight-over-the-dolomites-dolomites/02.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120228/even/activities/winter/private-helicopter-scenic-flight-over-the-dolomites-dolomites/03.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120229/even/activities/winter/private-helicopter-scenic-flight-over-the-dolomites-dolomites/04.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120230/even/activities/winter/private-helicopter-scenic-flight-over-the-dolomites-dolomites/05.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120232/even/activities/winter/private-helicopter-scenic-flight-over-the-dolomites-dolomites/06.webp"],
    overview: "A private helicopter flight over the UNESCO-listed peaks of the Dolomites, from the Tofane to the Sella massif.",
    offers: ["Outdoor","Helicopter","Private","Panoramic Flight"]
  }),
  makeActivity({
    title: "Private Horse-Drawn Sleigh Ride – Dolomites",
    location: "Dolomites, Italy",
    season: "winter",
    price: "On request",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1796120233/even/activities/winter/private-horse-drawn-sleigh-ride-dolomites/01.webp",
    gallery: ["https://res.cloudinary.com/ahi26wg0/image/upload/v1796120233/even/activities/winter/private-horse-drawn-sleigh-ride-dolomites/01.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120234/even/activities/winter/private-horse-drawn-sleigh-ride-dolomites/02.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120236/even/activities/winter/private-horse-drawn-sleigh-ride-dolomites/03.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120239/even/activities/winter/private-horse-drawn-sleigh-ride-dolomites/04.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120239/even/activities/winter/private-horse-drawn-sleigh-ride-dolomites/05.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120240/even/activities/winter/private-horse-drawn-sleigh-ride-dolomites/06.webp"],
    overview: "A private horse-drawn sleigh ride through snow-covered valleys, wrapped in blankets at an unhurried pace.",
    offers: ["Outdoor","Family Friendly","For Couples","Private"]
  }),
  makeActivity({
    title: "Private Ice Climbing – Guide Alpine Cortina",
    location: "Dolomites, Italy",
    season: "winter",
    price: "On request",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1796120241/even/activities/winter/private-ice-climbing-experience-guide-alpine-cortina-dolomites/01.webp",
    gallery: ["https://res.cloudinary.com/ahi26wg0/image/upload/v1796120241/even/activities/winter/private-ice-climbing-experience-guide-alpine-cortina-dolomites/01.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120242/even/activities/winter/private-ice-climbing-experience-guide-alpine-cortina-dolomites/02.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120243/even/activities/winter/private-ice-climbing-experience-guide-alpine-cortina-dolomites/03.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120244/even/activities/winter/private-ice-climbing-experience-guide-alpine-cortina-dolomites/04.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120245/even/activities/winter/private-ice-climbing-experience-guide-alpine-cortina-dolomites/05.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120246/even/activities/winter/private-ice-climbing-experience-guide-alpine-cortina-dolomites/06.webp"],
    overview: "A private ice climbing session on frozen waterfalls with a Cortina mountain guide, with all technical equipment provided.",
    offers: ["Outdoor","Climbing","Certified Guide","Equipment Included"]
  }),
  makeActivity({
    title: "Private Sellaronda Ski Tour",
    location: "Dolomites, Italy",
    season: "winter",
    price: "On request",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1796120247/even/activities/winter/private-sellaronda-ski-tour-dolomites/01.webp",
    gallery: ["https://res.cloudinary.com/ahi26wg0/image/upload/v1796120247/even/activities/winter/private-sellaronda-ski-tour-dolomites/01.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120248/even/activities/winter/private-sellaronda-ski-tour-dolomites/02.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120249/even/activities/winter/private-sellaronda-ski-tour-dolomites/03.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120250/even/activities/winter/private-sellaronda-ski-tour-dolomites/04.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120251/even/activities/winter/private-sellaronda-ski-tour-dolomites/05.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120251/even/activities/winter/private-sellaronda-ski-tour-dolomites/06.webp"],
    overview: "A private guided tour of the Sellaronda, the ski circuit linking four Dolomite valleys around the Sella massif.",
    offers: ["Outdoor","Ski","Private Guide","Full Day"]
  }),
  makeActivity({
    title: "Snowmobile Experience",
    location: "Dolomites, Italy",
    season: "winter",
    price: "On request",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1796120252/even/activities/winter/snowmobile-experience-dolomites/01.webp",
    gallery: ["https://res.cloudinary.com/ahi26wg0/image/upload/v1796120252/even/activities/winter/snowmobile-experience-dolomites/01.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120254/even/activities/winter/snowmobile-experience-dolomites/02.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120254/even/activities/winter/snowmobile-experience-dolomites/03.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120255/even/activities/winter/snowmobile-experience-dolomites/04.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120256/even/activities/winter/snowmobile-experience-dolomites/05.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120256/even/activities/winter/snowmobile-experience-dolomites/06.webp"],
    overview: "A guided snowmobile ride across the snowfields of the Dolomites, suited to first-timers and confident riders alike.",
    offers: ["Outdoor","Guided","Snow","Fun"]
  }),
  makeActivity({
    title: "Tandem Paragliding Flight – Fly2",
    location: "Dolomites, Italy",
    season: "winter",
    price: "On request",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1796120258/even/activities/winter/tandem-paragliding-flight-fly2-dolomites/01.webp",
    gallery: ["https://res.cloudinary.com/ahi26wg0/image/upload/v1796120258/even/activities/winter/tandem-paragliding-flight-fly2-dolomites/01.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120260/even/activities/winter/tandem-paragliding-flight-fly2-dolomites/02.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120261/even/activities/winter/tandem-paragliding-flight-fly2-dolomites/03.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120263/even/activities/winter/tandem-paragliding-flight-fly2-dolomites/04.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120263/even/activities/winter/tandem-paragliding-flight-fly2-dolomites/05.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120264/even/activities/winter/tandem-paragliding-flight-fly2-dolomites/06.webp"],
    overview: "A tandem paragliding flight with Fly2's certified pilots, gliding over the ski slopes and peaks of the Dolomites.",
    offers: ["Outdoor","Tandem Flight","Certified Pilot","No Experience Needed"]
  }),
  makeActivity({
    title: "Tobogganing at Piz Sorega",
    location: "Dolomites, Italy",
    season: "winter",
    price: "On request",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1796120266/even/activities/winter/tobogganing-experience-piz-sorega-dolomites/01.webp",
    gallery: ["https://res.cloudinary.com/ahi26wg0/image/upload/v1796120266/even/activities/winter/tobogganing-experience-piz-sorega-dolomites/01.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120267/even/activities/winter/tobogganing-experience-piz-sorega-dolomites/02.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120269/even/activities/winter/tobogganing-experience-piz-sorega-dolomites/03.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120270/even/activities/winter/tobogganing-experience-piz-sorega-dolomites/04.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120270/even/activities/winter/tobogganing-experience-piz-sorega-dolomites/05.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120272/even/activities/winter/tobogganing-experience-piz-sorega-dolomites/06.webp"],
    overview: "A toboggan descent from Piz Sorega in Alta Badia, an easy and fun outing for families and groups.",
    offers: ["Outdoor","Family Friendly","Fun","Snow"]
  }),
  makeActivity({
    title: "Dog Sledding at Glacier 3000",
    location: "Gstaad, Switzerland",
    season: "winter",
    price: "On request",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1796120273/even/activities/winter/dog-sledding-at-glacier-3000-gstaad/01.webp",
    gallery: ["https://res.cloudinary.com/ahi26wg0/image/upload/v1796120273/even/activities/winter/dog-sledding-at-glacier-3000-gstaad/01.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120274/even/activities/winter/dog-sledding-at-glacier-3000-gstaad/02.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120275/even/activities/winter/dog-sledding-at-glacier-3000-gstaad/03.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120276/even/activities/winter/dog-sledding-at-glacier-3000-gstaad/04.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120277/even/activities/winter/dog-sledding-at-glacier-3000-gstaad/05.webp"],
    overview: "A husky sled ride on the high plateau of Glacier 3000, surrounded by the peaks of the Bernese and Vaud Alps.",
    offers: ["Outdoor","Glacier","Family Friendly","Guided"]
  }),
  makeActivity({
    title: "Fondueland – Fondue Backpack",
    location: "Gstaad, Switzerland",
    season: "winter",
    price: "On request",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1796120278/even/activities/winter/fondueland-fondue-backpack-gstaad/01.webp",
    gallery: ["https://res.cloudinary.com/ahi26wg0/image/upload/v1796120278/even/activities/winter/fondueland-fondue-backpack-gstaad/01.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120279/even/activities/winter/fondueland-fondue-backpack-gstaad/02.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120279/even/activities/winter/fondueland-fondue-backpack-gstaad/03.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120280/even/activities/winter/fondueland-fondue-backpack-gstaad/04.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120281/even/activities/winter/fondueland-fondue-backpack-gstaad/05.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120282/even/activities/winter/fondueland-fondue-backpack-gstaad/06.webp"],
    overview: "Collect a backpack with everything for a cheese fondue and enjoy it at one of the oversized fondue pots set in the landscape around Gstaad.",
    offers: ["Outdoor","Gourmet","Family Friendly","Self-Guided"]
  }),
  makeActivity({
    title: "Heliskiing",
    location: "Gstaad, Switzerland",
    season: "winter",
    price: "On request",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1796120283/even/activities/winter/heliskiing-gstaad/01.webp",
    gallery: ["https://res.cloudinary.com/ahi26wg0/image/upload/v1796120283/even/activities/winter/heliskiing-gstaad/01.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120284/even/activities/winter/heliskiing-gstaad/02.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120285/even/activities/winter/heliskiing-gstaad/03.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120286/even/activities/winter/heliskiing-gstaad/04.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120287/even/activities/winter/heliskiing-gstaad/05.webp"],
    overview: "A heliskiing day in the Bernese Alps with a certified mountain guide, flying to untracked descents above Gstaad.",
    offers: ["Outdoor","Heliskiing","Certified Guide","Off-Piste"]
  }),
  makeActivity({
    title: "Peak Walk & Glacier Walk – Glacier 3000",
    location: "Gstaad, Switzerland",
    season: "winter",
    price: "On request",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1796120289/even/activities/winter/peak-walk-glacier-walk-glacier-3000-gstaad/01.webp",
    gallery: ["https://res.cloudinary.com/ahi26wg0/image/upload/v1796120289/even/activities/winter/peak-walk-glacier-walk-glacier-3000-gstaad/01.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120291/even/activities/winter/peak-walk-glacier-walk-glacier-3000-gstaad/02.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120292/even/activities/winter/peak-walk-glacier-walk-glacier-3000-gstaad/03.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120294/even/activities/winter/peak-walk-glacier-walk-glacier-3000-gstaad/04.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120295/even/activities/winter/peak-walk-glacier-walk-glacier-3000-gstaad/05.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120297/even/activities/winter/peak-walk-glacier-walk-glacier-3000-gstaad/06.webp"],
    overview: "Cross the Peak Walk, the suspension bridge linking two summits at Glacier 3000, then walk out across the glacier itself.",
    offers: ["Outdoor","Glacier","Panoramic Views","Family Friendly"]
  }),
  makeActivity({
    title: "Private Helicopter Flight over Gstaad",
    location: "Gstaad, Switzerland",
    season: "winter",
    price: "On request",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1796120298/even/activities/winter/private-helicopter-scenic-flight-gstaad/01.webp",
    gallery: ["https://res.cloudinary.com/ahi26wg0/image/upload/v1796120298/even/activities/winter/private-helicopter-scenic-flight-gstaad/01.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120298/even/activities/winter/private-helicopter-scenic-flight-gstaad/02.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120299/even/activities/winter/private-helicopter-scenic-flight-gstaad/03.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120300/even/activities/winter/private-helicopter-scenic-flight-gstaad/04.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120301/even/activities/winter/private-helicopter-scenic-flight-gstaad/05.webp"],
    overview: "A private helicopter flight over Gstaad and the Bernese Alps, with views towards the Eiger, Mönch and Jungfrau.",
    offers: ["Outdoor","Helicopter","Private","Panoramic Flight"]
  }),
  makeActivity({
    title: "Private Horse-Drawn Sleigh Ride – Gstaad",
    location: "Gstaad, Switzerland",
    season: "winter",
    price: "On request",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1796120302/even/activities/winter/private-horse-drawn-sleigh-ride-gstaad/01.webp",
    gallery: ["https://res.cloudinary.com/ahi26wg0/image/upload/v1796120302/even/activities/winter/private-horse-drawn-sleigh-ride-gstaad/01.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120303/even/activities/winter/private-horse-drawn-sleigh-ride-gstaad/02.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120304/even/activities/winter/private-horse-drawn-sleigh-ride-gstaad/03.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120305/even/activities/winter/private-horse-drawn-sleigh-ride-gstaad/04.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120306/even/activities/winter/private-horse-drawn-sleigh-ride-gstaad/05.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120307/even/activities/winter/private-horse-drawn-sleigh-ride-gstaad/06.webp"],
    overview: "A private horse-drawn sleigh ride through snow-covered valleys, wrapped in blankets at an unhurried pace.",
    offers: ["Outdoor","Family Friendly","For Couples","Private"]
  }),
  makeActivity({
    title: "Private Hot Air Balloon Flight",
    location: "Gstaad, Switzerland",
    season: "winter",
    price: "On request",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1796120307/even/activities/winter/private-hot-air-balloon-flight-gstaad/01.webp",
    gallery: ["https://res.cloudinary.com/ahi26wg0/image/upload/v1796120307/even/activities/winter/private-hot-air-balloon-flight-gstaad/01.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120308/even/activities/winter/private-hot-air-balloon-flight-gstaad/02.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120309/even/activities/winter/private-hot-air-balloon-flight-gstaad/03.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120310/even/activities/winter/private-hot-air-balloon-flight-gstaad/04.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120310/even/activities/winter/private-hot-air-balloon-flight-gstaad/05.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120311/even/activities/winter/private-hot-air-balloon-flight-gstaad/06.webp"],
    overview: "A private hot air balloon flight over the Saanenland, home of the Château-d'Œx balloon tradition, above snow-covered valleys.",
    offers: ["Outdoor","Panoramic Flight","For Couples","Private"]
  }),
  makeActivity({
    title: "Tandem Paragliding Flight",
    location: "Gstaad, Switzerland",
    season: "winter",
    price: "On request",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1796120312/even/activities/winter/tandem-paragliding-flight-gstaad/01.webp",
    gallery: ["https://res.cloudinary.com/ahi26wg0/image/upload/v1796120312/even/activities/winter/tandem-paragliding-flight-gstaad/01.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120313/even/activities/winter/tandem-paragliding-flight-gstaad/02.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120315/even/activities/winter/tandem-paragliding-flight-gstaad/03.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120316/even/activities/winter/tandem-paragliding-flight-gstaad/04.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120317/even/activities/winter/tandem-paragliding-flight-gstaad/05.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120319/even/activities/winter/tandem-paragliding-flight-gstaad/06.webp"],
    overview: "A tandem paragliding flight with a certified pilot above Gstaad, with sweeping views over the Saanenland.",
    offers: ["Outdoor","Tandem Flight","Certified Pilot","No Experience Needed"]
  }),
  makeActivity({
    title: "Bernina Express",
    location: "St. Moritz, Switzerland",
    season: "winter",
    price: "On request",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1796120319/even/activities/winter/bernina-express-st-moritz/01.webp",
    gallery: ["https://res.cloudinary.com/ahi26wg0/image/upload/v1796120319/even/activities/winter/bernina-express-st-moritz/01.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120320/even/activities/winter/bernina-express-st-moritz/02.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120321/even/activities/winter/bernina-express-st-moritz/03.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120322/even/activities/winter/bernina-express-st-moritz/04.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120323/even/activities/winter/bernina-express-st-moritz/05.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120323/even/activities/winter/bernina-express-st-moritz/06.webp"],
    overview: "A journey on the UNESCO-listed Bernina line from St. Moritz across the Alps towards Italy, past glaciers and spiral viaducts.",
    offers: ["Cultural","Scenic Rail","Family Friendly","Day Trip"]
  }),
  makeActivity({
    title: "Corvatsch Snow Night",
    location: "St. Moritz, Switzerland",
    season: "winter",
    price: "On request",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1796120325/even/activities/winter/corvatsch-snow-night-every-friday-st-moritz/01.webp",
    gallery: ["https://res.cloudinary.com/ahi26wg0/image/upload/v1796120325/even/activities/winter/corvatsch-snow-night-every-friday-st-moritz/01.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120325/even/activities/winter/corvatsch-snow-night-every-friday-st-moritz/02.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120326/even/activities/winter/corvatsch-snow-night-every-friday-st-moritz/03.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120327/even/activities/winter/corvatsch-snow-night-every-friday-st-moritz/04.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120327/even/activities/winter/corvatsch-snow-night-every-friday-st-moritz/05.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120328/even/activities/winter/corvatsch-snow-night-every-friday-st-moritz/06.webp"],
    overview: "Every Friday the Corvatsch opens Switzerland's longest floodlit piste, followed by dinner and après-ski at the mountain station.",
    offers: ["Outdoor","Night Skiing","Fun","Every Friday"]
  }),
  makeActivity({
    title: "Cresta Run Experience",
    location: "St. Moritz, Switzerland",
    season: "winter",
    price: "On request",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1796120329/even/activities/winter/cresta-run-experience-st-moritz/01.webp",
    gallery: ["https://res.cloudinary.com/ahi26wg0/image/upload/v1796120329/even/activities/winter/cresta-run-experience-st-moritz/01.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120331/even/activities/winter/cresta-run-experience-st-moritz/02.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120332/even/activities/winter/cresta-run-experience-st-moritz/03.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120333/even/activities/winter/cresta-run-experience-st-moritz/04.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120333/even/activities/winter/cresta-run-experience-st-moritz/05.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120334/even/activities/winter/cresta-run-experience-st-moritz/06.webp"],
    overview: "Ride the legendary Cresta Run, the natural ice toboggan track that has defined St. Moritz winters since 1885.",
    offers: ["Outdoor","Historic","Thrill","Ice Track"]
  }),
  makeActivity({
    title: "Helicopter Flight over the Engadin & Bernina",
    location: "St. Moritz, Switzerland",
    season: "winter",
    price: "On request",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1796120335/even/activities/winter/helicopter-flight-over-the-engadin-bernina-st-moritz/01.webp",
    gallery: ["https://res.cloudinary.com/ahi26wg0/image/upload/v1796120335/even/activities/winter/helicopter-flight-over-the-engadin-bernina-st-moritz/01.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120336/even/activities/winter/helicopter-flight-over-the-engadin-bernina-st-moritz/02.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120337/even/activities/winter/helicopter-flight-over-the-engadin-bernina-st-moritz/03.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120337/even/activities/winter/helicopter-flight-over-the-engadin-bernina-st-moritz/04.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120338/even/activities/winter/helicopter-flight-over-the-engadin-bernina-st-moritz/05.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120340/even/activities/winter/helicopter-flight-over-the-engadin-bernina-st-moritz/06.webp"],
    overview: "A private helicopter flight over the Engadin lakes and the glaciers of the Bernina range.",
    offers: ["Outdoor","Helicopter","Private","Panoramic Flight"]
  }),
  makeActivity({
    title: "Heliskiing in the Engadin",
    location: "St. Moritz, Switzerland",
    season: "winter",
    price: "On request",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1796120341/even/activities/winter/heliskiing-in-engadin-st-moritz/01.webp",
    gallery: ["https://res.cloudinary.com/ahi26wg0/image/upload/v1796120341/even/activities/winter/heliskiing-in-engadin-st-moritz/01.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120342/even/activities/winter/heliskiing-in-engadin-st-moritz/02.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120342/even/activities/winter/heliskiing-in-engadin-st-moritz/03.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120343/even/activities/winter/heliskiing-in-engadin-st-moritz/04.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120344/even/activities/winter/heliskiing-in-engadin-st-moritz/05.webp"],
    overview: "A heliskiing day in the Engadin with a certified mountain guide, reaching untracked descents above St. Moritz.",
    offers: ["Outdoor","Heliskiing","Certified Guide","Off-Piste"]
  }),
  makeActivity({
    title: "Horse-Drawn Sleigh to Val Roseg",
    location: "St. Moritz, Switzerland",
    season: "winter",
    price: "On request",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1796120345/even/activities/winter/horse-drawn-carriage-to-val-roseg-st-moritz/01.webp",
    gallery: ["https://res.cloudinary.com/ahi26wg0/image/upload/v1796120345/even/activities/winter/horse-drawn-carriage-to-val-roseg-st-moritz/01.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120345/even/activities/winter/horse-drawn-carriage-to-val-roseg-st-moritz/02.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120346/even/activities/winter/horse-drawn-carriage-to-val-roseg-st-moritz/03.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120347/even/activities/winter/horse-drawn-carriage-to-val-roseg-st-moritz/04.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120348/even/activities/winter/horse-drawn-carriage-to-val-roseg-st-moritz/05.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120348/even/activities/winter/horse-drawn-carriage-to-val-roseg-st-moritz/06.webp"],
    overview: "A horse-drawn ride from Pontresina into the car-free Val Roseg, ending at the hotel restaurant at the foot of the glacier.",
    offers: ["Outdoor","Family Friendly","For Couples","Scenic"]
  }),
  makeActivity({
    title: "Olympia Bob Run – Bobsleigh",
    location: "St. Moritz, Switzerland",
    season: "winter",
    price: "On request",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1796120349/even/activities/winter/olympia-bob-run-bobsleigh-experience-st-moritz/01.webp",
    gallery: ["https://res.cloudinary.com/ahi26wg0/image/upload/v1796120349/even/activities/winter/olympia-bob-run-bobsleigh-experience-st-moritz/01.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120350/even/activities/winter/olympia-bob-run-bobsleigh-experience-st-moritz/02.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120351/even/activities/winter/olympia-bob-run-bobsleigh-experience-st-moritz/03.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120351/even/activities/winter/olympia-bob-run-bobsleigh-experience-st-moritz/04.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120352/even/activities/winter/olympia-bob-run-bobsleigh-experience-st-moritz/05.webp","https://res.cloudinary.com/ahi26wg0/image/upload/v1796120352/even/activities/winter/olympia-bob-run-bobsleigh-experience-st-moritz/06.webp"],
    overview: "A guest ride in a four-man bobsleigh on the Olympia Bob Run, the world's oldest natural ice bob track, with an experienced pilot at the front.",
    offers: ["Outdoor","Historic","Thrill","Ice Track"]
  })
];
var summerActivities = [
  makeActivity({
    title: "Private Yacht Charter",
    location: "Mediterranean",
    season: "summer",
    price: "From \u20AC12,000",
    image: exp_yacht_default,
    gallery: [exp_yacht_default, exp_restaurant_summer_default, exp_f1_monaco_default, exp_yacht_default, exp_restaurant_summer_default, exp_f1_monaco_default],
    overview: "Hand-picked yachts with a full crew, from sleek day-cruisers along the C\xF4te d'Azur to long-range superyachts crossing the Cyclades.",
    offers: ["Full Crew", "Day & Multi-Day", "Tender & Toys", "Private Chef"]
  }),
  makeActivity({
    title: "Scuba & Free Diving",
    location: "Sardinia, Croatia",
    season: "summer",
    price: "From \u20AC450",
    image: exp_yacht_default,
    gallery: [exp_yacht_default, exp_restaurant_summer_default, exp_f1_monaco_default, exp_yacht_default, exp_restaurant_summer_default, exp_f1_monaco_default],
    overview: "Guided dives in the clearest water of the Mediterranean, secluded coves, marine reserves and certified instructors for all levels.",
    offers: ["Certified Instruction", "All Levels", "Private Boat", "Equipment Included"]
  }),
  makeActivity({
    title: "Wellness Retreat",
    location: "Multiple locations",
    season: "summer",
    price: "From \u20AC390",
    image: exp_yacht_default,
    gallery: [exp_yacht_default, exp_restaurant_summer_default, exp_f1_monaco_default, exp_yacht_default, exp_restaurant_summer_default, exp_f1_monaco_default],
    overview: "Private yoga, breathwork and signature treatments at coastal sanctuaries, quiet mornings, intentional afternoons.",
    offers: ["Private Yoga", "Breathwork", "Signature Treatments", "Coastal Setting"]
  }),
  makeActivity({
    title: "Helicopter Coastal Tour",
    location: "C\u00F4te d'Azur",
    season: "summer",
    price: "From \u20AC2,400",
    image: exp_yacht_default,
    gallery: [exp_yacht_default, exp_restaurant_summer_default, exp_f1_monaco_default, exp_yacht_default, exp_restaurant_summer_default, exp_f1_monaco_default],
    overview: "A private flight along the Riviera coastline, Antibes, the Est\u00E9rel and the calanques, with an optional lunch landing.",
    offers: ["Private Charter", "Coastal Route", "Lunch Landing", "Photographer Option"]
  }),
  makeActivity({
    title: "Private Island Picnic",
    location: "Cyclades, Greece",
    season: "summer",
    price: "From \u20AC1,800",
    image: exp_yacht_default,
    gallery: [exp_yacht_default, exp_restaurant_summer_default, exp_f1_monaco_default, exp_yacht_default, exp_restaurant_summer_default, exp_f1_monaco_default],
    overview: "A tender, a chef and an uninhabited cove, lunch laid out on the sand and the day entirely your own.",
    offers: ["Private Cove", "Chef Service", "Tender Transfer", "Snorkelling Kit"]
  }),
  makeActivity({
    title: "Sunset Sailing",
    location: "Balearics, Spain",
    season: "summer",
    price: "From \u20AC1,200",
    image: exp_yacht_default,
    gallery: [exp_yacht_default, exp_restaurant_summer_default, exp_f1_monaco_default, exp_yacht_default, exp_restaurant_summer_default, exp_f1_monaco_default],
    overview: "A classic sailing yacht for the golden hours, with a light dinner served under sail as the coast falls away.",
    offers: ["Classic Yacht", "Golden Hour", "Dinner Under Sail", "Full Crew"]
  }),
  makeActivity({
    title: "Vineyard & Cellar Day",
    location: "Provence, France",
    season: "summer",
    price: "From \u20AC680",
    image: exp_yacht_default,
    gallery: [exp_yacht_default, exp_restaurant_summer_default, exp_f1_monaco_default, exp_yacht_default, exp_restaurant_summer_default, exp_f1_monaco_default],
    overview: "Private access to family estates behind Saint-Tropez, barrel tastings, a vigneron lunch and cases shipped home.",
    offers: ["Private Estates", "Barrel Tasting", "Vigneron Lunch", "Shipping Arranged"]
  }),
  makeActivity({
    title: "Deep-Sea Fishing",
    location: "Sardinia, Italy",
    season: "summer",
    price: "From \u20AC900",
    image: exp_yacht_default,
    gallery: [exp_yacht_default, exp_restaurant_summer_default, exp_f1_monaco_default, exp_yacht_default, exp_restaurant_summer_default, exp_f1_monaco_default],
    overview: "A licensed skipper, offshore grounds and the catch prepared for you back at the villa the same evening.",
    offers: ["Licensed Skipper", "Offshore Grounds", "All Equipment", "Catch Prepared"]
  }),
  makeActivity({
    title: "Kite & Wing Foiling",
    location: "Sardinia & Greece",
    season: "summer",
    price: "From \u20AC520",
    image: exp_yacht_default,
    gallery: [exp_yacht_default, exp_restaurant_summer_default, exp_f1_monaco_default, exp_yacht_default, exp_restaurant_summer_default, exp_f1_monaco_default],
    overview: "Coaching on the Mediterranean's most reliable summer wind, from first lessons to open-water freeriding.",
    offers: ["Private Coaching", "All Levels", "Latest Equipment", "Boat Support"]
  })
];
// Restaurants and events come from the Business Inventory guides (lib/inventory.ts).
const fromInventory = (list: readonly any[], faqs: any[]) => list.map((e) => ({ ...e, faqs }));
var winterRestaurants = fromInventory(INVENTORY.restaurants.winter, RESTAURANT_FAQ);
var summerRestaurants = fromInventory(INVENTORY.restaurants.summer, RESTAURANT_FAQ);
var winterEvents = fromInventory(INVENTORY.events.filter((e) => e.season === "winter"), EVENT_FAQ);
var summerEvents = fromInventory(INVENTORY.events.filter((e) => e.season === "summer"), EVENT_FAQ);
var CATALOG3 = {
  winter: {
    restaurants: winterRestaurants,
    activities: winterActivities,
    events: winterEvents
  },
  summer: {
    restaurants: summerRestaurants,
    activities: summerActivities,
    events: summerEvents
  }
};
function findExperience(season, kind, slug) {
  const cleaned = slug.replace(/-(ii|iii)$/i, "");
  return CATALOG3[season][kind].find((e) => e.slug === cleaned);
}
function relatedExperiences(season, kind, currentSlug, n = 8) {
  const base = CATALOG3[season][kind];
  const others = base.filter((p) => p.slug !== currentSlug);
  const out = [];
  let i = 0;
  while (out.length < n && others.length > 0) {
    out.push(others[i % others.length]);
    i++;
  }
  return out.slice(0, n);
}
function kindLabel(kind) {
  return kind === "restaurants" ? "Restaurants" : kind === "activities" ? "Activities" : "Events";
}
function kindSingular(kind) {
  return kind === "restaurants" ? "Restaurant" : kind === "activities" ? "Activity" : "Event";
}

var winterRoutes = [
  "Geneva Airport (GVA)",
  "Zurich Airport (ZRH)",
  "Milan Malpensa (MXP)",
  "Lyon-Saint Exup\xE9ry (LYS)",
  "Innsbruck Airport (INN)"
];
var winterDestinations = [
  "Courchevel 1850",
  "Verbier",
  "St. Moritz",
  "Zermatt",
  "Meg\xE8ve",
  "Cortina d'Ampezzo"
];
var summerRoutes = [
  "Nice C\xF4te d'Azur (NCE)",
  "Olbia Costa Smeralda (OLB)",
  "Ibiza Airport (IBZ)",
  "Mykonos Airport (JMK)",
  "Naples Capodichino (NAP)"
];
var summerDestinations = [
  "Saint-Tropez",
  "Cannes",
  "Monaco",
  "Porto Cervo",
  "Mykonos",
  "Amalfi",
  "Portofino"
];
var ROUTES = {
  winter: { from: winterRoutes, to: winterDestinations },
  summer: { from: summerRoutes, to: summerDestinations }
};
var TRANSFER_TYPES = [
  {
    type: "helicopter",
    title: "Helicopter Transfer",
    shortTitle: "Helicopter",
    tagline: "The fastest and most scenic way to your destination.",
    description: "Direct heliport-to-heliport service with cinematic views over alpine peaks or coastline.",
    duration: "Approx. 20\u201345 min",
    passengers: "Up to 6 guests",
    price: "From \u20AC3,740",
    image: move_helicopter_default,
    imageWinter: "/images/winter/private-helicopter-transfer-alps.webp",
    altWinter: "Private helicopter flying over snow-covered mountains in the Alps",
    imageSummer: "/images/summer/private-helicopter-transfer-mediterranean.webp",
    altSummer: "Private helicopter flying over the Mediterranean Sea"
  },
  {
    type: "car",
    title: "Private Car Transfer",
    shortTitle: "Private Car",
    tagline: "Discreet, comfortable, door-to-door.",
    description: "A chauffeured ride in a hand-picked vehicle, with full attention to privacy and comfort.",
    duration: "Approx. 2\u20134 hrs",
    passengers: "Up to 7 guests",
    price: "From \u20AC500",
    image: move_car_default,
    imageWinter: "/images/winter/luxury-private-airport-transfer.webp",
    altWinter: "Luxury Mercedes chauffeur car waiting outside an airport terminal",
    imageSummer: "/images/summer/luxury-private-car-transfer.webp",
    altSummer: "Mercedes V-Class for luxury private chauffeur transfers"
  },
  {
    type: "jet",
    title: "Jet Transfer",
    shortTitle: "Private Jet",
    tagline: "Fly in privacy with private jet convenience.",
    description: "Curated private aviation matched to your route, schedule and aircraft preference.",
    duration: "Direct flight",
    passengers: "Up to 9 guests",
    price: "Price upon request",
    image: move_jet_default,
    imageWinter: "/images/winter/private-jet-luxury-travel.webp",
    altWinter: "Private jet at an alpine airport surrounded by snow-covered mountains",
    imageSummer: "/images/summer/private-jet-luxury-travel.webp",
    altSummer: "Private jet on the runway ready for departure",
    note: "Aircraft availability varies depending on route and dates."
  }
];
/** Transfer fleets per season, from the Business Inventory transfer databases. */
var MODELS_BY_SEASON = INVENTORY.models as any;
var MODELS = {
  helicopter: [
    {
      name: "Airbus H125",
      description: "Single-engine workhorse renowned for high-altitude alpine performance and panoramic visibility.",
      passengers: 5,
      luggage: "Soft bags only",
      speedOrEngine: "Cruise 230 km/h",
      duration: "\u2248 30 min",
      price: "From \u20AC4,000",
      image: move_helicopter_default
    },
    {
      name: "Airbus H130",
      description: "Spacious cabin with wide windows, the most refined choice for short scenic transfers.",
      passengers: 6,
      luggage: "Standard cabin",
      speedOrEngine: "Cruise 240 km/h",
      duration: "\u2248 30 min",
      price: "From \u20AC4,800",
      image: move_helicopter_default
    },
    {
      name: "Bell 429",
      description: "Twin-engine refinement with a club-seating cabin and exceptional low-noise comfort.",
      passengers: 7,
      luggage: "Generous hold",
      speedOrEngine: "Cruise 287 km/h",
      duration: "\u2248 25 min",
      price: "From \u20AC6,500",
      image: move_helicopter_default
    },
    {
      name: "Airbus EC135",
      description: "Twin-engine versatility, ideal for mountain operations and longer alpine legs.",
      passengers: 6,
      luggage: "Standard cabin",
      speedOrEngine: "Cruise 254 km/h",
      duration: "\u2248 28 min",
      price: "From \u20AC5,800",
      image: move_helicopter_default
    }
  ],
  car: [
    {
      name: "Mercedes-Benz S-Class",
      description: "The reference for executive transfers, silent, refined and effortlessly comfortable.",
      passengers: 3,
      luggage: "3 large cases",
      speedOrEngine: "V6 Hybrid",
      duration: "\u2248 2h 30",
      price: "From \u20AC800",
      image: move_car_default
    },
    {
      name: "Mercedes-Benz V-Class",
      description: "Generous cabin for families or small groups, with captain seats and onboard refreshments.",
      passengers: 6,
      luggage: "6 large cases",
      speedOrEngine: "Diesel",
      duration: "\u2248 3h",
      price: "From \u20AC950",
      image: move_car_default
    },
    {
      name: "Range Rover Vogue",
      description: "Effortless across alpine roads or coastal routes, luxury with confident all-terrain capability.",
      passengers: 4,
      luggage: "5 large cases",
      speedOrEngine: "V8 Mild Hybrid",
      duration: "\u2248 2h 45",
      price: "From \u20AC1,100",
      image: move_car_default
    },
    {
      name: "Mercedes-Maybach S 680",
      description: "First-class travel by road. Reclining rear seats, executive partition and fine finishings.",
      passengers: 3,
      luggage: "2 large cases",
      speedOrEngine: "V12",
      duration: "\u2248 2h 30",
      price: "From \u20AC1,800",
      image: move_car_default
    }
  ],
  jet: [
    {
      name: "Cessna Citation XLS",
      description: "The most popular light-mid jet, ideal for short European legs with stand-up cabin comfort.",
      passengers: 8,
      luggage: "2.3 m\xB3 hold",
      speedOrEngine: "Cruise 819 km/h",
      duration: "Direct",
      price: "From \u20AC14,000",
      image: move_jet_default
    },
    {
      name: "Bombardier Challenger 350",
      description: "Super-midsize benchmark. Wide flat-floor cabin, exceptional range and a quiet ride.",
      passengers: 9,
      luggage: "3.2 m\xB3 hold",
      speedOrEngine: "Cruise 870 km/h",
      duration: "Direct",
      price: "From \u20AC22,000",
      image: move_jet_default
    },
    {
      name: "Embraer Phenom 300E",
      description: "A modern light jet with refined Bossa Nova cabin design and effortless transcontinental hops.",
      passengers: 7,
      luggage: "2.4 m\xB3 hold",
      speedOrEngine: "Cruise 859 km/h",
      duration: "Direct",
      price: "From \u20AC13,500",
      image: move_jet_default
    }
  ]
};


// ---------------------------------------------------------------------------
// Filter attributes. Every card carries an "attrs" record written in the same
// vocabulary the Refine panel offers, so applying a filter is an exact lookup
// rather than a text search at query time. Stay amenities and experience
// attributes are derived from each record's own key features, offers and
// overview; hotel features are authored per property, because the source
// records all share one boilerplate feature list.
// ---------------------------------------------------------------------------
/** Build filter options; dedupe by slug so React keys stay unique (e.g. "Ski In/Ski Out" vs "Ski‑In/Ski‑Out"). */
const opts = (list) => {
  const seen = new Set();
  const out = [];
  for (const v of list || []) {
    const value = slugify(v);
    if (!value || seen.has(value)) continue;
    seen.add(value);
    out.push({ value, label: v });
  }
  return out;
};
const normalizeText = (s) => String(s || "")
  .toLowerCase()
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "");
const tagsFrom = (rules, text) => {
  const t = normalizeText(text);
  return rules
    .filter(([, words]) => words.some(w => t.includes(normalizeText(w))))
    .map(([label]) => slugify(label));
};
/** "Courchevel - 1850, France" → "Courchevel 1850"; "Saint-Tropez" → "Saint-Tropez" (Courchevel is filtered by village). */
const areaOf = (location) => (location || "")
  .split(",")[0]
  .replace(/\s*-\s*(\d{3,4})\b.*$/, " $1")
  .trim();
/** Tags for filter matching: specific area + parent resort. */
const locationTags = (location) => {
  const area = areaOf(location);
  if (!area) return [];
  const tags = [slugify(area)];
  const parent = area.split(/\s*[-–—]\s*/)[0].trim();
  if (parent) tags.push(slugify(parent));
  return [...new Set(tags.filter(Boolean))];
};
const priceOf = (s) => {
  const m = /(\d[\d\s.,]*)/.exec(String(s == null ? "" : s).replace(/\u20ac/gi, "€"));
  if (!m) return null;
  const n = parseInt(m[1].replace(/[\s.,]/g, ""), 10);
  return Number.isFinite(n) ? n : null;
};
const textOf = (...parts) => normalizeText(parts.flat().filter(Boolean).join(" · "));

// Canonical filter vocabularies (from the brand's category sheets). These are
// fixed lists, not derived from the data: the panel offers the full set for the
// category and each record carries the subset it actually has.
const STAY_FEATURES = {
  winter: ["Cinema", "Elevator", "Fitness Room", "Garage", "Hammam", "Jacuzzi", "Massage Room",
    "Mountain View", "Near the Center", "Nordic Bath", "Sauna", "Ski In/Ski Out", "Swimming Pool"],
  summer: ["Authentic villa", "Cinema", "Elevator", "Fitness room", "Garage", "Hammam",
    "Heated swimming pool", "Helipad", "Jacuzzi", "Massage room", "Modern villa", "Near the beach",
    "Near the centre", "New villas", "Padel court", "Petanque court", "Sauna", "Sea view",
    "Secured domain", "Tennis court", "View on the vineyards", "Waterfront"]
};
/** Unique feature labels by slug (inventory has unicode variants of the same amenity). */
const uniqueFeatures = (list: readonly string[]) => {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const v of list) {
    const key = slugify(v);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(v);
  }
  return out;
};
const HOTEL_FEATURES = {
  winter: uniqueFeatures(INVENTORY.hotels.winter.flatMap((h) => h.features as readonly string[])),
  summer: uniqueFeatures(INVENTORY.hotels.summer.flatMap((h) => h.features as readonly string[])),
};
const HOTEL_CATEGORIES = ["Iconic Hotel", "Boutique Hotel", "Luxury Resort"];
const OPENING = ["Lunch", "Aperitive", "Dinner"];
const DAY_NIGHT = ["Day time", "Night time"];
const RESTAURANT_FEATURES = {
  winter: ["Asian", "French", "Gastronomic", "International", "Italian", "Japanese", "Lebanese", "Mediterranean",
    "Savoyard", "Swiss", "Grill", "Family Friendly", "Live Music", "Ski-in/out", "Mountain View", "Terrace", "Michelin starred", "Festive", "Bar"],
  summer: ["Asian", "French", "Gastronomic", "Greek", "International", "Italian", "Japanese", "Lebanese",
    "Mediterranean", "Mexican", "Moroccan", "Seafood", "Family Friendly", "Live Music", "Beachfront",
    "Beach club", "Sea View", "Mountain View", "Terrace", "Sunset", "Michelin starred", "Festive", "Nightclub", "Bar"]
};
const ACTIVITY_FEATURES = ["Outdoor", "Indoor", "Family Friendly", "Extreme", "Well-being",
  "For couples", "Fun", "Cultural", "Gastronomical"];
const EVENT_FEATURES = ["Outdoor", "Indoor", "Family Friendly", "Extreme", "For couples", "Fun",
  "Cultural", "Gastronomical", "Motorsport", "Sport"];

const STAY_RULES = {
  winter: [
    ["Cinema", ["cinema", "home cinema", "salle de cinema", "salle cinema"]],
    ["Elevator", ["elevator", "lift", "ascenseur"]],
    ["Fitness Room", ["gym", "fitness", "salle de sport", "salle de fitness"]],
    ["Garage", ["garage", "parking", "place de parking", "casier a ski", "casier ski", "ski locker", "chauffe-chaussures", "chauffe chaussures"]],
    ["Hammam", ["hammam"]],
    ["Jacuzzi", ["jacuzzi", "hot tub", "bain a remous", "bain remous"]],
    ["Massage Room", ["massage", "spa"]],
    ["Mountain View", ["mountain view", "matterhorn", "slope view", "panoramic", "lake view", "vue panoramique", "vue montagne", "vue sur", "panoramique"]],
    ["Near the Center", ["village", "heart of", "centre", "center", "steps from", "proche du centre", "centre station"]],
    ["Nordic Bath", ["nordic bath", "bain nordique"]],
    ["Sauna", ["sauna"]],
    ["Ski In/Ski Out", ["ski-in", "ski in", "ski out", "pied des pistes", "ski-in/ski-out", "acces pistes", "proche des pistes"]],
    ["Swimming Pool", ["pool", "piscine", "swimming"]]
  ],
  summer: [
    ["Authentic villa", ["authentic", "traditional", "stone", "historic", "restored", "farmhouse", "finca"]],
    ["Cinema", ["cinema"]],
    ["Elevator", ["elevator", "lift"]],
    ["Fitness room", ["gym", "fitness"]],
    ["Garage", ["garage", "parking"]],
    ["Hammam", ["hammam"]],
    ["Heated swimming pool", ["heated pool", "heated swimming", "infinity pool", "pool"]],
    ["Helipad", ["helipad", "helicopter pad"]],
    ["Jacuzzi", ["jacuzzi", "hot tub"]],
    ["Massage room", ["massage", "spa"]],
    ["Modern villa", ["contemporary", "modern", "minimalist", "architect"]],
    ["Near the beach", ["beach"]],
    ["Near the centre", ["village", "heart of", "centre", "center", "steps from", "town"]],
    ["New villas", ["newly built", "new build", "recently completed", "2024", "2025"]],
    ["Padel court", ["padel"]],
    ["Petanque court", ["petanque", "p\u00E9tanque", "boules"]],
    ["Sauna", ["sauna"]],
    ["Sea view", ["sea view", "bay view", "aegean", "waterfront", "panoramic", "mediterranean view"]],
    ["Secured domain", ["gated", "secured domain", "private domain", "24-hour security", "security"]],
    ["Tennis court", ["tennis"]],
    ["View on the vineyards", ["vineyard"]],
    ["Waterfront", ["waterfront", "private dock", "mooring", "jetty", "sea access"]]
  ]
};
// Authored per hotel: the source records share one boilerplate feature list.
const RESTAURANT_RULES = {
  winter: [
    ["Asian", ["japanese", "sushi", "omakase", "peruvian", "asian", "sake", "black cod", "temple"]],
    ["French", ["french", "savoyard", "proven", "riviera", "far\u00E7on", "farcon", "alpine farmhouse", "brasserie"]],
    ["Gastronomic", ["gastronomic", "tasting menu", "bespoke menu", "seasonal menu", "gourmet", "fine dining"]],
    ["International", ["international", "fusion", "eclectic", "dietary adaptations"]],
    ["Italian", ["italian", "pizza", "piedmontese", "barolo", "truffle", "pasta"]],
    ["Japanese", ["japanese", "sushi", "omakase", "nobu", "matsuhisa"]],
    ["Savoyard", ["savoyard", "fondue", "raclette", "alpine"]],
    ["Bar", ["bar", "cocktail", "lounge"]],
    ["Lebanese", ["lebanese", "mezze"]],
    ["Mediterranean", ["mediterranean", "aegean", "greek", "seafood", "catch of the day"]],
    ["Family Friendly", ["family"]],
    ["Live Music", ["live music", "live dj", "dj set", "performance"]],
    ["Ski-in/out", ["ski-in", "slope", "piste"]],
    ["Mountain View", ["mountain view", "panoramic", "alpine grill", "alpine farmhouse"]],
    ["Terrace", ["terrace"]],
    ["Michelin starred", ["michelin"]],
    ["Festive", ["apr\u00E8s", "apres", "dj", "celebration", "festive", "party", "new year"]]
  ],
  summer: [
    ["Asian", ["japanese", "sushi", "omakase", "peruvian", "asian", "sake", "black cod"]],
    ["French", ["french", "proven", "riviera", "brasserie"]],
    ["Gastronomic", ["gastronomic", "tasting menu", "bespoke menu", "seasonal menu", "gourmet", "fine dining"]],
    ["International", ["international", "fusion", "eclectic", "dietary adaptations"]],
    ["Italian", ["italian", "pizza", "pasta", "truffle", "portofino", "amalfi"]],
    ["Lebanese", ["lebanese", "mezze"]],
    ["Mediterranean", ["mediterranean", "aegean", "greek", "seafood", "catch of the day"]],
    ["Moroccan", ["moroccan", "tagine", "marrakech"]],
    ["Mexican", ["mexican", "taco", "ceviche bar", "tequila", "mezcal"]],
    ["Family Friendly", ["family"]],
    ["Live Music", ["live music", "live dj", "dj set", "performance"]],
    ["Mountain View", ["mountain view", "hillside", "panoramic"]],
    ["Terrace", ["terrace"]],
    ["Michelin starred", ["michelin"]],
    ["Sunset", ["sunset", "golden hour", "aperitivo"]],
    ["Festive", ["dj", "celebration", "festive", "party"]],
    ["Beach club", ["beach club", "beach", "seaside", "waterfront"]]
  ]
};
const ACTIVITY_RULES = [
  ["Outdoor", ["ski", "snow", "piste", "glacier", "lake", "sail", "yacht", "beach", "hik", "trail",
    "flight", "paraglid", "div", "forest", "expedition", "polo", "horse", "skating", "swim", "kayak",
    "picnic", "kite", "foil", "helicopter", "coastal", "island", "fishing", "vineyard", "avalanche", "terrain"]],
  ["Indoor", ["spa", "kitchen", "cooking", "cookery", "wellness", "thermal", "museum", "gallery", "cellar"]],
  ["Family Friendly", ["family", "all levels", "kids", "children"]],
  ["Extreme", ["heli-", "heliski", "off-piste", "freeride", "paraglid", "div", "kite", "glacier", "climb"]],
  ["Well-being", ["spa", "wellness", "thermal", "yoga", "retreat", "treatment", "massage"]],
  ["For couples", ["intimate", "sunset", "couple", "romantic", "private suite"]],
  ["Fun", ["dj", "party", "apr\u00E8s", "apres", "club", "games", "skating", "karting"]],
  ["Cultural", ["historic", "museum", "gallery", "heritage", "tour", "tasting", "vineyard", "cellar"]],
  ["Gastronomical", ["chef", "menu", "tasting", "wine", "cellar", "gourmet", "cookery", "michelin"]]
];
const EVENT_RULES = [
  ["Outdoor", ["ski", "snow", "piste", "course", "lake", "regatta", "polo", "slope", "circuit", "beach", "coastal"]],
  ["Indoor", ["gala", "dinner", "salon", "gallery", "cellar", "show"]],
  ["Family Friendly", ["family", "children", "kids", "fireworks"]],
  ["Extreme", ["freeride", "heli-", "off-piste", "downhill", "world cup"]],
  ["For couples", ["intimate", "black tie", "private table", "gala"]],
  ["Fun", ["apr\u00E8s", "apres", "dj", "party", "after-party", "carnival"]],
  ["Cultural", ["festival", "fashion", "film", "art", "heritage", "historic", "exhibition"]],
  ["Gastronomical", ["gourmet", "chef", "tasting", "cellar", "dinner", "menu"]],
  ["Motorsport", ["grand prix", "rally", "motor", "formula", "karting"]],
  ["Sport", ["race", "racing", "cup", "polo", "slalom", "athlet", "regatta", "golf", "tennis",
    "championship", "freeride", "hahnenkamm", "lauberhorn", "match"]]
];

const cardFromProperty = (p, season) => {
  // Derived from the structured feature list, not the prose: an overview that
  // calls a room "cinematic" is not a cinema.
  const text = textOf(p.keyFeatures, p.location, p.overview, p.title);
  return {
    image: p.image, title: p.title, location: p.location,
    price: p.price, guests: p.guests, bedrooms: p.bedrooms, size: p.size || undefined,
    attrs: {
      location: locationTags(p.location),
      price: priceOf(p.price),
      guests: Number(p.guests) || 0,
      bedrooms: Number(p.bedrooms) || 0,
      features: tagsFrom(STAY_RULES[season], text)
    }
  };
};
const cardFromHotel = (h, season) => ({
  image: h.gallery.main, title: h.title, location: h.location,
  price: h.comingSoon ? "Opening soon" : h.price ? "From " + h.price + " / " + h.priceUnit : "Price on request",
  tags: h.highlights,
  attrs: {
    location: locationTags(h.location),
    price: priceOf(h.price),
    category: [slugify(h.category)],
    features: (h.features || []).map(slugify)
  }
});
const cardFromExperience = (e, kind, season) => {
  const text = textOf(e.title, e.offers, e.location);
  const attrs = { location: locationTags(e.location), price: priceOf(e.price) };
  if (kind === "restaurants" && e.openingTimes) {
    const vocab = RESTAURANT_FEATURES[season].map(slugify);
    const own = (e.features || []).map(slugify).filter((f) => vocab.includes(f));
    attrs.features = [...new Set(own.concat(tagsFrom(RESTAURANT_RULES[season], textOf(e.cuisine, e.overview, text))))];
    attrs.opening = e.openingTimes.map(slugify);
  } else if (kind === "restaurants") {
    attrs.features = tagsFrom(RESTAURANT_RULES[season], text);
    // Every table serves dinner; lunch and aperitive are the distinguishing ones.
    attrs.opening = tagsFrom([
      ["Lunch", ["terrace", "beach", "pizza", "grill", "bay", "garden", "club", "lakeside", "sun"]],
      ["Aperitive", ["apr\u00E8s", "apres", "dj", "live music", "cellar", "sunset", "cocktail", "bar"]]
    ], text).concat(slugify("Dinner"));
  } else {
    const night = /night|midnight|new year|gala|evening|after-party|fireworks/.test(text);
    const day = !/^night|night skiing/.test(text);
    attrs.opening = [];
    if (day) attrs.opening.push(slugify("Day time"));
    if (night) attrs.opening.push(slugify("Night time"));
    attrs.features = tagsFrom(kind === "events" ? EVENT_RULES : ACTIVITY_RULES, text);
  }
  return {
    image: e.image, title: e.title, location: e.location,
    price: e.price != null ? e.price : (e.date != null ? e.date : undefined),
    tags: e.offers, attrs: attrs
  };
};

// The live category pages extend each list with " II" duplicates
// (the catalog lookups strip a trailing -ii/-iii, which is what makes this work).
const withDuplicates = (items) => [...items, ...items.map(i => ({ ...i, title: i.title + " II" }))];

// ---------------------------------------------------------------------------
// Refine panel. Feature and opening-time options come from the category's
// canonical list; location, price and occupancy are measured from the data so
// the ranges and destinations always match what is actually listed.
// ---------------------------------------------------------------------------
const locationField = (items) => {
  const labels = {};
  items.forEach(i => {
    const a = areaOf(i.location);
    if (a) {
      labels[slugify(a)] = a;
      const parent = a.split(/\s*[-–—]\s*/)[0].trim();
      if (parent) labels[slugify(parent)] = parent;
    }
    (i.attrs && i.attrs.location || []).forEach((tag) => {
      if (!labels[tag]) {
        labels[tag] = tag.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
      }
    });
  });
  const options = Object.keys(labels).map(v => ({ value: v, label: labels[v] }))
    .sort((x, y) => x.label.localeCompare(y.label));
  return options.length > 1
    ? { key: "location", label: "Location", type: "multi-search", placeholder: "Search destinations", options }
    : null;
};
const priceField = (items, label) => {
  const nums = items.map(i => i.attrs && i.attrs.price).filter(n => typeof n === "number");
  if (nums.length < 2) return null;
  const hi = Math.max(...nums), lo = Math.min(...nums);
  if (hi === lo) return null;
  const step = hi > 5e4 ? 5e3 : hi > 1e4 ? 1e3 : 500;
  return { key: "price", label: label, type: "range",
    min: Math.floor(lo / step) * step, max: Math.ceil(hi / step) * step, step: step, prefix: "\u20AC " };
};
const occupancyField = (items) => {
  const cap = (key) => items.reduce((m, i) => Math.max(m, (i.attrs && i.attrs[key]) || 0), 0);
  const list = [];
  const g = cap("guests"), b = cap("bedrooms");
  if (g) list.push({ key: "guests", label: "Guests", min: 0, max: g });
  if (b) list.push({ key: "bedrooms", label: "Bedrooms", min: 0, max: b });
  return list.length ? { key: "occupancy", label: "Occupancy", type: "counter-group", items: list } : null;
};
// Features: any selected amenity can match (OR) — better for live Cimalpes data.
const featureField = (vocab, label) => ({ key: "features", label: label || "Filters & Features", type: "multi-icon", match: "any", options: opts(vocab) });
const openingField = (vocab) => ({ key: "opening", label: "Opening Time", type: "multi", options: opts(vocab) });
const categoryField = (vocab) => ({ key: "category", label: "Category", type: "multi-icon", options: opts(vocab) });
const compact = (list) => list.filter(Boolean);

const stayFilters = (items, season) => compact([
  locationField(items), priceField(items, "Price Range Per Week"), occupancyField(items),
  featureField(STAY_FEATURES[season])
]);
const hotelFilters = (items, season, features = HOTEL_FEATURES[season]) => compact([
  locationField(items), priceField(items, "Price Range Per Night"),
  categoryField(HOTEL_CATEGORIES), featureField(features)
]);
/** Hotel cards + filters from a list of hotels (live Supabase rows, or the bundled inventory). */
const hotelSub = (list, season) => {
  const cards = list.map(h => cardFromHotel(h, season));
  return sub("hotels", "Hotels", cards, hotelFilters(cards, season, uniqueFeatures(list.flatMap(h => h.features || []))));
};
const restaurantFilters = (items, season) => compact([
  locationField(items), openingField(OPENING), featureField(RESTAURANT_FEATURES[season])
]);
const activityFilters = (items) => compact([
  locationField(items), openingField(DAY_NIGHT), priceField(items, "Price Range"), featureField(ACTIVITY_FEATURES)
]);
const eventFilters = (items) => compact([
  locationField(items), openingField(DAY_NIGHT), priceField(items, "Price Range"), featureField(EVENT_FEATURES)
]);

const sub = (key, label, items, filters) => ({ key: key, label: label, items: items, filters: filters });

/**
 * `overrides.villas`: live summer villas (our own, from Supabase) replacing the sample list.
 * `overrides.hotels` / `overrides.restaurants`: live lists from Supabase for this season.
 */
export function seasonTabs(season, overrides = {}) {
  const stayItems = season === "winter"
    ? (() => {
        const chalets = withDuplicates(CATALOG.winter.chalets.map(p => cardFromProperty(p, season)));
        const apartments = withDuplicates(CATALOG.winter.apartments.map(p => cardFromProperty(p, season)));
        return [
          sub("chalets", "Chalets", chalets, stayFilters(chalets, season)),
          sub("apartments", "Apartments", apartments, stayFilters(apartments, season)),
          hotelSub(overrides.hotels || CATALOG2.winter, season)
        ];
      })()
    : (() => {
        const villas = overrides.villas
          ? overrides.villas.map(p => cardFromProperty(p, season))
          : withDuplicates(CATALOG.summer.villas.map(p => cardFromProperty(p, season)));
        // Hotels first: villas are "coming soon" (the Villas tab opens a dialog instead).
        return [
          hotelSub(overrides.hotels || CATALOG2.summer, season),
          sub("villas", "Villas", villas, stayFilters(villas, season))
        ];
      })();
  const restaurants = (overrides.restaurants || CATALOG3[season].restaurants).map(e => cardFromExperience(e, "restaurants", season));
  // Winter activities are the client's real list; summer is still sample data padded with duplicates.
  const activityCards = CATALOG3[season].activities.map(e => cardFromExperience(e, "activities", season));
  const activities = season === "winter" ? activityCards : withDuplicates(activityCards);
  const events = CATALOG3[season].events.map(e => cardFromExperience(e, "events", season));
  return [
    { key: "Stay", subCategories: stayItems },
    { key: "Move", subCategories: [sub("transfers", "Transfers", [], [])] },
    { key: "Experience", subCategories: [
      sub("restaurants", "Restaurants", restaurants, restaurantFilters(restaurants, season)),
      sub("activities", "Activities", activities, activityFilters(activities)),
      sub("events", "Events", events, eventFilters(events))
    ] }
  ];
}

// ---------------------------------------------------------------------------
// Applying a selection. Features are AND (all picked must be present); other
// fields are OR within themselves, and every field is ANDed together. A range
// left at its full span, or an item with no price, never excludes anything.
// ---------------------------------------------------------------------------
export function matchesFilters(item, values, fields) {
  const a = (item && item.attrs) || {};
  for (const f of fields || []) {
    const v = values ? values[f.key] : null;
    if (f.type === "range") {
      if (!Array.isArray(v)) continue;
      const lo = v[0], hi = v[1];
      if (lo <= f.min && hi >= f.max) continue;
      if (typeof a.price !== "number") continue;
      if (a.price < lo) return false;
      if (hi < f.max && a.price > hi) return false;
    } else if (f.type === "counter-group") {
      for (const it of f.items || []) {
        const n = values ? values[it.key] : 0;
        if (!n) continue;
        if (!((a[it.key] || 0) >= n)) return false;
      }
    } else {
      const list = Array.isArray(v) ? v : (v ? [v] : []);
      if (!list.length) continue;
      const have = a[f.key] || [];
      const ok = f.match === "all"
        ? list.every(x => have.indexOf(x) > -1)
        : list.some(x => have.indexOf(x) > -1);
      if (!ok) return false;
    }
  }
  return true;
}

export function activeFilterCount(values, fields) {
  let n = 0;
  for (const f of fields || []) {
    const v = values ? values[f.key] : null;
    if (f.type === "range") {
      if (Array.isArray(v) && !(v[0] <= f.min && v[1] >= f.max)) n++;
    } else if (f.type === "counter-group") {
      (f.items || []).forEach(it => { if (values && values[it.key]) n++; });
    } else if (Array.isArray(v) ? v.length : !!v) n++;
  }
  return n;
}

export function buildWinterStayTabs(chalets, apartments, options = {}) {
  const duplicateCards = options.duplicateCards !== false;
  const isApartment = (p) => {
    if (p?.category === "apartments") return true;
    if (p?.category === "chalets") return false;
    const blob = `${p?.title || ""} ${p?.slug || ""} ${p?.cimalpesUrl || ""}`.toLowerCase();
    if (/appartement|apartment|\/appart/.test(blob)) return true;
    if (/chalet/.test(blob)) return false;
    return false;
  };
  const cleanChalets = (chalets || []).filter((p) => !isApartment(p));
  const cleanApartments = (apartments || []).filter((p) => isApartment(p));
  // Recover mis-filed apartments that landed in the chalets list
  for (const p of chalets || []) {
    if (isApartment(p) && !cleanApartments.some((a) => (a.externalId || a.slug) === (p.externalId || p.slug))) {
      cleanApartments.push(p);
    }
  }

  const toCards = (items) => items.map((p) => cardFromProperty(p, "winter"));
  const chaletCards = duplicateCards ? withDuplicates(toCards(cleanChalets)) : toCards(cleanChalets);
  const apartmentCards = duplicateCards ? withDuplicates(toCards(cleanApartments)) : toCards(cleanApartments);
  return [
    sub("chalets", "Chalets", chaletCards, stayFilters(chaletCards, "winter")),
    sub("apartments", "Apartments", apartmentCards, stayFilters(apartmentCards, "winter")),
    hotelSub(options.hotels || CATALOG2.winter, "winter")
  ];
}

export function buildWinterSeasonTabs(chalets, apartments, options = {}) {
  const restaurants = (options.restaurants || CATALOG3.winter.restaurants).map(e => cardFromExperience(e, "restaurants", "winter"));
  const activities = CATALOG3.winter.activities.map(e => cardFromExperience(e, "activities", "winter"));
  const events = CATALOG3.winter.events.map(e => cardFromExperience(e, "events", "winter"));
  return [
    { key: "Stay", subCategories: buildWinterStayTabs(chalets, apartments, options) },
    { key: "Move", subCategories: [sub("transfers", "Transfers", [], [])] },
    { key: "Experience", subCategories: [
      sub("restaurants", "Restaurants", restaurants, restaurantFilters(restaurants, "winter")),
      sub("activities", "Activities", activities, activityFilters(activities)),
      sub("events", "Events", events, eventFilters(events))
    ] }
  ];
}

export { CATALOG as STAYS, CATALOG2 as HOTELS, CATALOG3 as EXPERIENCES, ROUTES, TRANSFER_TYPES, MODELS_BY_SEASON, slugify,
  findProperty, relatedProperties, categoryLabel, findHotel, relatedHotels,
  findExperience, relatedExperiences, kindLabel, kindSingular, RESTAURANT_FAQ };
