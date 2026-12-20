// App icon, adaptive-icon layers, splash and Play feature graphic for Drinkable (`assets` in store.config.mjs;
// store-kit renders them, then capacitor-assets cuts the native sets): npm run assets
// Master art: resources/icon.svg, groups #backdrop (dark tile) and #art (the cocktail glass).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { TAGLINE, base, iconData, photos } from './channel-art.mjs';

const art = (root) => readFileSync(join(root, 'resources', 'icon.svg'), 'utf8');
const page = (root, css, body) =>
  `<!doctype html><html><head><meta charset="utf-8"><style>${base(root)}
  html, body { width: 100%; height: 100%; background: transparent; }
  svg { display: block; width: 100%; height: 100%; }
  ${css}</style></head><body>${body}</body></html>`;

/** Full icon (iOS, Play listing): the master art as is. */
export const icon = ({ root }) => page(root, '', art(root));

/** Adaptive background: the dark tile only. */
export const background = ({ root }) => page(root, '#art { display: none; }', art(root));

// The launcher shows a circle (or squircle) of 66 of 108 dp: the glass drawn at ICON_SCALE stays inside it, about as
// big as in the old vector icon.
const ICON_SCALE = 0.7;
/** Adaptive foreground: the glass on transparent. */
export const foreground = ({ root }) =>
  page(root, `#backdrop { display: none; } svg { transform: scale(${ICON_SCALE}); }`, art(root));

/** Splash (Android < 12, iOS launch screen): the glass on the app's base colour. */
export const splash = ({ root }) =>
  page(
    root,
    `body { background: #221e1c; display: grid; place-items: center; }
    svg { width: 900px; height: 900px; }`,
    art(root).replace('<rect width="1024" height="1024" fill="#161212"/>', ''),
  );

/** Play feature graphic, 1024 × 500: the channel banner's look (app's dark base colour) at listing size. */
export const feature = ({ root }) =>
  page(
    root,
    `body { position: relative; color: #fff; background: #221e1c; }
    .photo { border-width: 4px; border-color: #161212; box-shadow: 0 12px 28px rgb(0 0 0 / 0.5); }
    #main { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; gap: 36px; }
    #main .i { width: 170px; flex: none; border-radius: 22%; box-shadow: 0 0 0 2px rgb(255 255 255 / 0.08), 0 12px 30px rgb(0 0 0 / 0.5); }
    h1 { white-space: nowrap; font-size: 92px; line-height: 1; font-weight: 900; letter-spacing: -0.02em; }
    p { margin-top: 14px; max-width: 520px; font-size: 32px; line-height: 1.2; font-weight: 700; color: #f87171; text-wrap: balance; }`,
    `${photos(root, [
      [-30, -20, 150, 'negroni'],
      [60, 360, 120, 'mojito'],
      [880, -10, 130, 'espresso_martini'],
      [900, 350, 150, 'aperol_spritz'],
    ])}
    <div id="main"><img class="i" src="${iconData(root)}" alt="">
      <div><h1>Drinkable</h1><p>${TAGLINE}</p></div></div>`,
  );
