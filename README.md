# AI Expedition

A first-person 3D learning portal about AI. No build step: open `index.html` in a browser or host the folder on GitHub Pages.

## Where to edit

| I want to change... | Edit this file |
|---|---|
| Guide portrait, creature and rock images, certificate seal, clearing models, narration recordings | `js/config.js` |
| Lesson text, quiz questions, missions, career connections, glossary | `js/content.js` |
| Colors, fonts, layout, animations | `css/styles.css` |
| XP, levels, badges, rewards, unlock rules | `js/state.js` |
| Sound effects and narration | `js/audio.js` |
| The forest: trees, objects, guide, movement | `js/world.js` |
| Learning-object panels and quiz types | `js/lesson.js` |
| Mini games | `js/games.js` |
| Certificate look and download | `js/certificate.js` |
| Pages, HUD, settings, tabs | `js/app.js` |

## Notes
- Script order in `index.html` matters. Add new files before `app.js`.
- Images in `config.js` can be normal paths (for example `images/fox.png`) when hosted, or data URIs.
- Progress is saved in the browser's localStorage.
- Claude voices only work on claude.ai. Elsewhere, narration uses recordings or the browser voice.
- Needs an internet connection for React, three.js, and fonts (loaded from CDNs).

## Reading the code
- Each file starts with a short key to its abbreviations.
- Lesson data in `js/content.js` is plain text and easy to edit. Keep the commas and quotes.
- HTML inside the JavaScript is written one tag per line so you can see the page structure.
