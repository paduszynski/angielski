// Angielski service worker: works offline, always tries the network first for the app itself.
const CACHE = 'angielski-2.10';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './skarbonka.js', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png',
  './img/a-cold.webp','./img/a-cough.webp','./img/a-temperature.webp','./img/angry.webp','./img/apple.webp','./img/april.webp','./img/arm.webp',
  './img/art.webp','./img/artist.webp','./img/august.webp','./img/autumn.webp','./img/baby.webp','./img/ball.webp','./img/balloon.webp',
  './img/banana.webp','./img/bank.webp','./img/bathroom.webp','./img/bear.webp','./img/beard.webp','./img/bedroom.webp','./img/big.webp',
  './img/bike.webp','./img/black.webp','./img/blond-hair.webp','./img/blue.webp','./img/boat.webp','./img/book.webp','./img/boots.webp',
  './img/brave.webp','./img/bread.webp','./img/brother.webp','./img/brown.webp','./img/brush-teeth.webp','./img/builder.webp','./img/bus-stop.webp',
  './img/bus.webp','./img/cake.webp','./img/calf.webp','./img/cap.webp','./img/car.webp','./img/carrot.webp','./img/cat.webp','./img/chair.webp',
  './img/cheese.webp','./img/chick.webp','./img/church.webp','./img/cinema.webp','./img/clever.webp','./img/cloudy.webp','./img/coat.webp',
  './img/cold.webp','./img/cook.webp','./img/cow.webp','./img/crayon.webp','./img/crocodile.webp','./img/curly-hair.webp','./img/dad.webp',
  './img/dance.webp','./img/december.webp','./img/do-homework.webp','./img/doctor.webp','./img/dog.webp','./img/door.webp','./img/dress.webp',
  './img/drum.webp','./img/duck.webp','./img/duckling.webp','./img/ear.webp','./img/egg.webp','./img/eight.webp','./img/eighteen.webp',
  './img/eighty.webp','./img/elephant.webp','./img/eleven.webp','./img/english.webp','./img/eye.webp','./img/face.webp','./img/family.webp',
  './img/farmer.webp','./img/fast.webp','./img/february.webp','./img/fifteen.webp','./img/fifty.webp','./img/finger.webp','./img/firefighter.webp',
  './img/five.webp','./img/flat.webp','./img/foal.webp','./img/foot.webp','./img/forty-two.webp','./img/forty.webp','./img/four.webp',
  './img/fourteen.webp','./img/fox.webp','./img/friday.webp','./img/friendly.webp','./img/frog.webp','./img/funny.webp','./img/garden.webp',
  './img/geography.webp','./img/get-dressed.webp','./img/get-up.webp','./img/giraffe.webp','./img/glasses.webp','./img/gloves.webp',
  './img/go-to-bed.webp','./img/go-to-school.webp','./img/goat.webp','./img/grandma.webp','./img/grandpa.webp','./img/green.webp','./img/grey.webp',
  './img/hair.webp','./img/half-past-six.webp','./img/half-past-two.webp','./img/hand.webp','./img/happy.webp','./img/hat.webp',
  './img/have-a-shower.webp','./img/have-breakfast.webp','./img/have-lunch.webp','./img/he-is.webp','./img/headache.webp','./img/helicopter.webp',
  './img/hen.webp','./img/hippo.webp','./img/history.webp','./img/horse.webp','./img/hospital.webp','./img/hot.webp','./img/house.webp',
  './img/hungry.webp','./img/i-am.webp','./img/ice-cream.webp','./img/it-is.webp','./img/it.webp','./img/january.webp','./img/juice.webp',
  './img/july.webp','./img/june.webp','./img/kangaroo.webp','./img/kind.webp','./img/kitchen.webp','./img/kite.webp','./img/kitten.webp',
  './img/lamb.webp','./img/lazy.webp','./img/leg.webp','./img/library.webp','./img/lion.webp','./img/living-room.webp','./img/long.webp',
  './img/lorry.webp','./img/march.webp','./img/maths.webp','./img/may.webp','./img/mechanic.webp','./img/medicine.webp','./img/milk.webp',
  './img/mirror.webp','./img/monday.webp','./img/monkey.webp','./img/motorbike.webp','./img/mouth.webp','./img/mum.webp','./img/museum.webp',
  './img/music.webp','./img/nine.webp','./img/nineteen.webp','./img/ninety-nine.webp','./img/ninety.webp','./img/nose.webp','./img/notebook.webp',
  './img/november.webp','./img/october.webp','./img/office-worker.webp','./img/old.webp','./img/on-foot.webp','./img/one-hundred.webp',
  './img/one.webp','./img/orange-fruit.webp','./img/orange.webp','./img/owl.webp','./img/paintbrush.webp','./img/park.webp','./img/parrot.webp',
  './img/pe.webp','./img/pear.webp','./img/pen.webp','./img/pencil.webp','./img/penguin.webp','./img/pilot.webp','./img/pink.webp','./img/pizza.webp',
  './img/plane.webp','./img/plaster.webp','./img/play-basketball.webp','./img/play-football.webp','./img/play-games.webp','./img/play-tennis.webp',
  './img/play-the-guitar.webp','./img/play-volleyball.webp','./img/playground.webp','./img/police-officer.webp','./img/polish.webp',
  './img/post-office.webp','./img/puppy.webp','./img/purple.webp','./img/puzzle.webp','./img/quarter-past-eleven.webp','./img/quarter-past-nine.webp',
  './img/quarter-to-eight.webp','./img/quarter-to-four.webp','./img/rainy.webp','./img/read-a-book.webp','./img/red.webp','./img/restaurant.webp',
  './img/ride-a-bike.webp','./img/ride-a-horse.webp','./img/robot.webp','./img/ruler.webp','./img/sad.webp','./img/sandwich.webp',
  './img/saturday.webp','./img/scared.webp','./img/scarf.webp','./img/school.webp','./img/schoolbag.webp','./img/science.webp','./img/scientist.webp',
  './img/scissors.webp','./img/scooter.webp','./img/september.webp','./img/seven-oclock.webp','./img/seven.webp','./img/seventeen.webp',
  './img/seventy.webp','./img/she-is.webp','./img/sheep.webp','./img/ship.webp','./img/shoes.webp','./img/shop.webp','./img/short-person.webp',
  './img/short.webp','./img/shorts.webp','./img/shower.webp','./img/shy.webp','./img/sing.webp','./img/singer.webp','./img/sister.webp',
  './img/six.webp','./img/sixteen.webp','./img/sixty-eight.webp','./img/sixty.webp','./img/skate.webp','./img/ski.webp','./img/slow.webp',
  './img/small.webp','./img/snake.webp','./img/snowy.webp','./img/socks.webp','./img/spring.webp','./img/station.webp','./img/stomachache.webp',
  './img/stormy.webp','./img/strawberry.webp','./img/summer.webp','./img/sunday.webp','./img/sunny.webp','./img/supermarket.webp','./img/swim.webp',
  './img/t-shirt.webp','./img/tall.webp','./img/taxi.webp','./img/teacher.webp','./img/teddy-bear.webp','./img/ten.webp','./img/they-are.webp',
  './img/thirteen.webp','./img/thirty-seven.webp','./img/thirty.webp','./img/three.webp','./img/thursday.webp','./img/tiger.webp','./img/tired.webp',
  './img/toilet.webp','./img/tomato.webp','./img/tooth.webp','./img/toothache.webp','./img/train.webp','./img/tram.webp','./img/trousers.webp',
  './img/tuesday.webp','./img/tv.webp','./img/twelve-oclock.webp','./img/twelve.webp','./img/twenty-five.webp','./img/twenty.webp','./img/two.webp',
  './img/underground.webp','./img/vet.webp','./img/watch-tv.webp','./img/we-are.webp','./img/wednesday.webp','./img/white.webp','./img/window.webp',
  './img/windy.webp','./img/winter.webp','./img/yellow.webp','./img/yo-yo.webp','./img/you-are.webp','./img/young.webp','./img/zebra.webp'];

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
