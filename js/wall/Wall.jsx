// The wall: a tunnel of paper notes you fly through as you scroll (react-three-fiber).
// Click a note to flip it over; write your own and it folds into a paper plane that
// flies in, trailing a ribbon, and pops onto the wall.
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Trail } from '@react-three/drei';
import * as THREE from 'three';
import { useEffect, useMemo, useRef, useState } from 'react';
import { NOTES, PAPERS } from './notes.js';

const NW = 1.7, NH = 1.16, TW = 512, TH = 350;
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const DEPTH = 64;

/* ---------- textures ---------- */
function wrap(g, text, maxW) {
  const words = text.split(' '), lines = []; let line = '';
  for (const w of words) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
  if (line) lines.push(line); return lines;
}
function paperCanvas(bg, seed) {
  const c = document.createElement('canvas'); c.width = TW; c.height = TH; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, TW, TH); gr.addColorStop(0, '#fff'); gr.addColorStop(.25, bg); gr.addColorStop(1, bg);
  g.fillStyle = gr; g.fillRect(0, 0, TW, TH);
  // fibres
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(90,70,40,${.02 + rnd(seed * 31 + i) * .04})`; g.fillRect(rnd(seed + i * 3) * TW, rnd(seed + i * 7) * TH, 1 + rnd(i) * 3, 1); }
  return [c, g];
}
function frontTexture(n, i, mine) {
  const [c, g] = paperCanvas(mine ? '#fff3ee' : PAPERS[i % PAPERS.length], i + 1);
  // faint rules
  g.strokeStyle = 'rgba(60,90,140,.12)'; g.lineWidth = 2;
  for (let y = 120; y < TH - 20; y += 46) { g.beginPath(); g.moveTo(34, y); g.lineTo(TW - 34, y); g.stroke(); }
  // tape
  g.save(); g.translate(TW / 2, 10); g.rotate((rnd(i) - .5) * .2); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(-60, -14, 120, 34); g.restore();
  g.fillStyle = mine ? '#ff4a1c' : 'rgba(23,20,18,.55)'; g.font = '700 20px Switzer, Arial'; g.letterSpacing = '2px';
  g.fillText(mine ? (n.to ? n.to.toUpperCase() + ' · YOURS' : 'YOURS · UNSENT') : `TO: ${n.to.toUpperCase()}`, 36, 70); g.letterSpacing = '0px';
  let size = 44, lines;
  do { g.font = `600 ${size}px Switzer, Arial`; lines = wrap(g, n.s, TW - 72); size -= 2; } while (lines.length > 4 && size > 26);
  g.fillStyle = '#171412';
  const lh = size * 1.28, y0 = 112 + (4 - lines.length) * lh * .35 + size;
  lines.forEach((l, k) => g.fillText(l, 36, y0 + k * lh));
  if (mine) { g.fillStyle = '#ff4a1c'; g.beginPath(); g.arc(TW - 44, 52, 12, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function backTexture(n) {
  const c = document.createElement('canvas'); c.width = TW; c.height = TH; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, TW, TH); gr.addColorStop(0, '#2a2521'); gr.addColorStop(1, '#141210');
  g.fillStyle = gr; g.fillRect(0, 0, TW, TH);
  g.fillStyle = '#ff4a1c'; g.font = '700 20px Switzer, Arial'; g.letterSpacing = '2px'; g.fillText('TRY SAYING', 36, 62); g.letterSpacing = '0px';
  let size = 34, lines;
  do { g.font = `500 ${size}px Switzer, Arial`; lines = wrap(g, n.b, TW - 72); size -= 2; } while (lines.length > 5 && size > 20);
  g.fillStyle = '#f3efe8'; const lh = size * 1.3;
  lines.forEach((l, k) => g.fillText(l, 36, 112 + k * lh));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
let shadowTex = null;
function getShadow() {
  if (shadowTex) return shadowTex;
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 10, 64, 64, 64); gr.addColorStop(0, 'rgba(60,40,20,.55)'); gr.addColorStop(1, 'rgba(60,40,20,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); shadowTex = new THREE.CanvasTexture(c); return shadowTex;
}
/* paper curl: a few shared bent planes */
const CURLS = [0, 1, 2].map((k) => {
  const geo = new THREE.PlaneGeometry(NW, NH, 14, 8), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / NW, y = p.getY(i) / NH;
    p.setZ(i, (k === 0 ? x * x * .32 : k === 1 ? -y * y * .26 + x * .05 : (x + .5) * (x + .5) * .22 * (y + .5)));
  }
  geo.computeVertexNormals(); return geo;
});

/* ---------- a note ---------- */
function Note({ n, i, mine, pos, born, onFlip, scale = 1 }) {
  const g = useRef(), flipper = useRef(), back = useRef();
  const front = useMemo(() => frontTexture(n, i, mine), [n, i, mine]);
  const st = useRef({ rot: 0, vel: 0, target: 0, s: born ? 0 : 1, sv: 0, hover: 0, flipped: false });
  const geo = CURLS[i % 3];
  useEffect(() => () => { front.dispose(); back.current?.material.map?.dispose(); }, [front]);
  useFrame((state, dt) => {
    const s = st.current, t = state.clock.elapsedTime;
    // flip spring with overshoot
    s.vel += (s.target - s.rot) * .12; s.vel *= .78; s.rot += s.vel;
    s.sv += ((1 + s.hover * .08) - s.s) * .16; s.sv *= .72; s.s += s.sv;
    const o = g.current;
    o.position.set(pos[0], pos[1] + Math.sin(t * .6 + i) * .06, pos[2] + s.hover * .3);
    o.rotation.set(Math.sin(t * .4 + i * 2) * .05, pos[3] + Math.sin(t * .3 + i) * .06, pos[4]);
    o.scale.setScalar(Math.max(.001, s.s) * scale);
    flipper.current.rotation.y = s.rot;
  });
  const click = (e) => {
    e.stopPropagation(); const s = st.current;
    s.flipped = !s.flipped; s.target = s.flipped ? Math.PI : 0;
    if (s.flipped && !back.current.material.map) { back.current.material.map = backTexture(n); back.current.material.needsUpdate = true; }
    onFlip?.(s.flipped);
  };
  return (
    <group ref={g}>
      <mesh position={[.12, -.14, -.12]} renderOrder={-1}>
        <planeGeometry args={[NW * 1.35, NH * 1.45]} />
        <meshBasicMaterial map={getShadow()} transparent depthWrite={false} opacity={.55} />
      </mesh>
      <group ref={flipper}>
        <mesh geometry={geo} onClick={click}
          onPointerOver={(e) => { e.stopPropagation(); st.current.hover = 1; document.body.style.cursor = 'pointer'; }}
          onPointerOut={() => { st.current.hover = 0; document.body.style.cursor = ''; }}>
          <meshStandardMaterial map={front} roughness={.85} side={THREE.FrontSide} />
        </mesh>
        <mesh ref={back} geometry={geo} rotation={[0, Math.PI, 0]} onClick={click}>
          <meshStandardMaterial color="#ffffff" roughness={.7} side={THREE.FrontSide} />
        </mesh>
      </group>
    </group>
  );
}

/* ---------- the paper plane ---------- */
const planeGeo = (() => {
  const v = new Float32Array([
    0, 0, -.55, -.42, .04, .38, 0, 0, .3,      // left wing
    0, 0, -.55, 0, 0, .3, .42, .04, .38,       // right wing
    0, 0, -.55, 0, -.14, .3, 0, 0, .3,         // keel
  ]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(v, 3)); geo.computeVertexNormals(); return geo;
})();
function Plane({ flight, onLand }) {
  const ref = useRef(); const { camera } = useThree();
  const path = useMemo(() => {
    const a = camera.position.clone().add(new THREE.Vector3(0, -1.1, -1.6));
    const b = new THREE.Vector3(...flight.to);
    const m1 = a.clone().lerp(b, .35).add(new THREE.Vector3(2.4, 1.6, 0));
    const m2 = a.clone().lerp(b, .75).add(new THREE.Vector3(-1.8, .9, 0));
    return new THREE.CubicBezierCurve3(a, m1, m2, b);
  }, [flight, camera]);
  const t0 = useRef(null), landed = useRef(false);
  useFrame((state) => {
    if (t0.current === null) t0.current = state.clock.elapsedTime;
    const k = Math.min(1, (state.clock.elapsedTime - t0.current) / 1.7), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    const p = path.getPoint(e), q = path.getPoint(Math.min(1, e + .01));
    ref.current.position.copy(p); ref.current.lookAt(q); ref.current.rotateZ(Math.sin(e * Math.PI * 3) * .5);
    ref.current.scale.setScalar(1 - Math.max(0, e - .85) * 5);
    if (k >= 1 && !landed.current) { landed.current = true; onLand(p, state); }
  });
  return (
    <Trail width={.7} length={7} color="#ff4a1c" attenuation={(w) => w * w} decay={1}>
      <mesh ref={ref} geometry={planeGeo} position={path.getPoint(0)}>
        <meshStandardMaterial color="#fffdf8" roughness={.6} side={THREE.DoubleSide} />
      </mesh>
    </Trail>
  );
}

/* ---------- scene ---------- */
function layout(i, n, aspect) {
  const z = 3 - (i + .5) * (DEPTH / n);
  const a = i * 2.39996 + .6, r = 1.9 + (i % 3) * .85 + rnd(i) * .5;
  const sx = Math.min(1.35, Math.max(.62, aspect * .9));
  return [Math.cos(a) * r * sx * 1.25, Math.sin(a) * r * .72, z, -Math.cos(a) * .18, (rnd(i + 9) - .5) * .28];
}
function Scene({ progress, api, onCount, onLand, onFlip }) {
  const { camera, size } = useThree();
  const aspect = size.width / size.height;
  // portrait phones: smaller notes so the nearest ones fit on screen
  const noteScale = aspect < .8 ? .62 : aspect < 1.1 ? .8 : 1;
  const base = useMemo(() => {
    const n = size.width < 700 ? 24 : NOTES.length;
    return NOTES.slice(0, n).map((x, i) => ({ n: x, i, key: 'n' + i }));
  }, [size.width < 700]);
  const [mine, setMine] = useState(() => {
    try { return JSON.parse(localStorage.getItem('unsaid-wall') || '[]').slice(-12); } catch (e) { return []; }
  });
  const [flight, setFlight] = useState(null);
  const pending = useRef([]);
  const all = useMemo(() => {
    const out = base.map((b) => ({ ...b, pos: layout(b.i, base.length, aspect) }));
    mine.forEach((m, k) => out.push({ n: { s: m.s, to: m.to, b: "You wrote it down. That's the first step. Try the Rewrite tool below to find the words for saying it out loud." }, i: 100 + k, key: 'm' + m.t, mine: true, born: m.born, pos: m.pos || [(k % 2 ? 1 : -1) * (1.2 + (k % 3) * .5), .5 - (k % 3) * .55, 4.2 - k * 1.3, 0, (rnd(k) - .5) * .2] }));
    return out;
  }, [base, mine, aspect]);
  useEffect(() => { onCount(all.length); }, [all.length]);
  useEffect(() => {
    api.add = (text, toLabel) => {
      const p = progress();
      const cz = lerpZ(p);
      const k = mine.length;
      // narrow screens: keep your note near the middle so it lands fully in view
      const sx = Math.min(1, aspect / 1.2);
      const to = [(k % 2 ? 1 : -1) * (.9 + rnd(k) * .8) * sx, .2 + rnd(k + 3) * .6, cz - 7.5, 0, (rnd(k) - .5) * .2];
      pending.current.push({ s: text, to: toLabel || '', t: Date.now(), pos: to });
      setFlight({ to: to.slice(0, 3), id: Date.now() });
    };
  }, [mine.length, aspect]);
  const mouse = useRef([0, 0]);
  useEffect(() => {
    const mv = (e) => { mouse.current = [e.clientX / innerWidth - .5, e.clientY / innerHeight - .5]; };
    addEventListener('pointermove', mv); return () => removeEventListener('pointermove', mv);
  }, []);
  const cam = useRef({ x: 0, y: 0, z: 9 });
  useFrame((state, dt) => {
    const p = progress(), c = cam.current;
    const tz = lerpZ(p);
    c.z += (tz - c.z) * Math.min(1, dt * 4); c.x += (mouse.current[0] * .9 - c.x) * Math.min(1, dt * 2.5); c.y += (-mouse.current[1] * .6 - c.y) * Math.min(1, dt * 2.5);
    camera.position.set(c.x, c.y, c.z);
    camera.lookAt(c.x * .3, c.y * .3, c.z - 10);
  });
  const land = (pt, state) => {
    const m = pending.current.shift();
    const v = pt.clone().project(state.camera);
    onLand((v.x + 1) / 2, (1 - v.y) / 2);
    setFlight(null);
    if (m) setMine((list) => { const next = [...list, { ...m, born: true }].slice(-12); localStorage.setItem('unsaid-wall', JSON.stringify(next.map(({ s, to, t, pos }) => ({ s, to, t, pos })))); return next; });
  };
  return (
    <>
      <color attach="background" args={['#f1eadf']} />
      <fog attach="fog" args={['#f1eadf', 10, 34]} />
      <ambientLight intensity={1.1} />
      <directionalLight position={[3, 5, 6]} intensity={1.6} color="#fff6e8" />
      <directionalLight position={[-4, -2, 3]} intensity={.35} color="#ffd9e0" />
      {all.map((a) => <Note key={a.key} n={a.n} i={a.i} mine={a.mine} pos={a.pos} born={a.born} onFlip={onFlip} scale={noteScale} />)}
      {flight && <Plane key={flight.id} flight={flight} onLand={land} />}
    </>
  );
}
const lerpZ = (p) => 9 - p * (DEPTH - 2);

export default function Wall({ progress, api, onCount, onLand, onFlip, onReady, active }) {
  return (
    <Canvas dpr={[1, 1.75]} frameloop={active ? 'always' : 'never'} camera={{ fov: 45, near: .1, far: 60, position: [0, 0, 9] }}
      gl={{ antialias: true, powerPreference: 'high-performance' }} onCreated={() => onReady?.()}>
      <Scene progress={progress} api={api} onCount={onCount} onLand={onLand} onFlip={onFlip} />
    </Canvas>
  );
}
