// YouTube channel art for Drinkable (`channelArt` in store.config.mjs; store-kit renders it):
//   npm run store:channel-art            → resources/store/youtube/{profile.png, banner.png}  (-- --safe: guide overlay)
// - profile.png 800 × 800: shown as a circle (as small as 98 px), so the mark sits well inside the circle.
// - banner.png 2560 × 1440: only the centre 1546 × 423 shows on every device, so the name and tagline stay in there.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// Inlined: pages made with setContent (about:blank) may not load file:// fonts or images.
export const fontData = (root) =>
  `data:font/woff2;base64,${readFileSync(
    join(root, 'node_modules', '@fontsource-variable', 'nunito', 'files', 'nunito-latin-wght-normal.woff2'),
  ).toString('base64')}`;
/** The app icon (resources/icon.png, made by `npm run assets`). */
export const iconData = (root) =>
  `data:image/png;base64,${readFileSync(join(root, 'resources', 'icon.png')).toString('base64')}`;
/** A cocktail photo from the app (static/images/<name>.jpg). */
export const photoData = (root, name) =>
  `data:image/jpeg;base64,${readFileSync(join(root, 'static', 'images', `${name}.jpg`)).toString('base64')}`;

/** The Play short description (fastlane metadata), without its full stop, so the art says what the listing says. */
export const TAGLINE = readFileSync(
  new URL('../../fastlane/metadata/android/en-US/short_description.txt', import.meta.url),
  'utf8',
)
  .trim()
  .replace(/\.$/, '');

export const base = (root) => `
  @font-face { font-family: 'Nunito'; font-weight: 200 1000; src: url('${fontData(root)}') format('woff2'); }
  * { box-sizing: border-box; margin: 0; }
  html, body { overflow: hidden; font-family: 'Nunito', sans-serif; -webkit-font-smoothing: antialiased; }
  img { display: block; }
  .photo { position: absolute; border-radius: 50%; object-fit: cover; aspect-ratio: 1;
    border: 6px solid #fff; box-shadow: 0 18px 40px rgb(0 0 0 / 0.3); }`;

/** Round cocktail photos scattered around the centre; each [x, y, size, name]. */
export const photos = (root, list) =>
  list
    .map(
      ([x, y, s, name]) =>
        `<img class="photo" src="${photoData(root, name)}" style="left:${x}px;top:${y}px;width:${s}px" alt="">`,
    )
    .join('');

/** Flat, the app's own dark base colour (base-100): no gradients, no red wash. */
const BACKDROP = '#221e1c';
/** The icon tile is darker than the backdrop: a faint outline keeps its edge. */
const TILE = '0 0 0 3px rgb(255 255 255 / 0.08)';

export const profile = ({ root }) => `<!doctype html><html><head><meta charset="utf-8"><style>${base(root)}
  body { width: 800px; height: 800px; display: grid; place-items: center; background: ${BACKDROP}; }
  .i { width: 560px; border-radius: 22%; overflow: hidden; box-shadow: ${TILE}, 0 24px 50px rgb(0 0 0 / 0.5); }
  </style></head><body><img class="i" src="${iconData(root)}" alt=""></body></html>`;

/** `guides`: store-kit's safe-area outlines with --safe, else ''. */
export const banner = ({ root, guides }) => `<!doctype html><html><head><meta charset="utf-8"><style>${base(root)}
  body { width: 2560px; height: 1440px; position: relative; color: #fff; background: ${BACKDROP}; }
  #safe { position: absolute; left: 507px; top: 508px; width: 1546px; height: 423px;
    display: flex; align-items: center; justify-content: center; gap: 64px; }
  #safe .i { width: 270px; flex: none; border-radius: 22%; box-shadow: ${TILE}, 0 16px 40px rgb(0 0 0 / 0.5); }
  .photo { border-color: #161212; box-shadow: 0 18px 40px rgb(0 0 0 / 0.5); }
  h1 { white-space: nowrap; font-size: 150px; line-height: 1; font-weight: 900; letter-spacing: -0.02em; }
  p { margin-top: 26px; max-width: 980px; font-size: 58px; line-height: 1.2; font-weight: 700; color: #f87171; text-wrap: balance; }
  .guide { position: absolute; border: 4px dashed #ff2d55; pointer-events: none; }
  </style></head><body>
  ${photos(root, [
    [150, 200, 260, 'negroni'],
    [380, 1040, 220, 'mojito'],
    [2130, 180, 240, 'espresso_martini'],
    [2190, 1000, 270, 'aperol_spritz'],
    [20, 640, 200, 'margarita'],
    [2360, 600, 190, 'old_fashioned'],
  ])}
  <div id="safe"><img class="i" src="${iconData(root)}" alt="">
    <div><h1>Drinkable</h1><p>${TAGLINE}</p></div></div>
  ${guides}
  </body></html>`;
