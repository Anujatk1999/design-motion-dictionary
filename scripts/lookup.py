#!/usr/bin/env python3
"""Look up design words in the Design & Motion Dictionary. Stdlib only.

  python scripts/lookup.py kerning              # best matches for a word
  python scripts/lookup.py "text spacing" -n 5  # search definitions too
  python scripts/lookup.py --id kerning         # one entry by id
  python scripts/lookup.py --category Typography
  python scripts/lookup.py --list               # disciplines and categories
  add --json to any command for machine-readable output
"""
import argparse, json, pathlib, sys

DATA = pathlib.Path(__file__).resolve().parent.parent / "data" / "vocabulary.json"


def load():
    return json.loads(DATA.read_text(encoding="utf-8"))


def score(t, q):
    q = q.lower()
    name = t["term"].lower()
    aliases = [a.lower() for a in t.get("aliases", [])]
    if q == name or q in aliases or q == t["id"]:
        return 100
    if name.startswith(q) or any(a.startswith(q) for a in aliases):
        return 60
    if q in name or any(q in a for a in aliases):
        return 40
    words = q.split()
    text = " ".join([name, *aliases, t["definition"], t.get("example", ""), t["category"]]).lower()
    hits = sum(w in text for w in words)
    return 20 * hits // len(words) if words else 0


def search(terms, q, n):
    ranked = sorted(((score(t, q), t) for t in terms), key=lambda p: -p[0])
    return [t for s, t in ranked if s > 0][:n]


def show(t):
    out = [f"{t['term']}  [{t['discipline']} / {t['category']}]  id={t['id']}", f"  {t['definition']}"]
    if t.get("example"):
        out.append(f"  Look for: {t['example']}")
    if t.get("aliases"):
        out.append(f"  Also called: {', '.join(t['aliases'])}")
    if t.get("prompt"):
        out.append(f"  Prompt phrase: {t['prompt']}")
    out.append(f"  Page: https://postergrammar.com/dictionary#{t['id']}")
    return "\n".join(out)


def main(argv=None):
    p = argparse.ArgumentParser(description="Search the Design & Motion Dictionary")
    p.add_argument("query", nargs="?")
    p.add_argument("--id")
    p.add_argument("--category")
    p.add_argument("--discipline")
    p.add_argument("--list", action="store_true")
    p.add_argument("-n", type=int, default=3)
    p.add_argument("--json", action="store_true")
    a = p.parse_args(argv)
    d = load()
    terms = d["terms"]
    if a.list:
        res = d["disciplines"]
        print(json.dumps(res, indent=1, ensure_ascii=False) if a.json else
              "\n".join(f"{k}: {', '.join(v)}" for k, v in res.items()))
        return 0
    if a.id:
        res = [t for t in terms if t["id"] == a.id]
    elif a.category or a.discipline:
        res = [t for t in terms if (not a.category or t["category"].lower() == a.category.lower())
               and (not a.discipline or t["discipline"].lower() == a.discipline.lower())]
    elif a.query:
        res = search(terms, a.query, a.n)
    else:
        p.print_help()
        return 1
    if a.json:
        print(json.dumps(res, indent=1, ensure_ascii=False))
    else:
        print("\n\n".join(map(show, res)) if res else "No match. Try a shorter word or --list.")
    return 0 if res else 2


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.exit(main())
