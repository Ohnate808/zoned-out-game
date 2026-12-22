// Zoned Out: headlines, story choice and the front page.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./logic.js'), require('./art.js'));

const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
const label = t => TYPES[t].name.toLowerCase();

// One joke for every bad pair. Each names both buildings, so the reader knows exactly who is next to whom.
const STORY = {
  'sewage>bakery': 'Bakery by sewage plant begs: “Please try the brownies”',
  'landfill>bakery': 'Bakery by landfill voted best in town by raccoons',
  'chem>bakery': 'Bakery by chemical plant sells muffins that glow in the dark',
  'power>bakery': 'Bakery by power plant now only sells burnt toast',
  'ind>bakery': 'Bakery by factory adds new flavor: soot',
  'chem>library': 'Library by chemical plant lends a gas mask with every book',
  'sewage>library': 'Library by sewage plant is finally quiet. Everybody left',
  'stadium>library': 'Library by stadium gives up on “shh”',
  'landfill>library': 'Library by landfill can’t tell which books were thrown out',
  'power>library': 'Library by power plant: all books now pre-smoked',
  'ind>library': 'Library by factory asks factory to whisper',
  'chem>school': 'School by chemical plant wins science fair by accident',
  'sewage>school': 'School by sewage plant cancels lunch. Nobody was hungry',
  'ind>school': 'School by factory replaces recess with coughing',
  'landfill>school': 'School by landfill hears it daily: “A raccoon ate my homework”',
  'power>school': 'School by power plant has no snow days, only ash days',
  'stadium>school': 'School by stadium holds math test. Crowd yells wrong answers',
  'chem>clinic': 'Clinic by chemical plant has never been busier',
  'sewage>clinic': 'Clinic by sewage plant prescribes holding your breath',
  'landfill>clinic': 'Clinic by landfill says it is very clean. Seagull disagrees',
  'power>clinic': 'Clinic by power plant offers free X-rays. Just stand outside',
  'ind>clinic': 'Clinic by factory prescribes fresh air, can’t find any',
  'stadium>clinic': 'Clinic by stadium: surgeon stops to do the wave',
  'chem>retire': 'Quiet Pines by chemical plant: the pines are gone',
  'sewage>retire': 'Quiet Pines by sewage plant: residents blame each other',
  'landfill>retire': 'Quiet Pines by landfill loses bingo night to raccoons',
  'power>retire': 'Quiet Pines by power plant: residents are glowing. Literally',
  'ind>retire': 'Quiet Pines by factory: nap time canceled forever',
  'stadium>retire': 'Quiet Pines by stadium is no longer quiet',
  'chem>water': 'Water tower by chemical plant. Tap water now comes in green',
  'sewage>water': 'Water tower by sewage plant. Suddenly nobody is thirsty',
  'landfill>water': 'Landfill by water tower. Tap water now chewy',
  'chem>home': 'Homes by chemical plant: the grass is green, and so is the dog',
  'sewage>home': 'Homes by sewage plant for sale. Please. Anyone',
  'landfill>home': 'Homes by landfill finally get a mountain view',
  'power>home': 'Homes by power plant: white laundry comes in gray',
  'ind>home': 'Homes by factory wake up at 5 a.m. Every. Single. Day',
  'stadium>home': 'Homes by stadium beg for one quiet Sunday',
  'chem>shop': 'Shops by chemical plant hold huge sale. Customers leave crying',
  'sewage>shop': 'Shops by sewage plant sell out of nose plugs',
  'landfill>shop': 'Shops by landfill: customers keep buying the garbage'
};
const WANT = { power: 'City has no power plant. Candles sell out', water: 'City has no water tower. Residents told to drink the river', sewage: 'City has no sewage plant. Please do not flush', clinic: 'City has no clinic. Residents told not to get hurt' };
const THE = { home: 'homes', shop: 'shops', ind: 'a factory', retire: 'Quiet Pines, the retirement home' };
const the = t => THE[t] || 'the ' + label(t);
// The plain facts under the joke.
const fact = (from, to, d) => `You put ${the(from)} ${d === 1 ? 'right next to' : d + ' tiles from'} ${the(to)}.`;
function stories(I) {
  // Special buildings are funnier victims than homes and shops, and most jokes assume the two are side by side.
  const spot = i => ({ x: i % N, y: Math.floor(i / N) });
  const worth = q => q.harm + (TYPES[q.to].civic ? SETTINGS.NEWS.special : 0) + (dist(spot(q.src), spot(q.dst)) === 1 ? SETTINGS.NEWS.touching : 0);
  const bad = I.incidents.slice().sort((a, b) => worth(b) - worth(a));
  const out = [], used = new Set();
  for (const q of bad) {
    const k = q.from + '>' + q.to; if (used.has(k) || used.has(q.from) || used.has('to' + q.to)) continue;
    used.add(k); used.add(q.from); used.add('to' + q.to);
    out.push({ h: STORY[k], p: fact(q.from, q.to, dist(spot(q.src), spot(q.dst))), w: worth(q) + 10, a: q.src, b: q.dst });
  }
  const more = [];
  I.missing.forEach(u => more.push({ h: WANT[u], p: `The ${label(u)} never found a spot.`, w: 34 }));
  if (I.stranded > 1) more.push({ h: `${I.stranded} neighborhoods have no road out. Pizza never arrives`, p: `${I.stranded} home tiles can’t drive to a job or a shop.`, w: 24 + I.stranded * 2 });
  if (I.open > 3) more.push({ h: 'City proudly opens another road to nowhere', p: `${I.open} roads stop at an empty square.`, w: 22 });
  if (I.biggest.n >= 5) more.push({ h: `${{ home: 'Suburb', shop: 'Shopping district', ind: 'Industrial park' }[I.biggest.t]} grows to ${I.biggest.n} blocks`, p: 'Nice planning. That earns a bonus.', w: 18 });
  if (I.shops && Object.keys(I.customers).length === I.shops) more.push({ h: 'Every shop is busy. Nobody can find parking', p: 'Every shop has customers.', w: 17 });
  more.push({ h: 'Mayor blames “the luck of the draw”', p: 'The mayor was holding the tiles.', w: 12 }, { h: 'Nothing went wrong. Newspaper goes out of business', p: 'No building is bothering another.', w: 8 });
  return [...out, ...more].sort((a, b) => b.w - a.w).slice(0, 3);
}
const grade = t => t >= 16000 ? 'A model city' : t >= 12000 ? 'A city people move to' : t >= 8000 ? 'Livable, with complaints' : t >= 5000 ? 'Windows stay closed' : 'Condemned with affection';
const pts = n => n.toLocaleString('en-US');
// The part of the city the photo shows: x, y, width, height. Always holds both buildings and their circles.
function photoFrame(pair) {
  if (!pair.length) return [0, 180, 800, 440];
  const xs = pair.map(i => i % N * 100), ys = pair.map(i => Math.floor(i / N) * 100), PAD = 24, shape = 1.8;
  const x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs) - x + 100, h = Math.max(...ys) - y + 100;
  const wide = Math.max(400, w + PAD * 2, (h + PAD * 2) * shape), tall = wide / shape;
  const slide = (mid, size) => size > 800 + PAD * 2 ? 400 - size / 2 : Math.max(-PAD, Math.min(800 + PAD - size, mid - size / 2));
  return [slide(x + w / 2, wide), slide(y + h / 2, tall), wide, tall].map(Math.round);
}
// How a challenge went, in one line.
const versus = (mine, theirs) => mine > theirs ? `Beat your friend by ${pts(mine - theirs)}` : mine < theirs ? `Your friend won by ${pts(theirs - mine)}` : 'Tied with your friend';
// Builds the front page for a finished game: its HTML, plus its headline.
function newspaper(S) {
  const I = inspect(S.b), [lead] = stories(I), p = I.parts, pair = lead.a === undefined ? [] : [lead.a, lead.b], view = photoFrame(pair);
  const cap = pair.length ? `${TYPES[S.b[lead.a].t].name} and ${label(S.b[lead.b].t)}, circled` : `${S.town}, seen from above`;
  const photo = S.b.map((c, i) => `<g transform="translate(${i % N * 100} ${Math.floor(i / N) * 100})">${c ? art(c) + (I.moods[i] ? face(I.moods[i].v) : '') : R(0, 0, 100, 100, '#7fae6a')}</g>`).join('');
  const rings = pair.map(i => ['#fff', '#e0392d'].map((col, k) => `<circle cx="${i % N * 100 + 50}" cy="${Math.floor(i / N) * 100 + 50}" r="55" fill="none" stroke="${col}" stroke-width="${k ? 7 : 13}"/>`).join('')).join('');
  const d = I.total - S.par, rival = d > 0 ? `Beat the rival by ${pts(d)}` : d < 0 ? `Rival won by ${pts(-d)}` : 'Tied with the rival';
  // In a challenge the first try counts, because after that you know what is coming.
  const mine = S.first ?? I.total, vs = !S.vs ? rival : (S.first == null ? '' : `First try counts: ${pts(mine)}. `) + (S.vs.score == null ? 'Now send your score' : versus(mine, S.vs.score));
  const record = S.best && I.total > S.best, best = record ? `<strong class="new">New best! Up ${pts(I.total - S.best)}</strong>` : S.best ? `${pts(S.best - I.total)} short of your best` : 'First score. Now beat it';
  const html = `<div class="mast">The Daily Plot</div><div class="date"><span>${S.town}</span><span>${S.vs ? 'Challenge' : S.daily ? 'Daily city' : 'City no. ' + S.seed}</span></div>
  <h2>${lead.h}</h2><figure><svg viewBox="${view.join(' ')}" role="img" aria-label="${cap}">${R(-400, -400, 1600, 1600, '#7fae6a')}<g class="photo">${photo}</g>${rings}</svg></figure><p>${lead.p}</p>
  <div class="score"><div class="big"><b>${pts(I.total)}</b><span><strong>${grade(I.total)}</strong><br>${best}<br>${vs}</span></div>
  <div class="parts">${[['Homes', p.homes], ['Shops', p.shops], ['Factories', p.factories], ['Special', p.special]].map(([n, v]) => `<span>${n}<b>${pts(v)}</b></span>`).join('')}</div></div>
  <div class="btns"><button id="see">Look at my city</button><button id="dare">${S.vs ? 'Send my score' : 'Challenge a friend'}</button><button id="again">Replay city</button><button id="new2" class="go">New game</button></div>`;
  return { html, headline: lead.h, mine };
}

if (typeof module !== 'undefined') module.exports = { STORY, WANT, stories, grade, pts, photoFrame, versus, newspaper };
