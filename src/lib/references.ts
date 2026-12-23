import * as T from 'three';
import { printMap } from './packaging';

export function syrup() {
  const group = new T.Group();
  function turn(points: number[][], mat: T.Material) {
    const piece = new T.Mesh(
      new T.LatheGeometry(
        points.map(([r, y]) => new T.Vector2(r, y)),
        96,
      ),
      mat,
    );
    piece.rotation.y = Math.PI - 0.38;
    group.add(piece);
    return piece;
  }
  const body = new T.MeshPhysicalMaterial({
    color: '#fff5f5',
    transparent: true,
    opacity: 0.27,
    roughness: 0.36,
    clearcoat: 0.32,
    side: T.DoubleSide,
  });
  turn(
    [
      [0, -1.15],
      [0.34, -1.16],
      [0.41, -1.14],
      [0.445, -1.1],
      [0.46, -1.03],
      [0.46, 0.24],
      [0.45, 0.32],
      [0.42, 0.42],
      [0.36, 0.53],
      [0.263, 0.635],
      [0.235, 0.68],
      [0.235, 0.83],
      [0, 0.83],
    ],
    body,
  );
  const liquid = new T.MeshPhysicalMaterial({
    color: '#f60042',
    emissive: '#6d001a',
    roughness: 0.29,
    clearcoat: 0.6,
  });
  turn(
    [
      [0, -1.12],
      [0.36, -1.12],
      [0.41, -1.09],
      [0.436, -1.01],
      [0.436, 0.24],
      [0.426, 0.32],
      [0.4, 0.4],
      [0.357, 0.49],
      [0.33, 0.525],
      [0.31, 0.514],
      [0, 0.51],
    ],
    liquid,
  );
  const white = new T.MeshStandardMaterial({ color: '#f7f6f5', roughness: 0.51 });
  turn(
    [
      [0, 0.731],
      [0.277, 0.731],
      [0.291, 0.75],
      [0.291, 0.796],
      [0.28, 0.802],
      [0.295, 0.812],
      [0.295, 1.18],
      [0.291, 1.204],
      [0.268, 1.218],
      [0, 1.218],
    ],
    white,
  );
  const rib = new T.InstancedMesh(new T.BoxGeometry(0.008, 0.33, 0.007), white, 112);
  for (let i = 0; i < 112; i++) {
    const a = (2 * Math.PI * i) / 112;
    rib.setMatrixAt(
      i,
      new T.Matrix4().makeRotationY(a).setPosition(0.296 * Math.sin(a), 1, 0.296 * Math.cos(a)),
    );
  }
  group.add(rib);
  const print = printMap(1536, 512, (g) => {
    g.fillStyle = '#efa5b7';
    g.fillRect(0, 0, 1536, 512);
    g.fillStyle = '#391527';
    g.textAlign = 'center';
    g.font = 'bold 72px Arial';
    g.fillText('Toseína', 768, 91);
    g.font = 'bold 38px Arial';
    g.fillText('Solución oral', 768, 148);
    g.font = '28px Arial';
    g.fillText('Codeína fosfato', 768, 192);
    g.fillStyle = '#be2255';
    g.fillRect(555, 210, 426, 32);
    g.fillStyle = 'white';
    g.font = 'bold 19px Arial';
    g.fillText('ILUSTRACIÓN', 768, 234);
    g.fillStyle = '#48202c';
    g.font = 'bold 21px Arial';
    g.fillText('MEDICAMENTO', 768, 282);
    for (let i = 0; i < 9; i++)
      for (let j = 0; j < 21; j++) g.fillRect(549 + j * 21, 301 + i * 13, 12 + ((j * 19 + i) % 8), 4);
    g.font = '20px Arial';
    g.fillText('DROGEDEX    /    ARCHIVO 3D', 768, 470);
    for (let i = 0; i < 53; i++) g.fillRect(230 + i * 5, 85, 1 + (i % 3), 305);
    for (let j = 0; j < 16; j++) g.fillRect(1115, 65 + j * 23, 324 - ((j * 17) % 110), 6);
  });
  turn(
    [
      [0.463, -0.812],
      [0.463, 0.133],
    ],
    new T.MeshStandardMaterial({ map: print, roughness: 0.61 }),
  );
  const seal = new T.MeshBasicMaterial({ color: '#4c9990' });
  for (const [w, h, y] of [
    [0.009, 0.35, 0.994],
    [0.154, 0.009, 1.112],
    [0.092, 0.007, 0.982],
  ]) {
    const strip = new T.Mesh(new T.BoxGeometry(w, h, 0.004), seal);
    strip.position.set(-0.07, y, 0.295);
    strip.rotation.y = -0.23;
    group.add(strip);
  }
  return group;
}

// Una sola ilustración continua sobre un pliego de 25 cuadros.
export function blotter(name: string, random: () => number) {
  const front = printMap(1024, 1024, (g) => {
    g.scale(2, 2);
    function path(d: string, tone: string, stroke = 0) {
      const shape = new Path2D(d);
      if (stroke) {
        g.strokeStyle = tone;
        g.lineWidth = stroke;
        g.stroke(shape);
      } else {
        g.fillStyle = tone;
        g.fill(shape);
      }
    }
    const ink = '#9a3626',
      black = '#30222a';
    g.fillStyle = name === 'Sol' ? '#f4a54b' : name === 'Ojo' ? '#e1aea2' : '#f6c350';
    g.fillRect(0, 0, 512, 512);
    if (name === 'Sol') {
      g.save();
      g.translate(256, 256);
      for (let j = 0; j < 18; j++) {
        g.rotate(Math.PI / 9);
        path(j % 2 ? 'M-28 -135 Q-40 -174 5 -237 Q-3 -191 24 -138 Z' : 'M-30 -130 L0 -241 L30 -130 Z', ink);
        path('M-7 -151 L1 -207 L8 -151Z', '#ef9f4e');
      }
      g.strokeStyle = ink;
      g.lineWidth = 16;
      g.beginPath();
      g.arc(0, 0, 143, 0, Math.PI * 2);
      g.stroke();
      g.restore();
      for (let i = 0; i < 2; i++) {
        g.save();
        if (i) {
          g.translate(512, 0);
          g.scale(-1, 1);
        }
        path('M149 199 Q190 134 238 188 L242 242 Q208 200 149 199Z', ink);
        path('M150 228 Q188 187 230 230 Q187 269 150 228Z', ink);
        g.fillStyle = '#f8b75b';
        g.beginPath();
        g.arc(187, 221, 6, 0, Math.PI * 2);
        g.fill();
        path('M154 278 Q168 305 201 285', ink, 5);
        g.restore();
      }
      path('M246 200 L219 278 Q246 299 278 274 L264 251 L260 272 L240 271Z', ink);
      path('M191 304 Q250 336 319 302 Q263 383 191 304Z', ink);
      path('M223 315 Q260 328 289 314', '#f5a952', 5);
    } else if (name === 'Ojo') {
      path('M256 28 L487 455 L25 455 Z', black);
      const sand = '#e1aea2';
      path('M102 327 Q222 175 393 294 Q295 414 102 327Z', sand, 10);
      g.fillStyle = sand;
      g.beginPath();
      g.arc(249, 299, 48, 0, 2 * Math.PI);
      g.fill();
      path(
        'M164 252 Q270 168 379 253 M340 341 C304 432 153 440 165 390 Q181 348 212 387 M375 318 L365 414',
        sand,
        10,
      );
    } else {
      path('M15 15 H497 V497 H15Z', '#28508c');
      path('M247 15 H497 V342Z', '#b33e34');
      path('M15 306 L143 184 L207 232 L305 57 L497 318 V497 H15Z', '#659243');
      path('M229 193 L305 57 L381 163 L324 132 L319 181 L292 134Z', '#fff8ec');
      g.fillStyle = '#fbd569';
      g.beginPath();
      g.arc(102, 95, 51, 0, 2 * Math.PI);
      g.fill();
      g.fillStyle = '#28508c';
      g.beginPath();
      g.arc(126, 79, 49, 0, 2 * Math.PI);
      g.fill();
      for (const x of [136, 369]) {
        g.beginPath();
        g.arc(x, 338, 73, 0, 2 * Math.PI);
        g.strokeStyle = black;
        g.lineWidth = 9;
        g.stroke();
        for (let i = 0; i < 18; i++) {
          const a = (i * Math.PI) / 9;
          path('M' + x + ' 338 l' + Math.cos(a) * 70 + ' ' + Math.sin(a) * 70, black, 1.5);
        }
      }
      path(
        'M136 338 L210 235 L255 338 Z M255 338 L330 235 H210 M369 338 L315 193 H351 M209 235 L195 208 H167 H216',
        black,
        9,
      );
      g.textAlign = 'center';
      g.font = 'italic bold 73px Georgia';
      g.fillStyle = '#932b2d';
      g.fillText('1943', 256, 480);
    }
    for (let i = 0; i < 75000; i++) {
      g.fillStyle = random() > 0.5 ? '#40251224' : '#ffffff35';
      g.fillRect(random() * 512, random() * 512, random() * 1.7, 0.76);
    }
    g.lineWidth = 1.6;
    g.setLineDash([6, 7]);
    g.strokeStyle = '#f8eacaad';
    for (let j = 1; j < 5; j++) {
      g.beginPath();
      g.moveTo(j * 102.4, 0);
      g.lineTo(j * 102.4, 512);
      g.moveTo(0, j * 102.4);
      g.lineTo(512, j * 102.4);
      g.stroke();
    }
  });
  const group = new T.Group();
  const mat = new T.MeshStandardMaterial({ map: front, roughness: 0.95, bumpMap: front, bumpScale: 0.0018 });
  const paper = new T.MeshStandardMaterial({ color: '#ebdfca', roughness: 1 });
  for (let x = 0; x < 5; x++)
    for (let y = 0; y < 5; y++) {
      const geo = new T.BoxGeometry(0.399, 0.399, 0.017);
      const uv = geo.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (x + uv.getX(i)) / 5, (y + uv.getY(i)) / 5);
      const tile = new T.Mesh(geo, [paper, paper, paper, paper, mat, paper]);
      tile.position.set((x - 2) * 0.4, (y - 2) * 0.4, 0.008 * (x - 2) ** 2);
      tile.rotation.y = -(x - 2) * 0.04;
      group.add(tile);
    }
  const edges = new T.InstancedMesh(new T.BoxGeometry(0.025, 0.013, 0.012), paper, 128);
  for (let j = 0; j < 128; j++) {
    const angle = (Math.floor(j / 32) * Math.PI) / 2,
      offset = ((j % 32) - 15.5) / 16;
    const m = new T.Matrix4().makeRotationZ(angle);
    const p = new T.Vector3(offset, 1, 0).applyMatrix4(m);
    p.z = 0.05 * p.x * p.x;
    edges.setMatrixAt(j, m.setPosition(p));
  }
  group.add(edges);
  group.rotation.z = 0.075;
  return group;
}
