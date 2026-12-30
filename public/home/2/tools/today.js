import { motif, zh } from './motif.js';

const $ = (s) => document.querySelector(s),
  ul = $('ul'),
  input = $('input');
const tasks = zh
  ? ['展墙上的字送去印', '给印厂回电话，问一米二的纸能不能印', '手机导览再走一遍', '2 号厅的灯调暗']
  : [
      'Send the wall text to print',
      'Call the printer about the 1.2 m paper',
      'Walk through the phone guide once more',
      'Dim the lights in Room 2',
    ];
let list = tasks.map((text, i) => ({ text, done: i === 0 }));
const key = () => {
  const d = new Date();
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join('-');
};
let day = key();
const head = () => {
  const d = new Date(),
    left = list.filter((t) => !t.done).length;
  $('b').textContent = d.getDate();
  $('header span').textContent = d.toLocaleDateString(
    zh ? 'zh-CN' : 'en-US',
    zh ? { month: 'long', weekday: 'long' } : { weekday: 'long', month: 'short' },
  );
  $('em').textContent = !list.length
    ? zh
      ? '还没写'
      : 'Nothing yet'
    : left
      ? zh
        ? `还剩 ${left} 件`
        : `${left} to go`
      : zh
        ? '都做完了'
        : 'All done';
};
const row = (t) => {
  const li = document.createElement('li');
  li.className = t.done ? 'done' : '';
  li.innerHTML =
    '<svg viewBox="0 0 16 16"><rect x="2" y="2" width="12" height="12" rx="3.4"/><path d="M4.7 8.4L7 10.7L11.5 5.5"/></svg><p></p><button><svg viewBox="0 0 16 16"><path d="M4.5 4.5L11.5 11.5M11.5 4.5L4.5 11.5"/></svg></button>';
  const p = li.querySelector('p'),
    x = li.querySelector('button');
  p.textContent = t.text;
  x.setAttribute('aria-label', zh ? '删掉' : 'Delete');
  x.onclick = (e) => {
    e.stopPropagation();
    list = list.filter((o) => o !== t);
    li.remove();
    head();
  };
  const check = li.querySelector('svg');
  check.setAttribute('role', 'checkbox');
  check.setAttribute('tabindex', '0');
  check.setAttribute('aria-label', t.text);
  check.setAttribute('aria-checked', String(t.done));
  check.onkeydown = (e) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      li.click();
    }
  };
  li.onclick = () => {
    if (p.isContentEditable) return;
    t.done = !t.done;
    li.classList.toggle('done', t.done);
    check.setAttribute('aria-checked', String(t.done));
    head();
  };
  p.ondblclick = (e) => {
    e.stopPropagation();
    t.done = false;
    li.classList.remove('done');
    check.setAttribute('aria-checked', 'false');
    p.contentEditable = 'plaintext-only';
    p.focus();
    getSelection().selectAllChildren(p);
  };
  p.onkeydown = (e) => {
    if (e.isComposing) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      p.blur();
    }
    if (e.key === 'Escape') {
      p.textContent = t.text;
      p.blur();
    }
  };
  p.onblur = () => {
    if (!p.isContentEditable) return;
    p.contentEditable = 'false';
    t.text = p.textContent.trim() || t.text;
    p.textContent = t.text;
    check.setAttribute('aria-label', t.text);
    head();
  };
  return li;
};
const all = () => {
  ul.replaceChildren(...list.map(row));
  head();
};
// 过了一天：做完的收走，没做完的留着
const turn = () => {
  if (day === key()) return;
  day = key();
  list = list.filter((t) => !t.done);
  all();
};
const add = (s) => {
  for (const text of s
    .split('\n')
    .map((x) => x.replace(/^\s*(?:[-*]\s*(?:\[[ x]\]\s*)?|\d+[.、]\s*)/, '').trim())
    .filter(Boolean)) {
    const t = { text, done: false };
    list.push(t);
    ul.append(row(t));
  }
  head();
  ul.scrollTop = 1e6;
};
input.placeholder = zh ? '写一件事，回车' : 'Add something';
input.setAttribute('aria-label', input.placeholder);
input.onpaste = (e) => {
  const s = e.clipboardData.getData('text');
  if (s.includes('\n')) {
    e.preventDefault();
    add(s);
  }
};
$('form').onsubmit = (e) => {
  e.preventDefault();
  if (input.value.trim()) add(input.value);
  input.value = '';
};
all();
let timer;
motif.onVisible((active) => {
  clearInterval(timer);
  if (active) {
    turn();
    timer = setInterval(turn, 30000);
  }
});
