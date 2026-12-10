// Breathing orb: a ShaderGradient sphere (ruucm/shadergradient) that swells as you breathe in
// and settles as you breathe out. The pacer outside React sets a "phase"; the gradient's own
// camera smoothing turns each phase change into a slow, liquid swell.
import { createRoot } from 'react-dom/client';
import { useEffect, useState } from 'react';
import * as THREE from 'three';
import { ShaderGradientCanvas, ShaderGradient } from '@shadergradient/react';

// ShaderGradient's material was written for an older three.js. These chunks were removed or
// renamed since; with lightType '3d' (no env map, no transmission) they are all optional paths.
const SHIM = { uv2_pars_fragment: '', uv2_pars_vertex: '', uv2_vertex: '', cube_uv_reflection_fragment: '',
  transmissionmap_pars_fragment: '', transmissionmap_fragment: '', encodings_fragment: THREE.ShaderChunk.colorspace_fragment || '' };
for (const [k, v] of Object.entries(SHIM)) if (!(k in THREE.ShaderChunk)) THREE.ShaderChunk[k] = v;

const LOOK = {
  idle:   { zoom: 2.9, strength: .35, speed: .08, smooth: 2.2 },
  in:     { zoom: 4.3, strength: .55, speed: .14, smooth: 1.4 },
  hold:   { zoom: 4.3, strength: 1.1, speed: .05, smooth: .9 },
  out:    { zoom: 2.3, strength: .3, speed: .1, smooth: 2.0 },
  rest:   { zoom: 2.3, strength: .2, speed: .04, smooth: 1.2 },
};
function Orb({ api, el }) {
  const [phase, setPhase] = useState('idle');
  const [active, setActive] = useState(false);
  useEffect(() => { api.setPhase = setPhase; }, []);
  useEffect(() => { const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: '200px' }); io.observe(el); return () => io.disconnect(); }, [el]);
  const L = LOOK[phase] || LOOK.idle;
  if (!active) return null;   // frees the WebGL context while off screen
  return (
    <ShaderGradientCanvas style={{ position: 'absolute', inset: 0 }} pixelDensity={matchMedia('(pointer: coarse)').matches ? 1 : Math.min(devicePixelRatio, 1.5)} fov={45} pointerEvents="none">
      <ShaderGradient control="props" type="sphere" animate="on" grain="off" lightType="3d" brightness={1.35}
        color1="#ff4a1c" color2="#f6b8c2" color3="#b9a5e8" reflection={.15}
        uAmplitude={1.4} uDensity={1.1} uFrequency={5.5} uSpeed={L.speed} uStrength={L.strength} uTime={0}
        cAzimuthAngle={60} cPolarAngle={90} cDistance={7.1} cameraZoom={L.zoom} smoothTime={L.smooth}
        positionX={0} positionY={0} positionZ={0} rotationX={0} rotationY={0} rotationZ={0} />
    </ShaderGradientCanvas>
  );
}
export function mountBreathe(el, api) { createRoot(el).render(<Orb api={api} el={el} />); }
