import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

const identity = {
  stableId: z.string().regex(/^[a-z][a-z0-9-]*$/),
  locale: z.enum(['en']),
};
const requiredText = z.string().trim().min(1);
const slug = z.string().regex(/^[a-z][a-z0-9-]*$/);

const pages = defineCollection({
  loader: file('src/content/pages.json'),
  schema: z.object({
    ...identity,
    title: requiredText,
    heading: requiredText,
    body: requiredText,
  }),
});

const messages = defineCollection({
  loader: file('src/content/messages.json'),
  schema: z.object({ ...identity, text: requiredText }),
});

// Homepage content shared by both layout variants. Layout differences live in components,
// not in content: both variants render the same texts, images and link labels.
const link = z.object({ id: slug, label: requiredText });
const image = z.object({ src: requiredText, alt: z.string() });

const homepage = defineCollection({
  loader: file('src/content/homepage.json'),
  schema: z.object({
    ...identity,
    title: requiredText,
    description: requiredText,
    // opensMenu: the header item expands the site mega menu (Figma Desktop - 15) instead of linking out.
    nav: z.array(link.extend({ opensMenu: z.boolean().optional() })).min(1),
    hero: z.object({ heading: requiredText, image: image }),
    intro: z.object({ heading: requiredText, text: requiredText, link: link }),
    products: z.object({
      // Section heading above the products card (Figma, 2026-10-30: 40px headers above blocks).
      heading: requiredText,
      // A product with a `scene` shows its interactive 3D scene while its accordion item is open (Ty-Gard — truck with
      // IBC totes, Shock-Gard — railcar with transmissions). `image` is the poster / no-WebGL fallback of that scene;
      // `layers` are its layer toggles, top to bottom (the id also names the button glyph).
      items: z
        .array(
          z.object({
            id: slug,
            title: requiredText,
            description: z.string().optional(),
            scene: z
              .object({
                image: image,
                label: requiredText,
                layers: z
                  .array(
                    z.object({
                      id: z.enum(['container', 'ty-patch', 'ty-gard', 'railcar', 'cargo', 'shock-gard']),
                      label: requiredText,
                    }),
                  )
                  .min(1),
              })
              .optional(),
          }),
        )
        .min(1),
      // Viewer texts shared by the product scenes.
      model: z.object({
        loading: requiredText,
        // Rotate hint (pointer / touch wording, as in the Tech Hub viewer) and the viewer button labels
        // (home, zoom in / out — the Tech Hub's "Zoom in" / "Zoom out" titles).
        hintPointer: requiredText,
        hintTouch: requiredText,
        reset: requiredText,
        zoomIn: requiredText,
        zoomOut: requiredText,
        // Accessible name of the layer toggle group (buttons from Anton's Figma; button names come with each scene).
        layersLabel: requiredText,
      }),
      link: link,
    }),
    assistant: z.object({
      title: requiredText,
      text: requiredText,
      placeholder: requiredText,
      submitLabel: requiredText,
    }),
    // Floating "Gardian AI Assistant" chat (Figma component "Gardian Assistant / Chat", node 1088:1062,
    // states Open / Minimized / Minimized new reply, each with a hover bar); interface only, no backend. `greeting` opens an
    // empty conversation; `sample` is the conversation drawn in Figma: its answer and cards are the
    // scripted demo reply to the first message of a conversation, and ?chat=sample shows it whole.
    chat: z.object({
      title: requiredText,
      status: requiredText,
      newReplyLabel: requiredText,
      greeting: requiredText,
      placeholder: requiredText,
      submitLabel: requiredText,
      minimizeLabel: requiredText,
      expandLabel: requiredText,
      menuLabel: requiredText,
      newConversation: requiredText,
      handoff: requiredText,
      typingLabel: requiredText,
      suggestions: z.array(requiredText).min(1),
      sample: z.object({
        user: requiredText,
        answer: requiredText,
        // Resource cards under the answer: a photo thumbnail or a text tile (e.g. "3D").
        resources: z
          .array(
            z.object({
              id: slug,
              title: requiredText,
              meta: requiredText,
              image: image.optional(),
              tile: requiredText.optional(),
            }),
          )
          .min(1),
      }),
    }),
    // Section heading above the categories block, shared by both variants.
    categoriesHeading: requiredText,
    // tags: the one-line summary on the card; items: the full list shown on hover (Figma component
    // variants 1088:1382 / 1088:1393 / 1088:1407).
    categories: z
      .array(
        z.object({
          id: slug,
          title: requiredText,
          tags: z.array(requiredText).min(1),
          items: z.array(requiredText).min(1),
          image: image,
        }),
      )
      .min(1),
    contact: z.object({ heading: requiredText, links: z.array(link).min(1) }),
    caseStudy: z.object({
      label: requiredText,
      quoteMain: requiredText,
      quoteAccent: requiredText,
      links: z.array(link).min(1),
    }),
    info: z.object({
      items: z.array(z.object({ id: slug, title: requiredText, text: z.string().optional() })).min(1),
      image: image,
      link: link,
    }),
    footer: z.object({
      tagline: requiredText,
      columns: z.array(z.object({ id: slug, title: requiredText, links: z.array(link).min(1) })).min(1),
      contact: z.object({ title: requiredText, links: z.array(link).min(1) }),
      copyright: requiredText,
      legal: z.array(link).min(1),
    }),
  }),
});

export const collections = { pages, messages, homepage };
