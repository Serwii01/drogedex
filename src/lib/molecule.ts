import { physical } from './physical';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { variants as catalog } from '../data/presentaciones';
import * as T from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

class MoleculeView extends HTMLElement {
  connectedCallback() {
    const figure = this.querySelector('figure')!;
    const dialog = this.querySelector('dialog')!;
    const canvas = this.querySelector('canvas')!;
    const img = this.querySelector('img')!;
    const button = (key: string) => this.querySelector<HTMLButtonElement>('[data-' + key + ']')!;
    const open = button('open');
    open.hidden = false;
    open.onclick = () => {
      if (dialog.open) return dialog.close();
      this.style.minHeight = this.offsetHeight + 'px';
      dialog.append(figure);
      open.textContent = 'Cerrar';
      dialog.showModal();
      open.focus();
    };
    dialog.onclose = () => {
      this.prepend(figure);
      this.style.minHeight = '';
      open.textContent = 'Ampliar';
      open.focus({ preventScroll: true });
    };
    figure.onkeydown = (e) => e.stopPropagation();
    if (!window.WebGL2RenderingContext || !canvas.getContext('webgl2', { antialias: true, alpha: true }))
      return;
    const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    const scene = new T.Scene();
    // Reflejos de estudio sin descargar mapas HDR.
    renderer.toneMapping = T.NeutralToneMapping;
    renderer.toneMappingExposure = 0.86;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFShadowMap;
    const studio = new RoomEnvironment();
    const pmrem = new T.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(studio, 0.04).texture;
    scene.environmentIntensity = 0.52;
    pmrem.dispose();
    studio.dispose();
    const camera = new T.PerspectiveCamera(36, 1, 0.1, 250);
    const group = new T.Group();
    scene.add(group, new T.HemisphereLight(0xffffff, 0x948f88, 0.67));
    const sun = new T.DirectionalLight(0xfff6ea, 2.15);
    sun.position.set(-4, 7, 5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -1.3, right: 1.3, top: 1.3, bottom: -1.3, near: 6, far: 13 });
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.normalBias = 0.003;
    sun.shadow.bias = -0.0002;
    sun.shadow.radius = 3;
    scene.add(sun);
    const rim = new T.DirectionalLight(0xd3e0ff, 1.6);
    rim.position.set(3, 3, -4);
    scene.add(rim);
    const { atoms, bonds }: { atoms: number[][]; bonds: number[][] } = JSON.parse(this.dataset.model!);
    const points = atoms.map(([, x, y, z]) => new T.Vector3(x, y, z));
    const bounds = new T.Sphere().setFromPoints(points);
    points.forEach((p) => p.sub(bounds.center));
    const sphere = new T.SphereGeometry(1, 32, 24);
    const cylinder = new T.CylinderGeometry(1, 1, 1, 16);
    const materials = new Map<number, T.MeshPhongMaterial>();
    this.querySelectorAll<HTMLElement>('[data-z]').forEach((el) => {
      materials.set(
        Number(el.dataset.z),
        new T.MeshPhongMaterial({ color: el.dataset.color, shininess: 45, specular: 0x555555 }),
      );
    });
    atoms.forEach(([z], i) => {
      const ball = new T.Mesh(sphere, materials.get(z));
      ball.position.copy(points[i]);
      ball.scale.setScalar(z === 1 ? 0.21 : z > 10 ? 0.43 : 0.34);
      group.add(ball);
    });
    const stick = new T.MeshPhongMaterial({ color: 0xb8c3ce });
    const up = new T.Vector3(0, 1, 0);
    for (const [a, b, order] of bonds) {
      const axis = points[b].clone().sub(points[a]);
      const length = axis.length();
      axis.normalize();
      const side = axis
        .clone()
        .cross(Math.abs(axis.z) > 0.9 ? up : new T.Vector3(0, 0, 1))
        .normalize();
      for (let j = 0; j < order; j++) {
        const rod = new T.Mesh(cylinder, stick);
        rod.position
          .lerpVectors(points[a], points[b], 0.5)
          .addScaledVector(side, (j - (order - 1) / 2) * 0.18);
        rod.quaternion.setFromUnitVectors(up, axis);
        const width = order === 1 ? 0.085 : 0.058;
        rod.scale.set(width, length, width);
        group.add(rod);
      }
    }
    const slug = this.dataset.slug!;
    const samples = new Map<number, T.Group>();
    let variant = 0;
    let appearance = true;
    const controls = new OrbitControls(camera, canvas);
    controls.enablePan = false;
    controls.autoRotateSpeed = 1.4;
    const initial = new T.Vector3(0.2, 0.38, 1).normalize();
    const molecularRadius = bounds.radius;
    const caption = figure.querySelector<HTMLElement>('[data-caption]')!;
    const chemical = caption.textContent!;
    const accessible = canvas.getAttribute('aria-label')!;
    const tabs = figure.querySelector<HTMLElement>('.tabs')!;
    const variants = figure.querySelector<HTMLElement>('.variants');
    const choices = figure.querySelectorAll<HTMLButtonElement>('[data-variant]');
    const setPressed = (b: HTMLButtonElement, on: boolean) => b.setAttribute('aria-pressed', String(on));
    let distance = 0;
    const draw = () => renderer.render(scene, camera);
    controls.addEventListener('change', draw);
    function resize() {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const zoom = distance ? camera.position.length() / distance : 1;
      distance = (bounds.radius + 0.5) / Math.sin(Math.atan(Math.tan(Math.PI / 10) * Math.min(1, w / h)));
      controls.minDistance = appearance ? 1.32 : bounds.radius + 1;
      controls.maxDistance = distance * 2.5;
      if (!camera.position.length()) camera.position.copy(initial);
      camera.position.setLength(distance * zoom);
      controls.update();
      draw();
    }
    const spin = button('spin');
    function rotate(on: boolean) {
      controls.autoRotate = on;
      spin.setAttribute('aria-pressed', String(on));
      spin.textContent = on ? 'Pausar' : 'Girar';
      renderer.setAnimationLoop(on ? () => controls.update() : null);
    }
    spin.onclick = () => rotate(!controls.autoRotate);
    button('reset').onclick = () => {
      rotate(false);
      camera.position.copy(initial).multiplyScalar(distance);
      controls.update();
    };
    function zoom(factor: number) {
      camera.position.multiplyScalar(factor);
      controls.update();
    }
    button('minus').onclick = () => zoom(1.2);
    button('plus').onclick = () => zoom(1 / 1.2);
    canvas.onkeydown = (e) => {
      if (e.key === '+' || e.key === '=') zoom(1 / 1.2);
      else if (e.key === '-') zoom(1.2);
      else if (e.key.startsWith('Arrow')) {
        const p = new T.Spherical().setFromVector3(camera.position);
        p.theta += e.key === 'ArrowRight' ? 0.14 : e.key === 'ArrowLeft' ? -0.14 : 0;
        p.phi += e.key === 'ArrowDown' ? 0.14 : e.key === 'ArrowUp' ? -0.14 : 0;
        camera.position.setFromSpherical(p.makeSafe());
        controls.update();
      } else return;
      e.preventDefault();
    };
    const mode = button('mode');
    mode.hidden = false;
    function show3D(active: boolean) {
      rotate(false);
      const sample = active && appearance;
      tabs.hidden = false;
      group.visible = !sample;
      samples.forEach((obj) => (obj.visible = false));
      if (sample) {
        if (!samples.has(variant)) {
          // Límite de memoria para la galería de mallas de alta resolución.
          if (slug === 'mdma' && samples.size >= 2) {
            const [key, old] = samples.entries().next().value!;
            scene.remove(old);
            old.traverse((child) => {
              if (child instanceof T.Mesh) {
                child.geometry.dispose();
                child.material.map?.dispose();
                child.material.dispose();
              }
            });
            samples.delete(key);
          }
          const object = physical(slug, variant);
          scene.add(object);
          samples.set(variant, object);
        }
        samples.get(variant)!.visible = true;
      }
      const tall =
        /Ampolla|Vial|Botella|Frasco|Gotas|Líquido|Aceite|Cartucho|Tubo|Globo|Envase|Copa|Lata|Jarabe|Cápsula/.test(
          catalog[slug][variant],
        );
      bounds.radius = sample ? (tall ? 0.72 : 0.49) : molecularRadius;
      const flat = /Polvo|Escamas|Grumos|Gránulos|Hojas|Material/.test(catalog[slug][variant]);
      initial.set(sample ? -0.42 : 0.2, sample ? (flat ? 0.83 : 0.44) : 0.38, 1).normalize();
      if (sample && slug === 'mdma') initial.set(-0.29, 0.5, 1).normalize();
      const pressed = sample && (slug === 'mdma' || catalog[slug][variant] === 'Comprimido');
      sun.position.set(pressed ? -7 : -4, pressed ? 2 : 7, 5);
      scene.environmentIntensity = pressed ? 0.31 : 0.52;
      sun.intensity = pressed ? 3.15 : 2.15;
      if (sample && slug === 'poppers' && variant === 0) {
        initial.set(-0.33, 0.16, 1).normalize();
        bounds.radius = 0.56;
      }
      if (sample && slug === 'lsd' && variant < 3) initial.set(-0.12, 0.19, 1).normalize();
      if (sample && slug === 'codeina' && variant === 0) initial.set(-0.34, 0.1, 1).normalize();
      const label = catalog[slug][variant];
      figure.querySelector<HTMLElement>('[data-form]')!.textContent =
        String(variant + 1).padStart(2, '0') +
        ' / ' +
        String(choices.length).padStart(2, '0') +
        '   ' +
        label;
      figure.classList.toggle('sample', sample);
      figure.classList.toggle(
        'pale',
        sample && /Polvo|Escamas|Bloque|Comprimido|Parche|Chicle|Cristales|Blíster/.test(label),
      );
      caption.textContent = sample ? 'El aspecto no identifica la composición.' : chemical;
      canvas.setAttribute(
        'aria-label',
        sample ? label + '. Gira con las flechas y ajusta el zoom con más y menos.' : accessible,
      );
      figure.querySelector<HTMLElement>('[data-form]')!.hidden = !sample;
      figure.querySelector<HTMLElement>('[data-formula]')!.hidden = sample;
      figure.querySelector<HTMLElement>('[data-source]')!.hidden = sample;
      figure.querySelector<HTMLElement>('.key')!.hidden = !active || sample;
      if (variants) variants.hidden = !sample;
      choices.forEach((b, i) => setPressed(b, i === variant));
      setPressed(button('physical'), sample);
      setPressed(button('molecule'), !sample);
      mode.hidden = sample;
      mode.textContent = active ? 'Ver 2D' : 'Ver 3D';
      img.hidden = active;
      canvas.hidden = !active;
      controls.enabled = active;
      figure.querySelectorAll<HTMLElement>('.tools,.hint').forEach((el) => (el.hidden = !active));
      sun.castShadow = sample;
      if (active) {
        distance = 0;
        camera.position.copy(initial);
        resize();
      }
    }
    button('physical').onclick = () => {
      appearance = true;
      show3D(true);
    };
    button('molecule').onclick = () => {
      appearance = false;
      show3D(true);
    };
    choices.forEach(
      (b, i) =>
        (b.onclick = () => {
          variant = i;
          show3D(true);
        }),
    );
    mode.onclick = () => show3D(canvas.hidden);
    canvas.addEventListener('webglcontextlost', () => show3D(false));
    show3D(true);
    new ResizeObserver(resize).observe(canvas);
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) rotate(false);
    }).observe(canvas);
  }
}
customElements.define('molecule-view', MoleculeView);
