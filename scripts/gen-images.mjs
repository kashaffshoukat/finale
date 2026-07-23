#!/usr/bin/env node
import { mkdirSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDir = join(__dirname, '..', 'public', 'images');
mkdirSync(outDir, { recursive: true });

const C = {
  pink: '#ff2d95', blue: '#00e5ff', green: '#39ff14', orange: '#ff6b00',
  purple: '#b026ff', red: '#ff1744', yellow: '#fff200', ice: '#a4f3ff', white: '#ffffff',
};

function glow(c, k = 1) {
  return `filter: drop-shadow(0 0 ${4*k}px ${c}) drop-shadow(0 0 ${11*k}px ${c}) drop-shadow(0 0 ${19*k}px ${c});`;
}

function wrap(inner, w = 600, h = 600) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
  <defs><radialGradient id="bg" cx="50%" cy="50%" r="75%"><stop offset="0%" stop-color="#15151f"/><stop offset="100%" stop-color="#0a0a0f"/></radialGradient></defs>
  <rect width="${w}" height="${h}" fill="url(#bg)"/>
  ${inner}
</svg>`;
}

function text(t, c, size = 110, y = 330) {
  return wrap(`
    <text x="300" y="${y}" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="${size}" font-style="italic" font-weight="900" fill="none" stroke="${c}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" style="${glow(c,1.2)}">${t}</text>
    <text x="300" y="${y}" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="${size}" font-style="italic" font-weight="900" fill="none" stroke="#fff" stroke-width="0.6" stroke-opacity="0.85" style="${glow('#fff',0.4)}">${t}</text>`);
}

function script(t, c, size = 130, y = 340) {
  return wrap(`
    <text x="300" y="${y}" text-anchor="middle" font-family="cursive" font-size="${size}" font-weight="700" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="${glow(c,1.3)}">${t}</text>
    <text x="300" y="${y}" text-anchor="middle" font-family="cursive" font-size="${size}" font-weight="700" fill="none" stroke="#fff" stroke-width="0.5" stroke-opacity="0.8" style="${glow('#fff',0.3)}">${t}</text>`);
}

function shape(fn, c) { return wrap(fn(c)); }

const heart = c => `<path d="M300 460 C 220 400, 150 340, 150 270 C 150 220, 190 190, 230 190 C 260 190, 285 210, 300 240 C 315 210, 340 190, 370 190 C 410 190, 450 220, 450 270 C 450 340, 380 400, 300 460 Z" fill="none" stroke="${c}" stroke-width="5" style="${glow(c,1.4)}"/>`;
const star = c => `<path d="M300 150 L335 255 L445 255 L357 320 L390 425 L300 360 L210 425 L243 320 L155 255 L265 255 Z" fill="none" stroke="${c}" stroke-width="5" stroke-linejoin="round" style="${glow(c,1.4)}"/>`;
const lightning = c => `<path d="M330 130 L210 330 L290 330 L250 470 L390 250 L310 250 Z" fill="none" stroke="${c}" stroke-width="5" stroke-linejoin="round" style="${glow(c,1.4)}"/>`;
const moon = c => `<path d="M380 150 A 150 150 0 1 0 380 450 A 120 120 0 1 1 380 150 Z" fill="none" stroke="${c}" stroke-width="5" style="${glow(c,1.4)}"/>`;
const flame = c => `<path d="M300 140 C 340 200 360 240 340 290 C 380 270 390 320 370 360 C 400 350 400 400 360 430 C 380 410 340 450 300 450 C 240 450 200 410 200 360 C 200 300 240 280 260 250 C 250 220 270 180 300 140 Z" fill="none" stroke="${c}" stroke-width="5" style="${glow(c,1.4)}"/>`;
const crown = c => `<path d="M150 380 L200 220 L260 320 L300 200 L340 320 L400 220 L450 380 Z M150 380 L450 380" fill="none" stroke="${c}" stroke-width="5" stroke-linejoin="round" style="${glow(c,1.4)}"/>`;
const diamond = c => `<path d="M300 160 L420 300 L300 460 L180 300 Z M180 300 L420 300 M300 160 L300 460" fill="none" stroke="${c}" stroke-width="4" style="${glow(c,1.4)}"/>`;
const coffee = c => `<g style="${glow(c,1.4)}"><path d="M200 220 L210 400 C 210 420 230 430 250 430 L350 430 C 370 430 390 420 390 400 L400 220 Z" fill="none" stroke="${c}" stroke-width="5"/><path d="M400 250 C 440 250 440 310 400 320" fill="none" stroke="${c}" stroke-width="5"/><path d="M250 200 C 250 180 270 180 270 200 M300 190 C 300 170 320 170 320 190 M350 200 C 350 180 370 180 370 200" fill="none" stroke="${c}" stroke-width="3"/></g>`;
const music = c => `<g style="${glow(c,1.4)}"><path d="M260 180 L260 380 M260 180 L420 150 L420 340" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/><circle cx="230" cy="380" r="35" fill="none" stroke="${c}" stroke-width="5"/><circle cx="390" cy="340" r="35" fill="none" stroke="${c}" stroke-width="5"/></g>`;
const pizza = c => `<g style="${glow(c,1.4)}"><path d="M300 140 L160 420 L440 420 Z" fill="none" stroke="${c}" stroke-width="5" stroke-linejoin="round"/><circle cx="280" cy="300" r="12" fill="none" stroke="${c}" stroke-width="3"/><circle cx="340" cy="350" r="12" fill="none" stroke="${c}" stroke-width="3"/><circle cx="250" cy="370" r="10" fill="none" stroke="${c}" stroke-width="3"/></g>`;
const butterfly = c => `<g style="${glow(c,1.4)}"><path d="M300 300 C 250 200 150 220 160 300 C 150 380 250 380 300 300 Z" fill="none" stroke="${c}" stroke-width="4"/><path d="M300 300 C 350 200 450 220 440 300 C 450 380 350 380 300 300 Z" fill="none" stroke="${c}" stroke-width="4"/><path d="M300 200 L300 400" fill="none" stroke="${c}" stroke-width="4"/></g>`;
const skull = c => `<g style="${glow(c,1.4)}"><path d="M300 160 C 220 160 190 230 190 290 C 190 320 210 340 210 360 L 260 360 L 260 400 L 340 400 L 340 360 L 390 360 C 390 340 410 320 410 290 C 410 230 380 160 300 160 Z" fill="none" stroke="${c}" stroke-width="5"/><circle cx="255" cy="280" r="22" fill="none" stroke="${c}" stroke-width="4"/><circle cx="345" cy="280" r="22" fill="none" stroke="${c}" stroke-width="4"/></g>`;
const wave = c => `<path d="M120 300 C 180 220 240 380 300 300 C 360 220 420 380 480 300" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" style="${glow(c,1.4)}"/>`;
const infinity = c => `<path d="M180 300 C 180 240 240 240 300 300 C 360 360 420 360 420 300 C 420 240 360 240 300 300 C 240 360 180 360 180 300 Z" fill="none" stroke="${c}" stroke-width="5" style="${glow(c,1.4)}"/>`;
const sun = c => `<g style="${glow(c,1.4)}"><circle cx="300" cy="300" r="80" fill="none" stroke="${c}" stroke-width="5"/>${[0,45,90,135,180,225,270,315].map(a=>{const r=a*Math.PI/180;return `<line x1="${300+100*Math.cos(r)}" y1="${300+100*Math.sin(r)}" x2="${300+140*Math.cos(r)}" y2="${300+140*Math.sin(r)}" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`;}).join('')}</g>`;
const palm = c => `<g style="${glow(c,1.4)}"><path d="M300 460 L300 280" fill="none" stroke="${c}" stroke-width="6"/><path d="M300 280 C 240 240 200 260 180 240 M300 280 C 360 240 400 260 420 240 M300 280 C 280 220 280 180 290 160 M300 280 C 320 220 320 180 310 160 M300 280 C 260 260 220 280 200 280" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/></g>`;

const designs = [
  { f: 'design-01.svg', fn: () => script('Love', C.pink, 160) },
  { f: 'design-02.svg', fn: () => text('HELLO', C.blue) },
  { f: 'design-03.svg', fn: () => shape(heart, C.red) },
  { f: 'design-04.svg', fn: () => shape(star, C.yellow) },
  { f: 'design-05.svg', fn: () => script('Dream', C.purple, 150) },
  { f: 'design-06.svg', fn: () => text('VIBE', C.green) },
  { f: 'design-07.svg', fn: () => script('Blessed', C.ice, 140) },
  { f: 'design-08.svg', fn: () => shape(lightning, C.yellow) },
  { f: 'design-09.svg', fn: () => text('BAR', C.orange) },
  { f: 'design-10.svg', fn: () => script('Cheers', C.yellow, 130) },
  { f: 'design-11.svg', fn: () => shape(moon, C.ice) },
  { f: 'design-12.svg', fn: () => text('GAME', C.green) },
  { f: 'design-13.svg', fn: () => shape(flame, C.orange) },
  { f: 'design-14.svg', fn: () => script('Happy', C.pink, 140) },
  { f: 'design-15.svg', fn: () => shape(crown, C.yellow) },
  { f: 'design-16.svg', fn: () => text('LOUNGE', C.purple) },
  { f: 'design-17.svg', fn: () => shape(diamond, C.ice) },
  { f: 'design-18.svg', fn: () => script('Magic', C.purple, 150) },
  { f: 'design-19.svg', fn: () => text('EAT', C.orange) },
  { f: 'design-20.svg', fn: () => shape(coffee, C.orange) },
  { f: 'design-21.svg', fn: () => text('MUSIC', C.blue) },
  { f: 'design-22.svg', fn: () => shape(music, C.pink) },
  { f: 'design-23.svg', fn: () => text('PIZZA', C.yellow) },
  { f: 'design-24.svg', fn: () => shape(pizza, C.red) },
  { f: 'design-25.svg', fn: () => script('Wander', C.green, 130) },
  { f: 'design-26.svg', fn: () => shape(butterfly, C.purple) },
  { f: 'design-27.svg', fn: () => text('WILD', C.green) },
  { f: 'design-28.svg', fn: () => shape(skull, C.white) },
  { f: 'design-29.svg', fn: () => text('CHILL', C.ice) },
  { f: 'design-30.svg', fn: () => shape(wave, C.blue) },
  { f: 'design-31.svg', fn: () => text('FOREVER', C.pink) },
  { f: 'design-32.svg', fn: () => shape(infinity, C.purple) },
  { f: 'design-33.svg', fn: () => text('SUN', C.yellow) },
  { f: 'design-34.svg', fn: () => shape(sun, C.yellow) },
  { f: 'design-35.svg', fn: () => text('BEACH', C.ice) },
  { f: 'design-36.svg', fn: () => shape(palm, C.green) },
];

for (const d of designs) writeFileSync(join(outDir, d.f), d.fn(), 'utf-8');
console.log(`Generated ${designs.length} SVGs in ${outDir}`);
