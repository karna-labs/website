// The sea: a large grid moved by waves in its vertex shader and drawn with
// flat facets, which catch the sun one by one and make its golden path on
// the water towards the viewer.

import { BufferAttribute, BufferGeometry, Color, Mesh, ShaderMaterial, Vector3 } from 'three'
import { PALETTE } from './palette'
import { SKY_GLSL, type SkyUniforms } from './sky'

const SEA_VERTEX = /* glsl */ `
uniform float uTime;
uniform float uAmp;
varying vec3 vWorld;
varying float vHeight;
varying vec3 vSmoothNormal;

// One wave: its height at p, and in .yz how fast that height changes along x
// and z, so the water's smooth normal can be worked out exactly.
vec3 wave(vec2 p, vec2 dir, float freq, float amp, float speed) {
  vec2 d = normalize(dir);
  float phase = dot(p, d) * freq + uTime * speed;
  float slope = amp * freq * cos(phase);
  return vec3(amp * sin(phase), slope * d.x, slope * d.y);
}

void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vec2 p = world.xz;
  vec3 w = wave(p, vec2(0.3, 1.0), 0.16, 0.42, 0.9)
         + wave(p, vec2(-0.75, 0.6), 0.27, 0.24, 1.25)
         + wave(p, vec2(0.9, 0.25), 0.43, 0.13, 1.7)
         + wave(p, vec2(-0.2, -1.0), 0.71, 0.06, 2.2);
  w *= uAmp;
  float h = w.x;
  world.y += h;
  vSmoothNormal = normalize(vec3(-w.y, 1.0, -w.z));
  vHeight = h / max(uAmp, 0.001);
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`

const SEA_FRAGMENT = /* glsl */ `
${SKY_GLSL}
uniform vec3 uDeep;
uniform vec3 uWater;
uniform vec3 uLit;
uniform vec3 uCrest;
uniform vec3 uSunColor;
uniform float uSunVisible;
uniform float uHazeNear;
uniform float uHazeFar;
uniform float uSmoothNear;
uniform float uSmoothFar;
varying vec3 vWorld;
varying float vHeight;
varying vec3 vSmoothNormal;

void main() {
  vec3 toEye = cameraPosition - vWorld;
  float dist = length(toEye);
  vec3 v = toEye / dist;
  // Far away, one normal per facet, from how the position changes across
  // the triangle: the facets catch the sun one by one. Near the viewer,
  // where a facet would be large on the screen and show as a band, the
  // water's smooth normal instead.
  vec3 facet = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
  if (facet.y < 0.0) facet = -facet;
  float near = 1.0 - smoothstep(uSmoothNear, uSmoothFar, dist);
  vec3 n = normalize(mix(facet, normalize(vSmoothNormal), near));
  vec3 r = reflect(-v, n);

  vec3 lightDir = normalize(vec3(uSunDir.x, 0.55, uSunDir.z));
  float facing = clamp(dot(n, lightDir), 0.0, 1.0);
  vec3 col = mix(uDeep, uWater, smoothstep(0.35, 0.95, facing));
  col = mix(col, uLit, pow(facing, 10.0) * 0.55);

  float fresnel = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 4.0);
  // The sky in the water, darkened and tinted by the sea, so the water
  // stays teal and does not turn the grey of a mirror.
  vec3 sky = skyColor(normalize(vec3(r.x, max(r.y, 0.0), r.z)));
  sky = mix(sky, uWater, 0.4) * 0.85;
  col = mix(col, sky, 0.1 + 0.38 * fresnel);

  // The sun's path: a sharp glint on the facets that face it, and a broader sheen.
  float s = max(dot(r, uSunDir), 0.0);
  float glint = pow(s, 700.0) * 3.0 + pow(s, 90.0) * 0.35 + pow(s, 14.0) * 0.05;
  col += uSunColor * glint * uSunVisible;

  // Looking down into the water close by, it is deep and dark, not lit.
  col = mix(col, uDeep, near * 0.45 * (1.0 - fresnel));

  // Pearl Aqua catches on the highest crests.
  col += uCrest * smoothstep(0.62, 1.0, vHeight) * 0.07 * (1.0 - fresnel);

  // Haze: the far water takes the colour of the sky at the horizon.
  // A little deeper than the sky itself, so that the sea meets the sky in a
  // line and does not fade into it as grey.
  vec3 horizon = mix(skyColor(normalize(vec3(-v.x, 0.0, -v.z))), uWater, 0.3) * 0.92;
  col = mix(col, horizon, smoothstep(uHazeNear, uHazeFar, dist));

  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}
`

/**
 * The positions along one side of the grid: evenly spaced near the middle,
 * then each step a little longer than the last, out to `extent`. Near the
 * viewer the facets are small; far away, where they are tiny on the screen,
 * they are large.
 */
function axis(cell: number, inner: number, growth: number, extent: number): number[] {
  const side: number[] = []
  let x = 0
  for (let i = 1; i <= inner; i += 1) {
    x = i * cell
    side.push(x)
  }
  let step = cell
  while (x < extent) {
    step *= growth
    x += step
    side.push(x)
  }
  return side
}

function gridGeometry(xs: number[], zs: number[]): BufferGeometry {
  const columns = xs.length
  const rows = zs.length
  const positions = new Float32Array(columns * rows * 3)
  for (let j = 0; j < rows; j += 1) {
    for (let i = 0; i < columns; i += 1) {
      const at = (j * columns + i) * 3
      positions[at] = xs[i] ?? 0
      positions[at + 2] = zs[j] ?? 0
    }
  }
  const indices = new Uint32Array((columns - 1) * (rows - 1) * 6)
  let k = 0
  for (let j = 0; j < rows - 1; j += 1) {
    for (let i = 0; i < columns - 1; i += 1) {
      const a = j * columns + i
      const b = a + 1
      const c = a + columns
      const d = c + 1
      // Alternate the diagonal so the facets do not line up in stripes.
      if ((i + j) % 2 === 0) {
        indices.set([a, c, b, b, c, d], k)
      } else {
        indices.set([a, c, d, a, d, b], k)
      }
      k += 6
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(positions, 3))
  geometry.setIndex(new BufferAttribute(indices, 1))
  return geometry
}

export interface Sea {
  mesh: Mesh
  uniforms: { uTime: { value: number }; uAmp: { value: number }; uSunVisible: { value: number } }
  /** The spacing of the fine grid near the viewer. The mesh moves in steps of it, so the facets do not slide. */
  cell: number
}

export function createSea(uniforms: SkyUniforms, detail: 'high' | 'low'): Sea {
  // Phones look down at more of the near water in portrait, so their grid is
  // as fine near the viewer and grows a little faster further out.
  const cell = detail === 'high' ? 1.25 : 1.1
  const inner = detail === 'high' ? 40 : 34
  const growth = detail === 'high' ? 1.06 : 1.075
  const side = axis(cell, inner, growth, 620)
  const xs = [...side.map((x) => -x).reverse(), 0, ...side]
  // Little is needed behind the viewer, who always looks ahead.
  const behind = Array.from({ length: 16 }, (_, i) => (i + 1) * cell)
  const zs = [...side.map((z) => -z).reverse(), 0, ...behind]
  const geometry = gridGeometry(xs, zs)

  const own = { uTime: { value: 0 }, uAmp: { value: 1 }, uSunVisible: { value: 1 } }
  const material = new ShaderMaterial({
    uniforms: {
      ...uniforms,
      ...own,
      uDeep: { value: new Color(PALETTE.inkBlack) },
      uWater: { value: new Color(PALETTE.darkTeal) },
      uLit: { value: new Color(PALETTE.darkCyan) },
      uCrest: { value: new Color(PALETTE.pearlAqua) },
      uSunColor: { value: new Color(PALETTE.goldenOrange).lerp(new Color(PALETTE.wheat), 0.35) },
      uHazeNear: { value: 70 },
      uHazeFar: { value: 560 },
      // Where the water turns from smooth to faceted. On phones it stays
      // smooth all the way out: their screens are too coarse for distant
      // facets, which alias into bands.
      uSmoothNear: { value: detail === 'high' ? 14 : 900 },
      uSmoothFar: { value: detail === 'high' ? 34 : 1000 },
    },
    vertexShader: SEA_VERTEX,
    fragmentShader: SEA_FRAGMENT,
  })
  const mesh = new Mesh(geometry, material)
  mesh.frustumCulled = false
  return { mesh, uniforms: own, cell }
}

/** Keeps the sea under the camera, moved only in whole steps of the grid. */
export function followCamera(sea: Sea, camera: Vector3): void {
  sea.mesh.position.x = Math.round(camera.x / sea.cell) * sea.cell
  sea.mesh.position.z = Math.round(camera.z / sea.cell) * sea.cell
}
