// Rendu three.js du globe (DESIGN.md § 7). Chargé à part (import dynamique), jamais côté serveur.
// Tout est dessiné à plat, sans test de profondeur, dans l'ordre de `renderOrder`,
// avec les mêmes formules que la maquette SVG (lib/globe-math.ts).
import {
  BufferGeometry,
  CircleGeometry,
  Color,
  EllipseCurve,
  Float32BufferAttribute,
  Group,
  Line,
  LineBasicMaterial,
  LineLoop,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  Points,
  Scene,
  ShaderMaterial,
  Vector3,
  WebGLRenderer,
} from "three";
import {
  CENTER,
  DESTINATIONS,
  KOLWEZI,
  LUBUMBASHI,
  RAD,
  RADIUS,
  VIEW,
  VIEW_LAT,
  arcSamples,
  expandDots,
  satellite,
  unit,
  viewLon,
  type GlobeDots,
} from "@/lib/globe-math";

// Couleurs de DESIGN.md, en composantes sRGB brutes : les shaders les écrivent telles
// quelles, comme le SVG de la maquette (pas de conversion linéaire).
const srgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return new Vector3(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
};
const C = {
  bg: "#04060B",
  text: "#F2F4F8",
  accent: "#3B7BFF",
  copper: "#E39462",
  land: "#D6E4FF",
};

const TILT_MAX = 8 * RAD; // inclinaison à la souris, ±8°
const PACKET_SPEED = 34 / 1.6; // la maquette décale les tirets de 34 unités en 1,6 s
const PULSE_PERIOD = 2.2;

// Point rond, anti-crénelé, taille en unités du repère 600 × 600 (uScale = px réels par unité).
const ROUND_POINT_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vSize;
  void main() {
    if (vAlpha <= 0.0) discard;
    float d = length(gl_PointCoord - 0.5) * (vSize + 1.0);
    float a = clamp(vSize * 0.5 - d + 0.5, 0.0, 1.0);
    if (a <= 0.0) discard;
    gl_FragColor = vec4(vColor, vAlpha * a);
  }
`;

type Options = { light: boolean; onFail: () => void };

export function mountGlobe(box: HTMLElement, label: HTMLElement, data: GlobeDots, opts: Options) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  box.prepend(canvas);

  const scene = new Scene();
  const half = VIEW / 2;
  const camera = new OrthographicCamera(-half, half, half, -half, -1000, 1000);

  const disposables: { dispose(): void }[] = [];
  const keep = <T extends { dispose(): void }>(x: T) => (disposables.push(x), x);
  const uScale = { value: 1 };
  const uTime = { value: 0 };

  // Le globe tourne dans deux groupes : `tilt` (latitude de vue + souris), `spin` (longitude).
  const tilt = new Group();
  const spin = new Group();
  tilt.add(spin);
  scene.add(tilt);
  const flat = new Group(); // éléments fixes à l'écran : disque, anneaux, orbite, satellite
  scene.add(flat);

  const basic = (color: string, opacity: number) =>
    keep(new LineBasicMaterial({ color: new Color(color), transparent: true, opacity, depthTest: false, depthWrite: false }));

  // 1. Disque du globe : --bg à 62 %, pour assombrir « MANKO » derrière.
  const disc = new Mesh(
    keep(new CircleGeometry(RADIUS, 128)),
    keep(new MeshBasicMaterial({ color: new Color(C.bg), transparent: true, opacity: 0.62, depthTest: false, depthWrite: false })),
  );
  disc.renderOrder = 0;
  flat.add(disc);

  // 2. Trois anneaux fins (pas de halo, pas de dégradé).
  const ring = (r: number, opacity: number) => {
    const pts = new EllipseCurve(0, 0, r, r).getPoints(160).map((p) => new Vector3(p.x, p.y, 0));
    const l = new LineLoop(keep(new BufferGeometry().setFromPoints(pts)), basic(C.accent, opacity));
    l.renderOrder = 1;
    flat.add(l);
  };
  ring(RADIUS + 7, 0.38);
  ring(RADIUS + 18, 0.16);
  ring(RADIUS + 32, 0.07);

  // 3. Orbite : ellipse 330 × 74 inclinée de -20° (sens SVG), trait --text à 14 %.
  {
    const pts = new EllipseCurve(0, 0, 330, 74).getPoints(200).map((p) => new Vector3(p.x, p.y, 0));
    const orbit = new LineLoop(keep(new BufferGeometry().setFromPoints(pts)), basic(C.text, 0.14));
    orbit.rotation.z = 20 * RAD; // y vers le haut : -20° en SVG = +20° ici
    orbit.renderOrder = 1;
    flat.add(orbit);
  }

  // 4. Points des terres et des océans, taille et opacité selon la profondeur.
  {
    const all = expandDots(data);
    const pos: number[] = [];
    const landAttr: number[] = [];
    all.forEach((p, i) => {
      if (p.land ? opts.light && i % 2 : i % (opts.light ? 6 : 3)) return; // océan : 1 sur 3 (1 sur 6 allégé)
      const [x, y, z] = unit(p.lat, p.lon);
      pos.push(x * RADIUS, y * RADIUS, z * RADIUS);
      landAttr.push(p.land ? 1 : 0);
    });
    const geo = keep(new BufferGeometry());
    geo.setAttribute("position", new Float32BufferAttribute(pos, 3));
    geo.setAttribute("aLand", new Float32BufferAttribute(landAttr, 1));
    const mat = keep(
      new ShaderMaterial({
        uniforms: { uScale, uLand: { value: srgb(C.land) }, uOcean: { value: srgb(C.accent) } },
        vertexShader: /* glsl */ `
          attribute float aLand;
          uniform float uScale;
          uniform vec3 uLand;
          uniform vec3 uOcean;
          varying vec3 vColor;
          varying float vAlpha;
          varying float vSize;
          void main() {
            vec4 w = modelMatrix * vec4(position, 1.0);
            float d = w.z / ${RADIUS.toFixed(1)};
            float r = aLand > 0.5 ? 0.8 + 1.2 * d : 0.6 + 0.6 * d;
            vAlpha = d <= 0.02 ? 0.0 : (aLand > 0.5 ? 0.2 + 0.75 * d : 0.12 + 0.3 * d);
            vColor = aLand > 0.5 ? uLand : uOcean;
            vSize = vAlpha > 0.0 ? 2.0 * r * uScale : 0.0;
            gl_PointSize = vSize > 0.0 ? vSize + 1.0 : 0.0;
            gl_Position = projectionMatrix * viewMatrix * w;
          }`,
        fragmentShader: ROUND_POINT_FRAG,
        transparent: true,
        depthTest: false,
        depthWrite: false,
      }),
    );
    const dots = new Points(geo, mat);
    dots.renderOrder = 2;
    spin.add(dots);
  }

  // 5. Routes de données : trait de base à 30 %, plus des « paquets » (tirets 3/14) qui défilent.
  {
    const basePos: number[] = [];
    const baseIdx: number[] = [];
    const packetPos: number[] = [];
    const packetDist: number[] = [];
    const packetPhase: number[] = [];
    let vi = 0;
    DESTINATIONS.forEach((dst, k) => {
      const pts = arcSamples(dst).map((s) => {
        const [x, y, z] = unit(s.lat, s.lon);
        const r = RADIUS * s.h;
        return new Vector3(x * r, y * r, z * r);
      });
      pts.forEach((p, i) => {
        basePos.push(p.x, p.y, p.z);
        if (i > 0) baseIdx.push(vi + i - 1, vi + i);
      });
      vi += pts.length;
      // Paquets : un point tous les 0,75 unité le long de l'arc.
      let dist = 0;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1]!;
        const b = pts[i]!;
        const len = a.distanceTo(b);
        const n = Math.max(1, Math.ceil(len / 0.75));
        for (let j = 0; j < n; j++) {
          const p = a.clone().lerp(b, j / n);
          packetPos.push(p.x, p.y, p.z);
          packetDist.push(dist + (len * j) / n);
          packetPhase.push(k * 0.5); // décalage de 0,5 s par route, comme la maquette
        }
        dist += len;
      }
    });

    const visibility = /* glsl */ `
      varying float vVis;
      void setVis(vec4 w) { vVis = w.z / length(w.xyz); }
    `;
    const baseGeo = keep(new BufferGeometry());
    baseGeo.setAttribute("position", new Float32BufferAttribute(basePos, 3));
    baseGeo.setIndex(baseIdx);
    const baseMat = keep(
      new ShaderMaterial({
        uniforms: { uColor: { value: srgb(C.accent) } },
        vertexShader: /* glsl */ `
          ${visibility}
          void main() {
            vec4 w = modelMatrix * vec4(position, 1.0);
            setVis(w);
            gl_Position = projectionMatrix * viewMatrix * w;
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor;
          varying float vVis;
          void main() {
            if (vVis <= -0.1) discard;
            gl_FragColor = vec4(uColor, 0.3);
          }`,
        transparent: true,
        depthTest: false,
        depthWrite: false,
      }),
    );
    const base = new LineSegments(baseGeo, baseMat);
    base.renderOrder = 3;
    spin.add(base);

    const pGeo = keep(new BufferGeometry());
    pGeo.setAttribute("position", new Float32BufferAttribute(packetPos, 3));
    pGeo.setAttribute("aDist", new Float32BufferAttribute(packetDist, 1));
    pGeo.setAttribute("aPhase", new Float32BufferAttribute(packetPhase, 1));
    const pMat = keep(
      new ShaderMaterial({
        uniforms: { uScale, uTime, uColor: { value: srgb(C.accent) } },
        vertexShader: /* glsl */ `
          attribute float aDist;
          attribute float aPhase;
          uniform float uScale;
          uniform float uTime;
          uniform vec3 uColor;
          varying vec3 vColor;
          varying float vAlpha;
          varying float vSize;
          void main() {
            vec4 w = modelMatrix * vec4(position, 1.0);
            float vis = w.z / length(w.xyz);
            float m = mod(aDist - (uTime + aPhase) * ${PACKET_SPEED.toFixed(4)}, 17.0);
            vAlpha = (vis > -0.1 && m < 3.0) ? 1.0 : 0.0;
            vColor = uColor;
            vSize = vAlpha > 0.0 ? 1.8 * uScale : 0.0;
            gl_PointSize = vSize > 0.0 ? vSize + 1.0 : 0.0;
            gl_Position = projectionMatrix * viewMatrix * w;
          }`,
        fragmentShader: ROUND_POINT_FRAG,
        transparent: true,
        depthTest: false,
        depthWrite: false,
      }),
    );
    const packets = new Points(pGeo, pMat);
    packets.renderOrder = 4;
    spin.add(packets);
  }

  // 6. Repères : destinations (blanc), Kolwezi (cuivre, sans libellé), Lubumbashi (cuivre) + onde.
  const markerMat = (extraUniforms: Record<string, { value: unknown }>, sizeExpr: string, alphaExpr: string) =>
    keep(
      new ShaderMaterial({
        uniforms: { uScale, ...extraUniforms },
        vertexShader: /* glsl */ `
          attribute vec3 aColor;
          attribute float aSize;
          uniform float uScale;
          uniform float uPulse;
          varying vec3 vColor;
          varying float vAlpha;
          varying float vSize;
          void main() {
            vec4 w = modelMatrix * vec4(position, 1.0);
            float d = w.z / length(w.xyz);
            vColor = aColor;
            vAlpha = d > 0.0 ? ${alphaExpr} : 0.0;
            vSize = vAlpha > 0.0 ? ${sizeExpr} * uScale : 0.0;
            gl_PointSize = vSize > 0.0 ? vSize + 1.0 : 0.0;
            gl_Position = projectionMatrix * viewMatrix * w;
          }`,
        fragmentShader: ROUND_POINT_FRAG,
        transparent: true,
        depthTest: false,
        depthWrite: false,
      }),
    );
  const markerGeo = (items: { at: [number, number]; color: string; r: number }[]) => {
    const g = keep(new BufferGeometry());
    const pos: number[] = [];
    const col: number[] = [];
    const size: number[] = [];
    for (const it of items) {
      const [x, y, z] = unit(it.at[0], it.at[1]);
      pos.push(x * RADIUS, y * RADIUS, z * RADIUS);
      const c = srgb(it.color);
      col.push(c.x, c.y, c.z);
      size.push(it.r * 2);
    }
    g.setAttribute("position", new Float32BufferAttribute(pos, 3));
    g.setAttribute("aColor", new Float32BufferAttribute(col, 3));
    g.setAttribute("aSize", new Float32BufferAttribute(size, 1));
    return g;
  };

  const markers = new Points(
    markerGeo([
      ...DESTINATIONS.map((at) => ({ at, color: C.text, r: 2.6 })),
      { at: KOLWEZI, color: C.copper, r: 2.6 },
      { at: LUBUMBASHI, color: C.copper, r: 5 },
    ]),
    markerMat({ uPulse: { value: 0 } }, "aSize", "1.0"),
  );
  markers.renderOrder = 6;
  spin.add(markers);

  // Onde autour de Lubumbashi : grandit de ×1 à ×3,4 et s'efface en 2,2 s.
  const uPulse = { value: 0 };
  const pulse = new Points(
    markerGeo([{ at: LUBUMBASHI, color: C.copper, r: 5 }]),
    markerMat({ uPulse }, "aSize * (1.0 + 2.4 * uPulse)", "0.8 * (1.0 - uPulse)"),
  );
  pulse.renderOrder = 5;
  spin.add(pulse);

  // 7. Trait vers le libellé LUBUMBASHI (le texte lui-même est en HTML, dans `label`).
  const leaderGeo = keep(new BufferGeometry());
  leaderGeo.setAttribute("position", new Float32BufferAttribute([0, 0, 0, 0, 0, 0], 3));
  const leader = new Line(leaderGeo, basic(C.copper, 0.7));
  leader.renderOrder = 7;
  flat.add(leader);

  // 8. Satellite : petit carré --accent sur l'orbite, plus pâle quand il passe derrière.
  const satGeo = keep(new BufferGeometry());
  satGeo.setAttribute("position", new Float32BufferAttribute([0, 0, 0], 3));
  const uSatAlpha = { value: 1 };
  const satMat = keep(
    new ShaderMaterial({
      uniforms: { uScale, uSatAlpha, uColor: { value: srgb(C.accent) } },
      vertexShader: /* glsl */ `
        uniform float uScale;
        void main() {
          gl_PointSize = 6.0 * uScale;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        uniform float uSatAlpha;
        void main() { gl_FragColor = vec4(uColor, uSatAlpha); }`,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    }),
  );
  const sat = new Points(satGeo, satMat);
  sat.renderOrder = 8;
  flat.add(sat);

  // --- Taille, interaction, boucle ---------------------------------------------------
  let boxSize = 0;
  const resize = () => {
    boxSize = box.clientWidth;
    if (!boxSize) return;
    renderer.setSize(boxSize, boxSize, false);
    uScale.value = (boxSize / VIEW) * dpr;
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(box);

  const target = { x: 0, y: 0 };
  const current = { x: 0, y: 0 };
  const finePointer = window.matchMedia("(pointer: fine)").matches; // pas d'interaction au toucher
  const onPointer = (e: PointerEvent) => {
    const r = box.getBoundingClientRect();
    const nx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2)));
    const ny = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2)));
    target.x = ny * TILT_MAX;
    target.y = nx * TILT_MAX;
  };
  if (finePointer) window.addEventListener("pointermove", onPointer, { passive: true });

  const lb = new Vector3(...unit(LUBUMBASHI[0], LUBUMBASHI[1])).multiplyScalar(RADIUS);
  const lbWorld = new Vector3();
  const leaderAttr = leaderGeo.getAttribute("position") as Float32BufferAttribute;
  const satAttr = satGeo.getAttribute("position") as Float32BufferAttribute;

  let t = 0;
  let last = performance.now();
  const frame = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    t += dt;
    uTime.value = t;
    uPulse.value = (t % PULSE_PERIOD) / PULSE_PERIOD;
    uPulse.value = 1 - Math.pow(1 - uPulse.value, 2); // ease-out, comme l'animation CSS de la maquette

    current.x += (target.x - current.x) * 0.06;
    current.y += (target.y - current.y) * 0.06;
    tilt.rotation.x = VIEW_LAT * RAD + current.x;
    spin.rotation.y = -viewLon(t) * RAD + current.y;
    scene.updateMatrixWorld();

    // Lubumbashi à l'écran (repère SVG, y vers le bas) → trait et libellé.
    lbWorld.copy(lb).applyMatrix4(spin.matrixWorld);
    const sx = CENTER + lbWorld.x;
    const sy = CENTER - lbWorld.y;
    leaderAttr.setXYZ(0, lbWorld.x, lbWorld.y, 0);
    leaderAttr.setXYZ(1, lbWorld.x + 52, lbWorld.y - 26, 0);
    leaderAttr.needsUpdate = true;
    const k = boxSize / VIEW;
    label.style.transform = `translate(${((sx + 58) * k).toFixed(1)}px, ${((sy + 30) * k).toFixed(1)}px) translateY(-82%)`;

    const s = satellite(t);
    satAttr.setXYZ(0, s.x + 3 - CENTER, CENTER - (s.y + 3), 0);
    satAttr.needsUpdate = true;
    uSatAlpha.value = s.front ? 1 : 0.25;

    renderer.render(scene, camera);
  };

  // Pause quand le globe sort de l'écran ou que l'onglet est caché.
  let raf = 0;
  let inView = true;
  const loop = (now: number) => {
    frame(now);
    raf = requestAnimationFrame(loop);
  };
  const run = () => {
    if (raf || !inView || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(loop);
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };
  const io = new IntersectionObserver(([entry]) => {
    inView = !!entry?.isIntersecting;
    if (inView) run();
    else stop();
  });
  io.observe(box);
  const onVisibility = () => (document.hidden ? stop() : run());
  document.addEventListener("visibilitychange", onVisibility);

  const onLost = (e: Event) => {
    e.preventDefault();
    opts.onFail();
  };
  canvas.addEventListener("webglcontextlost", onLost);

  frame(performance.now());
  run();

  return function unmount() {
    stop();
    io.disconnect();
    ro.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("pointermove", onPointer);
    canvas.removeEventListener("webglcontextlost", onLost);
    for (const d of disposables) d.dispose();
    scene.clear();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
    label.style.transform = "";
  };
}

