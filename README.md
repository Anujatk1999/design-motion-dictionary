# Design & Motion Dictionary

1,263 design, motion, UI/UX and print words, each with a plain definition and, for many, a ready-to-paste phrase for AI prompts. Built by [Poster Grammar](https://postergrammar.com).

**Live:** https://postergrammar.com/dictionary · every word links directly, e.g. [/dictionary#kerning](https://postergrammar.com/dictionary#kerning)

![The Design & Motion Dictionary](docs/img/home.png)

| Every word has a live example | Open a word for its meaning and prompt phrase | Works on phones |
|---|---|---|
| <img src="docs/img/grid.png" alt="Grid of words with code-drawn examples"> | <img src="docs/img/entry.png" alt="The Easing entry with an animated example"> | <img src="docs/img/mobile.png" alt="The dictionary on a phone" width="220"> |

It exists so people, agents and image/video models use the same words: "make it pop" becomes *high contrast, a single accent colour, generous negative space*.

| Discipline | Topics |
|---|---|
| Graphic design | layout, typography, colour, styles, imagery, branding, effects |
| Motion design | animation principles, easing, transitions, techniques, camera, formats |
| UI/UX design | components, navigation, forms, states, patterns, accessibility, research, UX writing… |
| Print & production | presses, prepress, ink, paper and finishes, binding, folds, publishing |

## What's in the repo

```
SKILL.md              Agent skill: how an agent finds and uses terms
data/vocabulary.json  The dictionary (open data, CC BY 4.0)
scripts/lookup.py     Search from the command line (Python 3.8+, no installs)
site/                 The web page: search, filters, A–Z, swipe cards, live code-drawn examples
```

## Use it with your agent

**Claude Code / Claude Agent SDK.** Clone this repo into your skills folder; `SKILL.md` sits at the root, so the folder is the skill:

```
git clone https://github.com/Anujatk1999/design-motion-dictionary .claude/skills/design-motion-dictionary
```

The agent then picks it up whenever a user describes a look, writes an image/video/UI prompt or asks what a design word means.

**Any other agent (ChatGPT, Cursor, custom).** Paste `SKILL.md` into the system prompt or project instructions, and give the agent `data/vocabulary.json` as a file or let it run `scripts/lookup.py`.

**Hosted, no setup.** Connect the Poster Grammar MCP server: https://postergrammar.com/mcp

## Command line

```
python scripts/lookup.py kerning                 # best matches
python scripts/lookup.py "text spacing" -n 5     # searches definitions too
python scripts/lookup.py --id letter-spacing     # one entry
python scripts/lookup.py --category Typography   # a whole topic
python scripts/lookup.py --list                  # all disciplines and topics
python scripts/lookup.py kerning --json          # JSON output for tools
```

## The data

`data/vocabulary.json` is `{ name, version, license, fields, disciplines, count, terms: [...] }`. Each term:

```json
{
  "id": "letter-spacing",
  "term": "Letter spacing",
  "discipline": "Graphic design",
  "category": "Typography",
  "definition": "Uniform space added or removed between all letters in a run of text.",
  "example": "",
  "aliases": [],
  "prompt": "wide letter spacing",
  "demo": "…"
}
```

`id` is stable, so links and references keep working across versions. `prompt` can be empty; use the term itself then. `demo` only drives the web page's drawing.

## Run the web page locally

The page loads its data with `fetch`, so serve the repo root instead of opening the file directly:

```
python -m http.server 8000
```

Then open http://localhost:8000/site/. Every illustration is drawn in code (SVG + CSS); there are no image files.

## Contributing

Corrections and new words are welcome. Edit `data/vocabulary.json`, keep `id` unique and lowercase-hyphenated, keep definitions to one plain sentence, and run `python scripts/lookup.py --id <your-id>` to check it. Then regenerate the page's bundled copy:

```
python -c "import json;d=json.load(open('data/vocabulary.json',encoding='utf-8'));open('site/vocabulary.js','w',encoding='utf-8').write('window.PG_VOCAB = '+json.dumps(d,ensure_ascii=False,indent=1)+';')"
```

## License

- Data (`data/`): [CC BY 4.0](LICENSE-DATA). Credit "Poster Grammar Design & Motion Dictionary" with a link to https://postergrammar.com/dictionary.
- Code (`scripts/`, `site/`): [MIT](LICENSE).
- Fonts in `site/fonts/` (Outfit, DM Sans): SIL Open Font License 1.1, see [site/fonts/OFL.txt](site/fonts/OFL.txt).
- The Poster Grammar name and logo are not covered by these licenses.
