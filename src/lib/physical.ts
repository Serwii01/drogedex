import { blotter, syrup } from './references';
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { tablet } from './tablet';
import { yellowBottle, paperLabel, printMap } from './packaging';
import { variants } from '../data/presentaciones';

function noise(random: () => number) {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#eee';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 48000; i++) {
    ctx.fillStyle = random() > 0.4 ? '#ffffffb0' : '#29180730';
    ctx.fillRect(random() * 512, random() * 512, 1 + random() * 1.7, 1 + random() * 1.7);
  }
  for (let i = 0; i < 550; i++) {
    ctx.fillStyle = random() > 0.5 ? '#ffffffd0' : '#36231544';
    ctx.beginPath();
    ctx.ellipse(random() * 512, random() * 512, random() * 3, random() * 1.8, random() * 6, 0, Math.PI * 2);
    ctx.fill();
  }
  const map = new T.CanvasTexture(c);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(0.46, 0.46);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}

export function physical(slug: string, index = 0) {
  let seed = 317 + index * 89 + slug.charCodeAt(0);
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const root = new T.Group();
  const map = noise(random);
  const chalk = (color: string) =>
    new T.MeshStandardMaterial({ color, map, bumpMap: map, bumpScale: 0.012, roughness: 0.89 });
  const smooth = (color: string) => new T.MeshStandardMaterial({ color, roughness: 0.32 });
  function add(geometry: T.BufferGeometry, material: T.Material, x = 0, y = 0, z = 0) {
    const object = new T.Mesh(geometry, material);
    root.add(object);
    object.position.set(x, y, z);
    return object;
  }
  function lathe(profile: number[][], material: T.Material, x = 0, y = 0) {
    return add(
      new T.LatheGeometry(
        profile.map(([r, h]) => new T.Vector2(r, h)),
        64,
      ),
      material,
      x,
      y,
    );
  }
  const type = slug === 'mdma' ? 'Pastilla' : variants[slug][index];
  if (slug === 'codeina' && type === 'Jarabe') root.add(syrup());
  else if (slug === 'lsd' && index < 3) root.add(blotter(type, random));
  else if (type === 'Pastilla' || type === 'Comprimido') {
    root.add(tablet(type === 'Pastilla' ? index : -1, random, slug));
  } else if (slug === 'poppers' && index === 0) {
    root.add(yellowBottle());
  } else if (type === 'Blíster') {
    const foil = smooth('#c4c6c3');
    foil.metalness = 0.75;
    foil.roughness = 0.39;
    foil.bumpMap = printMap(512, 512, (g) => {
      g.fillStyle = '#777';
      g.fillRect(0, 0, 512, 512);
      g.fillStyle = '#bbb';
      for (let i = 0; i < 512; i += 7) for (let j = 0; j < 512; j += 7) g.fillRect(i, j, 4, 4);
    });
    foil.bumpScale = 0.009;
    add(new T.BoxGeometry(1.48, 2.1, 0.035), foil);
    for (let i = 0; i < 6; i++) {
      const x = ((i % 2) - 0.5) * 0.7,
        y = (Math.floor(i / 2) - 1) * 0.66;
      const pill = add(new T.CylinderGeometry(0.224, 0.224, 0.1, 48), chalk('#e6ded2'), x, y, 0.07);
      pill.rotation.x = Math.PI / 2;
      const dome = new T.MeshPhysicalMaterial({
        color: '#e4faff',
        transparent: true,
        opacity: 0.22,
        clearcoat: 1,
        roughness: 0.12,
      });
      add(new T.SphereGeometry(0.284, 32, 20), dome, x, y, 0.02).scale.z = 0.64;
    }
    root.rotation.z = -0.2;
  } else if (['Bloque', 'Resina', 'Resina oscura', 'Chicle', 'Gel'].includes(type)) {
    const dark = type.startsWith('Resina'),
      gel = type === 'Gel';
    const mat = gel
      ? smooth('#b4713e')
      : chalk(dark ? (slug === 'heroina' ? '#39261f' : '#65462a') : '#f5efdc');
    const g =
      type === 'Resina oscura'
        ? new T.SphereGeometry(0.83, 80, 54)
        : new RoundedBoxGeometry(1.85, gel ? 1.85 : 1.04, gel ? 0.23 : 0.61, 10, gel ? 0.04 : 0.13);
    const p = g.attributes.position;
    if (dark || type === 'Bloque')
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i),
          y = p.getY(i),
          z = p.getZ(i);
        const f =
          1 +
          (dark ? 0.065 : 0.026) * Math.sin(11 * x + 4 * z) * Math.cos(9 * y + 3 * z) +
          0.011 * Math.sin(52 * x + 43 * y + 32 * z);
        p.setXYZ(i, x * f, y * f * (dark ? 0.71 : 1), z * f * (dark ? 0.72 : 1));
      }
    g.computeVertexNormals();
    if (dark) mat.roughness = 0.54;
    add(g, mat).rotation.z = 0.22;
  } else if (type === 'Globo') {
    const latex = smooth('#9b6e69');
    lathe(
      [
        [0, -1.23],
        [0.1, -1.23],
        [0.065, -1.16],
        [0.09, -1.1],
        [0.06, -1.05],
        [0.16, -0.84],
        [0.46, -0.55],
        [0.68, -0.21],
        [0.76, 0.11],
        [0.73, 0.42],
        [0.6, 0.68],
        [0.34, 0.9],
        [0, 0.97],
      ],
      latex,
    );
  } else if (['Hojas secas', 'Material vegetal', 'Escamas'].includes(type)) {
    const flakes = type === 'Escamas';
    const palette = (
      flakes ? ['#ded9d1', '#f5eee4', '#fffdfa'] : ['#647037', '#8b753a', '#525b2b', '#a7955a']
    ).map(chalk);
    const count = type === 'Hojas secas' ? 22 : 240;
    for (let i = 0; i < count; i++) {
      const a = i * 2.4,
        r = Math.sqrt(random()),
        s = (count < 30 ? 0.36 : 0.14) * (0.45 + random());
      const g = new T.OctahedronGeometry(1, 1);
      const pos = g.attributes.position;
      for (let j = 0; j < pos.count; j++) {
        const x = pos.getX(j),
          z = pos.getZ(j);
        pos.setY(j, pos.getY(j) * 0.11 + 0.28 * x * x + 0.16 * Math.sin(z * 4 + x));
      }
      g.computeVertexNormals();
      const leaf = add(
        g,
        palette[i % palette.length],
        r * Math.cos(a),
        0.35 * (1 - r * r) + random() * 0.08,
        r * Math.sin(a),
      );
      leaf.scale.set(s, s, s * (flakes ? 0.78 : 0.44));
      leaf.rotation.set(random() - 0.5, a, random() - 0.5);
    }
  } else if (['Lata', 'Envase', 'Tubo', 'Botella de gas', 'Cartucho'].includes(type)) {
    const metal = smooth('#adb3b5');
    metal.metalness = 0.83;
    const tube = type === 'Tubo',
      small = type === 'Cartucho',
      gas = type === 'Botella de gas';
    const r = small ? 0.32 : gas ? 0.47 : 0.6;
    if (tube) {
      add(new T.CylinderGeometry(0.49, 0.29, 1.63, 48), chalk('#e5d9bb')).scale.z = 0.53;
      add(new T.BoxGeometry(1.03, 0.13, 0.09), metal, 0, 0.84);
      add(new T.CylinderGeometry(0.19, 0.19, 0.3, 28), smooth('#393832'), 0, -0.96);
    } else {
      const neck = small || gas ? 0.14 : r * 0.9;
      lathe(
        [
          [0, -1],
          [r * 0.83, -1],
          [r * 0.84, -0.94],
          [r, -0.84],
          [r, 0.58],
          [r * 0.96, 0.67],
          [neck, 0.86],
          [neck, 0.95],
          [neck * 1.04, 0.98],
          [neck, 1],
          [0, 1],
        ],
        metal,
      );
      if (gas || type === 'Envase')
        add(new T.CylinderGeometry(0.185, 0.185, 0.16, 32), smooth('#4c5556'), 0, 1.07);
      if (type === 'Lata') {
        const ring = add(new T.TorusGeometry(0.117, 0.028, 10, 36), metal, 0, 1.028, 0.07);
        ring.rotation.x = Math.PI / 2;
        ring.scale.y = 1.5;
      }
    }
  } else if (type === 'Copa' || type === 'Brebaje') {
    const cup = type === 'Brebaje';
    const glass = new T.MeshPhysicalMaterial({
      color: '#d2e1df',
      transparent: true,
      opacity: 0.27,
      roughness: 0.08,
      side: T.DoubleSide,
    });
    lathe(
      cup
        ? [
            [0, -0.6],
            [0.48, -0.6],
            [0.71, 0.56],
            [0.67, 0.56],
            [0.46, -0.54],
            [0, -0.54],
          ]
        : [
            [0, -1],
            [0.49, -1],
            [0.49, -0.96],
            [0.08, -0.9],
            [0.036, -0.76],
            [0.036, -0.24],
            [0.31, -0.15],
            [0.56, 0.04],
            [0.62, 0.35],
            [0.55, 0.97],
            [0.53, 0.97],
            [0.59, 0.34],
            [0.54, 0.06],
            [0.28, -0.11],
            [0, -0.22],
          ],
      glass,
    );
    lathe(
      cup
        ? [
            [0, -0.54],
            [0.46, -0.54],
            [0.62, 0.35],
            [0, 0.35],
          ]
        : [
            [0, -0.21],
            [0.28, -0.1],
            [0.54, 0.07],
            [0.59, 0.35],
            [0, 0.35],
          ],
      smooth(cup ? '#4b2b14' : '#792332'),
    );
  } else if (type === 'Cápsula') {
    add(new T.CapsuleGeometry(0.46, 1.35, 16, 40), smooth('#eee6cd'));
    lathe(
      [
        [0, 0],
        [0.48, 0],
        [0.48, 0.67],
        [0.46, 0.82],
        [0.36, 0.98],
        [0.2, 1.09],
        [0, 1.14],
      ],
      smooth(
        slug === 'anfetamina'
          ? '#174489'
          : slug === 'oxicodona'
            ? '#e4ad43'
            : ['#5694a8', '#a85a48', '#748b53', '#be923e'][slug.length % 4],
      ),
    );
    const seam = new T.TorusGeometry(0.466, 0.013, 8, 64);
    add(seam, smooth('#b3aa99'), 0, -0.035).rotation.x = Math.PI / 2;
    root.rotation.z = -0.62;
  } else if (type === 'Parche' || type === 'Papel secante') {
    const paper = type === 'Papel secante';
    const n = paper ? 4 : 1;
    const mats = ['#b5bdcc', '#83a9bf', '#b1aece', '#90b1a2'].map((tone, i) => {
      const m = chalk('#ffffff');
      m.map = printMap(256, 256, (g) => {
        g.fillStyle = tone;
        g.fillRect(0, 0, 256, 256);
        g.translate(128, 128);
        for (let j = 0; j < 20; j++) {
          g.rotate(Math.PI / 10);
          g.strokeStyle = j % 2 ? '#314664' : '#fff0c5';
          g.lineWidth = 3;
          g.beginPath();
          g.ellipse(0, -52, 17 + i * 4, 63, 0.15 * i, 0, Math.PI * 2);
          g.stroke();
        }
        for (let k = 0; k < 4000; k++) {
          g.fillStyle = random() > 0.5 ? '#fffee330' : '#22161028';
          g.fillRect(random() * 256 - 128, random() * 256 - 128, 1, 2);
        }
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.fillStyle = '#efeadd';
        for (let j = 0; j < 256; j += 14) {
          g.fillRect(j, 0, 6, 5);
          g.fillRect(0, j, 5, 6);
          g.fillRect(251, j, 5, 6);
          g.fillRect(j, 251, 6, 5);
        }
      });
      return m;
    });
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++)
        add(
          new RoundedBoxGeometry(1.98 / n, 1.98 / n, 0.045, 4, 0.02),
          paper ? mats[(i + j) % 4] : chalk('#e1c19c'),
          ((i - (n - 1) / 2) * 2) / n,
          ((j - (n - 1) / 2) * 2) / n,
        );
    if (!paper) add(new T.BoxGeometry(1.57, 1.57, 0.026), chalk('#eed9ba'), 0, 0, 0.03);
    root.rotation.z = 0.19;
  } else if (['Polvo', 'Polvo vegetal', 'Grumos'].includes(type)) {
    const mat = chalk(
      slug === 'heroina'
        ? '#c29872'
        : type === 'Polvo'
          ? slug === 'dmt'
            ? '#dfce9b'
            : '#eeeae1'
          : '#879453',
    );
    // La misma función de altura sitúa todos los granos sobre el relieve.
    const phase = random() * 6;
    function surface(r: number, a: number) {
      const warp = 1 + 0.088 * Math.cos(5 * a + phase) + 0.057 * Math.sin(9 * a) + 0.035 * Math.cos(15 * a);
      const x = r * Math.cos(a) * warp,
        z = r * Math.sin(a) * warp * 0.79;
      const h = Math.max(0, 1 - r * r) ** 2;
      const y =
        h *
        (0.51 +
          0.105 * Math.sin(7 * x + z * 4 + phase) +
          0.072 * Math.sin(z * 12) +
          0.037 * Math.cos(31 * x + z * 21) +
          0.018 * Math.cos(62 * x - 39 * z));
      return new T.Vector3(x, y - 0.2, z);
    }
    const mound = new T.SphereGeometry(1, 150, 84);
    const pos = mound.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const point = surface(Math.hypot(pos.getX(i), pos.getZ(i)), Math.atan2(pos.getZ(i), pos.getX(i)));
      if (pos.getY(i) <= 0) point.y = -0.202;
      else point.y += 0.018 * random();
      pos.setXYZ(i, point.x, point.y, point.z);
    }
    mound.computeVertexNormals();
    add(mound, mat);
    const grains = new T.InstancedMesh(new T.IcosahedronGeometry(1), mat, 6800);
    const tmp = new T.Object3D();
    for (let i = 0; i < grains.count; i++) {
      const a = random() * Math.PI * 2,
        r = random() ** 0.59 * (i % 9 ? 1 : 1.26);
      const size = (0.003 + random() * 0.007 + random() ** 16 * 0.027) * (type === 'Grumos' ? 2.1 : 1);
      tmp.position.copy(surface(r, a));
      tmp.position.y += size * 0.53;
      tmp.rotation.set(random() * 3, random() * 3, a);
      tmp.scale.set(size * (0.6 + random()), size * 0.78, size);
      tmp.updateMatrix();
      grains.setMatrixAt(i, tmp.matrix);
      grains.setColorAt(i, new T.Color().setScalar(0.74 + 0.26 * random()));
    }
    root.add(grains);
  } else if (
    ['Cristales', 'Fragmentos', 'Roca', 'Gránulos', 'Cogollo', 'Granos de café', 'Rodajas secas'].includes(
      type,
    )
  ) {
    const dried = type === 'Rodajas secas',
      rock = type === 'Roca',
      granules = type === 'Gránulos';
    const bean = type === 'Granos de café',
      bud = type === 'Cogollo',
      crystal = type === 'Cristales';
    const mat = crystal
      ? smooth(slug === 'dmt' ? '#edcf83' : '#c6d9e3')
      : chalk(dried ? '#84663b' : bean ? '#774328' : bud ? '#556733' : '#e3cf9d');
    if (crystal) {
      mat.transparent = true;
      mat.opacity = 0.61;
      mat.side = T.DoubleSide;
      mat.depthWrite = false;
      mat.roughness = 0.19;
      mat.flatShading = true;
    }
    for (let i = 0; i < (rock ? 1 : granules ? 100 : bean || dried ? 3 : bud ? 135 : crystal ? 48 : 6); i++) {
      const a = i * 2.4,
        r = bean || dried ? 0.64 : random() * (crystal ? 0.62 : 0.72);
      const g = crystal
        ? new T.CylinderGeometry(0.6 + random() * 0.36, 0.84, 2, 5, 1)
        : new T.IcosahedronGeometry(1, bean ? 5 : bud ? 4 : rock ? 8 : 3);
      const p = g.attributes.position;
      for (let j = 0; j < p.count; j++) {
        const x = p.getX(j),
          y = p.getY(j),
          z = p.getZ(j);
        const k = bean ? 1 : 1 + (bud || rock ? 0.21 : 0.105) * Math.sin(x * 14 + y * 7) * Math.sin(z * 11);
        if (crystal) {
          p.setXYZ(j, x + 0.13 * z, y + 0.19 * Math.sin(x * 3 + i) + 0.18 * z, z + 0.08 * x);
          continue;
        }
        p.setXYZ(
          j,
          x * k,
          y * k,
          z * k - (bean && z > 0 ? 0.36 * Math.exp(-180 * (x + 0.08 * Math.sin(4 * y)) ** 2) : 0),
        );
      }
      g.computeVertexNormals();
      const detail = bud || bean || dried ? mat.clone() : mat;
      if (detail !== mat) detail.color.offsetHSL((random() - 0.5) * 0.045, 0, (random() - 0.5) * 0.16);
      const mesh = add(g, detail, r * Math.cos(a), r * Math.sin(a), bean ? 0 : random() * 0.55);
      mesh.scale.set(
        ...((dried
          ? [0.5, 0.49, 0.11]
          : granules
            ? [0.11, 0.095, 0.08]
            : bean
              ? [0.36, 0.54, 0.27]
              : bud
                ? [0.21, 0.29, 0.2]
                : crystal
                  ? [0.16, 0.56, 0.14]
                  : [0.34, 0.31, 0.29]) as [number, number, number]),
      );
      mesh.rotation.set(random() * 0.8, random() * 0.5, crystal ? random() * 3 : a);
      if (crystal) {
        const scale = 0.1 + 0.96 * random() ** 3;
        mesh.scale.multiplyScalar(scale);
        mesh.scale.x *= 0.52 + 0.55 * random();
        mesh.position.z = 0.2 * (1 - r) + scale * 0.16;
        mesh.rotation.x = random() * 0.48;
      }
    }
    if (bud) {
      const fibre = chalk('#bf7c36');
      for (let i = 0; i < 110; i++) {
        const a = i * 2.4,
          r = random() * 0.71,
          x = r * Math.cos(a),
          y = r * Math.sin(a);
        const curve = new T.QuadraticBezierCurve3(
          new T.Vector3(x, y, 0.6),
          new T.Vector3(x + 0.09 * Math.sin(a), y + 0.09, 0.75),
          new T.Vector3(x + 0.13 * Math.cos(a), y + 0.125 * Math.sin(a), 0.69),
        );
        add(new T.TubeGeometry(curve, 6, 0.007, 4, false), fibre);
      }
      root.scale.x = 0.69;
    }
  } else if (type === 'Setas' || type === 'Setas secas') {
    const dry = type === 'Setas secas';
    for (const x of [-0.47, 0.47]) {
      const s = x < 0 ? 0.76 : 1,
        bend = dry ? 0.19 : 0.075;
      const stem = new T.CatmullRomCurve3(
        Array.from(
          { length: 9 },
          (_, i) =>
            new T.Vector3(
              x + bend * Math.sin(i * 0.785),
              -0.85 + (s * 1.18 * i) / 8,
              0.066 * Math.sin(i * 0.76),
            ),
        ),
      );
      add(new T.TubeGeometry(stem, 48, s * (dry ? 0.058 : 0.094), 16), chalk(dry ? '#bc9e6d' : '#e6d9b6'));
      const cap = lathe(
        [
          [0, -0.045],
          [0.29, -0.026],
          [0.42, -0.01],
          [0.49, 0.018],
          [0.46, 0.1],
          [0.36, 0.27],
          [0.23, 0.37],
          [0.12, 0.42],
          [0, 0.44],
        ],
        chalk(dry ? '#765331' : '#b58449'),
        x,
        -0.85 + s * 1.18,
      );
      const pos = cap.geometry.attributes.position;
      for (let j = 0; j < pos.count; j++) {
        const a = Math.atan2(pos.getX(j), pos.getZ(j));
        pos.setY(
          j,
          pos.getY(j) + (dry ? 0.06 : 0.019) * Math.sin(7 * a) * Math.hypot(pos.getX(j), pos.getZ(j)) * 2,
        );
      }
      cap.geometry.computeVertexNormals();
      cap.rotation.z = x * 0.4;
      cap.scale.set(s * (dry ? 0.7 : 1), s * (dry ? 0.55 : 1), s * (dry ? 0.7 : 1));
    }
  } else if (type === 'Cactus') {
    const mat = chalk('#689477');
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5;
      const lobe = add(new T.SphereGeometry(1, 32, 24), mat, 0.5 * Math.sin(a), 0, 0.5 * Math.cos(a));
      lobe.scale.set(0.31, 0.67, 0.54);
      lobe.rotation.y = a;
    }
  } else {
    const amp = type === 'Ampolla',
      vial = type === 'Vial',
      drop = ['Gotas', 'Aceite', 'Líquido'].includes(type);
    const tall = type === 'Botella' || type === 'Frasco alto';
    const r = amp ? 0.234 : vial ? 0.49 : tall ? 0.427 : drop ? 0.46 : type === 'Frasco ancho' ? 0.86 : 0.63;
    const neck = vial ? 0.34 : amp ? 0.1 : tall ? 0.19 : r * 0.59;
    const shoulder = amp ? 0.18 : tall ? 0.27 : 0.49;
    const glass = new T.MeshPhysicalMaterial({
      color: amp || vial ? '#dceae9' : slug === 'alcohol' ? '#524a1d' : '#773b16',
      roughness: 0.14,
      clearcoat: 1,
      transparent: true,
      opacity: amp || vial ? 0.36 : 0.9,
      side: T.DoubleSide,
    });
    lathe(
      [
        [0, -1],
        [r * 0.84, -1],
        [r * 0.96, -0.98],
        [r, -0.92],
        [r, shoulder],
        [r * 0.96, shoulder + 0.07],
        [r * 0.86, shoulder + 0.12],
        [neck + 0.035, shoulder + 0.18],
        [neck, shoulder + 0.23],
        [neck, 0.93],
        [0, 0.93],
      ],
      glass,
    );
    if (amp || vial) {
      const water = smooth('#bbd2d2');
      water.transparent = true;
      water.opacity = 0.54;
      lathe(
        [
          [0, -0.93],
          [r * 0.88, -0.93],
          [r * 0.91, -0.16],
          [0, -0.18],
        ],
        water,
      );
    }
    if (amp) {
      lathe(
        [
          [0, 0.92],
          [neck, 0.92],
          [0.13, 1.14],
          [0.1, 1.29],
          [0, 1.32],
        ],
        glass,
      );
      add(new T.CylinderGeometry(0.104, 0.104, 0.038, 48), smooth('#507983'), 0, 0.68);
    } else {
      const lid = smooth(vial ? '#97a7b3' : type === 'Jarabe' ? '#eceee3' : '#292925');
      lid.metalness = vial ? 0.72 : 0.1;
      const cr = neck * 1.21;
      add(new T.CylinderGeometry(cr, cr, 0.245, 64), lid, 0, 0.948);
      add(new T.CylinderGeometry(cr, cr, 0.059, 64), lid, 0, 0.785);
      const rib = new T.BoxGeometry(0.012, 0.19, 0.015);
      for (let j = 0; j < 52; j++) {
        const a = (j * Math.PI) / 26;
        add(rib, lid, Math.sin(a) * cr, 0.948, Math.cos(a) * cr).rotation.y = a;
      }
      if (drop)
        lathe(
          [
            [0, 1],
            [0.13, 1.04],
            [0.104, 1.38],
            [0.08, 1.42],
            [0, 1.45],
          ],
          smooth('#373836'),
        );
      if (vial)
        add(
          new T.CylinderGeometry(cr * 0.67, cr * 0.67, 0.02, 36),
          smooth(slug === 'ketamina' ? '#ca202c' : '#576067'),
          0,
          1.075,
        );
      const label = paperLabel(slug, type);
      add(new T.CylinderGeometry(r + 0.005, r + 0.005, 0.88, 96, 1, true), label, 0, -0.24).rotation.y =
        Math.PI - 0.35;
    }
  }
  root.traverse((obj) => {
    if (obj instanceof T.Mesh) {
      obj.castShadow = Array.isArray(obj.material) || !obj.material.transparent;
      obj.receiveShadow = true;
    }
  });
  const box = new T.Box3().setFromObject(root);
  root.position.sub(box.getCenter(new T.Vector3()));
  const normalized = new T.Group();
  normalized.add(root);
  normalized.scale.setScalar(2.1 / box.getSize(new T.Vector3()).length());
  return normalized;
}
