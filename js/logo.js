// Zoned Out: the logo, the app icon and the small button pictures. The logo's letters are roads, like the ones on the tiles.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./art.js'));

const LETTERS = {
  Z: 'M0 0H50L0 70H50', N: 'M0 70V0L50 70V0', E: 'M50 0H0V70H50M0 35H42', D: 'M0 0H16C62 0 62 70 16 70H0Z',
  O: 'M25 0C58 0 58 70 25 70C-8 70-8 0 25 0Z', U: 'M0 0V44C0 79 50 79 50 44V0', T: 'M0 0H50M25 0V70'
};
const NAVY = '#17324d';
const letter = (k, x, y) => [[NAVY, 36, 7], [NAVY, 36, 0], ['#fff', 30, 0], [ROAD.top, 20, 0]].map(([col, w, down]) => `<g transform="translate(${x} ${y + down})">${LINE(LETTERS[k], col, w)}</g>`).join('') + `<path transform="translate(${x} ${y})" d="${LETTERS[k]}" fill="none" stroke="#ffd53d" stroke-width="3.4" stroke-dasharray="9 7"/>`;
// The happy face from the tiles, drawn large.
const smile = (x, y, r) => C(x, y + r * .16, r * 1.2, NAVY) + C(x, y, r * 1.2, NAVY) + C(x, y, r * 1.07, '#fff') + C(x, y, r * .92, '#38c95a') + C(x, y - r * .04, r * .86, '#5fdc6a') + E(x - r * .2, y - r * .56, r * .42, r * .18, '#ffffff90') + [-.32, .32].map(d => E(x + r * d, y - r * .14, r * .12, r * .17, '#0f5c2a')).join('') + LINE(`M${x - r * .46} ${y + r * .2}Q${x} ${y + r * .72} ${x + r * .46} ${y + r * .2}`, '#0f5c2a', r * .17);
const big = (x, y, s, k = 0) => `<g transform="translate(${x} ${y}) scale(${s})">${house(0, 0, ROOF[k], false)}</g>`;

const logo = () => `<svg id="logo" viewBox="-20 -22 452 236" role="img" aria-label="Zoned Out">
  ${letter('Z', 0, 0)}${letter('N', 177, 0)}${letter('E', 265, 0)}${letter('D', 354, 0)}${smile(113, 35, 39)}
  ${letter('O', 0, 118)}${letter('U', 88, 118)}${letter('T', 176, 118)}
  ${E(330, 194, 84, 11, '#17324d30')}${pine(272, 166, 1.9)}${big(284, 92, 2.9)}${tree(396, 172, 1.9)}</svg>`;

// App icons to choose from, each on a 200 x 200 square.
const rays = Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30} 100 92)" d="M100 92L84-90H116z" fill="#ffffff2e"/>`).join('');
const scene_ = R(0, 0, 200, 200, '#2e9df0') + rays + E(100, 176, 150, 44, '#6fcb4f') + E(100, 184, 150, 44, '#8fdc5f');
const ICONS = {
  home: () => scene_ + E(108, 168, 62, 9, '#17324d30') + big(30, 22, 4.15) + smile(152, 142, 27),
  stink: () => scene_ + big(14, 14, 4) + `<g transform="translate(92 92) scale(.98)">${MARK.sewage}</g>` + [[122, 88], [146, 78], [170, 88]].map(([x, y]) => LINE(`M${x} ${y}q10-9 0-18t0-18`, '#c6ec3f', 8)).join('')
};
const icon = k => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${ICONS[k]()}</svg>`;

// Small pictures for buttons.
const small = (box, inside) => `<svg class="ic" viewBox="0 0 ${box} ${box}" aria-hidden="true">${inside}</svg>`;
const GLYPH = {
  homes: () => small(36, house(0, 1, ROOF[0])), shops: () => small(36, shop(0, 1, AWN[0])), factories: () => small(36, plant(1, 1)),
  special: () => small(36, P('M18 2l5 10.5 11.5 1.5-8.5 8 2.2 11.500L18 28 7.8 33.5 10 22 1.5 14 13 12.500z', '#ffc91f') + P('M18 2v26L7.8 33.5 10 22 1.5 14 13 12.500z', '#ffe06b')),
  // Two faces side by side: you and your friend.
  duel: () => small(36, [[25, 14, '#ff8a5c', '#d9562a'], [12, 21, '#62dd6b', '#1f9b3d']].map(([x, y, c, d]) => C(x, y + 1.5, 11, d) + C(x, y, 11, c) + E(x - 3.5, y - 2, 1.4, 2, NAVY) + E(x + 3.5, y - 2, 1.4, 2, NAVY) + LINE(`M${x - 4.5} ${y + 3}q4.5 4.5 9 0`, NAVY, 2)).join('')),
  rules: () => small(36, P('M18 9Q11 4 3 7V30Q11 27 18 31Q25 27 33 30V7Q25 4 18 9z', '#fff', `stroke="${NAVY}" stroke-width="2.2" stroke-linejoin="round"`) + LINE('M18 9V31', NAVY, 2) + LINE('M7 13q4-1 7 1M7 19q4-1 7 1M22 14q3-2 7-1M22 20q3-2 7-1', '#4b9df0', 2.2)),
  past: () => small(36, LINE('M9 7H4Q4 17 12 18M27 7h5Q32 17 24 18', '#e09a12', 3) + P('M9 3H27V13Q27 23 18 23T9 13z', '#ffc91f') + P('M9 3h8v20Q9 22 9 13z', '#ffe06b') + R(16, 22, 4, 6, '#e09a12') + R(10, 27, 16, 6, '#8a5236', 2)),
  turn: () => small(24, LINE('M19.5 12a7.5 7.5 0 1 1-2.6-5.7', 'currentColor', 3) + P('M20.5 1.500v7.500h-7.500z', 'currentColor')),
  loud: () => small(24, P('M3 9H7L12 4.500V19.500L7 15H3z', 'currentColor') + LINE('M15.5 9q2 3 0 6M18.5 6.500q4 5.500 0 11', 'currentColor', 2.2)),
  note: () => small(24, P('M9 5L20 3V16.500H18V7.500L11 8.800V18.500H9z', 'currentColor') + E(7.8, 18.5, 3.2, 2.6, 'currentColor') + E(16.8, 16.5, 3.2, 2.6, 'currentColor')),
  still: () => small(24, P('M9 5L20 3V16.500H18V7.500L11 8.800V18.500H9z', 'currentColor') + E(7.8, 18.5, 3.2, 2.6, 'currentColor') + E(16.8, 16.5, 3.2, 2.6, 'currentColor') + LINE('M3 3L21 22', 'currentColor', 2.4)),
  hush: () => small(24, P('M3 9H7L12 4.500V19.500L7 15H3z', 'currentColor') + LINE('M16 9.500l5 5M21 9.500l-5 5', 'currentColor', 2.2)),
  menu: () => small(24, LINE('M4 6H20M4 12H20M4 18H20', 'currentColor', 3)),
  play: () => small(24, P('M7 4.500Q7 2 9.3 3.300L20 10Q22.5 12 20 14L9.3 20.700Q7 22 7 19.500z', 'currentColor'))
};
const glyph = k => GLYPH[k]();

if (typeof module !== 'undefined') module.exports = { NAVY, logo, icon, ICONS, glyph };
