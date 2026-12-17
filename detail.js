// surface detail: grain, weave, scratches and pits added to every material

import * as T from 'three'

let seed = 23
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const between = (a, b) => a + rand() * (b - a)

// each surface is a small gray height map that repeats without a seam

function tile(draw, size = 256) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const x = c.getContext('2d')
  x.fillStyle = '#808080'
  x.fillRect(0, 0, size, size)

  // anything near an edge is drawn again on the other side

  const wrap = (px, py, r, f) => {
    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        if (px + ox > size + r || px + ox < -r || py + oy > size + r || py + oy < -r) continue
        x.save()
        x.translate(px + ox, py + oy)
        f(x)
        x.restore()
      }
    }
  }

  draw(x, size, wrap)

  const t = new T.CanvasTexture(c)
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.anisotropy = 4
  return t
}

const blotch = (wrap, size, n, lo, hi, alpha) => {
  for (let i = 0; i < n; i++) {
    const r = between(lo, hi)
    const v = rand() > 0.5 ? 255 : 0

    wrap(rand() * size, rand() * size, r, x => {
      const g = x.createRadialGradient(0, 0, 0, 0, 0, r)
      g.addColorStop(0, `rgba(${v},${v},${v},${alpha})`)
      g.addColorStop(1, `rgba(${v},${v},${v},0)`)
      x.fillStyle = g
      x.fillRect(-r, -r, r * 2, r * 2)
    })
  }
}

const makers = {
  fine: () => tile((x, s, wrap) => {
    blotch(wrap, s, 260, 10, 46, 0.16)
    blotch(wrap, s, 2600, 1, 4, 0.22)
  }),

  leather: () => tile((x, s, wrap) => {
    x.fillStyle = '#3c3c3c'
    x.fillRect(0, 0, s, s)

    for (let i = 0; i < 2100; i++) {
      const r = between(2.4, 5.6)
      const v = Math.floor(between(135, 225))

      wrap(rand() * s, rand() * s, 8, c => {
        c.rotate(rand() * 3)
        c.fillStyle = `rgba(${v},${v},${v},0.85)`
        c.beginPath()
        c.ellipse(0, 0, r, r * 0.72, 0, 0, 7)
        c.fill()
      })
    }

    blotch(wrap, s, 60, 20, 60, 0.16)
  }),

  weave: () => tile((x, s) => {
    const n = 16
    const w = s / n

    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const over = (i + j) % 2
        const g = over ? x.createLinearGradient(i * w, 0, i * w + w, 0) : x.createLinearGradient(0, j * w, 0, j * w + w)
        const v = Math.floor(between(165, 225))
        g.addColorStop(0, '#2a2a2a')
        g.addColorStop(0.5, `rgb(${v},${v},${v})`)
        g.addColorStop(1, '#2a2a2a')
        x.fillStyle = g
        x.fillRect(i * w, j * w, w, w)
      }
    }
  }),

  stone: () => tile((x, s, wrap) => {
    blotch(wrap, s, 190, 16, 64, 0.24)
    blotch(wrap, s, 900, 3, 10, 0.2)

    // pits

    for (let i = 0; i < 260; i++) {
      const r = between(0.8, 3.4)
      wrap(rand() * s, rand() * s, 6, c => {
        c.fillStyle = 'rgba(15,15,15,0.6)'
        c.beginPath()
        c.ellipse(0, 0, r, r * 0.7, rand() * 3, 0, 7)
        c.fill()
      })
    }
  }),

  metal: () => tile((x, s, wrap) => {
    blotch(wrap, s, 130, 14, 50, 0.16)
    blotch(wrap, s, 1500, 0.8, 2.4, 0.2)

    for (let i = 0; i < 170; i++) {
      const l = between(8, 70)
      wrap(rand() * s, rand() * s, 80, c => {
        c.rotate(between(-0.35, 0.35) + (rand() > 0.8 ? 1.5 : 0))
        c.fillStyle = rand() > 0.5 ? 'rgba(235,235,235,0.3)' : 'rgba(20,20,20,0.3)'
        c.fillRect(-l / 2, 0, l, between(0.4, 1.1))
      })
    }
  }),

  dirt: () => tile((x, s, wrap) => {
    blotch(wrap, s, 240, 12, 44, 0.24)
    blotch(wrap, s, 1300, 2, 6, 0.34)
  })
}

// how strong each surface is: repeats per meter, depth, light and dark, big stains, shine

const looks = {
  fine: [5, 0.0016, 0.3, 0.3, 0.3],
  leather: [7, 0.002, 0.45, 0.5, 0.24],
  weave: [9, 0.0022, 0.55, 0.3, 0.1],
  knit: [4, 0.005, 0.6, 0.3, 0.1],
  stone: [2.6, 0.016, 0.75, 0.6, 0.2],
  metal: [4, 0.0011, 0.45, 0.5, 0.5],
  dirt: [3, 0.016, 0.7, 0.4, 0.1],
  wood: [4, 0.0012, 0.2, 0.5, 0.35]
}

const maps = {}
const shared = { knit: 'weave', wood: 'fine' }

// one of the height maps on its own, for materials with their own recipe

export const height = key => maps[key] ||= makers[key]()

export function surface(mat, kind = 'fine') {
  const [scale, bump, tone, big, shine] = looks[kind]
  const key = shared[kind] || kind
  maps[key] ||= makers[key]()
  maps.fine ||= makers.fine()
  mat.userData.kind = kind

  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, {
      dMap: { value: maps[key] },
      dBig: { value: maps.fine },
      dSet: { value: new T.Vector4(scale, bump, tone, shine) },
      dStain: { value: big }
    })

    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vDp;\nvarying vec3 vDn;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvDp = position;\nvDn = normal;')

    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vDp;
        varying vec3 vDn;
        uniform sampler2D dMap, dBig;
        uniform vec4 dSet;
        uniform float dStain;
        const float dGrid = 64.0;

        // read the surface from three sides, so it never stretches

        float three(sampler2D m, float s) {
          vec3 w = pow(abs(normalize(vDn)) + 0.001, vec3(5.0));
          w /= w.x + w.y + w.z;

          // blocky, like a small texture seen up close

          vec3 p = (floor(vDp * dGrid) + 0.5) / dGrid;
          return texture2D(m, p.zy * s).r * w.x + texture2D(m, p.xz * s).r * w.y + texture2D(m, p.xy * s).r * w.z;
        }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float dH = three(dMap, dSet.x);
        float dS = three(dBig, 0.55) * 0.6 + three(dBig, 1.7) * 0.4;
        diffuseColor.rgb *= clamp(1.0 + (dH - 0.5) * dSet.z + (dS - 0.5) * dStain * 2.2, 0.2, 1.8);`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = clamp(roughnessFactor + (0.5 - dH) * dSet.w + (0.5 - dS) * dSet.w, 0.06, 1.0);`)
  }

  mat.customProgramCacheKey = () => 'detail'
  return mat
}
