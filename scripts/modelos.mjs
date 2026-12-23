// Descarga manual desde PubChem PUG REST. El build solo lee el JSON local.
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const names = new Set(
  ['a', 'b'].flatMap((letter) =>
    [...readFileSync(`src/data/substances-${letter}.ts`, 'utf8').matchAll(/pubchem: '([^']+)'/g)].map(
      (m) => m[1],
    ),
  ),
);
const models = {};
for (const name of names) {
  try {
    const url =
      'https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/' +
      encodeURIComponent(name) +
      '/JSON?record_type=3d';
    const [c] = JSON.parse(
      execFileSync('curl', ['-fsSL', '--retry', '2', '--max-time', '20', url]),
    ).PC_Compounds;
    const {
      aid,
      conformers: [{ x, y, z }],
    } = c.coords[0];
    const atoms = aid.map((id, i) => [c.atoms.element[c.atoms.aid.indexOf(id)], x[i], y[i], z[i]]);
    const bonds = c.bonds.order.map((order, i) => [
      aid.indexOf(c.bonds.aid1[i]),
      aid.indexOf(c.bonds.aid2[i]),
      order,
    ]);
    if (!atoms.every((a) => a.every(Number.isFinite)) || bonds.flat().includes(-1))
      throw Error('Coordenadas incompletas');
    models[name] = { cid: c.id.id.cid, atoms, bonds };
    console.log(name, c.id.id.cid, atoms.length);
  } catch (e) {
    console.error(name, e.message);
    process.exitCode = 1;
  }
  await new Promise((resolve) => setTimeout(resolve, 300));
}
if (!process.exitCode) writeFileSync('src/data/modelos.json', JSON.stringify(models) + '\n');
