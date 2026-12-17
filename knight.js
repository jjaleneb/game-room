// the knight's steel, mail, paint and cloth, plus his rivets

import * as T from 'three'
import { height } from './detail.js'

// each one is: bone, size, where it sits, which way it faces
// a size below zero is a breathing hole in the helmet

const rivets = [
  [1,0.0052,-0.104,0.612,0.0117,-0.98,-0.07,-0.21], [1,0.0052,-0.1028,0.612,0.0556,-0.98,-0.07,0.21], [1,0.0052,-0.1013,0.612,0.1036,-0.92,-0.25,0.31],
  [1,0.0052,-0.072,0.612,0.1452,-0.67,-0.27,0.69], [1,0.0052,0.0686,0.612,0.1397,0.67,-0.27,0.69], [1,0.0052,0.094,0.612,0.0983,0.92,-0.25,0.31],
  [1,0.0052,0.0943,0.612,0.0535,0.98,-0.07,0.21], [1,0.0052,0.0953,0.612,0.0132,1,-0.07,-0.07], [1,0.0052,-0.0797,0.7,0.059,-0.71,0.65,0.26],
  [1,0.0052,-0.0575,0.7,0.0985,-0.55,0.61,0.57], [1,0.0052,0.0526,0.7,0.0927,0.6,0.6,0.53], [1,0.0052,0.0713,0.7,0.056,0.8,0.55,0.23],
  [1,-0.0052,-0.0398,0.53,0.1526,-0.36,-0.49,0.79], [1,-0.0052,0.0387,0.53,0.1491,0.36,-0.49,0.79], [1,-0.0052,-0.0574,0.53,0.1427,-0.48,-0.49,0.73],
  [1,-0.0052,0.0549,0.53,0.1377,0.59,-0.48,0.64], [1,-0.0052,-0.0721,0.53,0.1292,-0.62,-0.54,0.57], [1,-0.0052,0.0681,0.53,0.1238,0.7,-0.47,0.54],
  [1,-0.0052,-0.084,0.53,0.114,-0.77,-0.47,0.43], [1,-0.0052,0.0782,0.53,0.1082,0.77,-0.53,0.36], [1,-0.0052,-0.0519,0.548,0.1553,-0.53,-0.31,0.79],
  [1,-0.0052,0.0499,0.548,0.1505,0.53,-0.31,0.79], [1,-0.0052,-0.0691,0.548,0.1427,-0.65,-0.3,0.7], [1,-0.0052,0.0658,0.548,0.1374,0.65,-0.31,0.7],
  [1,-0.0052,-0.0832,0.548,0.1274,-0.75,-0.3,0.58], [1,-0.0052,0.0786,0.548,0.122,0.75,-0.3,0.59], [1,-0.0052,-0.0426,0.566,0.161,-0.42,0.1,0.9],
  [1,-0.0052,0.0414,0.566,0.1574,0.41,0.11,0.91], [1,-0.0052,-0.0613,0.566,0.1504,-0.55,0.1,0.83], [1,-0.0052,0.0588,0.566,0.1455,0.67,0.1,0.73],
  [1,-0.0052,-0.0774,0.566,0.1366,-0.67,0.11,0.73], [1,-0.0052,0.0732,0.566,0.1307,0.79,0.11,0.61], [1,-0.0052,-0.0901,0.566,0.1201,-0.87,0.11,0.49],
  [1,-0.0052,0.0843,0.566,0.1143,0.87,0.1,0.49], [1,0.0062,-0.1003,0.365,0.1787,-0.41,0.43,0.8], [1,0.0062,-0.0605,0.365,0.1962,-0.3,0.42,0.86],
  [0,0.0055,-0.1849,-0.062,0.1123,-0.93,0.18,0.32], [0,0.0055,-0.1426,-0.062,0.1777,-0.74,0.2,0.65], [0,0.0055,-0.0769,-0.062,0.2204,-0.32,0.2,0.93],
  [0,0.0055,-0.1951,-0.108,0.1169,-0.93,0.18,0.31], [0,0.0055,-0.1503,-0.108,0.1856,-0.74,0.2,0.65], [0,0.0055,-0.0811,-0.108,0.2307,-0.32,0.2,0.93],
  [0,0.0055,-0.2067,-0.162,0.122,-0.93,0.18,0.31], [0,0.0055,-0.1592,-0.162,0.1949,-0.74,0.2,0.64], [0,0.0055,-0.0858,-0.162,0.2425,-0.32,0.2,0.93],
  [1,0.0055,-0.2,0.385,0.1824,-0.11,0.25,0.96], [1,0.0055,-0.2788,0.385,0.1526,-0.66,0.24,0.71], [1,0.0055,-0.3152,0.385,0.0819,-0.91,0.23,0.35],
  [1,0.0055,-0.3173,0.385,0.0086,-0.95,0.23,-0.21], [4,0.0055,-0.2,0.315,0.2096,-0.14,-0.05,0.99], [4,0.0055,-0.2873,0.315,0.1647,-0.66,-0.24,0.71],
  [4,0.0055,-0.324,0.315,0.0851,-0.91,-0.24,0.35], [4,0.0055,-0.3263,0.315,0.0062,-0.95,-0.24,-0.21], [1,0.0055,0.3069,0.385,0.0789,0.95,0.23,0.21],
  [1,0.0055,0.3087,0.385,0.0109,0.95,0.23,-0.21], [2,0.0055,0.3178,0.315,0.0084,0.95,-0.23,-0.21], [9,0.0055,-0.1827,-0.225,0.1751,-0.83,0.09,0.55],
  [10,0.005,-0.1546,-0.6,0.0715,-0.89,-0.05,0.45], [10,0.005,-0.0474,-0.6,0.0704,0.91,-0.05,0.41], [10,0.005,-0.1496,-0.72,0.0686,-0.89,-0.05,0.45],
  [10,0.005,-0.0523,-0.72,0.0675,0.91,-0.05,0.41], [8,0.005,0.0407,-0.6,0.0742,-0.89,-0.05,0.45], [8,0.005,0.1478,-0.6,0.0676,0.91,-0.05,0.41],
  [8,0.005,0.0457,-0.72,0.0713,-0.89,-0.05,0.45], [8,0.005,0.1429,-0.72,0.0648,0.91,-0.05,0.41], [3,0.0075,0.1553,0.3682,0.2902,0.32,0.14,0.94],
  [3,0.0075,0.0752,0.3557,0.3047,0.01,0.12,0.99], [3,0.0075,-0.0051,0.3386,0.3029,-0.11,0.12,0.99], [3,0.0075,-0.0414,0.2873,0.3027,-0.17,0.11,0.98],
  [3,0.0075,-0.0326,0.2033,0.3139,-0.17,0.11,0.98], [3,0.0075,-0.0205,0.1213,0.3254,-0.17,0.11,0.98], [3,0.0075,0.0034,0.0436,0.3385,-0.17,0.11,0.98],
  [3,0.0075,0.0353,-0.0298,0.3507,-0.11,0.12,0.99], [3,0.0075,0.0733,-0.0991,0.3615,-0.03,0.12,0.99], [3,0.0075,0.1138,-0.1686,0.3695,0.05,0.13,0.99],
  [3,0.0075,0.1593,-0.2372,0.3737,0.15,0.13,0.98], [3,0.0075,0.2092,-0.3048,0.3711,0.3,0.13,0.94], [3,0.0075,0.2653,-0.3656,0.3579,0.36,0.11,0.93],
  [3,0.0075,0.3022,-0.3182,0.3252,0.64,0.12,0.76], [3,0.0075,0.3345,-0.2505,0.2854,0.67,0.19,0.72], [3,0.0075,0.3574,-0.1817,0.2438,0.78,0.18,0.6],
  [3,0.0075,0.3735,-0.1139,0.2059,0.83,0.1,0.55], [3,0.0075,0.3858,-0.0453,0.1705,0.86,0.03,0.5], [3,0.0075,0.3945,0.0254,0.1377,0.89,0.12,0.43],
  [3,0.0075,0.3985,0.1008,0.1078,0.92,0.11,0.39], [3,0.0075,0.3972,0.1818,0.0882,0.92,0.11,0.39], [3,0.0075,0.3933,0.2655,0.0738,0.92,0.11,0.37],
  [3,0.0075,0.3812,0.3328,0.0837,0.91,0.11,0.4], [3,0.0075,0.3406,0.3506,0.153,0.82,0.13,0.56], [3,0.0075,0.287,0.3649,0.2161,0.68,0.14,0.72],
  [3,0.0075,0.2265,0.3713,0.2608,0.5,0.14,0.85], [3,0.0075,0.1553,0.3682,0.2902,0.32,0.14,0.94]
]

// interlocking rings for the mail at his neck

function rings() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const x = c.getContext('2d')
  x.fillStyle = '#141414'
  x.fillRect(0, 0, 128, 128)

  for (let j = -1; j < 9; j++) {
    for (let i = -1; i < 9; i++) {
      const [a, b] = [i * 16 + (j % 2) * 8 + 8, j * 16 + 8]
      x.lineWidth = 3.6
      x.strokeStyle = '#6a6a6a'
      x.beginPath()
      x.arc(a, b, 8.6, 0, 7)
      x.stroke()
      x.lineWidth = 1.5
      x.strokeStyle = '#f4f4f4'
      x.beginPath()
      x.arc(a, b - 0.6, 8.8, 3.4, 6)
      x.stroke()
    }
  }

  const t = new T.CanvasTexture(c)
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.anisotropy = 4
  return t
}

export function dressKnight(knight, shine) {
  let body
  knight.traverse(o => body ||= o.isSkinnedMesh && o)
  const mat = body.material
  mat.map.anisotropy = 8

  // real reflections, since polished steel is mostly what it reflects

  mat.envMap = shine
  mat.envMapIntensity = 0.5
  mat.metalness = 1
  mat.roughness = 0.4

  const uniforms = {
    kMetal: { value: height('metal') },
    kFine: { value: height('fine') },
    kWeave: { value: height('weave') },
    kLeather: { value: height('leather') },
    kRings: { value: rings() }
  }

  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, uniforms)

    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 _wear;\nvarying vec4 vWear;\nvarying vec3 vKp;\nvarying vec3 vKn;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWear = _wear;\nvKp = position;\nvKn = normal;')

    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec4 vWear;
        varying vec3 vKp;
        varying vec3 vKn;
        uniform sampler2D kMetal, kFine, kWeave, kLeather, kRings;

        float sides(sampler2D m, float s) {
          vec3 w = pow(abs(normalize(vKn)) + 0.001, vec3(6.0));
          w /= w.x + w.y + w.z;
          return texture2D(m, vKp.zy * s).r * w.x + texture2D(m, vKp.xz * s).r * w.y + texture2D(m, vKp.xy * s).r * w.z;
        }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        int kind = int(vWear.z * 5.0 + 0.5);
        float crease = vWear.x;
        float rub = vWear.y;
        float big = sides(kFine, 1.1) * 0.6 + sides(kFine, 3.3) * 0.4;
        float grain = sides(kMetal, 4.5);
        float bump = 0.0;
        float steelness = 1.0;
        float polish = 0.34;
        vec3 paint = diffuseColor.rgb;

        if (kind == 0 || kind == 5) {
          // hammered plate: shallow dents, fine scratches, brighter where it rubs

          float dents = sides(kFine, 2.4);
          bump = dents * 0.0046 + grain * 0.0007;
          paint = kind == 0 ? mix(paint, vec3(dot(paint, vec3(0.333))) * vec3(0.97, 0.99, 1.04), 0.6) * 0.86 : paint * vec3(0.95, 0.8, 0.55);
          paint *= 0.74 + grain * 0.5;
          paint *= mix(0.72, 1.0, smoothstep(0.34, 0.56, big));
          paint += vec3(0.1) * rub * smoothstep(0.45, 0.6, grain);
          polish = 0.24 + (1.0 - grain) * 0.3 + smoothstep(0.54, 0.36, big) * 0.24;
        } else if (kind == 1) {
          float r = sides(kRings, 9.0);
          bump = r * 0.006;
          paint = vec3(0.34, 0.35, 0.37) * (0.2 + r * 1.3);
          polish = 0.42;
        } else if (kind == 2) {
          // heavy cloth, faded on the folds and dirty at the hem

          float w = sides(kWeave, 13.0);
          bump = w * 0.003;
          steelness = 0.0;
          polish = 0.95;
          paint *= (0.5 + w * 0.6) * (0.72 + big * 0.5);
          float hem = smoothstep(-0.42, -0.78, vKp.y + (big - 0.5) * 0.5);
          paint = mix(paint, vec3(0.05, 0.032, 0.022), hem * 0.72);
        } else if (kind == 3) {
          // painted wood, chipped and scratched down to the planks

          float chip = smoothstep(0.645, 0.665, sides(kFine, 2.3) * 0.74 + grain * 0.26 + rub * 0.03);
          float cut = smoothstep(0.69, 0.75, sides(kMetal, 1.3));
          float plank = smoothstep(0.012, 0.003, abs(fract(vKp.x * 9.5) - 0.5) / 9.5);
          bump = grain * 0.0012 - max(chip, cut * 0.7) * 0.0024 - plank * 0.003;
          steelness = 0.0;
          paint *= (0.6 + big * 0.5) * vec3(0.5, 0.47, 0.41);
          paint = mix(paint, vec3(0.17, 0.095, 0.05) * (0.6 + grain), max(chip * 0.92, cut * 0.6));
          paint *= 1.0 - plank * 0.4;
          polish = 0.52 + chip * 0.35;
        } else {
          float l = sides(kLeather, 9.0);
          bump = l * 0.003;
          steelness = 0.0;
          paint *= 0.45 + l * 0.75;
          polish = 0.62;
        }

        // soot and old oil settle where plates meet

        float dirt = smoothstep(0.62, 0.08, crease + (big - 0.5) * 0.35);
        paint = mix(paint, paint * vec3(0.16, 0.13, 0.11), dirt * (kind == 2 ? 0.55 : 0.86));
        polish = mix(polish, 0.9, dirt * 0.7);
        diffuseColor.rgb = paint;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(polish, 0.12, 1.0);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = steelness * (1.0 - dirt * 0.35) * 0.93;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {
          vec3 px = dFdx(-vViewPosition);
          vec3 py = dFdy(-vViewPosition);
          vec2 dh = vec2(dFdx(bump), dFdy(bump));
          vec3 r1 = cross(py, normal);
          vec3 r2 = cross(normal, px);
          float det = dot(px, r1) * faceDirection;
          vec3 slope = sign(det) * (dh.x * r1 + dh.y * r2);
          normal = normalize(abs(det) * normal - slope);
        }`)
      .replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.rgb = min(gl_FragColor.rgb, vec3(2.4));')
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>
        float shut = mix(0.22, 1.0, crease);
        reflectedLight.indirectDiffuse *= shut * 0.5;
        reflectedLight.indirectSpecular *= shut * shut;
        reflectedLight.directSpecular *= mix(0.35, 1.0, crease);
        reflectedLight.directDiffuse *= mix(0.55, 1.0, crease);`)
  }

  mat.needsUpdate = true

  // rivets ride along with whichever bone they're on

  const stud = new T.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2)
  const hole = new T.CircleGeometry(1, 12).rotateX(-Math.PI / 2)
  const brass = new T.MeshStandardMaterial({ color: '#b08a4a', metalness: 0.9, roughness: 0.36, envMap: shine, envMapIntensity: 0.6 })
  const steel = new T.MeshStandardMaterial({ color: '#a9abb0', metalness: 0.95, roughness: 0.3, envMap: shine, envMapIntensity: 0.6 })
  const dark = new T.MeshBasicMaterial({ color: '#060505' })
  const up = new T.Vector3(0, 1, 0)
  const spot = new T.Object3D()
  const groups = new Map()

  for (const [bone, size, x, y, z, a, b, c] of rivets) {
    const kind = size < 0 ? dark : size > 0.007 ? brass : steel
    const key = bone + kind.uuid
    if (!groups.has(key)) groups.set(key, { bone, kind, list: [] })
    groups.get(key).list.push([Math.abs(size), x, y, z, a, b, c])
  }

  for (const { bone, kind, list } of groups.values()) {
    const m = new T.InstancedMesh(kind === dark ? hole : stud, kind, list.length)

    list.forEach(([size, x, y, z, a, b, c], i) => {
      const n = new T.Vector3(a, b, c).normalize()
      spot.position.set(x, y, z).addScaledVector(n, kind === dark ? 0.0012 : -0.0008)
      spot.quaternion.setFromUnitVectors(up, n)
      spot.scale.set(size, size * 0.62, size)
      spot.updateMatrix()
      m.setMatrixAt(i, spot.matrix)
    })

    m.matrixAutoUpdate = false
    m.matrix.copy(body.skeleton.boneInverses[bone])
    m.frustumCulled = false
    body.skeleton.bones[bone].add(m)
  }
}
