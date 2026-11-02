# Gardian website — UI sandbox

A copy of the Gardian website code for trying out visual changes: colors, gradients,
spacing, typography and the position of elements. Changes are made in a separate branch
and reviewed before they go into the main site.

## Run it locally

Requirements: macOS (or Linux), [Node.js](https://nodejs.org/) 22.22 or newer (npm comes with it)
and Git. The repository is private, so sign in to GitHub first — the easiest way is
[GitHub Desktop](https://desktop.github.com/) (File → Clone repository), or `gh auth login` in the
terminal. Your GitHub password does not work for `git clone`.

```bash
git clone https://github.com/peter1462/gardian_website_client.git
cd gardian_website_client
npm install
npm run dev
```

Open http://127.0.0.1:4321/ in the browser. The page reloads automatically when you save a file.

- `/homepage-a/` — homepage, variant A
- `/homepage-b/` — homepage, variant B

## Where to change things

| What | Where |
| --- | --- |
| Brand colors, fonts, radii, the scale unit (CSS variables) | `src/styles/tokens.css` |
| Global page styles | `src/styles/base.css` |
| A specific block (markup + its styles) | `src/components/homepage/<Block>.astro` |

Each `.astro` component has its markup at the top and its CSS in a `<style>` tag below it.
To move an element, move its markup inside the component (or the component's position in
`src/components/homepage/HomePage.astro`).

Gradients come in three kinds:

- **CSS gradients** (`linear-gradient(...)`) — edit the colors right in the component: `Hero`,
  `CaseStudy`, `InfoAccordion`, and on mobile `ContactBlock` and `SiteFooter`.
- **Soft glow images** — most of the large blurred glows on desktop are pre-rendered pictures,
  `public/images/homepage/glow-*.webp`, set as `background: url(...)` in `ProductsPanel`,
  `InfoAccordion`, `CaseStudy`, `SiteFooter`, `ContactBlock`, `CategoryCards`,
  `CategoryPanelCombined`, `MegaMenu` and `AssistantPanel` (the chat uses `chat-glow.svg`).
  Their colors can't be changed in CSS: replace the image, or swap the `url(...)` for a CSS
  gradient while you experiment.
- **Blurred blobs** — the `<Glow>` component (color, size, blur are its attributes), used in
  `CategoryPanelCombined` and `AssistantPanel`; the input field glow is `InputGlow.astro`.

Texts are in `src/content/*.json`.

## How to edit CSS

1. Run `npm run dev` and open the page. Keep the browser and the editor side by side:
   every save shows up in the browser in about a second.
2. Find the block: right-click the element → **Inspect**. Class names tell you the component —
   `.hero__card` is in `Hero.astro`, `.contact__…` in `ContactBlock.astro`. If unsure, search the
   class name across `src/` in your editor (Cmd+Shift+F in VS Code).
3. Change the rule in that component's `<style>` tag and save. You can try values live in the
   browser's Styles panel first and then copy the final value into the file.

Rules worth knowing:

- **Colors, fonts and radii** — change the variable once in `src/styles/tokens.css`
  (e.g. `--color-plum`) and it updates everywhere it is used. Prefer a variable over a hex
  code inside a component.
- **Styles are local to their component.** A rule in `Hero.astro` affects only the hero, so
  you can't break another block by accident. To style an element that comes from another
  component, edit it in that component (or use `:global(...)`).
- **Desktop sizes are written in Figma pixels at 1440 px** and multiplied by the scale unit:
  `padding: calc(32 * var(--u));` = 32 px on a 1440 px screen, scaled down on smaller ones.
  Keep this pattern so the layout keeps matching Figma.
- **Breakpoints:** desktop styles sit inside `@media (min-width: 1024px)`, tablet and phone
  inside `@media (max-width: 1023px)` (a few blocks add in-between tablet ranges). Check both
  after a change (Inspect → device toolbar).
- Don't edit `dist/` or `node_modules/` — they are generated.

## How to submit changes

1. Create your own branch — never work in `main`:
   ```bash
   git checkout -b ui/your-change-name
   ```
2. Make changes, check them in the browser, then commit:
   ```bash
   git add -A
   git commit -m "Short description of the change"
   git push -u origin ui/your-change-name
   ```
3. On GitHub open a **Pull Request** from your branch into `main` and describe what you changed
   (screenshots help). Please leave the merge to us: we review it, bring it into the main site
   and then update this repository.

Please don't add new packages (`npm install <something>`) — if you need one, ask first.
