import { motif, zh } from './motif.js';

const $ = (s) => document.querySelector(s);
const birds = [
  // 图、眼睛在图上的位置、状态栏深浅、名字、三句话、底色
  [
    'tern',
    46,
    87,
    0,
    ['北极燕鸥', 'Arctic Tern'],
    [
      '它只有一百克出头。|一年飞 70,900 公里，从格陵兰到南极，再回来。|已知的动物里，没有谁走得更远。',
      'It weighs little more than 100 grams.|It flies 70,900 km a year, from Greenland to Antarctica and back.|No known animal travels farther.',
    ],
    '#1d373f',
  ],
  [
    'flamingo',
    17,
    76,
    1,
    ['美洲火烈鸟', 'American Flamingo'],
    [
      '它站直了，比这张纸还高。|奥杜邦让它弯下脖子，才画得下。|它不往南飞，也不往北飞。',
      'Standing straight, it’s taller than this sheet.|Audubon bent its neck to fit it in.|It doesn’t go south. It doesn’t go north.',
    ],
    '#2f2a24',
  ],
  [
    'owl',
    24,
    49,
    0,
    ['雪鸮', 'Snowy Owl'],
    [
      '有的冬天来，有的冬天不来。|来不来，看北极那年夏天旅鼠多不多。|斑点多的这只是雌鸟。',
      'Some winters it comes. Some it doesn’t.|It depends on the lemmings that summer.|The one with more bars is the female.',
    ],
    '#151a13',
  ],
  [
    'crane',
    20,
    73,
    0,
    ['美洲鹤', 'Whooping Crane'],
    [
      '1941 年冬天，迁徙的那一群只剩 15 只。|它们每年从加拿大北部飞到得克萨斯海边。|去年冬天，数到了五百多只。',
      'In the winter of 1941, 15 were left in the flock.|Every year they fly from northern Canada to the Texas coast.|Last winter there were more than 500.',
    ],
    '#2b2817',
  ],
  [
    'spoonbill',
    52,
    72,
    0,
    ['粉红琵鹭', 'Roseate Spoonbill'],
    [
      '嘴像一把勺子，在水里左右扫。|小虾小蟹的颜色，慢慢长到了羽毛上。|小时候很浅，越长越粉。',
      'It sweeps the water with a bill like a spoon.|The color of the shrimp it eats ends up in its feathers.|Pale when young, pinker every year.',
    ],
    '#38402f',
  ],
  [
    'ibis',
    44,
    16,
    1,
    ['美洲红鹮', 'Scarlet Ibis'],
    [
      '红的是大人，灰褐色的是孩子。|它们是同一种鸟。|全身变红，要两年左右。',
      'The red one is grown. The brown one is young.|They’re the same bird.|Turning red all over takes about two years.',
    ],
    '#3d3124',
  ],
];
const W = 402,
  deck = $('.deck'),
  screen = $('.screen'),
  nav = $('nav'),
  text = $('.text'),
  rings = [];
if (!zh) $('.phone').classList.add('en');
let now = 0,
  x = -now * W,
  v = 0,
  to = x,
  held = null,
  frame = 0,
  t0 = 0,
  play = 0,
  line = -1;
birds.forEach(([id, ex, ey], i) => {
  const c = document.createElement('div');
  c.className = birds[i][3] ? 'card pale' : 'card';
  c.style.left = i * W + 'px';
  c.style.setProperty('--ex', ex + '%');
  c.style.setProperty('--ey', ey + '%');
  c.style.setProperty('--c', birds[i][6]);
  c.style.setProperty('--fade', birds[i][6] + '73');
  c.style.setProperty('--shade', birds[i][6] + 'e0');
  const g = new Image();
  g.src = id + '.webp';
  g.alt = '';
  g.draggable = false;
  c.append(g);
  deck.append(c);
  const b = document.createElement('button'),
    e = new Image();
  e.src = 'eye-' + id + '.webp';
  e.alt = '';
  b.append(e);
  b.setAttribute('aria-label', birds[i][4][+!zh]);
  b.insertAdjacentHTML(
    'beforeend',
    '<svg viewBox="0 0 56 56"><circle cx="28" cy="28" r="26.5"/><circle cx="28" cy="28" r="26.5"/></svg>',
  );
  rings.push(b.querySelectorAll('circle')[1]);
  nav.append(b);
  b.onclick = () => (i === now ? ((play = play ? 0 : performance.now() - 1), kick()) : go(i));
});
const words = (n, l) => {
  $('h1').textContent = birds[n][4][+!zh];
  $('.panel p').textContent = birds[n][5][+!zh].split('|')[l];
};
let fade,
  advance,
  visible = false;
const show = (n, l) => {
  clearTimeout(fade);
  line = l;
  text.classList.add('off');
  fade = setTimeout(() => {
    words(n, l);
    text.classList.remove('off');
  }, 150);
};
const mark = () => {
  [...nav.children].forEach((b, i) => b.classList.toggle('on', i === now));
  $('.top').style.color = birds[now][3] ? '#1b1c1e' : '#fff';
};
const go = (i) => {
  clearTimeout(advance);
  i = Math.max(0, Math.min(birds.length - 1, i));
  to = -i * W;
  if (i !== now) {
    rings[now].style.strokeDashoffset = 166.5;
    now = i;
    play = 0;
    mark();
    show(i, 0);
  }
  kick();
};
const kick = () => {
  if (visible && !frame) {
    t0 = performance.now();
    frame = requestAnimationFrame(step);
  }
};
const step = (t) => {
  const dt = Math.min(0.032, (t - t0) / 1000);
  t0 = t;
  if (!held)
    for (let n = 0; n < 4; n++) {
      v += (((to - x) * 210 - v * 27) * dt) / 4;
      x += (v * dt) / 4;
    }
  const rest = !held && Math.abs(to - x) < 0.1 && Math.abs(v) < 2;
  if (rest) {
    x = to;
    v = 0;
  }
  deck.style.transform = `translate3d(${x}px,0,0)`;
  if (play) {
    const k = (t - play) / 12600;
    rings[now].style.strokeDashoffset = 166.5 * (1 - Math.min(1, k));
    const l = Math.min(2, (k * 3) | 0);
    if (l !== line) show(now, l);
    if (k >= 1) {
      play = 0;
      advance = setTimeout(() => now < birds.length - 1 && !held && go(now + 1), 500);
    }
  }
  frame = rest && !play ? 0 : requestAnimationFrame(step);
};

// Let the browser own vertical panning. A pointer cancellation must never
// turn a page scroll into a tap, a full-screen toggle, or a fling.
function cancelDrag() {
  if (!held) return;
  held = null;
  v = 0;
  kick();
}

screen.onpointerdown = (e) => {
  if (!e.isPrimary || e.button || e.target.closest('nav')) return;
  held = {
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    from: x,
    scale: screen.getBoundingClientRect().width / W,
    drag: false,
    last: [[e.timeStamp, e.clientX]],
  };
  screen.setPointerCapture(e.pointerId);
};

screen.onpointermove = (e) => {
  if (held?.id !== e.pointerId) return;
  const dx = e.clientX - held.x;
  if (!held.drag) {
    const dy = e.clientY - held.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 5) return;
    if (Math.abs(dx) <= Math.abs(dy)) return cancelDrag();
    held.drag = true;
    clearTimeout(advance);
    play = 0;
  }
  const min = -(birds.length - 1) * W;
  let n = held.from + dx / held.scale;
  if (n > 0) n *= 0.35;
  if (n < min) n = min + (n - min) * 0.35;
  x = n;
  held.last.push([e.timeStamp, e.clientX]);
  if (held.last.length > 5) held.last.shift();
  kick();
};

screen.onpointercancel = cancelDrag;
screen.onlostpointercapture = cancelDrag;
screen.onpointerup = (e) => {
  if (held?.id !== e.pointerId) return;
  const h = held;
  held = null;
  if (!h.drag) return screen.classList.toggle('full');
  const a = h.last[0],
    b = h.last.at(-1);
  v = b[0] > a[0] && e.timeStamp - b[0] < 100 ? ((b[1] - a[1]) / h.scale / (b[0] - a[0])) * 1000 : 0;
  const target = Math.round(-(x + v * 0.16) / W);
  go(Math.max(now - 1, Math.min(now + 1, target)));
};

mark();
words(now, 0);
line = 0;
motif.onVisible((active) => {
  visible = active;
  if (visible) {
    kick();
    return;
  }
  cancelAnimationFrame(frame);
  clearTimeout(advance);
  clearTimeout(fade);
  frame = play = v = 0;
  held = null;
  x = to;
  words(now, line);
  text.classList.remove('off');
});
