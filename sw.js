// Angielski service worker: works offline, always tries the network first for the app itself.
const CACHE = 'angielski-2.0';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './skarbonka.js', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png',
  './img/angry.webp','./img/apple.webp','./img/arm.webp','./img/autumn.webp','./img/baby.webp','./img/ball.webp','./img/balloon.webp',
  './img/banana.webp','./img/big.webp','./img/bike.webp','./img/black.webp','./img/blue.webp','./img/book.webp','./img/boots.webp','./img/bread.webp',
  './img/brother.webp','./img/brown.webp','./img/cake.webp','./img/calf.webp','./img/cap.webp','./img/car.webp','./img/carrot.webp','./img/cat.webp',
  './img/chair.webp','./img/cheese.webp','./img/chick.webp','./img/cloudy.webp','./img/coat.webp','./img/cold.webp','./img/cow.webp',
  './img/crayon.webp','./img/dad.webp','./img/dog.webp','./img/dress.webp','./img/drum.webp','./img/duck.webp','./img/duckling.webp','./img/ear.webp',
  './img/egg.webp','./img/eight.webp','./img/eighteen.webp','./img/eleven.webp','./img/eye.webp','./img/face.webp','./img/family.webp',
  './img/fast.webp','./img/fifteen.webp','./img/finger.webp','./img/five.webp','./img/foal.webp','./img/foot.webp','./img/four.webp',
  './img/fourteen.webp','./img/gloves.webp','./img/goat.webp','./img/grandma.webp','./img/grandpa.webp','./img/green.webp','./img/grey.webp',
  './img/hair.webp','./img/hand.webp','./img/happy.webp','./img/hat.webp','./img/he-is.webp','./img/hen.webp','./img/horse.webp','./img/hot.webp',
  './img/hungry.webp','./img/i-am.webp','./img/ice-cream.webp','./img/it-is.webp','./img/juice.webp','./img/kite.webp','./img/kitten.webp',
  './img/lamb.webp','./img/leg.webp','./img/long.webp','./img/milk.webp','./img/mouth.webp','./img/mum.webp','./img/nine.webp','./img/nineteen.webp',
  './img/nose.webp','./img/notebook.webp','./img/one.webp','./img/orange-fruit.webp','./img/orange.webp','./img/paintbrush.webp','./img/pear.webp',
  './img/pen.webp','./img/pencil.webp','./img/pink.webp','./img/pizza.webp','./img/plane.webp','./img/puppy.webp','./img/purple.webp',
  './img/puzzle.webp','./img/rainy.webp','./img/red.webp','./img/robot.webp','./img/ruler.webp','./img/sad.webp','./img/sandwich.webp',
  './img/scared.webp','./img/scarf.webp','./img/school.webp','./img/schoolbag.webp','./img/scissors.webp','./img/seven.webp','./img/seventeen.webp',
  './img/she-is.webp','./img/sheep.webp','./img/shoes.webp','./img/short.webp','./img/shorts.webp','./img/sister.webp','./img/six.webp',
  './img/sixteen.webp','./img/slow.webp','./img/small.webp','./img/snowy.webp','./img/socks.webp','./img/spring.webp','./img/stormy.webp',
  './img/strawberry.webp','./img/summer.webp','./img/sunny.webp','./img/t-shirt.webp','./img/teacher.webp','./img/teddy-bear.webp','./img/ten.webp',
  './img/they-are.webp','./img/thirteen.webp','./img/three.webp','./img/tired.webp','./img/tomato.webp','./img/tooth.webp','./img/train.webp',
  './img/trousers.webp','./img/twelve.webp','./img/twenty.webp','./img/two.webp','./img/we-are.webp','./img/white.webp','./img/windy.webp',
  './img/winter.webp','./img/yellow.webp','./img/yo-yo.webp','./img/you-are.webp'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    // Cache Storage is shared by every app on this origin: only drop our own old caches
    .then(keys => Promise.all(keys.filter(k => k.startsWith('angielski-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    // network first, so a new version shows up right away; after 3 s (bad signal) or offline use the cache.
    // The network answer still refreshes the cache when it comes in late.
    const net = fetch(req);
    // only good same-origin answers go into the cache (no 404s, no redirects); waitUntil keeps the worker
    // alive for a late answer. Registered before respondWith's handler, so it clones before the page reads the body.
    e.waitUntil(net.then(res => {
      if (!res.ok || res.type !== 'basic' || res.redirected) return;
      const copy = res.clone();
      return caches.open(CACHE).then(c => c.put(req, copy));
    }).catch(() => {}));
    const cached = () => caches.match(req).then(r => r || (req.mode === 'navigate' ? caches.match('./index.html') : undefined));
    e.respondWith(new Promise(resolve => {
      let done = false;
      const fromCache = () => cached().then(r => { if (r && !done) { done = true; resolve(r); } return r; });
      const timer = setTimeout(fromCache, 3000);
      net.then(res => { clearTimeout(timer); if (!done) { done = true; resolve(res); } },
        () => { clearTimeout(timer); fromCache().then(r => { if (!done) { done = true; resolve(r || Response.error()); } }); });
    }));
  } else if (url.hostname.endsWith('fonts.googleapis.com') || url.hostname.endsWith('fonts.gstatic.com')) {
    // fonts: cache first
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => {
      if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    })));
  }
});
