"""Build lib/inventory.ts (site-ready records) from inventory.json + manifest.json."""
import sys, json, re, unicodedata

sys.stdout.reconfigure(encoding="utf-8")
inv = json.load(open(sys.argv[1], encoding="utf-8"))
man = json.load(open(sys.argv[2], encoding="utf-8"))
out_path = sys.argv[3]


def slugify(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"^-+|-+$", "", re.sub(r"[^a-z0-9]+", "-", s))


COUNTRY = {"Courchevel": "France", "Val d'Isère": "France", "Gstaad": "Switzerland", "St. Moritz": "Switzerland",
           "Dolomites": "Italy", "Monaco": "Monaco", "Ibiza": "Spain", "Mykonos": "Greece", "Sardinia": "Italy",
           "Amalfi Coast": "Italy", "Amalfi Coast & Capri": "Italy", "St. Tropez": "France"}
BLURB = {
    "Courchevel": "In the heart of Courchevel and the Trois Vallées, the world's largest ski area.",
    "Gstaad": "In the Bernese Oberland, in one of Switzerland's most discreet alpine villages.",
    "St. Moritz": "Above the frozen lake of St. Moritz, in the sunlit Engadine valley.",
    "Dolomites": "Among the UNESCO-listed peaks of the Italian Dolomites.",
    "Val d'Isère": "In Val d'Isère, at the heart of the Espace Killy ski area.",
    "St. Tropez": "On the French Riviera, between Saint-Tropez, Cannes and Cap-Ferrat.",
    "Monaco": "On the Monegasque coast, steps from Monte-Carlo.",
    "Ibiza": "On the Balearic island of Ibiza, between quiet coves and the old town.",
    "Mykonos": "On Mykonos, overlooking the Aegean in the heart of the Cyclades.",
    "Sardinia": "On Sardinia's coastline, around the Costa Smeralda.",
    "Amalfi Coast": "On the Amalfi Coast and Capri, above the Tyrrhenian Sea.",
}
SUMMER_PLACEHOLDERS = ["/assets/stay-hotel-summer-1.webp", "/assets/property-summer-1.webp",
                       "/assets/property-summer-2.webp", "/assets/stay-villa-summer-1.webp",
                       "/assets/lifestyle-coastal.webp"]
WINTER_PLACEHOLDERS = ["/assets/stay-hotel-1.webp", "/assets/property-winter-2.webp",
                       "/assets/property-winter-1.webp", "/assets/stay-chalet-2.webp", "/assets/exp-spa.webp"]


def with_country(loc, region):
    c = COUNTRY.get(region, "")
    return loc if not c or c in loc else f"{loc}, {c}"


def rot(lst, i, n=3):
    return [lst[(i + k) % len(lst)] for k in range(n)]


def hotel(h, season, i):
    slug = slugify(h["title"])
    m = man["hotels"].get(slug, {})
    pics = list(m.get("gallery", []))
    room_pics = m.get("rooms", {})
    fallback = SUMMER_PLACEHOLDERS if season == "summer" else WINTER_PLACEHOLDERS
    pics += [p for p in room_pics.values() if p not in pics]
    if len(pics) < 3:
        pics += rot(fallback, i, 3 - len(pics))
    suites = []
    for k, s in enumerate(h["suites"]):
        img = room_pics.get(s["name"]) or (pics[(k + 1) % len(pics)] if m else fallback[(i + k + 1) % len(fallback)])
        suites.append({"name": s["name"], "description": s["description"], "image": img})
    location = with_country(h["location"], h["region"])
    overview = h["overview"] or (f"{h['title']} opens in {h['location']}. Our concierge can register your interest "
                                 "and secure priority access ahead of the opening season.")
    return {
        "slug": slug, "title": h["title"], "season": season, "region": h["region"],
        "location": location, "locationLine": location,
        "locationBlurb": BLURB.get(h["region"], ""),
        "category": h["category"], "features": h["features"],
        "price": None, "priceUnit": "night",
        "overview": overview,
        "highlights": h["highlights"][:6] or h["features"][:4],
        "keyFeatures": h["features"],
        "gallery": {"main": pics[0], "alt1": pics[1], "alt2": pics[2], "all": pics},
        "suites": suites, "dining": h["dining"], "spa": h["spa"],
        "comingSoon": bool(h.get("comingSoon")),
    }


RESTAURANT_IMAGES = {"winter": ["/assets/exp-restaurant-1.webp", "/assets/lifestyle-ski.webp"],
                     "summer": ["/assets/exp-restaurant-summer.webp", "/assets/lifestyle-coastal.webp",
                                "/assets/exp-restaurant-1.webp"]}


def restaurant(r, season, i):
    imgs = RESTAURANT_IMAGES[season]
    if season == "winter":
        location = with_country(r["region"], r["region"])
        offers = [x for x in [r["meal"], r["cuisine"]] if x]
        opening = [r["meal"]] if r["meal"] else []
        features = []
    else:
        loc = r["location"] or r["region"]
        location = with_country(loc, r["region"])
        offers = r["features"][:6]
        opening = r["opening"]
        features = r["features"]
    return {"slug": slugify(r["title"]), "kind": "restaurants", "season": season, "title": r["title"],
            "region": r["region"], "location": location, "cuisine": r.get("cuisine", ""),
            "openingTimes": opening, "features": features, "overview": r["overview"], "offers": offers,
            "image": imgs[i % len(imgs)], "gallery": rot(imgs, i, 6)}


EVENT_LOCATION = [
    ("Gstaad", "Gstaad, Switzerland"), ("St. Moritz", "St. Moritz, Switzerland"), ("Cortina", "Cortina d'Ampezzo, Italy"),
    ("Maratona", "Alta Badia, Italy"), ("Alta Badia", "Alta Badia, Italy"), ("Val Gardena", "Val Gardena, Italy"),
    ("Critérium", "Val d'Isère, France"), ("Cannes", "Cannes, France"), ("Bal de la Rose", "Monaco"),
    ("Monaco", "Monaco"), ("Maxi Yacht", "Porto Cervo, Italy"), ("Dublin", "Dublin, Ireland"),
    ("Venice Biennale", "Venice, Italy"), ("Venice International", "Venice, Italy"), ("Aintree", "Liverpool, United Kingdom"),
    ("Coachella", "California, USA"), ("Roland", "Paris, France"), ("Le Mans", "Le Mans, France"),
    ("Art Basel", "Basel, Switzerland"), ("Ascot", "Ascot, United Kingdom"), ("Tomorrowland", "Boom, Belgium"),
    ("Wimbledon", "London, United Kingdom"), ("Burning Man", "Nevada, USA"), ("Monza", "Monza, Italy"),
    ("Bvlgari", "Paris, France"), ("FIFA", "Worldwide"), ("Expo 2027", "Belgrade, Serbia"), ("Ryder", "Worldwide"),
]
WINTER_MONTHS = {"November", "December", "January", "February", "March"}


def event_image(t):
    t = t.lower()
    if any(k in t for k in ("ski", "snow", "white turf", "critérium")): return "/assets/exp-ski-event.webp"
    if any(k in t for k in ("yacht", "regatta", "america")): return "/assets/exp-yacht.webp"
    if any(k in t for k in ("grand prix", "le mans", "monza")): return "/assets/exp-f1-monaco.webp"
    return "/assets/lifestyle-events.webp"


def event(e, i):
    loc = next((v for k, v in EVENT_LOCATION if k.lower() in e["title"].lower()), "Europe")
    season = "winter" if e["month"] in WINTER_MONTHS else "summer"
    img = event_image(e["title"])
    group = e["group"].title().replace("St. ", "St. ") if e["group"] else ""
    return {"slug": slugify(e["title"]), "kind": "events", "season": season, "title": e["title"],
            "location": loc, "date": e["month"], "recurring": e["group"] != "NOT RECURRING EVENTS",
            "overview": e["overview"], "offers": ["Curated access", "Hospitality", "Private transfers"],
            "image": img, "gallery": [img, "/assets/lifestyle-events.webp", img, "/assets/lifestyle-events.webp", img, img]}


def first_photo(kind, name):
    pics = man["transfers"].get(kind, {}).get(name) or []
    return pics[0] if pics else {"car": "/assets/move-car.webp", "helicopter": "/assets/move-helicopter.webp",
                                  "jet": "/assets/move-jet.webp"}[kind]


def num(s):
    m = re.search(r"\d+", str(s)); return int(m.group()) if m else 0


def model(kind, a):
    price = a["price"]
    if price.upper() == "POA": price = "Price on request"
    desc = a["description"]
    extras = []
    if a.get("from") and a.get("to"): extras.append(f"Price shown for {a['from']} → {a['to']}.")
    if a.get("option"): extras.append(f"Optional: {a['option'].replace('500 €', '€500')}.")
    if kind == "car":
        luggage = f"{a['luggage']} suitcases"
        spec = ""
    else:
        luggage = a["luggage"]
        spec = a["speed"]
    return {"name": a["name"], "description": " ".join([desc] + extras), "passengers": num(a["passengers"]),
            "luggage": luggage, "speedOrEngine": spec, "engine": a.get("engine", ""),
            "duration": f"{a['from']} → {a['to']}" if a.get("from") else "", "price": price,
            "image": first_photo(kind, a["name"]),
            "images": man["transfers"].get(kind, {}).get(a["name"], [])}


H = inv["hotels"]; R = inv["restaurants"]; T = inv["transfers"]
data = {
    "hotels": {s: [hotel(h, s, i) for i, h in enumerate(H[s])] for s in ("winter", "summer")},
    "restaurants": {s: [restaurant(r, s, i) for i, r in enumerate(R[s])] for s in ("winter", "summer")},
    "events": [event(e, i) for i, e in enumerate(inv["events"])],
    "models": {
        "winter": {"car": [model("car", c) for c in T["car"]], "helicopter": [model("helicopter", h) for h in T["helicopter"]],
                   "jet": [model("jet", j) for j in T["jet"]["winter"]]},
        "summer": {"car": [model("car", c) for c in T["car"]], "helicopter": [model("helicopter", h) for h in T["helicopter"]],
                   "jet": [model("jet", j) for j in T["jet"]["summer"]]},
    },
}
# Restaurant slugs must be unique per season (the detail route looks them up by slug).
for s in ("winter", "summer"):
    seen = {}
    for r in data["restaurants"][s]:
        if r["slug"] in seen:
            r["slug"] = f"{r['slug']}-{slugify(r['location'].split(',')[0])}"
            r["title"] = f"{r['title']} ({r['location'].split(',')[0]})"
        seen[r["slug"]] = 1
    dup = [x for x in {h["slug"] for h in data["hotels"][s]} if sum(h["slug"] == x for h in data["hotels"][s]) > 1]
    assert not dup, dup

header = """/**
 * EVEN business inventory — generated from the Google Drive "Business Inventory" guides
 * (WeTransfer export 2026-05-30). Hotels, restaurants, events and transfer fleets.
 * Photos live in /public/inventory. Regenerate rather than hand-editing.
 */
/* eslint-disable */
"""
ts = header + "\nexport const INVENTORY = " + json.dumps(data, ensure_ascii=False, indent=1) + " as const;\n"
open(out_path, "w", encoding="utf-8", newline="\n").write(ts)
print("hotels", {s: len(v) for s, v in data["hotels"].items()}, "restaurants", {s: len(v) for s, v in data["restaurants"].items()},
      "events", {s: sum(e["season"] == s for e in data["events"]) for s in ("winter", "summer")})
print("restaurant title fixes:", [r["title"] for s in ("winter", "summer") for r in data["restaurants"][s] if "(" in r["title"] and r["title"].endswith(")")][:20])
