"""Turn raw guide paragraphs into structured inventory JSON."""
import sys, json, re
sys.stdout.reconfigure(encoding="utf-8")
raw = json.load(open(sys.argv[1], encoding="utf-8"))
REGION_RE = re.compile(r"^[A-ZÀ-Ý][A-ZÀ-Ý .'’&/()–-]+:$")
SUMMER_REST_REGIONS = {"ST. TROPEZ", "MONACO", "IBIZA", "MYKONOS", "SARDINIA", "AMALFI COAST & CAPRI"}


def title_region(r):
    r = r.rstrip(":").strip()
    return {"ST. TROPEZ": "St. Tropez", "ST. MORITZ": "St. Moritz", "VAL D'ISÈRE": "Val d'Isère",
            "AMALFI COAST": "Amalfi Coast", "AMALFI COAST & CAPRI": "Amalfi Coast & Capri"}.get(r, r.title())


def split_list(s):
    return [x.strip().rstrip(".") for x in re.split(r",\s*", s) if x.strip()]


def parse_hotels(lines):
    hotels, h, region, sec, pending = [], None, None, None, None
    for l in lines:
        if REGION_RE.match(l):
            region = title_region(l); h = None; continue
        m = re.match(r"Hotel Name:\s*(.*)", l)
        if m:
            name = m.group(1).strip()
            h = None
            if region and name and name != "Hotel 1":
                h = {"title": name, "region": region, "location": "", "category": "", "features": [],
                     "highlights": [], "suites": [], "dining": [], "spa": None, "overview": ""}
                hotels.append(h)
            sec = None; pending = None; continue
        if not h:
            continue
        m = re.match(r"Location:\s*(.*)", l)
        if m:
            h["location"] = m.group(1).strip(); continue
        m = re.match(r"Category:\s*(.*)", l)
        if m:
            h["category"] = m.group(1).strip(); continue
        m = re.match(r"Filters or features:\s*(.*)", l)
        if m:
            h["features"] = split_list(m.group(1)); continue
        if re.match(r"Highlights:?$", l):
            sec = "hl"; continue
        if l.startswith("Rooms & Suites"):
            sec = "rooms"; pending = None; continue
        if l == "Dining":
            sec = "dining"; pending = None; continue
        if l == "Spa":
            sec = "spa"; pending = None; continue
        m = re.match(r"(?:Short )?Description about the hotel:\s*(.*)", l)
        if m:
            sec = "desc"; h["overview"] = m.group(1).strip(); continue
        if sec == "hl":
            h["highlights"].append(l.rstrip("."))
        elif sec in ("rooms", "dining", "spa"):
            if pending is None:
                pending = l
            else:
                item = {"name": pending, "description": l}
                if sec == "rooms":
                    h["suites"].append(item)
                elif sec == "dining":
                    h["dining"].append(item)
                elif h["spa"] is None:
                    h["spa"] = item
                pending = None
        elif sec == "desc":
            h["overview"] = (h["overview"] + " " + l).strip()
    for h in hotels:
        if "opening" in h["location"].lower() or "to be opened" in h["title"].lower():
            h["comingSoon"] = True
        h["title"] = re.sub(r"\s*-\s*TO BE OPENED", "", h["title"], flags=re.I).strip()
        h["location"] = re.sub(r"\s*—.*$", "", h["location"]).strip()
        cat = h["category"].split(",")[0].strip()
        h["category"] = {"Iconic Hotels": "Iconic Hotel", "Boutique Hotels": "Boutique Hotel",
                         "Luxury resorts": "Luxury Resort"}.get(cat, cat or "Luxury Resort")
    return hotels


def parse_summer_restaurants(lines):
    out, r, region = [], None, None
    for l in lines:
        if l in SUMMER_REST_REGIONS:
            region = title_region(l); continue
        if not region:
            continue
        m = re.match(r"^\d+\.\s*(.+)", l)
        if m:
            r = {"title": m.group(1).strip(), "region": region, "location": "", "opening": [], "features": [], "overview": ""}
            out.append(r); continue
        if not r:
            continue
        for key, f in (("Location", "location"), ("Short Description", "overview")):
            m = re.match(rf"{key}:\s*(.*)", l)
            if m:
                r[f] = m.group(1).strip(); break
        else:
            m = re.match(r"Opening time:\s*(.*)", l)
            if m:
                r["opening"] = split_list(m.group(1)); continue
            m = re.match(r"Filters or features:\s*(.*)", l)
            if m:
                r["features"] = split_list(m.group(1))
    return out


def parse_winter_restaurants(lines):
    out, r, region, meal = [], None, None, None
    for l in lines:
        if REGION_RE.match(l):
            region = title_region(l); meal = None; r = None; continue
        if l in ("Lunch", "Dinner"):
            meal = l; r = None; continue
        m = re.match(r"^\d+\.\s*(.+)", l)
        if m and region:
            name, _, cuisine = m.group(1).partition(" — ")
            r = {"title": name.strip(), "region": region, "meal": meal, "cuisine": cuisine.strip(), "overview": ""}
            out.append(r); continue
        if r and not r["overview"]:
            r["overview"] = l
    return out


MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August",
          "September", "October", "November", "December"]


def parse_events(lines):
    out, group, ev = [], None, None
    for l in lines:
        if REGION_RE.match(l):
            group = l.rstrip(":").strip(); continue
        m = re.match(rf"^({'|'.join(MONTHS)})\s+—\s+(.+)", l)
        if m:
            ev = {"month": m.group(1), "title": m.group(2).strip(), "group": group, "overview": ""}
            out.append(ev); continue
        if ev and not ev["overview"]:
            ev["overview"] = l
    return out


LABELS = ["Price", "Luggage", "Passengers Capacity", "Engine", "Option", "Cruising Speed",
          "Cruise Speed", "From", "To", "Short description"]


def get(flat, label):
    others = "|".join(re.escape(x) for x in LABELS if x != label)
    m = re.search(rf"(?<![A-Za-z]){re.escape(label)}:\s*(.*?)\s*(?=(?:{others}):|$)", flat)
    return m.group(1).strip() if m else ""


def parse_aircraft(lines, kind):
    flat_all = " ".join(lines)
    chunks = re.split(rf"(?:\d+\.\s*)?{kind} model:\s*", flat_all)[1:]
    out = []
    for c in chunks:
        m = re.match(r"(.*?)\s*(?=Price:|From:)", c)
        name = m.group(1).strip()
        rest = c[m.end():]
        out.append({"name": name, "price": get(rest, "Price"), "luggage": get(rest, "Luggage"),
                    "passengers": get(rest, "Passengers Capacity"), "engine": get(rest, "Engine"),
                    "option": get(rest, "Option"), "speed": get(rest, "Cruising Speed") or get(rest, "Cruise Speed"),
                    "from": get(rest, "From"), "to": get(rest, "To"),
                    "description": get(rest, "Short description").rstrip(". ") + "."})
    return out


def parse_cars(lines):
    out, c = [], None
    for l in lines:
        m = re.match(r"Car model:\s*(.*)", l)
        if m:
            c = {"name": m.group(1).strip()}; out.append(c); continue
        if not c:
            continue
        for k, f in (("Price", "price"), ("Passengers/Seats", "passengers"), ("Luggage", "luggage"),
                     ("Short description", "description")):
            m = re.match(rf"{re.escape(k)}:\s*(.*)", l)
            if m:
                c[f] = m.group(1).strip()
    return out


data = {
    "hotels": {"winter": parse_hotels(raw["EVEN Winter Hotels"]), "summer": parse_hotels(raw["EVEN Summer Hotels"])},
    "restaurants": {"winter": parse_winter_restaurants(raw["EVEN Winter Restaurants"]),
                    "summer": parse_summer_restaurants(raw["EVEN Summer Restaurants"])},
    "events": parse_events(raw["EVEN THE LEAGUE EVENTS"]),
    "transfers": {
        "car": parse_cars(raw["EVEN Winter Car Transfer database"]),
        "helicopter": parse_aircraft(raw["EVEN Winter Helicopter Transfer database"], "Helicopter"),
        "jet": {"winter": parse_aircraft(raw["EVEN Winter Jet Transfer database"], "Jet"),
                "summer": parse_aircraft(raw["EVEN Summer Jet Transfer database"], "Jet")},
    },
}
json.dump(data, open(sys.argv[2], "w", encoding="utf-8"), ensure_ascii=False, indent=1)

H = data["hotels"]
print("hotels", len(H["winter"]), len(H["summer"]), "| restaurants", len(data["restaurants"]["winter"]),
      len(data["restaurants"]["summer"]), "| events", len(data["events"]))
for s in ("winter", "summer"):
    bad = [h["title"] for h in H[s] if not (h["overview"] and h["suites"] and h["highlights"] and h["location"])]
    print(s, "incomplete:", bad)
    print(s, "no dining:", [h["title"] for h in H[s] if not h["dining"]], "| no spa:", [h["title"] for h in H[s] if not h["spa"]])
    print(s, "categories:", sorted({h["category"] for h in H[s]}), "comingSoon:", [h["title"] for h in H[s] if h.get("comingSoon")])
print(json.dumps(data["transfers"], ensure_ascii=False, indent=0)[:3000])
print("winter rest missing:", [r["title"] for r in data["restaurants"]["winter"] if not r["overview"] or not r["meal"]])
print("summer rest missing:", [r["title"] for r in data["restaurants"]["summer"] if not (r["overview"] and r["location"])])
print("events:", [(e["month"], e["title"][:30], e["group"]) for e in data["events"]])
