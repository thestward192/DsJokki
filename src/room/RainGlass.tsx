import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { ambience } from '../scene/ambience'
import { useAppStore } from '../store/useAppStore'
import { ROOM, WINDOW } from './dims'

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

/*
 * Gotas resbalando por el vidrio (DESIGN §5.3). Cada capa es una rejilla de
 * celdas; en cada una puede haber una gota que baja con su estela, más gotitas
 * quietas. uIntensity (mood) decide cuántas celdas tienen gota.
 */
const fragment = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  uniform float uAspect;
  uniform int uLayers;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

  // Devuelve x = gota, y = estela
  vec2 dropLayer(vec2 uv, float t, float seed) {
    vec2 grid = vec2(9.0, 3.0);
    vec2 p = uv * grid;
    float col = floor(p.x);
    float colRand = hash(vec2(col, seed));
    p.y += t * (0.25 + colRand * 0.35);   // la columna entera resbala hacia abajo
    vec2 id = floor(p);
    vec2 f = fract(p) - 0.5;
    float n = hash(id + seed * 13.1);
    if (n > uIntensity) return vec2(0.0);
    float x = (n - 0.5) * 0.6 + sin(p.y * 7.0 + n * 6.28) * 0.06;
    float y = fract(n * 7.31) * 0.5 - 0.25;
    vec2 d = (f - vec2(x, y)) * vec2(grid.y / grid.x * uAspect, 1.0) * 3.0;
    float drop = smoothstep(0.09, 0.045, length(d));
    float trail = smoothstep(0.02, 0.0, abs(f.x - x) * grid.x / grid.y / uAspect * 0.5)
                * smoothstep(y, y + 0.45, f.y) * (1.0 - smoothstep(y + 0.3, 0.5, f.y)) * 0.45;
    return vec2(drop, trail);
  }

  float staticDrops(vec2 uv, float seed) {
    vec2 p = uv * vec2(70.0 * uAspect, 70.0);
    vec2 id = floor(p);
    vec2 f = fract(p) - 0.5;
    float n = hash(id + seed);
    if (n > uIntensity * 0.35) return 0.0;
    vec2 o = vec2(hash(id + 3.1), hash(id + 7.7)) - 0.5;
    return smoothstep(0.12, 0.05, length(f - o * 0.6));
  }

  void main() {
    if (uIntensity < 0.01) discard;
    float drops = 0.0;
    float trails = 0.0;
    for (int i = 0; i < 3; i++) {
      if (i >= uLayers) break;
      float s = float(i) * 1.7 + 1.0;
      vec2 r = dropLayer(vUv * (1.0 + float(i) * 0.35) + vec2(s * 0.13, 0.0), uTime * (1.0 + float(i) * 0.2), s);
      drops += r.x;
      trails += r.y;
    }
    float dots = staticDrops(vUv, 2.0);
    float a = clamp(drops * 0.5 + trails * 0.22 + dots * 0.22, 0.0, 1.0);
    if (a < 0.01) discard;
    // Las gotas recogen la luz de la ciudad: celeste con brillo
    vec3 col = mix(vec3(0.55, 0.7, 1.0), vec3(0.95, 0.97, 1.0), drops);
    gl_FragColor = vec4(col, a * 0.8);
  }
`

/** Plano de lluvia justo delante del vidrio del ventanal. */
export function RainGlass() {
  const quality = useAppStore((s) => s.quality)
  const reducedMotion = useAppStore((s) => s.reducedMotion)
  const w = WINDOW.right - WINDOW.left
  const h = WINDOW.top - WINDOW.bottom

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uIntensity: { value: ambience.rain },
          uAspect: { value: w / h },
          uLayers: { value: 3 },
        },
      }),
    [w, h],
  )

  useFrame((_, delta) => {
    // Calidad baja: una capa; media: dos; alta: tres
    material.uniforms.uLayers.value = quality === 'alta' ? 3 : quality === 'media' ? 2 : 1
    material.uniforms.uIntensity.value = ambience.rain
    // Con "reducir movimiento" las gotas se quedan quietas
    if (!reducedMotion) material.uniforms.uTime.value += delta
  })

  return (
    <mesh position={[0, (WINDOW.top + WINDOW.bottom) / 2, ROOM.backZ - 0.015]} material={material} renderOrder={3}>
      <planeGeometry args={[w, h]} />
    </mesh>
  )
}
