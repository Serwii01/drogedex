import * as T from 'three';

export function printMap(width: number, height: number, paint: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  paint(c.getContext('2d')!);
  const texture = new T.CanvasTexture(c);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function sleeve(seal: boolean) {
  return printMap(2048, 512, (g) => {
    const red = '#c70622',
      yellow = '#ffde00';
    g.textAlign = 'center';
    g.fillStyle = seal ? red : yellow;
    g.fillRect(0, 0, 2048, 512);
    if (seal) {
      g.fillStyle = '#ffced19c';
      g.font = '23px Arial';
      for (let j = 0; j < 7; j++)
        for (let i = 0; i < 9; i++) {
          g.save();
          g.translate(i * 256 + (j % 2) * 110, 44 + j * 63);
          g.rotate(-0.43);
          g.fillText('SEALED FOR YOUR SAFETY', 0, 0, 242);
          g.restore();
        }
      for (let i = 0; i < 6; i++) {
        g.save();
        g.translate(1024 + ((i - 3) * 2048) / 6, 215);
        g.rotate(Math.PI / 4);
        g.fillStyle = 'white';
        g.fillRect(-116, -116, 232, 232);
        g.strokeStyle = red;
        g.lineWidth = 9;
        g.strokeRect(-109, -109, 218, 218);
        g.rotate(-Math.PI / 4);
        g.fillStyle = '#211f20';
        if (i % 2) {
          g.font = '900 203px Arial';
          g.fillText('!', 0, 72);
        } else {
          g.fill(
            new Path2D(
              'M0 50 C-91 35 -20 -10 -38 -48 Q-14 -39 -16 -12 Q13 -39 4 -82 Q42 -60 36 -15 L53 -34 Q80 41 0 50',
            ),
          );
          g.fillRect(-51, 59, 107, 9);
        }
        g.restore();
      }
      g.fillStyle = '#f8f2e7';
      g.fillRect(0, 416, 2048, 78);
      g.fillStyle = red;
      g.font = 'bold 46px Arial';
      for (let i = 0; i < 4; i++) g.fillText('LEATHER CLEANER  •', 256 + i * 512, 472, 483);
    } else {
      g.fillStyle = red;
      for (const x of [0, 1024, 2048]) {
        g.save();
        g.translate(x, 0);
        g.font = '1000 183px Arial Black, Arial';
        g.fillText('RUSH', 0, 317, 509);
        g.font = 'bold 33px Arial';
        g.fillText('LEATHER CLEANER', 0, 360, 346);
        g.font = 'bold 28px Arial';
        g.fillText('®', 239, 196);
        for (const side of [-1, 1]) {
          g.save();
          g.translate(side * 190, side * 129 + 253);
          g.scale(side, side);
          g.fill(new Path2D('M-80 -44 L25 -44 L-1 -8 L73 -8 L-42 101 L-14 24 L-82 24 Z'));
          g.restore();
        }
        g.restore();
      }
      for (const x of [512, 1536]) {
        g.strokeStyle = red;
        g.lineWidth = 6;
        g.strokeRect(x - 171, 44, 342, 409);
        g.font = '900 38px Arial';
        g.fillText('CAUTION', x, 120);
        g.font = 'bold 26px Arial';
        g.fillText('HIGHLY FLAMMABLE', x, 194);
        g.fillText('KEEP AWAY FROM', x, 243);
        g.fillText('HEAT AND FLAME', x, 282);
        g.fillText('DO NOT DRINK', x, 385);
      }
    }
  });
}

// El perfil incluye base rehundida, hombro redondeado y lámina termorretráctil.
export function yellowBottle() {
  const group = new T.Group();
  const plastic = new T.MeshPhysicalMaterial({ color: '#ffde00', roughness: 0.29, clearcoat: 0.4 });
  function shell(points: number[][], material: T.Material) {
    const geometry = new T.LatheGeometry(
      points.map(([x, y]) => new T.Vector2(x, y)),
      128,
    );
    const obj = new T.Mesh(geometry, material);
    obj.rotation.y = Math.PI - 0.32;
    group.add(obj);
    return obj;
  }
  shell(
    [
      [0, -0.965],
      [0.35, -0.965],
      [0.42, -0.997],
      [0.46, -1],
      [0.49, -0.984],
      [0.507, -0.95],
      [0.51, -0.89],
      [0.51, 0.06],
      [0.499, 0.117],
      [0.473, 0.154],
      [0.394, 0.196],
      [0.349, 0.235],
      [0.332, 0.293],
      [0.332, 0.44],
      [0, 0.44],
    ],
    plastic,
  );
  const print = (seal: boolean) =>
    new T.MeshPhysicalMaterial({
      map: sleeve(seal),
      roughness: seal ? 0.36 : 0.32,
      clearcoat: seal ? 0.18 : 0.36,
    });
  shell(
    [
      [0.511, -0.905],
      [0.511, 0.062],
    ],
    print(false),
  );
  shell(
    [
      [0, 0.32],
      [0.399, 0.32],
      [0.448, 0.366],
      [0.461, 0.96],
      [0.463, 0.988],
      [0.43, 1],
      [0, 1],
    ],
    plastic,
  );
  const foil = shell(
    [
      [0.354, 0.265],
      [0.46, 0.332],
      [0.485, 0.411],
      [0.487, 0.477],
      [0.487, 0.548],
      [0.487, 0.623],
      [0.487, 0.699],
      [0.487, 0.773],
      [0.487, 0.842],
      [0.487, 0.92],
      [0.476, 0.978],
    ],
    print(true),
  );
  const pos = foil.geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const a = Math.atan2(pos.getX(i), pos.getZ(i)),
      y = pos.getY(i);
    const k =
      1 + 0.003 * Math.sin(52 * a) + 0.007 * Math.cos(21 * a + y * 4) + 0.003 * Math.sin(13 * a - y * 24);
    pos.setXYZ(i, pos.getX(i) * k, y, pos.getZ(i) * k);
  }
  foil.geometry.computeVertexNormals();
  group.rotation.z = -0.24;
  return group;
}

export function paperLabel(slug: string, type: string) {
  const film = printMap(1536, 384, (g) => {
    const ink = ['#35637a', '#8e5131', '#2e5650', '#55456c'][slug.length % 4];
    g.fillStyle = '#f1eee4';
    g.fillRect(0, 0, 1536, 384);
    g.fillStyle = ink;
    g.fillRect(0, 0, 1536, 43);
    g.fillRect(0, 323, 1536, 61);
    g.textAlign = 'center';
    g.font = 'bold 38px Arial';
    g.fillText(type.toUpperCase(), 768, 114);
    g.font = 'bold 74px Arial';
    g.fillText(slug.toUpperCase().replaceAll('-', ' '), 768, 209, 452);
    g.font = '25px monospace';
    g.fillText('MUESTRA  /  ILUSTRACIÓN', 768, 279, 410);
    for (let i = 0; i < 44; i++) g.fillRect(1150 + i * 6, 110, 1 + ((i * 7) % 5), 139);
    for (let i = 0; i < 7; i++) g.fillRect(115, 94 + i * 26, 298 - ((i * 13) % 81), 4);
  });
  return new T.MeshStandardMaterial({ map: film, roughness: 0.72 });
}
