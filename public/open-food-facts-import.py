#!/usr/bin/env python3
"""Builds Macro/Foods/products.dat, the UK supermarket own-brand products
Macro matches spoken meals against ("a Tesco chicken club sandwich"), from
the Open Food Facts product export.

    curl -s https://static.openfoodfacts.org/data/en.openfoodfacts.org.products.csv.gz \\
      | gunzip | python3 -I Tools/FoodTable/import_off.py

or, from an export already cut down to UK rows (same columns as the export):

    python3 -I Tools/FoodTable/import_off.py --tsv uk.tsv

Data: Open Food Facts (https://world.openfoodfacts.org), made available under
the Open Database License (ODbL) v1.0; individual contents under the Database
Contents License. products.dat is a Derivative Database and is itself made
available under the ODbL: https://opendatacommons.org/licenses/odbl/1-0/.
This script is the method used to make it.

What's kept: products sold in the UK whose brand is one of nine supermarkets
or their own labels, with energy, protein, carbohydrate and fat per 100 g
present and adding up (4 kcal/g protein and carbohydrate, 9 fat, 2 fibre,
7 alcohol, to within 15% or 20 kcal) — a cheap test that catches most
mistyped or per-serving panels. One product is kept per retailer and name
(the most scanned of those whose energy is near the group's middle). Values are the label's, as entered by Open Food Facts
contributors; they are not checked further.

Output: raw-deflate-compressed UTF-8 lines, tab separated, sorted by retailer:
retailer, name, kcal, protein, carbs, fat, fibre, alcohol grams (per 100 g or
ml), serving grams, grams of one item (one pack, or one of a multipack),
liquid (1/0), extra words (generic name and category), scans, kind (the
category's main word: "sandwich", "sheet"), items in the pack (for a
multipack, or a count at the front of the name).
"""
import argparse
import collections
import html
import os
import re
import shutil
import statistics
import sys
import zlib

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(os.path.join(HERE, "..", "..", "Macro", "Foods", "products.dat"))
# The licence asks for the method to be public, and for the Derivative Database
# itself to be available, unrestricted: usemacro.app serves both next to its
# food data page, from the website repo (workingmostly/macro-website), checked
# out beside this one. The data is the same rows as products.dat, as plain
# gzipped text with a header and the retailers by name.
SITE_PUBLIC = os.path.abspath(os.path.join(HERE, "..", "..", "..", "macro-website", "public"))
PUBLISHED = os.path.join(SITE_PUBLIC, "open-food-facts-import.py")
PUBLISHED_DATA = os.path.join(SITE_PUBLIC, "open-food-facts-uk-products.tsv.gz")
COLUMNS = ["retailer", "name", "kcal", "protein_g", "carbs_g", "fat_g", "fibre_g", "alcohol_g",
           "serving_g", "item_g", "liquid", "extra_words", "scans", "kind", "items_in_pack"]


def publish_data(text, path=PUBLISHED_DATA):
    """Writes the unrestricted copy of the product rows (see PUBLISHED_DATA)."""
    import gzip
    rows = ["\t".join(COLUMNS)]
    for line in text.decode("utf-8").split("\n"):
        fields = line.split("\t")
        fields[0] = RETAILERS[int(fields[0])]
        rows.append("\t".join(fields))
    with gzip.open(path, "wb", compresslevel=9) as f:
        f.write(("\n".join(rows) + "\n").encode("utf-8"))

# Order matters: the first rule whose test matches a brand tag wins. Tags
# are tested word by word, so "deluxe-lidl" is Lidl and "haldiram-s" isn't Aldi.
RETAILERS = ["tesco", "sainsburys", "asda", "morrisons", "waitrose", "ms", "aldi", "lidl", "coop"]
RULES = [
    ("ms", lambda t, w: t != "m-m-s" and (t in ("m-s", "ms", "m-and-s") or t.startswith("m-s-")
                                          or "marks-spencer" in t or "marks-and-spencer" in t)),
    ("tesco", lambda t, w: "tesco" in w or "tescos" in w),
    ("sainsburys", lambda t, w: "sainsbury" in w or "sainsburys" in w or t.startswith("taste-the-difference")),
    ("asda", lambda t, w: "asda" in w),
    ("morrisons", lambda t, w: "morrisons" in w or "morrison" in w),
    ("waitrose", lambda t, w: "waitrose" in w),
    ("coop", lambda t, w: "coop" in w or "co-op" in t or "co-operative" in t),
    ("aldi", lambda t, w: "aldi" in w or t in ALDI_LABELS),
    ("lidl", lambda t, w: "lidl" in w or t in LIDL_LABELS),
]
# Own labels sold only by Aldi or Lidl in the UK.
ALDI_LABELS = {
    "specially-selected", "crownfield", "snackrite", "harvest-morn", "four-seasons", "dairyfine",
    "grandessa", "everyday-essentials", "the-deli", "nature-s-pick", "brooklea", "cowbelle", "village-bakery",
    "ashfield-farm", "the-fishmonger", "hearty-food-co", "inspired-cuisine", "bramwells",
    "moser-roth", "belmont", "the-pantry", "worldwide-foods", "baker-street", "colway", "mamia", "elevation",
}
LIDL_LABELS = {
    "deluxe", "chef-select", "milbona", "alesto", "freshona", "pilos", "cien", "w5", "baresa", "combino",
    "solevita", "vitasia", "crusti-croc", "trattoria-alfredo", "harvest-basket", "rowan-hill", "simply",
    "birchwood", "dulano", "favorina", "fin-carre", "j-d-gross", "kania", "mcennedy", "oaklands", "realvalley",
    "sondey", "tower-gate", "vemondo", "goldessa", "bellarom", "linessa", "maribel",
}

# Shop and label words dropped from the front of names: "Tesco Finest
# Chicken Kiev" is said, and shown, as the shop plus "chicken kiev".
SHOP = r"(?:by\s+)?(?:tesco'?s?|sainsbury'?s?|asda|morrisons?'?s?|waitrose|m\s?(?:&|and|\+)\s?s|marks\s(?:&|and)\sspencers?|aldi|lidl|co-?\s?op|the\sco-operative)"
LABEL = (r"(?:finest\*?|taste\sthe\sdifference|extra\sspecial|exceptional|the\sbest|specially\sselected|deluxe"
         r"|irresistible|essential|collection|food|plant\s(?:chef|kitchen|menu|pioneers)|wicked\skitchen|love\slife"
         r"|duchy(?:\sorganic)?|eat\swell|be\sgood\sto\syourself|just\sessentials|gastropub|stockwell\s&\sco\.?"
         r"|hearty\sfood\sco\.?|organic)")
PREFIXES = re.compile(rf"^(?:{SHOP}\b[\s\-:*]*)?(?:{LABEL}\b[\s\-:*]*)*", re.I)
SUFFIX = re.compile(rf"[\s\-,(]+{SHOP}(?:\s+{LABEL})*(?:\s+own)?\)?$", re.I)
# The shop's name in the middle, as scanned labels often have it ("Cook from
# frozen 11 mins TESCO CALORIE CONTROLLED ..."): what's after it is the name.
MIDDLE = re.compile(rf"\b{SHOP}(?:\s+{LABEL})*\b\s*", re.I)
# Category words too general to say what a product is.
GENERAL_KINDS = {"meals", "meal", "products", "foods", "food", "dishes", "snacks", "groceries", "mixes", "items",
                 "beverages", "drinks", "plant", "based", "and", "frozen", "fresh", "prepared"}
SIZE = re.compile(r"\b\d+(?:[.,]\d+)?\s*(?:x\s*\d+(?:[.,]\d+)?\s*)?(?:g|kg|ml|cl|l|ltr|litres?|pk|pack|pcs)\b\.?", re.I)
COUNT = re.compile(r"^(\d{1,2})\s+(?=[a-z])", re.I)
FAKE_SERVING = re.compile(r"\s*(?:1\s*)?(?:portion|serving|serve)?\s*\(?\s*100\s*(?:g|gr|grams?|ml)?\s*\)?\s*", re.I)


def tag(text):
    text = text.split(":", 1)[-1].lower()
    return re.sub(r"[^a-z0-9]+", "-", text).strip("-")


def number(text):
    try:
        value = float(text)
    except ValueError:
        return None
    return value if value == value and abs(value) != float("inf") else None


def clean_name(name):
    """The name as it's said, and any count at its front ("4 Garlic Chicken Kievs")."""
    name = html.unescape(html.unescape(name)).replace("’", "'").replace("‘", "'")
    name = re.sub(r"\s+", " ", name).strip()
    for _ in range(2):
        name = PREFIXES.sub("", name).strip(" -–,:*")
    name = SUFFIX.sub("", name)
    parts = MIDDLE.split(name, maxsplit=1)
    if len(parts) == 2:
        before, after = parts[0].strip(" -–,:*"), parts[1].strip(" -–,:*")
        junk_before = not before or re.search(r"\d|[#+]", before) or not looks_like_text(before)
        name = after if junk_before and len(after.split()) >= 2 else f"{before} {after}".strip()
    name = SIZE.sub("", name)
    name = re.sub(r"\s+", " ", name).strip(" -–,:()*")
    count = None
    match = COUNT.match(name)
    if match and 2 <= int(match.group(1)) <= 24:
        count = int(match.group(1))
        name = name[match.end():]
    return name, count


def looks_like_text(name):
    words = name.split()
    good = sum(1 for w in words if re.fullmatch(r"[A-Za-z][A-Za-z'&.-]*", w))
    return len(words) > 0 and good / len(words) >= 0.6


def pack(quantity_text, product_quantity):
    """Grams (or ml) of one item, how many items, and whether it's a drink,
    from '500 ml' or '6 x 25 g' (one item of 25 g, six of them)."""
    text = quantity_text.lower().replace(",", ".")
    liquid = bool(re.search(r"\d\s*(ml|cl|l|ltr|litre)s?\b", text))
    multi = re.search(r"(\d+)\s*x\s*(\d+(?:\.\d+)?)\s*(g|ml)\b", text)
    if multi:
        return float(multi.group(2)), int(multi.group(1)), liquid
    grams = number(product_quantity)
    if grams is None:
        match = re.search(r"(\d+(?:\.\d+)?)\s*(kg|g|ml|cl|l)\b", text)
        if match:
            grams = float(match.group(1)) * {"kg": 1000, "g": 1, "ml": 1, "cl": 10, "l": 1000}[match.group(2)]
    return (grams if grams and 0 < grams <= 20000 else None), None, liquid


def rows(args):
    if args.tsv:
        source = open(args.tsv, encoding="utf-8", errors="replace")
    else:
        source = (raw.decode("utf-8", "replace") for raw in sys.stdin.buffer)
    header = next(iter(source)).rstrip("\n").split("\t")
    index = {name: i for i, name in enumerate(header)}
    countries = index.get("countries_tags")  # absent from an export already cut to the UK
    for line in source:
        if countries is not None and "united-kingdom" not in line:
            continue
        cols = line.rstrip("\n").split("\t")
        if len(cols) != len(header):
            continue
        if countries is not None and "en:united-kingdom" not in cols[countries]:
            continue
        yield {name: cols[i] for name, i in index.items()}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--tsv", help="an export already cut down to UK rows")
    parser.add_argument("--out", default=OUT)
    args = parser.parse_args()

    stats = collections.Counter()
    groups = collections.defaultdict(list)
    for row in rows(args):
        stats["uk"] += 1
        retailer = None
        for brand_tag in (tag(t) for t in row["brands_tags"].split(",") + row["brands"].split(",") if t.strip()):
            words = set(brand_tag.split("-"))
            retailer = next((r for r, test in RULES if test(brand_tag, words)), None)
            if retailer:
                break
        if not retailer:
            continue
        stats["retailer"] += 1
        kcal, protein, carbs, fat = (number(row[k]) for k in ("energy-kcal_100g", "proteins_100g", "carbohydrates_100g", "fat_100g"))
        if kcal is None and number(row["energy_100g"]) is not None:
            kcal = number(row["energy_100g"]) / 4.184
        if None in (kcal, protein, carbs, fat):
            stats["no nutrition"] += 1
            continue
        item_grams, items, liquid = pack(row["quantity"], row["product_quantity"])
        fibre = number(row["fiber_100g"]) or 0
        # Open Food Facts gives alcohol as % ABV; grams of it are 0.789 × that,
        # and only drinks have any.
        alcohol = (number(row["alcohol_100g"]) or 0) * 0.789 if liquid else 0
        if not (0 <= kcal <= 900 and 0 <= protein <= 100 and 0 <= carbs <= 100 and 0 <= fat <= 100
                and 0 <= fibre <= 100 and protein + carbs + fat + fibre <= 105):
            stats["impossible values"] += 1
            continue
        counted = 4 * protein + 4 * carbs + 9 * fat + 2 * fibre + 7 * alcohol
        if abs(counted - kcal) > max(0.15 * kcal, 20):
            stats["doesn't add up"] += 1
            continue
        name, count = clean_name(row["product_name"] or row["abbreviated_product_name"] or "")
        if len(name) < 3 or not looks_like_text(name):
            stats["no usable name"] += 1
            continue
        serving = number(row["serving_quantity"])
        # "1 portion (100 g)" is usually the per-100 g panel, not a portion.
        if serving == 100 and FAKE_SERVING.fullmatch(row["serving_size"] or ""):
            serving = None
            stats["100 g servings dropped"] += 1
        if serving is not None and not (2 <= serving <= 1500):
            serving = None
        # "4 Garlic Chicken Kievs" in a 500 g pack: one is 125 g.
        if items is None and count and item_grams:
            item_grams, items = item_grams / count, count
        if serving is not None and item_grams and serving > item_grams * 1.05 and not items:
            serving = None
        categories = [c.split(":", 1)[-1] for c in row["categories_tags"].split(",") if c]
        category = categories[-1].replace("-", " ") if categories else ""
        head = re.split(r"\b(?:in|with|from|for|of)\b", category)[0].split()
        kind = head[-1] if head and head[-1] not in GENERAL_KINDS else ""
        extra = " ".join(w for w in (row["generic_name"] + " " + category).lower().split() if w.isalpha())
        extra = extra[:100].rsplit(" ", 1)[0] if len(extra) > 100 else extra
        scans = int(number(row["unique_scans_n"]) or 0)
        key = (retailer, re.sub(r"[^a-z0-9]+", " ", name.lower()).strip())
        groups[key].append((retailer, name, kcal, protein, carbs, fat, fibre, alcohol, serving, item_grams, liquid,
                            extra, scans, kind, int((number(row["completeness"] or "0") or 0) * 100),
                            int(number(row["last_modified_t"]) or 0), items))

    # One product per shop and name: the most scanned of those whose energy
    # is near the group's middle, so one mistyped panel can't win on scans.
    best = {}
    for key, group in groups.items():
        stats["duplicates merged"] += len(group) - 1
        middle = statistics.median(r[2] for r in group)
        near = [r for r in group if abs(r[2] - middle) <= max(0.25 * middle, 15)] or group
        best[key] = max(near, key=lambda r: (r[12], r[14], r[15]))

    def fmt(value):
        if value is None:
            return ""
        return str(int(value)) if float(value).is_integer() else f"{value:.1f}"

    lines = []
    for record in sorted(best.values(), key=lambda r: (RETAILERS.index(r[0]), r[1].lower())):
        retailer, name, kcal, protein, carbs, fat, fibre, alcohol, serving, item_grams, liquid, extra, scans, kind = record[:14]
        items = record[16]
        lines.append("\t".join([
            str(RETAILERS.index(retailer)), name.replace("\t", " "), fmt(round(kcal)), fmt(round(protein, 1)),
            fmt(round(carbs, 1)), fmt(round(fat, 1)), fmt(round(fibre, 1)), fmt(round(alcohol, 1)),
            fmt(serving and round(serving)), fmt(item_grams and round(item_grams)), "1" if liquid else "0", extra,
            str(min(scans, 9999)), kind, str(items or ""),
        ]))
    text = "\n".join(lines).encode("utf-8")
    deflate = zlib.compressobj(9, zlib.DEFLATED, -15)
    data = deflate.compress(text) + deflate.flush()
    with open(args.out, "wb") as f:
        f.write(data)

    per_retailer = collections.Counter(r[0] for r in best.values())
    print(f"UK products {stats['uk']:,}; supermarket own-brand {stats['retailer']:,}")
    for reason in ("no nutrition", "impossible values", "doesn't add up", "no usable name", "duplicates merged",
                   "100 g servings dropped"):
        print(f"  left out, {reason}: {stats[reason]:,}")
    print(f"kept {len(best):,}: " + ", ".join(f"{r} {per_retailer[r]:,}" for r in RETAILERS))
    print(f"wrote {args.out}: {len(text) / 1e6:.1f} MB of text, {len(data) / 1e6:.1f} MB compressed")
    if not os.path.isdir(SITE_PUBLIC):
        print(f"WARNING: {SITE_PUBLIC} not found. Check out workingmostly/macro-website beside this repo and run "
              "again: the licence needs the script and the product data published with each new products.dat.")
        return
    shutil.copyfile(os.path.abspath(__file__), PUBLISHED)
    print(f"copied this script to {PUBLISHED} for usemacro.app")
    publish_data(text)
    print(f"wrote {PUBLISHED_DATA} for usemacro.app")


if __name__ == "__main__":
    main()
