import { motif, zh } from './motif.js';

const canvas = document.querySelector('canvas'),
  button = document.querySelector('button'),
  D = Math.min(devicePixelRatio, 3);
canvas.width = 300 * D;
canvas.height = 230 * D;
button.setAttribute('aria-label', zh ? '红雀' : 'Cardinal');
// 每个动作是一根弹簧，停稳了就不再画
const part = (k, c) => ({ x: 0, v: 0, to: 0, k, c }),
  body = part(260, 24),
  head = part(420, 30),
  hop = part(520, 26),
  lid = part(900, 60),
  all = [body, head, hop, lid];
async function createPainter() {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: true,
    powerPreference: 'low-power',
  });
  if (!gl) {
    const context = canvas.getContext('2d');
    const images = await Promise.all(
      ['leaf.webp', 'cardinal.webp'].map(async (url) => {
        const image = new Image();
        image.src = url;
        await image.decode();
        return image;
      }),
    );
    context.scale(canvas.width / 690, canvas.height / 528);
    return () => {
      context.clearRect(0, 0, 690, 528);
      context.drawImage(images[0], 0, 0, 690, 528);
      context.drawImage(images[1], 170, 14 - hop.x, 324, 464);
    };
  }
  // 整张网格一起弯：离脚越近越不动，过了脖子头再多转一截
  const code = [
    `attribute vec2 a;uniform vec4 box;uniform vec4 move;varying vec2 uv;
vec2 turn(vec2 p,vec2 o,float r){float c=cos(r),s=sin(r);p-=o;return o+vec2(p.x*c-p.y*s,p.x*s+p.y*c);}
void main(){uv=a;vec2 p=box.xy+a*box.zw;
if(move.w>0.){vec2 foot=vec2(314.,317.),neck=vec2(270.,158.),ax=vec2(-.477,-.879);
float h=smoothstep(0.,1.,dot(p-vec2(297.,203.),ax)/86.),b=smoothstep(12.,84.,distance(p,foot));
p=turn(p,neck,move.y*h);p=turn(p,foot,move.x*b);p.y-=move.z;}
gl_Position=vec4(p.x/345.-1.,1.-p.y/264.5,0.,1.);}`,
    `precision mediump float;varying vec2 uv;uniform sampler2D t;uniform float lid;
void main(){vec4 c=texture2D(t,uv);
if(lid>0.){vec2 e=(uv*vec2(324.,464.)-vec2(64.3,87.9))/vec2(7.2,6.6);float r=dot(e,e);
if(r<1.1&&e.y<lid*2.2-1.1){float k=smoothstep(1.1,.8,r);c.rgb=mix(c.rgb,vec3(.34,.14,.11)*(.8+.35*uv.y),k);}}
gl_FragColor=c;}`,
  ];
  const prog = gl.createProgram();
  code.forEach((s, i) => {
    const h = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER);
    gl.shaderSource(h, s);
    gl.compileShader(h);
    if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h));
    gl.attachShader(prog, h);
  });
  gl.linkProgram(prog);
  gl.useProgram(prog);
  const X = 24,
    Y = 34,
    pts = [];
  for (let j = 0; j < Y; j++)
    for (let i = 0; i < X; i++) {
      const a = i / X,
        b = j / Y,
        c = (i + 1) / X,
        d = (j + 1) / Y;
      pts.push(a, b, c, b, a, d, a, d, c, b, c, d);
    }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pts), gl.STATIC_DRAW);
  const attribute = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(attribute);
  gl.vertexAttribPointer(attribute, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.viewport(0, 0, canvas.width, canvas.height);
  const at = (n) => gl.getUniformLocation(prog, n),
    U = { box: at('box'), move: at('move'), lid: at('lid') };
  const load = async (src) => {
    const i = new Image();
    i.src = src;
    await i.decode();
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i);
    for (const [k, v] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  };

  const [leaf, bird] = await Promise.all([load('leaf.webp'), load('cardinal.webp')]);
  return () => {
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindTexture(gl.TEXTURE_2D, leaf);
    gl.uniform4f(U.box, 0, 0, 690, 528);
    gl.uniform4f(U.move, 0, 0, 0, 0);
    gl.uniform1f(U.lid, 0);
    gl.drawArrays(gl.TRIANGLES, 0, pts.length / 2);
    gl.bindTexture(gl.TEXTURE_2D, bird);
    gl.uniform4f(U.box, 170, 14, 324, 464);
    gl.uniform4f(U.move, body.x, head.x, hop.x, 1);
    gl.uniform1f(U.lid, lid.x < 0.02 ? 0 : lid.x);
    gl.drawArrays(gl.TRIANGLES, 0, pts.length / 2);
  };
}
const draw = await createPainter();
let last = 0,
  frame = 0;
const tick = (t) => {
  let dt = Math.min(0.034, (t - last) / 1000 || 0.016),
    busy = 0;
  last = t;
  for (let n = 0; n < 4; n++)
    for (const p of all) {
      p.v += (((p.to - p.x) * p.k - p.v * p.c) * dt) / 4;
      p.x += (p.v * dt) / 4;
    }
  for (const p of all)
    if (Math.abs(p.to - p.x) > 0.0012 || Math.abs(p.v) > 0.01) busy = 1;
    else {
      p.x = p.to;
      p.v = 0;
    }
  draw();
  frame = busy ? requestAnimationFrame(tick) : 0;
};

const calm = matchMedia('(prefers-reduced-motion: reduce)');
let visible = false;
let timer, sound;
function move(b, h) {
  body.to = b;
  head.to = h;
  if (visible && !frame) {
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
}
function idle() {
  if (!visible) return;
  lid.to = 0;
  move(0, calm.matches ? 0 : Math.random() * 0.28 - 0.13);
  if (!calm.matches)
    timer = setTimeout(
      () => {
        lid.to = 1;
        move(body.to, head.to);
        timer = setTimeout(idle, 90);
      },
      3100 + Math.random() * 4800,
    );
}

// Only a user gesture can start the cardinal's downward whistle.
function call() {
  if (!window.AudioContext) return;
  sound ||= new AudioContext();
  if (sound.state === 'suspended') void sound.resume();
  for (let i = 0; i < 3; i++) {
    const t = sound.currentTime + 0.03 + i * 0.33,
      o = sound.createOscillator(),
      g = sound.createGain();
    o.frequency.setValueAtTime(5100, t);
    o.frequency.exponentialRampToValueAtTime(2300, t + 0.2);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.045, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.23);
    o.connect(g).connect(sound.destination);
    o.start(t);
    o.stop(t + 0.26);
  }
}
button.onclick = () => {
  if (!visible) return;
  clearTimeout(timer);
  lid.to = 0;
  hop.v = 330;
  move(0.12, 0.36);
  timer = setTimeout(idle, 950);
  call();
};
button.onpointerenter = () => {
  if (visible && !calm.matches) move(0.02, 0.2);
};
motif.onVisible((active) => {
  visible = active;
  if (visible) {
    draw();
    idle();
    return;
  }
  clearTimeout(timer);
  cancelAnimationFrame(frame);
  frame = 0;
  if (sound) {
    void sound.close();
    sound = undefined;
  }
});
