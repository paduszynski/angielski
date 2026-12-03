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

  if (spec.e) put(await load(spec.img[0]), W / 2, H / 2 + (spec.dy || 0), spec.size || 400);
  else if (spec.group) {
    const imgs = await Promise.all(spec.img.map(load));
    // neighbours overlap a little, so a group of four still fills the card
    const sum = spec.group.reduce((a, [, s]) => a + s, 0), step = .8, base = Math.min(330, 600 / (sum * step + (1 - step)));
    let x = (W - base * (sum * step + (1 - step))) / 2;
    spec.group.forEach(([, s], i) => { put(imgs[i], x + base * s / 2, H / 2 + base * (1 - s) / 3, base * s); x += base * s * step; });
  } else if (spec.pair) {
    const img = await load(spec.img[0]);
    if (spec.on === 'big' || spec.on === 'small') {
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
