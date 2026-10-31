# Gardian website — UI sandbox

A copy of the Gardian website code for trying out visual changes: colors, gradients,
spacing, typography and the position of elements. Changes are made in a separate branch
and reviewed before they go into the main site.

## Run it locally

Requirements: [Node.js](https://nodejs.org/) 22.22 or newer (npm comes with it) and Git.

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
| Brand colors, fonts, shared spacing (CSS variables) | `src/styles/tokens.css` |
| Global page styles | `src/styles/base.css` |
| A specific block (markup + its styles) | `src/components/homepage/<Block>.astro` |

Each `.astro` component has its markup at the top and its CSS in a `<style>` tag below it.
To move an element, move its markup inside the component (or the component's position in
`src/components/homepage/HomePage.astro`).

Gradients currently live inside these components: `Hero`, `CaseStudy`, `InfoAccordion`,
`ContactBlock`, `ProductsPanel`, `AssistantForm`, `AssistantPanel`, `SiteFooter`.

Texts are in `src/content/*.json`.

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
   (screenshots help). We review it and bring it into the main site.

Please don't add new packages (`npm install <something>`) — if you need one, ask first.
