// the look: early playstation models seen through an old tape.
// the models follow seven graves, the tape is dead air's own screen shader

import * as T from 'three'
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js'

// how many lines the 3d picture has. the first playstation had about 240 and the second about 480

export const pixel = () => Math.max(innerWidth <= 760 ? 1.5 : 2, Math.round(innerHeight / 400))

// corners snap to whole pixels, which gives old models their wobble

export function oldConsole() {
  T.ShaderChunk.project_vertex += `
    #ifdef USE_SNAP
      if (gl_Position.w > 0.0) {
        vec2 spot = gl_Position.xy / gl_Position.w;
        gl_Position.xy = floor(spot * vec2(SNAP_X, SNAP_Y) + 0.5) / vec2(SNAP_X, SNAP_Y) * gl_Position.w;
      }
    #endif`
}

// pictures lose their smoothing

export function roughen(scene) {
  const seen = new Set()
  scene.traverse(o => {
    const mats = !o.material || o.isSprite || o.isPoints || o.isLine ? [] : [o.material].flat()

    for (const m of mats) {
      if (seen.has(m)) continue
      seen.add(m)
      if (!m.isShaderMaterial) {
        const lines = innerHeight / pixel() / 2
        m.defines = { ...m.defines, USE_SNAP: '', SNAP_X: (lines * Math.max(innerWidth / innerHeight, 0.5)).toFixed(1), SNAP_Y: lines.toFixed(1) }
      }

      const t = m.map
      if (!t) continue
      t.magFilter = T.NearestFilter
      if (t.generateMipmaps && !t.isVideoTexture) t.minFilter = T.NearestMipmapLinearFilter
      t.anisotropy = 1
      t.needsUpdate = !!t.image
    }
  })
}

// the last pass: big pixels, few colors, then the tape on top

export function tapePass() {
  return new ShaderPass(new T.ShaderMaterial({
    uniforms: {
      tDiffuse: { value: null },
      low: { value: new T.Vector2(640, 360) },
      full: { value: new T.Vector2(1280, 720) },
      time: { value: 0 },
      tape: { value: 0.62 }
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform sampler2D tDiffuse;
      uniform vec2 low, full;
      uniform float time, tape;
      varying vec2 vUv;

      float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float wave(float x) { return mix(hash(vec2(floor(x), 0.0)), hash(vec2(floor(x) + 1.0, 0.0)), smoothstep(0.0, 1.0, fract(x))); }
      vec3 toYiq(vec3 c) { return vec3(dot(c, vec3(0.299, 0.587, 0.114)), dot(c, vec3(0.596, -0.274, -0.322)), dot(c, vec3(0.211, -0.523, 0.312))); }
      vec3 toRgb(vec3 y) { return vec3(y.x + 0.956 * y.y + 0.621 * y.z, y.x - 0.272 * y.y - 0.647 * y.z, y.x - 1.106 * y.y + 1.703 * y.z); }

      // the 4 by 4 pattern the console used to fake more colors than it had

      float grid(vec2 p) {
        vec2 a = mod(floor(p), 2.0);
        vec2 b = mod(floor(p / 2.0), 2.0);
        float f = a.x == a.y ? (a.x > 0.5 ? 1.0 : 0.0) : (a.x > 0.5 ? 2.0 : 3.0);
        float g = b.x == b.y ? (b.x > 0.5 ? 1.0 : 0.0) : (b.x > 0.5 ? 2.0 : 3.0);
        return (f * 4.0 + g + 0.5) / 16.0 - 0.5;
      }

      vec3 block(vec2 uv) {
        vec2 p = floor(uv * low);
        vec3 c = texture2D(tDiffuse, (p + 0.5) / low).rgb;
        return floor(clamp(c, 0.0, 1.0) * 31.0 + 0.5 + grid(p) * 0.95) / 31.0;
      }

      void main() {
        vec2 uv = vUv;
        float down = 1.0 - uv.y;

        // the tape wobbles line by line, and a worn band rolls slowly through

        float line = (wave(down * 240.0 + time * 30.0) - 0.5) * 0.0011 * tape;
        float band = smoothstep(0.03, 0.0, abs(down - fract(time * 0.035))) * tape;
        float torn = smoothstep(0.014, 0.0, uv.y) * tape;
        uv.x += line + band * (wave(down * 900.0 + time * 80.0) - 0.3) * 0.009 + torn * (hash(vec2(floor(uv.y * low.y), floor(time * 24.0))) - 0.5) * 0.03;

        // brightness stays sharp while color smears to the side

        vec2 off = uv - 0.5;
        vec2 fringe = off * 0.0026;
        vec3 yiq = toYiq(vec3(block(uv + fringe).r, block(uv).g, block(uv - fringe).b));
        vec3 smear = vec3(0.0);
        for (int i = 0; i < 6; i++) smear += toYiq(texture2D(tDiffuse, uv + vec2((float(i) - 1.0) * 0.0022 * tape, 0.0)).rgb);
        yiq.yz = mix(yiq.yz, smear.yz / 6.0, 0.85 * tape) * (1.0 - 0.1 * tape);
        vec3 color = toRgb(yiq);

        // cool shadows, warm lights

        float luma = dot(color, vec3(0.299, 0.587, 0.114));
        color *= mix(vec3(0.92, 0.98, 1.08), vec3(1.06, 1.0, 0.9), smoothstep(0.05, 0.6, luma));
        color += vec3(0.006, 0.011, 0.014) * tape;

        // scanlines follow the big pixels

        color *= 1.0 - 0.2 * tape * (0.5 + 0.5 * cos(fract(vUv.y * low.y) * 6.28318));

        // snow in the worn band, and grain everywhere

        vec2 dot2 = floor(vUv * low);
        color += (hash(floor(dot2 * vec2(0.5, 1.0)) + fract(time * 7.0)) - 0.5) * 0.22 * (band + torn);
        color += (hash(floor(vUv * full / 1.5) + fract(time * 13.0) * 100.0) - 0.5) * 0.055 * (1.0 - abs(luma - 0.5));

        color *= mix(0.68, 1.0, smoothstep(0.9, 0.34, length(off * vec2(1.2, 1.0))));
        gl_FragColor = vec4(color, 1.0);
      }`
  }))
}
