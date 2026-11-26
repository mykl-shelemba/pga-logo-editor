# PGA Studio

A client-side SVG logo editor and brand preview studio for **Premiun Gradnja Adria**. The bundled artwork is `PGA.svg`. Its paths, transforms, view box, and source fills are retained independently of the editor's styling and company-name controls.

## Run locally

With Node.js 24 and pnpm installed:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open http://127.0.0.1:5173/. Use `pnpm check` for type and Svelte diagnostics, and `pnpm build` to create the static site in `dist/`. Use `pnpm preview` to view the production build.

## Studio workflow

- **Editor** exposes the 15 SVG paths, their parent groups, and the building’s three subgroups. Click the group name to edit its paths together, or use the chevron to reveal individual paths. Group edits are a single undo step.
- **Material library** applies all-layer finishes. **Palettes** and **Architectural** follow **Default**. Studio Graphite and Warm Graphite are neutral options for light surfaces. Workwear Ivory and Alloy Reverse suit dark garments. The Marble / Marmor collection uses six distinct vein effects. Try Nero Marquina for a dark finish or Calacatta Oro for warm ivory.
- Use **Save custom style** to duplicate the current styling with your adjustments, then reopen it from **Custom**.
- **Brand name** adds a separately editable wordmark. Select a typeface, use **Include name**, then adjust the layout. Try Facade Lettering for a compact sans serif, Stone Inscription for a serif, or Drawing Title for monospaced type. Use a line break to create a multiline wordmark.
- **Mockups** offers four individual garment photos, a business card, a reception plaque, a limestone wall sign, and a stamp. Adjust **Artwork depth** in either sign preview. Each scene remembers its own settings. The stamp converts the shapes to the selected ink color.
- **Stamp lettering** accepts independent top and bottom text with its own font, weight, size, spacing, and case. The round frame curves the text and the rectangular frame uses straight lines. The lettering is saved with the mockup and included in the stamp PNG.
- **Projects** saves named snapshots. The recent design, scene settings, styles, and palettes are stored in your browser.
- **Export** supports SVG, PNG, and WebP for the artwork, and PNG for scenes. Choose whether to combine the company name with the artwork. Combined SVGs retain an editable text element and embed the selected font face. Choose **Logo only**, **Transparent**, and **3000 × 2000** after resetting to download the original SVG bytes.

Photo backdrops and fonts are bundled locally. Font licenses are in `public/font-licenses/`.

## Mockup photography

The new backdrops were made with the built-in ImageGen tool and are saved in `src/scenes/`. The garment brief used separate 3:2 overhead photographs of blank crew-neck dyed cotton on grey concrete, with a smooth, open chest area. The three fabric prompts specified deep Adriatic navy, medium heather grey with visible mottling, and rich soft black with visible seams. The reception brief specified a front-facing blank brushed-aluminum plaque, stepped bevel, dark mounting spacers, warm side light, and a cast shadow on charcoal concrete. The exterior brief specified an unobstructed honed limestone wall with a slim dark steel jamb and sunlight from the upper left. The studio places the live artwork over these backdrops.
