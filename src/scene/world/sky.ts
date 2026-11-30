// The sky: a dome painted by a shader from the colours of the hour, the
// stars that come out as it darkens, and the sun with its glow.

import {
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  Mesh,
  Points,
  ShaderMaterial,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  Vector3,
  type Texture,
} from 'three'
import { PALETTE } from './palette'

/** The uniforms every material that shows the sky shares: the dome, the sea and the reflections. */
export interface SkyUniforms {
  uZenith: { value: Color }
  uMid: { value: Color }
  uHorizon: { value: Color }
  uHorizonFar: { value: Color }
  uBand: { value: Color }
  uGlow: { value: Color }
  uGlowStrength: { value: number }
  uSunDir: { value: Vector3 }
}

export function createSkyUniforms(): SkyUniforms {
  return {
    uZenith: { value: new Color(PALETTE.inkBlack) },
    uMid: { value: new Color(PALETTE.darkTeal) },
    uHorizon: { value: new Color(PALETTE.burntCaramel) },
    uHorizonFar: { value: new Color(PALETTE.darkTeal) },
    uBand: { value: new Color(PALETTE.rustySpice) },
    uGlow: { value: new Color(PALETTE.goldenOrange) },
    uGlowStrength: { value: 1 },
    uSunDir: { value: new Vector3(0, 0.05, -1).normalize() },
  }
}

/** The colour of the sky in a direction, in GLSL. The sea uses it for its reflections and its haze. */
export const SKY_GLSL = /* glsl */ `
uniform vec3 uZenith;
uniform vec3 uMid;
uniform vec3 uHorizon;
uniform vec3 uHorizonFar;
uniform vec3 uBand;
uniform vec3 uGlow;
uniform float uGlowStrength;
uniform vec3 uSunDir;

vec3 skyColor(vec3 d) {
  float e = max(d.y, 0.0);
  vec2 flatD = normalize(d.xz + vec2(0.0001));
  vec2 flatS = normalize(uSunDir.xz + vec2(0.0001));
  // 1 towards the sun, 0 behind the viewer.
  // Clamped: rounding can take it a hair below 0, and pow() of a negative
  // number is undefined on a graphics card (it gives NaN, which blacks out
  // everything that reflects this sky).
  float towards = clamp(dot(flatD, flatS) * 0.5 + 0.5, 0.0, 1.0);
  float warm = pow(towards, 2.6);
  vec3 horizon = mix(uHorizonFar, uHorizon, warm);
  vec3 col = mix(horizon, uMid, smoothstep(0.0, 0.2, pow(e, 0.8)));
  col = mix(col, uZenith, smoothstep(0.1, 0.62, e));
  // A thin band of rusty red just above the water, strongest under the sun.
  col = mix(col, uBand, exp(-e * 45.0) * warm * 0.5 * uGlowStrength);
  float s = max(dot(d, uSunDir), 0.0);
  col += uGlow * (pow(s, 9.0) * 0.1 + pow(s, 60.0) * 0.28 + pow(s, 600.0) * 0.6) * uGlowStrength;
  return col;
}
`

const DOME_VERTEX = /* glsl */ `
varying vec3 vWorld;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`

const DOME_FRAGMENT = /* glsl */ `
${SKY_GLSL}
varying vec3 vWorld;
void main() {
  vec3 d = normalize(vWorld - cameraPosition);
  gl_FragColor = vec4(skyColor(d), 1.0);
  #include <colorspace_fragment>
}
`

/** The dome: a large sphere seen from inside, which follows the camera. */
export function createDome(uniforms: SkyUniforms, radius: number): Mesh {
  const material = new ShaderMaterial({
    uniforms: { ...uniforms },
    vertexShader: DOME_VERTEX,
    fragmentShader: DOME_FRAGMENT,
    side: BackSide,
    depthWrite: false,
  })
  const dome = new Mesh(new SphereGeometry(radius, 48, 24), material)
  dome.renderOrder = -2
  dome.frustumCulled = false
  return dome
}

const STAR_VERTEX = /* glsl */ `
attribute float aSize;
attribute float aPhase;
uniform float uTime;
uniform float uNight;
uniform float uPixelRatio;
varying float vAlpha;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vec3 d = normalize(world.xyz - cameraPosition);
  float twinkle = 0.75 + 0.25 * sin(uTime * (0.6 + aPhase * 0.9) + aPhase * 40.0);
  vAlpha = uNight * twinkle * smoothstep(0.02, 0.2, d.y);
  gl_PointSize = aSize * uPixelRatio;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`

const STAR_FRAGMENT = /* glsl */ `
uniform vec3 uColor;
varying float vAlpha;
void main() {
  vec2 p = gl_PointCoord - 0.5;
  float r = length(p);
  float a = smoothstep(0.5, 0.0, r);
  gl_FragColor = vec4(uColor * a * vAlpha, 1.0);
  #include <colorspace_fragment>
}
`

export interface Stars {
  points: Points
  uniforms: { uTime: { value: number }; uNight: { value: number }; uPixelRatio: { value: number } }
}

/** Faint Wheat stars over the upper sky, placed at random but the same on every visit. */
export function createStars(count: number, radius: number): Stars {
  let seed = 7
  const random = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
  const positions = new Float32Array(count * 3)
  const sizes = new Float32Array(count)
  const phases = new Float32Array(count)
  for (let i = 0; i < count; i += 1) {
    // Uniform over the upper part of the sphere.
    const y = 0.04 + random() * 0.96
    const angle = random() * Math.PI * 2
    const ring = Math.sqrt(1 - y * y)
    positions[i * 3] = Math.cos(angle) * ring * radius
    positions[i * 3 + 1] = y * radius
    positions[i * 3 + 2] = Math.sin(angle) * ring * radius
    const bright = random()
    sizes[i] = 1.2 + bright * bright * bright * 2.6
    phases[i] = random()
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(positions, 3))
  geometry.setAttribute('aSize', new BufferAttribute(sizes, 1))
  geometry.setAttribute('aPhase', new BufferAttribute(phases, 1))
  const uniforms = { uTime: { value: 0 }, uNight: { value: 0 }, uPixelRatio: { value: 1 } }
  const material = new ShaderMaterial({
    uniforms: { ...uniforms, uColor: { value: new Color(PALETTE.wheat) } },
    vertexShader: STAR_VERTEX,
    fragmentShader: STAR_FRAGMENT,
    blending: AdditiveBlending,
    depthWrite: false,
    transparent: true,
  })
  const points = new Points(geometry, material)
  points.renderOrder = -1
  points.frustumCulled = false
  return { points, uniforms }
}

const ORB_VERTEX = /* glsl */ `
varying vec3 vLocal;
varying vec3 vNormalView;
varying vec3 vWorld;
void main() {
  vLocal = position;
  vNormalView = normalize(normalMatrix * normal);
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`

const ORB_FRAGMENT = /* glsl */ `
uniform vec3 uTop;
uniform vec3 uBottom;
uniform vec3 uRimColor;
uniform float uBrightness;
uniform float uRim;
uniform float uOpacity;
uniform float uClipHorizon;
varying vec3 vLocal;
varying vec3 vNormalView;
varying vec3 vWorld;
void main() {
  // The sky's sun is cut off where it meets the sea.
  if (uClipHorizon > 0.5 && vWorld.y < cameraPosition.y - 0.0005 * length(vWorld - cameraPosition)) discard;
  float t = smoothstep(-1.0, 1.0, vLocal.y / length(vLocal));
  vec3 col = mix(uBottom, uTop, t);
  float facing = clamp(abs(vNormalView.z), 0.0, 1.0);
  // Brighter towards the middle, as a glowing ball is, and with a bright edge where asked.
  col *= 0.8 + 0.35 * pow(facing, 1.5);
  col += uRimColor * pow(1.0 - facing, 2.2) * uRim;
  gl_FragColor = vec4(col * uBrightness, uOpacity);
  #include <colorspace_fragment>
}
`

/**
 * A glowing ball, Golden Orange at the top and Rusty Spice at the bottom:
 * the sun in the sky, and the hub of the emblem. `rim` brightens its edge.
 */
export function createOrbMaterial(clipHorizon: boolean, rim = 0): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: {
      uTop: { value: new Color(PALETTE.goldenOrange) },
      uBottom: { value: new Color(PALETTE.rustySpice) },
      uRimColor: { value: new Color(PALETTE.wheat) },
      uBrightness: { value: 1.2 },
      uRim: { value: rim },
      uOpacity: { value: 1 },
      uClipHorizon: { value: clipHorizon ? 1 : 0 },
    },
    vertexShader: ORB_VERTEX,
    fragmentShader: ORB_FRAGMENT,
    transparent: clipHorizon,
  })
}

export interface Sun {
  group: Group
  disc: Mesh
  /** How much of the disc shows, 0 to 1. */
  opacity: { value: number }
  glow: Sprite
}

/** The sun in the sky, with a soft additive glow that also lies over the water. */
export function createSun(glowTexture: Texture, radius: number): Sun {
  const group = new Group()
  const material = createOrbMaterial(true)
  const opacity = { value: 1 }
  material.uniforms.uOpacity = opacity
  const disc = new Mesh(new SphereGeometry(radius, 32, 16), material)
  disc.renderOrder = 1
  const glow = new Sprite(
    new SpriteMaterial({
      map: glowTexture,
      color: new Color(PALETTE.goldenOrange),
      blending: AdditiveBlending,
      depthTest: false,
      depthWrite: false,
      transparent: true,
    }),
  )
  glow.scale.setScalar(radius * 11)
  glow.renderOrder = 3
  group.add(disc, glow)
  return { group, disc, opacity, glow }
}
