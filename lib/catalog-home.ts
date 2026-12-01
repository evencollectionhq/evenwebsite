/** Slim stay lists for the home carousel — avoids importing the full catalog client-side. */

export type HomeStayItem = {
  slug: string;
  title: string;
  location: string;
  image: string;
  season?: "winter" | "summer";
};

export const HOME_CHALETS: HomeStayItem[] = [
  {
    slug: "chalet-elya",
    title: "Chalet Elya",
    location: "Courchevel 1850, France",
    image: "https://cimalpes.com/cache/photos/2000/photos_bien_4378_w3.webp",
  },
  {
    slug: "chalet-moon-1850",
    title: "Chalet Moon 1850",
    location: "Courchevel 1850, France",
    image: "https://cimalpes.com/cache/photos/2000/photos_bien_4235_d10.webp",
  },
  {
    slug: "chalet-les-bruxellois",
    title: "Chalet Les Bruxellois",
    location: "Courchevel 1850, France",
    image: "https://cimalpes.com/cache/photos/2000/photos_bien_1748_04.webp",
  },
];

export const HOME_VILLAS: HomeStayItem[] = [
  {
    slug: "villa-aegea",
    title: "Villa Aegea",
    location: "Mykonos, Greece",
    image: "/assets/stay-villa-summer-1.webp",
  },
  {
    slug: "palazzo-mare",
    title: "Palazzo Mare",
    location: "Amalfi Coast, Italy",
    image: "/assets/property-summer-1.webp",
  },
  {
    slug: "casa-paradiso",
    title: "Casa Paradiso",
    location: "Ibiza, Spain",
    image: "/assets/property-summer-2.webp",
  },
  {
    slug: "villa-azur",
    title: "Villa Azur",
    location: "Saint-Tropez, France",
    image: "/assets/stay-villa-summer-1.webp",
  },
  {
    slug: "villa-sardinia",
    title: "Villa Sardinia",
    location: "Costa Smeralda, Italy",
    image: "/assets/property-summer-1.webp",
  },
  {
    slug: "casa-blanca",
    title: "Casa Blanca",
    location: "Mallorca, Spain",
    image: "/assets/property-summer-2.webp",
  },
];

/** Best hero shot per hotel from the Cloudinary galleries (winter first for the season). */
export const HOME_HOTELS: HomeStayItem[] = [
  {
    slug: "cheval-blanc-courchevel",
    title: "Cheval Blanc Courchevel",
    location: "Courchevel 1850, France",
    season: "winter",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1794920315/even/hotels/cheval-blanc-courchevel/01.webp",
  },
  {
    slug: "les-airelles",
    title: "Les Airelles",
    location: "Courchevel 1850, France",
    season: "winter",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1794920316/even/hotels/les-airelles/02.webp",
  },
  {
    slug: "aman-le-melezin",
    title: "Aman Le Mélézin",
    location: "Courchevel 1850, France",
    season: "winter",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1794920322/even/hotels/aman-le-melezin/01.webp",
  },
  {
    slug: "gstaad-palace",
    title: "Gstaad Palace",
    location: "Gstaad, Switzerland",
    season: "winter",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1794920336/even/hotels/gstaad-palace/01.webp",
  },
  {
    slug: "forestis",
    title: "Forestis",
    location: "Brixen, Dolomites, Italy",
    season: "winter",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1794920367/even/hotels/forestis/06.webp",
  },
  {
    slug: "aman-rosa-alpina",
    title: "Aman Rosa Alpina",
    location: "San Cassiano, Alta Badia, Italy",
    season: "winter",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1794920361/even/hotels/aman-rosa-alpina/01.webp",
  },
  {
    slug: "badrutt-s-palace",
    title: "Badrutt's Palace",
    location: "St. Moritz, Switzerland",
    season: "winter",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1794920347/even/hotels/badrutt-s-palace/04.webp",
  },
  {
    slug: "hotel-du-cap-eden-roc",
    title: "Hôtel du Cap-Eden-Roc",
    location: "Cap d'Antibes, France",
    season: "summer",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1794920492/even/hotels/hotel-du-cap-eden-roc/02.webp",
  },
  {
    slug: "le-sirenuse",
    title: "Le Sirenuse",
    location: "Positano, Italy",
    season: "summer",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1794920614/even/hotels/le-sirenuse/01.webp",
  },
  {
    slug: "cheval-blanc-st-tropez",
    title: "Cheval Blanc St-Tropez",
    location: "Saint-Tropez, France",
    season: "summer",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1794920500/even/hotels/cheval-blanc-st-tropez/02.webp",
  },
  {
    slug: "santa-marina-a-luxury-collection-resort-mykonos",
    title: "Santa Marina Mykonos",
    location: "Mykonos, Greece",
    season: "summer",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1794920554/even/hotels/santa-marina-a-luxury-collection-resort-mykonos/01.webp",
  },
  {
    slug: "hotel-cala-di-volpe-a-luxury-collection-hotel",
    title: "Hotel Cala di Volpe",
    location: "Porto Cervo, Sardinia, Italy",
    season: "summer",
    image: "https://res.cloudinary.com/ahi26wg0/image/upload/v1794920580/even/hotels/hotel-cala-di-volpe-a-luxury-collection-hotel/01.webp",
  },
];
