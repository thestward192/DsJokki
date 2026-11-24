import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { ambience } from '../scene/ambience'
import * as THREE from 'three'
import { palette } from '../data/palette'

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragment = /* glsl */ `
  uniform vec3 uTop;
  uniform vec3 uMid;
  uniform vec3 uHorizon;
  uniform float uHorizonY;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

  void main() {
    float y = vUv.y;
    vec3 col = mix(uHorizon, uMid, smoothstep(uHorizonY, uHorizonY + 0.25, y));
    col = mix(col, uTop, smoothstep(uHorizonY + 0.25, 1.0, y));

    // Estrellas fijas, solo en la parte alta (la ciudad tapa casi todas)
    vec2 g = floor(vUv * vec2(320.0, 160.0));
    float s = step(0.996, hash(g)) * smoothstep(uHorizonY + 0.15, 0.9, y);
    col += s * 0.6;

    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`

/**
 * Capa lejana: cielo nocturno degradado con estrellas.
 * Los colores son uniforms para que en la fase 6 el `mood` de cada canción
 * los cambie con transición ("atardecer" deja naranja en el horizonte, etc.).
 */
export function Sky({ z = -22 }: { z?: number }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        depthWrite: false,
        fog: false,
        uniforms: {
          uTop: { value: new THREE.Color(palette.nightDeep) },
          uMid: { value: new THREE.Color('#142257') },
          uHorizon: { value: new THREE.Color('#2b3f8f') },
          uHorizonY: { value: 0.28 },
        },
      }),
    [],
  )

  // Colores del cielo según el mood de la canción (transición en ambience.ts)
  useFrame(() => {
    material.uniforms.uTop.value.copy(ambience.skyTop)
    material.uniforms.uMid.value.copy(ambience.skyMid)
    material.uniforms.uHorizon.value.copy(ambience.skyHorizon)
  })

  return (
    <mesh position={[0, 4, z]} material={material} renderOrder={-10}>
      <planeGeometry args={[60, 24]} />
    </mesh>
  )
}
