# PixelForm Chibi

Offline single-file 3D chibi mannequin studio for creating game sprites, turnarounds, pose references, and animation sprite sheets — right in your browser, with zero server or WebGL dependencies.

Open `index.html` directly in any modern browser, or try it online right away:
**[Live Demo — PixelForm Chibi](https://nexenjago-pixel.github.io/PixelForm-Chibi/)**

![PixelForm Chibi Studio UI](REPO/app%20screenshot.png)

---

## Showcase & Reference Comparison

Use PixelForm Chibi mannequins as clean 3D pose/proportion bases for pixel art, illustration, or AI-assisted workflows:

> **Note:** The pixel art and stylized example assets shown below were generated in **Google Gemini** using **Nano Banana 3** (not yet tested with other image models). Feel free to experiment with other models and share your results!

![Comparison Result](REPO/compare%20result.jpg)

| 3D Mannequin Base | Pixel Art Output | Stylized Render |
| :---: | :---: | :---: |
| ![Mannequin](REPO/manequin.png) | ![Pixel Art](REPO/pixel%20arts.jpg) | ![Stylized](REPO/nano%20banana%203.jpg) |

---

## Key Features

- **100% Offline Single-File App**: Everything (UI, custom CPU 3D software rasterizer, templates, and logo) is bundled into `index.html`.
- **4 Render Modes**: `Polygonal`, `Flat`, `Comic` (flat cel-shaded back darkening + 1-tone crease shadows + customizable outlines), and `Pixel` (`64`–`512 px` with integer upscaling).
- **12 Built-in 3D Motions**: `Static`, `Walk`, `Run`, `Idle`, `Jump in place`, `Hop step`, `Guard`, `Punch`, `Head hurt`, `Gut hurt`, `Sprint`, and `Panic run`.
- **Full Anatomy & Rigging**:
  - Independent `Body scale` & `Head size`, plus 1-click body profiles (`Neutral`, `Female`, `Male`) and 8 reference templates.
  - Head styles (`Original`, `Round`, `Chibi` with unified anime nose-chin profile) and adjustable eye markers.
  - Linked or independent left/right joint posing (`Head`, `Arms`, `Legs`), `Auto joint` blending, `Round / Thumb / Split thumb` hands with rotatable thumb angle.
- **Flexible Sprite Sheet & 4K Export**:
  - Live **Sprite Sheet Preview** directly on the canvas (auto-fit).
  - Export up to **4K (`4096 px`)** in `PNG`, `WebP`, or `JPG`.
  - Custom columns × rows, aspect ratio (`1:1`, `3:4`, `9:16`, `4:3`, `16:9`), export perspective (`Flat`, `Isometric`, `Top-Down 3/4`, `Bird-Eye`, `Low-Angle`), sprite spacing, optional background, grid divider lines, anchor lock, and selectable 8-way directions.
- **Studio Workflow**: 16:9 4-column layout with pinned canvas, `Alt + Scroll` zoom, 8 viewport backgrounds, `ID / EN` 1-click language switch, and local preset save/load + JSON import/export.

---

## Development & Contributing

Contributions are very welcome! Whether you want to add new 3D motions, improve anatomy/rigging, test new AI/pixel-art workflows, polish the UI, or fix bugs — feel free to **fork**, open an **Issue**, or submit a **Pull Request** so we can grow PixelForm Chibi together.

Requires **Node.js** and **npm**:

```bash
npm ci
node build.cjs
```

Run the Playwright E2E test (defaults to Microsoft Edge; set `BROWSER_CHANNEL=chrome` for Chrome):

```bash
node test-head.cjs
```

### Project Structure

- `app.jsx` & `style.css` — React 19 studio UI, controls, i18n (`ID`/`EN`), and sprite sheet composer.
- `polygon.js` & `render.js` — Procedural 3D mesh generator and Canvas 2D software rasterizer.
- `rig.js` & `motion.js` — Joint limits, hierarchical limb transforms, and 12 motion presets.
- `templates.js` & `templates/` — Built-in mannequin proportion presets and reference thumbnails.
- `build.cjs` — Bundles everything into standalone `index.html`.
- `CHANGELOG.md` — Detailed technical update history for contributors and AI agents.

---

## Ringkasan (Bahasa Indonesia)

**PixelForm Chibi** adalah editor manekin 3D offline single-file (`index.html`) untuk membuat sprite, referensi pose, turnaround 8 arah, dan sprite sheet animasi chibi. Tersedia tombol ganti bahasa 1-klik (`ID / EN`) di topbar, 4 mode render (`Poligonal`, `Flat`, `Komik`, `Pixel`), 12 animasi bawaan, profil tubuh (`Netral`, `Cewe`, `Cowo`), preview sprite sheet langsung di canvas, dan ekspor fleksibel hingga **4K**.

## License

Licensed under the [MIT License](LICENSE).
