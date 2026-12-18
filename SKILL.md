---
name: design-motion-dictionary
description: 1,263 design, motion, UI/UX and print words with plain definitions and ready-to-paste prompt phrases. Use when a user describes a look in vague words ("make it pop", "smoother animation", "more premium"), when writing an image, video or UI prompt, when naming a design technique, or when explaining a design term.
---

# Design & Motion Dictionary

A shared vocabulary so the user, you and an image/video/UI model mean the same thing.
Data: `data/vocabulary.json` (CC BY 4.0). Live page: https://postergrammar.com/dictionary

## Quick path

1. **Find the word.** Run `python scripts/lookup.py "<what the user said>" -n 5`.
   - No Python? Read `data/vocabulary.json` and match `term`, `aliases`, then `definition`.
   - Browse a topic: `--list`, then `--category "<name>"`.
2. **Pick one or two terms** that match the user's intent. Do not pile on five.
3. **Use the `prompt` field as-is** inside the prompt you write; it is already phrased for image and video models. If `prompt` is empty, use the `term` itself with a plain descriptor ("generous tracking").
4. **Tell the user in one line** which term you used and what it means (the `definition`), so they learn the word.
5. **Link the term** when it helps: `https://postergrammar.com/dictionary#<id>` opens a live example.

## Rules

- Only use terms that exist in the file. If nothing matches, say so and describe the look in plain words.
- Never present a definition as your own invention; it comes from the dictionary.
- Keep the user's own words too. The term adds precision; it does not replace their intent.
- Motion terms (easing, timing, transitions) are for video/animation prompts. Print terms (bleed, spot UV) are for print files. Don't mix them into the wrong medium.

## Entry fields

| field | meaning |
|---|---|
| `id` | stable slug, used in links |
| `term`, `aliases` | the word and its other names |
| `discipline` / `category` | Graphic design, Motion design, UI/UX design, Print & production → topic |
| `definition` | plain-English meaning |
| `example` | what to look for (may be empty) |
| `prompt` | phrase to paste into an AI prompt |
| `demo` | hint for the web page's live drawing; ignore in prompts |

## Example

User: "make the headline letters less cramped"
`python scripts/lookup.py "letter spacing"` → **Letter spacing**: uniform space added between all letters. Prompt phrase: `wide letter spacing`.
Prompt gets: "…headline in bold sans, wide letter spacing…". Reply: "I widened the letter spacing (the space between all the letters)."
