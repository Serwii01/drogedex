import * as T from 'three';
import { designs } from '../data/presentaciones';

// Coordenadas del dibujo de la cara en un cuadrado de 200 × 200.
function die(name: string) {
  const c = document.createElement('canvas');
  c.width = c.height = 768;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.scale(3.84, 3.84);
  g.fillStyle = g.strokeStyle = 'white';
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.filter = 'blur(3px)';
  function line(path: string, width = 4) {
    g.lineWidth = width;
    g.stroke(new Path2D(path));
  }
  function oval(x: number, y: number, w: number, h: number, angle = 0) {
    g.beginPath();
    g.ellipse(x, y, w, h, angle, 0, Math.PI * 2);
    g.fill();
  }
  function text(value: string, y: number, size: number, width: number) {
    g.font = '900 ' + size + 'px Arial';
    g.textAlign = 'center';
    g.fillText(value, 100, y, width);
  }
  function star(y: number, r: number) {
    const p = new Path2D();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5,
        d = i % 2 ? r * 0.41 : r;
      p.lineTo(100 + Math.sin(a) * d, y - Math.cos(a) * d);
    }
    p.closePath();
    g.lineWidth = 4;
    g.stroke(p);
  }
  if (name === 'Calavera') {
    star(48, 26);
    for (const mirror of [false, true]) {
      g.save();
      if (mirror) {
        g.translate(200, 0);
        g.scale(-1, 1);
      }
      line('M42 77 Q56 67 83 82', 5);
      oval(66, 98, 19, 13, 0.24);
      line('M40 107 Q45 119 62 122 M91 118 L96 111', 6);
      line('M70 153 Q84 159 100 158', 3);
      for (let x = 76; x <= 100; x += 8) line('M' + x + ' 149 v15', 2);
      g.restore();
    }
  } else if (name === 'Piña') {
    g.save();
    g.beginPath();
    g.ellipse(100, 127, 51, 59, 0, 0, Math.PI * 2);
    g.clip();
    for (let j = -90; j < 140; j += 19) {
      line('M35 ' + (j + 59) + ' l130 100 M165 ' + (j + 59) + ' l-130 100', 2.4);
    }
    g.restore();
    line('M100 60 L100 24 M95 60 L73 37 M105 60 L127 37 M87 61 L62 52 M113 61 L138 52', 4);
  } else if (name === 'Azul') {
    text('INSTA', 82, 42, 146);
    text('GRAM', 149, 43, 142);
    line('M12 100 H188', 4);
  } else if (name === 'Violeta') {
    text('xtc', 125, 89, 159);
  } else if (name === 'Felino') {
    line('M66 21 L70 42 M85 15 L87 38 M100 13 V37 M115 15 L113 38 M134 21 L130 42');
    for (let i = 0; i < 2; i++) {
      g.save();
      if (i) {
        g.translate(200, 0);
        g.scale(-1, 1);
      }
      line(
        'M30 61 Q63 49 81 83 Q49 84 30 61 Z M96 121 L58 156 M39 140 L23 150 M33 125 L17 131 M39 154 L31 163',
        6,
      );
      g.restore();
    }
    line('M83 100 H117 L100 118 Z', 5);
  } else if (name === 'Espiral') {
    for (let j = 0; j < 7; j++) {
      g.save();
      g.translate(100, 100);
      g.rotate((j * Math.PI * 2) / 7);
      line('M0 10 C-38 28 -12 66 8 69 Q-13 48 7 28', 6);
      g.restore();
    }
  } else if (name === 'Estrella') star(100, 63);
  else if (name === 'Luna') g.fill(new Path2D('M121 39 C20 36 20 164 121 161 Q52 100 121 39'));
  else if (name === 'Onda') line('M39 85 C74 44 128 117 161 78 M39 120 C74 79 128 152 161 113', 10);
  else if (name === 'Flor')
    for (let j = 0; j < 6; j++) {
      const a = (j * Math.PI) / 3;
      oval(100 + 32 * Math.sin(a), 100 + 32 * Math.cos(a), 13, 23, -a);
    }
  else if (name === 'Rombo') line('M100 68 L134 112 L100 148 L66 112 Z', 6);
  else if (name === '2c-b')
    g.fill(
      new Path2D(
        'M100 153 C80 132 34 107 42 74 C49 44 82 44 100 66 C118 44 151 44 158 74 C166 107 120 132 100 153 Z',
      ),
    );
  else if (name === 'metadona') line('M16 100 H184 M100 16 V184', 5);
  else if (name === 'metilfenidato') {
    text('CG', 82, 39, 99);
    line('M16 100 H184', 5);
    text('202', 153, 39, 107);
  } else line('M16 100 H184', 5);
  const bytes = g.getImageData(0, 0, 768, 768).data;
  return (x: number, y: number) =>
    bytes[(Math.round(y * 3.84) * 768 + Math.round(x * 3.84)) * 4 + 3] / 255 || 0;
}

function silhouette(name: string) {
  const paths: Record<string, number[][]> = {
    Calavera: [
      [100, 5],
      [141, 12],
      [169, 32],
      [181, 63],
      [177, 93],
      [178, 112],
      [160, 127],
      [148, 135],
      [142, 163],
      [131, 185],
      [100, 192],
      [69, 185],
      [58, 163],
      [52, 135],
      [40, 127],
      [22, 112],
      [23, 93],
      [19, 63],
      [31, 32],
      [59, 12],
    ],
    Piña: [
      [100, 5],
      [122, 8],
      [130, 20],
      [147, 27],
      [151, 49],
      [138, 67],
      [156, 90],
      [160, 128],
      [150, 169],
      [131, 188],
      [100, 193],
      [69, 188],
      [50, 169],
      [40, 128],
      [44, 90],
      [62, 67],
      [49, 49],
      [53, 27],
      [70, 20],
      [78, 8],
    ],
  };
  if (paths[name]) {
    const curve = new T.CatmullRomCurve3(
      paths[name].map(([x, y]) => new T.Vector3(x - 100, y - 100, 0)),
      true,
    );
    return (t: number) => curve.getPointAt(t);
  }
  const rectangle = ['Violeta', 'Azul', 'Onda'].includes(name);
  const sides = name === 'Luna' ? 6 : name === 'Flor' ? 8 : name === 'Rombo' ? 3 : 0;
  return (t: number) => {
    const a = t * 2 * Math.PI,
      x = Math.sin(a),
      y = -Math.cos(a);
    const d = sides
      ? (86 * Math.cos(Math.PI / sides)) / Math.cos((a % ((2 * Math.PI) / sides)) - Math.PI / sides)
      : 92;
    const r = rectangle ? 90 / (x ** 10 + y ** 10) ** 0.1 : d;
    return new T.Vector3(x * r, y * r * (name === 'Violeta' ? 0.56 : 1), 0);
  };
}

// Las caras y el canto comparten vértices. El relieve participa en el sombreado y en la silueta.
export function tablet(index: number, random: () => number, slug: string) {
  const [name, color] =
    index < 0
      ? [slug, slug === 'metadona' ? '#ecc9c6' : slug === 'anfetamina' ? '#68aabb' : '#eee9db']
      : designs[index];
  const outline = silhouette(name),
    depth = die(name);
  const count = 384,
    rings = 116;
  const positions: number[] = [],
    uv: number[] = [],
    colors: number[] = [],
    indices: number[] = [];
  const thickness = index < 0 ? 0.19 : name === 'Calavera' ? 0.27 : 0.31;
  const edge = Array.from({ length: count }, (_, i) =>
    outline(i / count).multiplyScalar(1 + (random() - 0.5) * 0.005),
  );
  function ring(radius: number, z: number, front: boolean, wall = 0) {
    const base = positions.length / 3;
    for (let i = 0; i < count; i++) {
      const { x, y } = edge[i],
        a = (i * 2 * Math.PI) / count;
      const relief = front ? depth(100 + x * radius, 100 + y * radius) : 0;
      const rim = front ? Math.exp(-(((radius - 0.929) / 0.014) ** 2)) : 0;
      const nick = Math.pow(Math.max(0, Math.sin(31 * a) * Math.cos(11 * a)), 6);
      const wear = (random() - 0.5) * 0.003 * Math.min(1, radius * 2) + nick * Math.pow(radius, 22) * 0.023;
      const height = z - relief * 0.055 - rim * 0.011 - wear;
      positions.push(x * radius * 0.01, -y * radius * 0.01, height);
      uv.push(0.5 + x * radius * 0.005 + wall * 0.12, 0.5 - y * radius * 0.005 + wall * 0.21);
      const shade = 1 - relief * 0.35 - rim * 0.11 - nick * 0.09 * radius ** 20;
      colors.push(shade, shade, shade);
      if (base) {
        const j = (i + 1) % count;
        indices.push(base - count + i, base + j, base + i, base - count + i, base - count + j, base + j);
      }
    }
  }
  for (let i = 0; i <= rings; i++) {
    const r = (0.96 * i) / rings;
    ring(r, thickness + 0.025 * (1 - r * r), true);
  }
  for (let j = 1; j <= 6; j++) {
    const a = (j * Math.PI) / 12;
    ring(0.96 + 0.04 * Math.sin(a), thickness - 0.04 * (1 - Math.cos(a)), false);
  }
  for (let j = 1; j <= 16; j++) ring(1, (thickness - 0.04) * (1 - j / 8), false, j / 16);
  for (let j = 1; j <= 6; j++) {
    const a = (j * Math.PI) / 12;
    ring(0.96 + 0.04 * Math.cos(a), -thickness + 0.04 * (1 - Math.sin(a)), false, 1);
  }
  for (let i = 31; i >= 0; i--) ring((0.96 * i) / 32, -thickness - 0.016 * (1 - (i / 32) ** 2), false, 1);
  const mesh = new T.BufferGeometry();
  mesh.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  mesh.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  mesh.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  mesh.setIndex(indices);
  mesh.computeVertexNormals();
  const c = document.createElement('canvas');
  c.width = c.height = 768;
  const ctx = c.getContext('2d')!,
    pixels = ctx.createImageData(768, 768);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const value = 159 + random() * 96 - (random() < 0.055 ? random() * 96 : 0);
    pixels.data.set([value, value, value, 255], i);
  }
  ctx.putImageData(pixels, 0, 0);
  for (let i = 0; i < 6100; i++) {
    ctx.fillStyle = random() > 0.5 ? '#fff9e686' : '#31183546';
    ctx.beginPath();
    ctx.ellipse(random() * 768, random() * 768, random() * 2.9, random() * 1.7, random() * 6, 0, Math.PI * 2);
    ctx.fill();
  }
  const grain = new T.CanvasTexture(c);
  grain.wrapS = grain.wrapT = T.RepeatWrapping;
  const mat = new T.MeshStandardMaterial({
    color,
    map: grain,
    vertexColors: true,
    bumpMap: grain,
    bumpScale: 0.009,
    roughness: 0.6,
  });
  // Inclusiones claras y oscuras de la superficie prensada.
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      `
      #include <map_fragment>
      float powder = texture2D(map, vMapUv).r;
      diffuseColor.rgb = mix(diffuseColor.rgb,vec3(1.,.96,.89),smoothstep(.88,.995,powder)*.39);
      diffuseColor.rgb *= .55 + .52*smoothstep(.43,.75,powder);
    `,
    );
  };
  const obj = new T.Mesh(mesh, mat);
  obj.rotation.z = -0.12;
  return obj;
}
