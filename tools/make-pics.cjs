// Builds the illustrated flashcard pictures (img/<id>.webp, 640×480) from Noto Emoji 3D (Apache 2.0).
// Animals keep their Wikimedia photos; every other category is drawn here.
// Run: NODE_PATH=<dir with playwright> node tools/make-pics.cjs [id ...]   (no ids = all)
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const CACHE = path.join(__dirname, '.cache');
const NOTO = c => `https://raw.githubusercontent.com/googlefonts/noto-emoji/main/3D/png/512/emoji_u${c}.png`;

// background tint per category
const BG = {
  school: '#fff1c9', colours: '#f3efe4', numbers: '#e3f1ff', body: '#ffe3dc', family: '#ffe6f0',
  food: '#e6f6da', clothes: '#e8e4ff', toys: '#ffe8cc', weather: '#dcefff', adj: '#e9f7ef', tobe: '#fdf0d5',
  // klasa 4
  home: '#ffeedd', day: '#e5f3ff', time: '#f1ecff', subjects: '#fff1c9', sport: '#e3f7e6', jobs: '#ffe9e0', town: '#e8eefc',
  look: '#fde7f3', health: '#e3f6f6', wild: '#eef6dd', hundred: '#e3f1ff',
};

// kinds: e = one emoji; pair = same emoji twice, `on` says which one is meant; num = numeral + stars;
// colour = paint splash; group = several emoji side by side (s = relative size)
const PICS = {
  // school
  pencil: { cat: 'school', e: '270f' }, pen: { cat: 'school', e: '1f58a' }, crayon: { cat: 'school', e: '1f58d' },
  ruler: { cat: 'school', e: '1f4cf' }, book: { cat: 'school', e: '1f4d8' }, notebook: { cat: 'school', e: '1f4d3' },
  schoolbag: { cat: 'school', e: '1f392' }, scissors: { cat: 'school', e: '2702' }, paintbrush: { cat: 'school', e: '1f58c' },
  chair: { cat: 'school', e: '1fa91' }, teacher: { cat: 'school', e: '1f9d1_200d_1f3eb' }, school: { cat: 'school', e: '1f3eb' },
  // colours
  red: { cat: 'colours', colour: '#e53935' }, blue: { cat: 'colours', colour: '#1e88e5' }, yellow: { cat: 'colours', colour: '#fdd835' },
  green: { cat: 'colours', colour: '#43a047' }, orange: { cat: 'colours', colour: '#fb8c00' }, pink: { cat: 'colours', colour: '#f48fb1' },
  purple: { cat: 'colours', colour: '#8e24aa' }, brown: { cat: 'colours', colour: '#795548' }, black: { cat: 'colours', colour: '#212121' },
  white: { cat: 'colours', colour: '#ffffff' }, grey: { cat: 'colours', colour: '#9e9e9e' },
  // body
  face: { cat: 'body', e: '1f642' }, eye: { cat: 'body', e: '1f441' }, ear: { cat: 'body', e: '1f442' }, nose: { cat: 'body', e: '1f443' },
  mouth: { cat: 'body', e: '1f444' }, tooth: { cat: 'body', e: '1f9b7' }, hair: { cat: 'body', e: '1f469_200d_1f9b0' }, hand: { cat: 'body', e: '270b' },
  finger: { cat: 'body', e: '261d' }, arm: { cat: 'body', e: '1f4aa' }, leg: { cat: 'body', e: '1f9b5' }, foot: { cat: 'body', e: '1f9b6' },
  // family
  mum: { cat: 'family', e: '1f469' }, dad: { cat: 'family', e: '1f468' }, brother: { cat: 'family', e: '1f466' }, sister: { cat: 'family', e: '1f467' },
  grandma: { cat: 'family', e: '1f475' }, grandpa: { cat: 'family', e: '1f474' }, baby: { cat: 'family', e: '1f476' }, family: { cat: 'family', group: [['1f468', 1], ['1f469', 1], ['1f467', .75], ['1f466', .75]] },
  // food
  apple: { cat: 'food', e: '1f34e' }, banana: { cat: 'food', e: '1f34c' }, 'orange-fruit': { cat: 'food', e: '1f34a' }, pear: { cat: 'food', e: '1f350' },
  strawberry: { cat: 'food', e: '1f353' }, carrot: { cat: 'food', e: '1f955' }, tomato: { cat: 'food', e: '1f345' }, bread: { cat: 'food', e: '1f35e' },
  cheese: { cat: 'food', e: '1f9c0' }, egg: { cat: 'food', e: '1f95a' }, milk: { cat: 'food', e: '1f95b' }, juice: { cat: 'food', e: '1f9c3' },
  sandwich: { cat: 'food', e: '1f96a' }, pizza: { cat: 'food', e: '1f355' }, 'ice-cream': { cat: 'food', e: '1f366' }, cake: { cat: 'food', e: '1f370' },
  // clothes
  't-shirt': { cat: 'clothes', e: '1f455' }, trousers: { cat: 'clothes', e: '1f456' }, dress: { cat: 'clothes', e: '1f457' }, shorts: { cat: 'clothes', e: '1fa73' },
  shoes: { cat: 'clothes', e: '1f45f' }, socks: { cat: 'clothes', e: '1f9e6' }, hat: { cat: 'clothes', e: '1f452' }, cap: { cat: 'clothes', e: '1f9e2' },
  coat: { cat: 'clothes', e: '1f9e5' }, scarf: { cat: 'clothes', e: '1f9e3' }, gloves: { cat: 'clothes', e: '1f9e4' }, boots: { cat: 'clothes', e: '1f462' },
  // toys
  ball: { cat: 'toys', e: '26bd' }, 'teddy-bear': { cat: 'toys', e: '1f9f8' }, car: { cat: 'toys', e: '1f697' }, train: { cat: 'toys', e: '1f682' },
  plane: { cat: 'toys', e: '2708' }, kite: { cat: 'toys', e: '1fa81' }, 'yo-yo': { cat: 'toys', e: '1fa80' }, robot: { cat: 'toys', e: '1f916' },
  balloon: { cat: 'toys', e: '1f388' }, puzzle: { cat: 'toys', e: '1f9e9' }, bike: { cat: 'toys', e: '1f6b2' }, drum: { cat: 'toys', e: '1f941' },
  // weather + seasons
  sunny: { cat: 'weather', e: '2600' }, cloudy: { cat: 'weather', e: '2601' }, rainy: { cat: 'weather', e: '1f327' }, snowy: { cat: 'weather', e: '1f328' },
  windy: { cat: 'weather', e: '1f32c' }, stormy: { cat: 'weather', e: '26c8' },
  spring: { cat: 'weather', e: '1f337' }, summer: { cat: 'weather', e: '1f3d6' }, autumn: { cat: 'weather', e: '1f342' }, winter: { cat: 'weather', e: '26c4' },
  // adjectives
  big: { cat: 'adj', pair: '1f9f8', on: 'big' }, small: { cat: 'adj', pair: '1f9f8', on: 'small' },
  long: { cat: 'adj', pair: '270f', on: 'long' }, short: { cat: 'adj', pair: '270f', on: 'short' },
  fast: { cat: 'adj', e: '1f3ce', size: 560, dy: -70 }, slow: { cat: 'adj', e: '1f40c' }, hot: { cat: 'adj', e: '1f975' }, cold: { cat: 'adj', e: '1f976' },
  happy: { cat: 'adj', e: '1f600' }, sad: { cat: 'adj', e: '1f622' }, angry: { cat: 'adj', e: '1f620' }, tired: { cat: 'adj', e: '1f971' },
  scared: { cat: 'adj', e: '1f628' }, hungry: { cat: 'adj', e: '1f60b' },
  // to be
  'i-am': { cat: 'tobe', e: '1f64b' }, 'you-are': { cat: 'tobe', e: '1faf5' }, 'he-is': { cat: 'tobe', e: '1f466' }, 'she-is': { cat: 'tobe', e: '1f467' },
  'it-is': { cat: 'tobe', e: '1f415' },
  'we-are': { cat: 'tobe', group: [['1f64b', 1], ['1f9d2', 1]] },
  'they-are': { cat: 'tobe', group: [['1f449', .55], ['1f467', 1], ['1f466', 1]] },
};
const NUMS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen',
  'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
NUMS.forEach((n, i) => PICS[n] = { cat: 'numbers', num: i + 1, star: '2b50' });

// ---------- klasa 4 ----------
const add = (cat, list) => list.forEach(([id, e, more]) => PICS[id] = { cat, ...(typeof e === 'string' ? { e } : e), ...more });
add('home', [['house', '1f3e0'], ['flat', '1f3e2'], ['living-room', '1f6cb'], ['kitchen', '1f373'], ['bedroom', '1f6cf'], ['bathroom', '1f6c1'],
  ['garden', '1f3e1'], ['door', '1f6aa'], ['window', '1fa9f'], ['mirror', '1fa9e'], ['tv', '1f4fa'], ['shower', '1f6bf'], ['toilet', '1f6bd']]);
add('day', [['get-up', '23f0'], ['have-a-shower', '1f6bf'], ['brush-teeth', '1faa5'], ['get-dressed', '1f45a'], ['have-breakfast', '1f963'],
  ['go-to-school', '1f6b8'], ['have-lunch', '1f35d'], ['do-homework', '1f4dd'], ['play-games', '1f3ae'], ['watch-tv', '1f4fa'],
  ['read-a-book', '1f4d6'], ['go-to-bed', '1f6cc']]);
const DAYS = [['monday', 'poniedziałek'], ['tuesday', 'wtorek'], ['wednesday', 'środa'], ['thursday', 'czwartek'], ['friday', 'piątek'],
  ['saturday', 'sobota'], ['sunday', 'niedziela']];
DAYS.forEach(([id, pl]) => PICS[id] = { cat: 'time', cal: pl, top: 'TYDZIEŃ' });
const MONTHS = [['january', 'styczeń', '2744'], ['february', 'luty', '26c4'], ['march', 'marzec', '1f337'], ['april', 'kwiecień', '1f430'],
  ['may', 'maj', '1f338'], ['june', 'czerwiec', '1f353'], ['july', 'lipiec', '1f31e'], ['august', 'sierpień', '1f3d6'],
  ['september', 'wrzesień', '1f392'], ['october', 'październik', '1f342'], ['november', 'listopad', '1f327'], ['december', 'grudzień', '1f384']];
MONTHS.forEach(([id, pl, e]) => PICS[id] = { cat: 'time', cal: pl, top: 'MIESIĄC', e });
[['seven-oclock', 7, 0], ['twelve-oclock', 12, 0], ['half-past-two', 2, 30], ['half-past-six', 6, 30], ['quarter-past-nine', 9, 15],
  ['quarter-past-eleven', 11, 15], ['quarter-to-four', 3, 45], ['quarter-to-eight', 7, 45]].forEach(([id, h, m]) => PICS[id] = { cat: 'time', clock: [h, m] });
add('subjects', [['maths', '1f9ee'], ['english', '1f1ec_1f1e7'], ['polish', '1f1f5_1f1f1'], ['art', '1f3a8'], ['music', '1f3bc'], ['pe', '1f938'],
  ['science', '1f52c'], ['history', '1f3f0'], ['it', '1f4bb'], ['geography', '1f30d']]);
add('sport', [['play-football', '26bd'], ['play-basketball', '1f3c0'], ['play-volleyball', '1f3d0'], ['play-tennis', '1f3be'], ['swim', '1f3ca'],
  ['ride-a-bike', '1f6b4'], ['ski', '26f7'], ['skate', '26f8'], ['ride-a-horse', '1f3c7'], ['dance', '1f483'], ['sing', '1f3a4'], ['play-the-guitar', '1f3b8']]);
add('jobs', [['doctor', '1f9d1_200d_2695'], ['vet', { group: [['1f9d1_200d_2695', 1], ['1f415', .8]] }], ['cook', '1f9d1_200d_1f373'],
  ['farmer', '1f9d1_200d_1f33e'], ['firefighter', '1f9d1_200d_1f692'], ['police-officer', '1f46e'], ['pilot', '1f9d1_200d_2708'],
  ['mechanic', '1f9d1_200d_1f527'], ['artist', '1f9d1_200d_1f3a8'], ['singer', '1f9d1_200d_1f3a4'], ['scientist', '1f9d1_200d_1f52c'],
  ['builder', '1f477'], ['office-worker', '1f9d1_200d_1f4bc']]);
add('town', [['hospital', '1f3e5'], ['bank', '1f3e6'], ['shop', '1f3ea'], ['supermarket', '1f6d2'], ['post-office', '1f3e4'], ['park', '1f3de'],
  ['cinema', '1f3ac'], ['library', '1f4da'], ['restaurant', '1f37d'], ['church', '26ea'], ['museum', '1f3db'], ['playground', '1f6dd'],
  ['station', '1f689'], ['bus-stop', '1f68f'],
  ['bus', '1f68c'], ['taxi', '1f695'], ['tram', '1f68b'], ['ship', '1f6a2'], ['boat', '26f5'], ['helicopter', '1f681'], ['motorbike', '1f3cd'],
  ['scooter', '1f6f4'], ['underground', '1f687'], ['lorry', '1f69a'], ['on-foot', '1f6b6']]);
add('look', [['tall', { pair: '1f9cd', on: 'tall' }], ['short-person', { pair: '1f9cd', on: 'short' }], ['young', '1f9d2'], ['old', '1f475'],
  ['curly-hair', '1f469_200d_1f9b1'], ['blond-hair', '1f471'], ['glasses', '1f453'], ['beard', '1f9d4'],
  ['friendly', '1f917'], ['funny', '1f92a'], ['clever', '1f913'], ['shy', '1f633'], ['lazy', '1f9a5'], ['brave', '1f9b8'], ['kind', '1f970']]);
add('health', [['headache', '1f915'], ['stomachache', '1f922'], ['toothache', { group: [['1f623', 1], ['1f9b7', .7]] }], ['a-cold', '1f927'],
  ['a-temperature', '1f912'], ['a-cough', '1f637'], ['medicine', '1f48a'], ['plaster', '1fa79']]);
add('wild', [['lion', '1f981'], ['tiger', '1f405'], ['elephant', '1f418'], ['monkey', '1f412'], ['giraffe', '1f992'], ['zebra', '1f993'],
  ['crocodile', '1f40a'], ['snake', '1f40d'], ['bear', '1f43b'], ['hippo', '1f99b'], ['kangaroo', '1f998'], ['penguin', '1f427'],
  ['parrot', '1f99c'], ['owl', '1f989'], ['fox', '1f98a'], ['frog', '1f438']]);
[['twenty-five', '25'], ['thirty', '30'], ['thirty-seven', '37'], ['forty', '40'], ['forty-two', '42'], ['fifty', '50'], ['sixty', '60'],
  ['sixty-eight', '68'], ['seventy', '70'], ['eighty', '80'], ['ninety', '90'], ['ninety-nine', '99'], ['one-hundred', '100']]
  .forEach(([id, n]) => PICS[id] = { cat: 'hundred', numeral: n });

async function png(code) {
  fs.mkdirSync(CACHE, { recursive: true });
  const f = path.join(CACHE, code + '.png');
  if (!fs.existsSync(f)) {
    const r = await fetch(NOTO(code));
    if (!r.ok) throw new Error(`${code}: HTTP ${r.status}`);
    fs.writeFileSync(f, Buffer.from(await r.arrayBuffer()));
  }
  return 'data:image/png;base64,' + fs.readFileSync(f).toString('base64');
}

// runs in the page: draws one picture and returns it as a webp data URL
async function draw(spec) {
  const W = 640, H = 480;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const cx = cv.getContext('2d');
  const load = src => new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = src; });
  // seeded random, so a picture comes out the same every run
  let seed = [...spec.id].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7);
  const rnd = () => (seed = seed * 1664525 + 1013904223 >>> 0) / 2 ** 32;

  // soft paper background with a light glow in the middle
  cx.fillStyle = spec.bg; cx.fillRect(0, 0, W, H);
  const g = cx.createRadialGradient(W / 2, H * .45, 40, W / 2, H / 2, W * .65);
  g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  cx.fillStyle = g; cx.fillRect(0, 0, W, H);

  const shadow = on => { cx.shadowColor = on ? 'rgba(60,40,20,.25)' : 'transparent'; cx.shadowBlur = on ? 22 : 0; cx.shadowOffsetY = on ? 10 : 0; };
  const put = (img, x, y, s, o = {}) => { // centre x,y; size s
    cx.save(); shadow(true);
    if (o.faded) { cx.globalAlpha = .28; cx.filter = 'grayscale(1)'; }
    cx.translate(x, y); if (o.rot) cx.rotate(o.rot); if (o.sx) cx.scale(o.sx, 1);
    cx.drawImage(img, -s / 2, -s / 2, s, s);
    cx.restore();
  };

  if (spec.e && !spec.cal) put(await load(spec.img[0]), W / 2, H / 2 + (spec.dy || 0), spec.size || 400);
  else if (spec.group) {
    const imgs = await Promise.all(spec.img.map(load));
    // neighbours overlap a little, so a group of four still fills the card
    const sum = spec.group.reduce((a, [, s]) => a + s, 0), step = .8, base = Math.min(330, 600 / (sum * step + (1 - step)));
    let x = (W - base * (sum * step + (1 - step))) / 2;
    spec.group.forEach(([, s], i) => { put(imgs[i], x + base * s / 2, H / 2 + base * (1 - s) / 3, base * s); x += base * s * step; });
  } else if (spec.pair) {
    const img = await load(spec.img[0]);
    if (spec.on === 'tall' || spec.on === 'short' && spec.pair === '1f9cd') {
      // the same person stretched up and squashed down, side by side on one floor line
      const person = (x, sy, faded) => {
        cx.save(); shadow(true); if (faded) { cx.globalAlpha = .28; cx.filter = 'grayscale(1)'; }
        cx.translate(x, 440); cx.scale(1, sy); cx.drawImage(img, -150, -300, 300, 300); cx.restore();
      };
      person(220, 1.35, spec.on !== 'tall');
      person(440, .78, spec.on !== 'short');
    } else if (spec.on === 'big' || spec.on === 'small') {
      put(img, 245, 250, 360, { faded: spec.on !== 'big' });
      put(img, 515, 330, 150, { faded: spec.on !== 'small' });
    } else { // the pencil lies flat (the emoji is drawn at 45°): a long one on top, a short one below, both from the same left edge
      const flat = (y, len, faded) => { // len = drawn length of the pencil along its axis
        cx.save(); shadow(true); if (faded) { cx.globalAlpha = .28; cx.filter = 'grayscale(1)'; }
        cx.translate(70 + len / 2, y); cx.scale(len / 330, 1); cx.rotate(-Math.PI / 4);
        cx.drawImage(img, -165, -165, 330, 330); cx.restore();
      };
      flat(160, 470, spec.on !== 'long');
      flat(330, 200, spec.on !== 'short');
    }
  } else if (spec.cal) {
    // a page torn from a wall calendar, with the Polish name written on it
    const x = 140, y = 50, w = 360, h = 390;
    cx.save(); shadow(true); cx.fillStyle = '#fffdf8'; cx.beginPath(); cx.roundRect(x, y, w, h, 18); cx.fill(); cx.restore();
    cx.save(); cx.beginPath(); cx.roundRect(x, y, w, h, 18); cx.clip(); cx.fillStyle = '#d9483b'; cx.fillRect(x, y, w, 96); cx.restore();
    cx.fillStyle = '#5b5b5b'; for (const rx of [x + 90, x + w - 90]) { cx.beginPath(); cx.roundRect(rx - 9, y - 22, 18, 50, 9); cx.fill(); }
    cx.fillStyle = '#fff'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    cx.font = '44px "Patrick Hand"'; cx.fillText(spec.top, W / 2, y + 56);
    cx.fillStyle = '#2c5440';
    let size = 84; cx.font = `${size}px "Patrick Hand"`;
    while (cx.measureText(spec.cal).width > w - 40) cx.font = `${size -= 4}px "Patrick Hand"`;
    cx.fillText(spec.cal, W / 2, spec.img.length ? y + 175 : y + 240);
    if (spec.img.length) put(await load(spec.img[0]), W / 2, y + 300, 140);
  } else if (spec.clock) {
    const [hh, mm] = spec.clock, r = 190, x = W / 2, y = H / 2;
    cx.save(); shadow(true); cx.fillStyle = '#fffdf8'; cx.beginPath(); cx.arc(x, y, r, 0, 2 * Math.PI); cx.fill(); cx.restore();
    cx.lineWidth = 12; cx.strokeStyle = '#2c5440'; cx.beginPath(); cx.arc(x, y, r - 6, 0, 2 * Math.PI); cx.stroke();
    cx.fillStyle = '#2c5440'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.font = '40px "Patrick Hand"';
    for (let i = 1; i <= 12; i++) { const a = i / 12 * 2 * Math.PI; cx.fillText(i, x + Math.sin(a) * (r - 46), y - Math.cos(a) * (r - 46) + 2); }
    for (let i = 0; i < 60; i++) {
      const a = i / 60 * 2 * Math.PI, l = i % 5 ? 8 : 0; if (!l) continue;
      cx.lineWidth = 3; cx.beginPath(); cx.moveTo(x + Math.sin(a) * (r - 16), y - Math.cos(a) * (r - 16)); cx.lineTo(x + Math.sin(a) * (r - 16 - l), y - Math.cos(a) * (r - 16 - l)); cx.stroke();
    }
    const hand = (a, len, wd, col) => { cx.save(); cx.strokeStyle = col; cx.lineCap = 'round'; cx.lineWidth = wd; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x + Math.sin(a) * len, y - Math.cos(a) * len); cx.stroke(); cx.restore(); };
    hand((hh % 12 + mm / 60) / 12 * 2 * Math.PI, r * .5, 16, '#2c5440');
    hand(mm / 60 * 2 * Math.PI, r * .78, 9, '#d9483b');
    cx.fillStyle = '#2c5440'; cx.beginPath(); cx.arc(x, y, 14, 0, 2 * Math.PI); cx.fill();
  } else if (spec.numeral) {
    cx.save(); cx.fillStyle = '#2c5440'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    cx.font = `${spec.numeral.length > 2 ? 280 : 330}px "Patrick Hand"`;
    cx.shadowColor = 'rgba(0,0,0,.15)'; cx.shadowOffsetY = 8; cx.shadowBlur = 10;
    cx.fillText(spec.numeral, W / 2, H / 2 + 12); cx.restore();
  } else if (spec.num) {
    const star = await load(spec.img[0]);
    cx.save(); cx.fillStyle = '#2c5440'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    cx.font = `${spec.num > 9 ? 230 : 290}px "Patrick Hand"`;
    cx.shadowColor = 'rgba(0,0,0,.15)'; cx.shadowOffsetY = 6; cx.shadowBlur = 8;
    cx.fillText(String(spec.num), spec.num > 9 ? 160 : 140, 250); cx.restore();
    const cols = 5, rows = Math.ceil(spec.num / cols), s = spec.num > 9 ? 58 : 70;
    const x0 = spec.num > 9 ? 335 : 255, y0 = (H - rows * (s + 8)) / 2;
    for (let i = 0; i < spec.num; i++)
      put(star, x0 + (i % cols) * (s + 3) + s / 2, y0 + Math.floor(i / cols) * (s + 8) + s / 2, s);
  } else if (spec.colour) {
    // paint splash: a big blob with bumps and a few drops, drawn once on its own canvas, glossy highlight on top
    const dots = [[W / 2, H / 2, 140]];
    for (let i = 0; i < 11; i++) {
      const a = i / 11 * 2 * Math.PI + rnd() * .3, d = 120 + rnd() * 40;
      dots.push([W / 2 + Math.cos(a) * d, H / 2 + Math.sin(a) * d * .85, 38 + rnd() * 30]);
    }
    for (let i = 0; i < 6; i++) {
      const a = rnd() * 2 * Math.PI, d = 220 + rnd() * 40;
      dots.push([W / 2 + Math.cos(a) * d * 1.1, H / 2 + Math.sin(a) * d * .78, 8 + rnd() * 14]);
    }
    const off = document.createElement('canvas'); off.width = W; off.height = H;
    const ox = off.getContext('2d');
    ox.fillStyle = spec.colour;
    for (const [x, y, r] of dots) { ox.beginPath(); ox.arc(x, y, r, 0, 2 * Math.PI); ox.fill(); }
    ox.globalCompositeOperation = 'source-atop';
    const h = ox.createRadialGradient(W / 2 - 80, H / 2 - 90, 10, W / 2 - 30, H / 2 - 30, 280);
    h.addColorStop(0, 'rgba(255,255,255,.6)'); h.addColorStop(.3, 'rgba(255,255,255,.1)'); h.addColorStop(1, 'rgba(0,0,0,.2)');
    ox.fillStyle = h; ox.fillRect(0, 0, W, H);
    cx.save(); shadow(true);
    if (spec.colour === '#ffffff') { cx.shadowColor = 'rgba(60,40,20,.35)'; cx.shadowBlur = 14; cx.shadowOffsetY = 4; }
    cx.drawImage(off, 0, 0); cx.restore();
  }
  return cv.toDataURL('image/webp', .82);
}

(async () => {
  const only = process.argv.slice(2);
  const ids = Object.keys(PICS).filter(id => !only.length || only.includes(id));
  const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const page = await browser.newPage();
  await page.setContent('<link href="https://fonts.googleapis.com/css2?family=Patrick+Hand&display=block" rel="stylesheet"><p style="font-family:Patrick Hand">0123456789</p>');
  await page.evaluate(() => document.fonts.load('100px "Patrick Hand"'));
  for (const id of ids) {
    const p = PICS[id];
    const codes = p.e ? [p.e] : p.pair ? [p.pair] : p.star ? [p.star] : p.group ? p.group.map(([c]) => c) : [];
    const spec = { ...p, id, bg: BG[p.cat], img: await Promise.all(codes.map(png)) };
    const url = await page.evaluate(draw, spec);
    fs.writeFileSync(path.join(ROOT, 'img', id + '.webp'), Buffer.from(url.split(',')[1], 'base64'));
    process.stdout.write(id + ' ');
  }
  await browser.close();
  console.log('\n' + ids.length + ' pictures');
})();
