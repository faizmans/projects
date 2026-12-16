# Zyrac AI Lab website

Plain HTML, CSS and JavaScript. No framework and no install needed.

## Run it
- **Codespaces / any computer:** in this folder run `python3 -m http.server 8000` and open port 8000.
- **Put it online:** upload the whole folder to any web host (GitHub Pages, Netlify, Vercel).
- **One single file (optional):** `python3 build.py` makes `dist/zyrac-ai-lab.html`.

## Where to change things

| I want to change...                                   | Open this file            |
| ----------------------------------------------------- | ------------------------- |
| Teacher name, experience, note, "In my class" lines   | `js/config.js` (`teacher`). Each can differ for Classes 5-8 and 9-12 |
| WhatsApp number (messages and booking)                | `js/config.js` (`SITE`), then `index.html` (search `9773423956`, 3 places) |
| Week names, class topics, projects                    | `js/config.js` (`data`, `topics`) |
| Benefit cards ("Sound familiar?")                     | `js/config.js` (`habits`) |
| "Can you spot the AI?" items                          | `js/config.js` (`things`) |
| Hero lens text                                        | `js/config.js` (`screen`) |
| Page headings, paragraphs, FAQ, footer                | `index.html` |
| Batch timings, seat options (Saturday / Sunday ...)   | `js/booking.js` (`times`) |
| Colours and fonts                                     | `css/base.css` (top of file) |
| Any one section's look                                | the css file with its name |

## Files
```
index.html        page content, in order, each section marked <!-- SECTION -->
css/              base, header, preloader, hero, awareness, lab, course, teacher, booking, faq, footer
js/               config (your words), core, preloader, booking, course, habits, lab, hero, nav, teacher, main
assets/logo.png   your logo
build.py          optional: bundles everything into one file
```
Each css file keeps its own phone and tablet rules inside `@media` blocks. Later rules win over earlier ones.
`js/main.js` always runs last. The JS files load in the order shown at the bottom of `index.html`.

## Before you share the site
- Booking only sends a WhatsApp message. It cannot count seats. Confirm each request yourself.
- Add the teacher's real experience and note in `js/config.js`.
