import { type BodyDef, type GateDef, type RaceDef } from './types';
import { d2r, pad, stage } from './build';

const R = (n: number): number => Math.round(n);

/** A gas giant at the origin, with the start pad facing `padDeg`. */
const giant = (name: string, r: number, g: number, color: string, padDeg: number): BodyDef => ({
  id: 'gigante',
  name,
  r,
  g,
  color,
  x: 0,
  y: 0,
  atm: { h: 90, drag: 0.002 },
  pads: [pad(`Base ${name}`, true, 60, padDeg), pad('Parrilla rival', false, 60, padDeg + 28)],
});

/** The outpost at the end of the lane, `dist` from the giant along `deg`. */
const outpost = (dist: number, deg: number): BodyDef => ({
  id: 'puesto',
  name: 'Puesto avanzado',
  r: 70,
  g: 40,
  color: '#7dff6b',
  x: R(Math.cos(deg * d2r) * dist),
  y: R(Math.sin(deg * d2r) * dist),
  pads: [pad('Puesto', true, 44, deg + 180)],
});

/** Wide gates along the straight lane from the giant to the outpost; the last one is the finish line. */
function lane(r0: number, dist: number, deg: number, n: number): GateDef[] {
  const out: GateDef[] = [];
  const a = deg * d2r;
  for (let i = 0; i < n; i++) {
    const d = r0 + 420 + ((dist - 260 - (r0 + 420)) * i) / (n - 1);
    // A slight weave so it is not a ruler-straight line.
    const w = Math.sin(i * 1.7) * 120;
    out.push({ x: R(Math.cos(a) * d - Math.sin(a) * w), y: R(Math.sin(a) * d + Math.cos(a) * w), r: 52, final: i === n - 1 });
  }
  return out;
}

const rocks = (count: number, seed: number, rIn: number, rOut: number, speed: number, size: [number, number] = [6, 13]): NonNullable<Parameters<typeof stage>[0]['asteroids']>[number] => ({ count, seed, around: 'gigante', rIn, rOut, size, speed });

const s1 = stage({
  id: 1,
  name: 'Anillos de Júpiter',
  blurb: 'Salís de la base más pesada del sistema y los anillos están justo encima. Cien rocas en órbita cruzan tu camino: no frenes, esquivá.',
  skulls: 3,
  bodies: [giant('Júpiter', 520, 112, '#ff9a5a', 90), outpost(5000, 90)],
  gates: lane(520, 5000, 90, 7),
  asteroids: [rocks(270, 401, 820, 2400, 1.0), rocks(180, 402, 820, 2400, -0.9)],
  cells: [{ x: 120, y: 1700, fuel: 30 }, { x: -100, y: 3300, fuel: 30 }],
  start: { body: 'gigante', angle: 90 * d2r },
  rivalStart: { body: 'gigante', angle: 118 * d2r },
  sprint: true,
  rival: { skill: 0.95, name: 'Cometa Roja', delay: 4, ai: { noise: 0.12, interval: 0.15 } },
  finish: { body: 'puesto', pad: 0 },
  par: 40,
  kind: 'Sprint',
});

const s2 = stage({
  id: 2,
  name: 'Tormenta de escombros',
  blurb: 'Saturno se rompió hace millones de años y todavía tira pedazos. El doble de rocas, muchas de frente, y el puesto más lejos.',
  skulls: 4,
  bodies: [giant('Saturno', 540, 118, '#ffe0a0', 180), outpost(6200, 180)],
  gates: lane(540, 6200, 180, 8),
  asteroids: [rocks(430, 411, 840, 2800, 1.0), rocks(320, 412, 840, 2800, -0.85)],
  cells: [{ x: -1500, y: 150, fuel: 30 }, { x: -4000, y: -120, fuel: 30 }],
  start: { body: 'gigante', angle: 180 * d2r },
  rivalStart: { body: 'gigante', angle: 208 * d2r },
  sprint: true,
  rival: { skill: 0.96, name: 'Aguja', delay: 4, ai: { noise: 0.1, interval: 0.15 } },
  finish: { body: 'puesto', pad: 0 },
  par: 48,
  kind: 'Sprint',
});

const s3 = stage({
  id: 3,
  name: 'El muro',
  blurb: 'Un gigante helado rodeado de escombros que van en todas direcciones, algunos más rápido de lo que podés ir. Es el sprint más largo y más cargado.',
  skulls: 5,
  bodies: [giant('Neptuno', 560, 124, '#4b8bff', -35), outpost(7200, -35)],
  gates: lane(560, 7200, -35, 9),
  asteroids: [rocks(520, 421, 860, 3200, 1.0), rocks(380, 422, 860, 3200, -0.9), rocks(200, 423, 860, 3200, 1.38, [5, 10])],
  cells: [{ x: 1900, y: -1300, fuel: 30 }, { x: 4200, y: -2900, fuel: 30 }],
  start: { body: 'gigante', angle: -35 * d2r },
  rivalStart: { body: 'gigante', angle: -7 * d2r },
  sprint: true,
  tank: 0.9,
  rival: { skill: 0.97, name: 'Relámpago', delay: 4, ai: { noise: 0.08, interval: 0.12 } },
  finish: { body: 'puesto', pad: 0 },
  par: 55,
  kind: 'Sprint',
});

export const SPRINT: RaceDef = {
  id: 'sprint',
  name: 'SPRINT DEL GIGANTE',
  subtitle: 'Despegá de un gigante gaseoso y cruzá el campo de asteroides',
  blurb: 'Tres sprints de velocidad pura: salís de un planeta gigante, atravesás cientos de rocas en órbita y cruzás la línea sin aterrizar. Gana el que no frena y no choca.',
  stages: [s1, s2, s3],
};

const GIANTS: [string, string][] = [['Júpiter', '#ff9a5a'], ['Saturno', '#ffe0a0'], ['Neptuno', '#4b8bff'], ['Urano', '#7dffe8'], ['Kepler-9', '#ff2bd6']];

/** A sprint made on demand; d is difficulty (0 easy .. 1 brutal): more rocks, farther, more rocks flying head-on. */
export function makeSprintStage(seed: number, d: number): StageDefLike {
  const r = (k: number): number => {
    const x = Math.sin(seed * 12.9898 + k * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  const [name, color] = GIANTS[Math.floor(r(1) * GIANTS.length)];
  const deg = Math.round(r(2) * 360);
  const dist = R(4500 + 2800 * d);
  const rad = 520 + Math.round(r(3) * 60);
  const total = R(300 + 800 * d);
  const head = Math.round(total * (0.35 + 0.1 * d));
  const fast = d > 0.6 ? Math.round(total * 0.15) : 0;
  const specs = [rocks(total - head - fast, seed + 1, 820, 2400 + 900 * d, 1.0), rocks(head, seed + 2, 820, 2400 + 900 * d, -0.9)];
  if (fast) specs.push(rocks(fast, seed + 3, 820, 2400 + 900 * d, 1.38, [5, 10]));
  return stage({
    id: 1,
    name: `Sprint ${name}`,
    blurb: `Salís de ${name} y atravesás ${total} asteroides en órbita hasta el puesto, a ${dist} unidades. Cruzar el último aro termina la carrera.`,
    skulls: Math.max(2, Math.min(5, 2 + Math.round(d * 3))),
    bodies: [giant(name, rad, 110 + Math.round(r(4) * 14), color, deg), outpost(dist, deg)],
    gates: lane(rad, dist, deg, 7 + Math.round(d * 2)),
    asteroids: specs,
    cells: [{ x: R(Math.cos(deg * d2r) * 1700), y: R(Math.sin(deg * d2r) * 1700), fuel: 30 }],
    start: { body: 'gigante', angle: deg * d2r },
    rivalStart: { body: 'gigante', angle: (deg + 28) * d2r },
    sprint: true,
    rival: { skill: 0.94 + 0.03 * d, name: pickName(r(5)), delay: 4, ai: { noise: 0.13 - 0.05 * d, interval: 0.15 } },
    finish: { body: 'puesto', pad: 0 },
    par: 38 + R(17 * d),
    kind: 'Sprint',
  });
}

const RIVAL_NAMES = ['Cometa Roja', 'Aguja', 'Relámpago', 'Fantasma', 'Víbora', 'Sombra'];
const pickName = (x: number): string => RIVAL_NAMES[Math.floor(x * RIVAL_NAMES.length)];
type StageDefLike = ReturnType<typeof stage>;

const WORLDS: [string, string][] = [['Tethys', '#c8d4ff'], ['Ardent', '#ff6a3c'], ['Cyra', '#7dff6b'], ['Moros', '#b46bff'], ['Halcyon', '#4dffd2'], ['Vulca', '#ffb000']];
const STARS: [string, string][] = [['Faro Sirio', '#c8d4ff'], ['Puerta de Vega', '#7dffe8'], ['Baliza Antares', '#ff5a3c'], ['Meta Rigel', '#4b8bff']];

/**
 * A crossing of open space for the championship: start on a gas giant, swing past two planets on the way and cross
 * a finish line about ten thousand units out, with rock belts around the giant and the second planet. There is no
 * landing: crossing the last gate ends the race. d is difficulty (0 easy .. 1 hard).
 */
export function makeCrossing(seed: number, d: number): StageDefLike {
  const r = (k: number): number => {
    const x = Math.sin(seed * 91.17 + k * 47.71) * 24634.6345;
    return x - Math.floor(x);
  };
  const [gName, gColor] = GIANTS[Math.floor(r(1) * GIANTS.length)];
  const deg = Math.round(r(2) * 360);
  const a = deg * d2r;
  // Along the course (u) and across it (v).
  const at = (u: number, v: number): { x: number; y: number } => ({ x: R(Math.cos(a) * u - Math.sin(a) * v), y: R(Math.sin(a) * u + Math.cos(a) * v) });
  const rad = 500 + R(r(3) * 60);
  const side = r(4) < 0.5 ? 1 : -1;
  const w1 = WORLDS[Math.floor(r(5) * WORLDS.length)];
  let w2 = WORLDS[Math.floor(r(6) * WORLDS.length)];
  if (w2 === w1) w2 = WORLDS[(WORLDS.indexOf(w1) + 1) % WORLDS.length];
  const [fName] = STARS[Math.floor(r(7) * STARS.length)];
  const len = R(11500 + 2000 * d);
  const p1 = { u: R(len * 0.33), v: side * R(650 + 250 * r(8)), r: 150 + R(r(9) * 60) };
  const p2 = { u: R(len * 0.68), v: -side * R(650 + 250 * r(10)), r: 170 + R(r(11) * 70) };
  const c1 = at(p1.u, p1.v);
  const c2 = at(p2.u, p2.v);
  const bodies: BodyDef[] = [
    { id: 'gigante', name: gName, r: rad, g: 70 + R(r(12) * 12), color: gColor, x: 0, y: 0, atm: { h: 90, drag: 0.002 }, pads: [pad(`Base ${gName}`, true, 60, deg)] },
    { id: 'p1', name: w1[0], r: p1.r, g: 70 + R(r(13) * 20), color: w1[1], ...c1 },
    { id: 'p2', name: w2[0], r: p2.r, g: 75 + R(r(14) * 20), color: w2[1], ...c2 },
    { ...outpost(len + 600, deg), name: fName },
  ];
  // Waypoints: out of the giant, round the near side of each planet (a gravity assist bends the line), then the finish.
  const flyBy = (p: typeof p1, out: number): { u: number; v: number } => ({ u: p.u, v: p.v - Math.sign(p.v) * (p.r + out) });
  const wps = [{ u: rad + 420, v: 0 }, flyBy(p1, 230), flyBy(p2, 240), { u: len, v: 0 }];
  const pts: { u: number; v: number }[] = [];
  const per = [3, 3, 3];
  for (let s = 0; s < 3; s++) {
    for (let k = 0; k < per[s]; k++) {
      const t = k / per[s];
      pts.push({ u: wps[s].u + (wps[s + 1].u - wps[s].u) * t, v: wps[s].v + (wps[s + 1].v - wps[s].v) * t + Math.sin((s * 3 + k) * 1.9) * 70 * (k ? 1 : 0) });
    }
  }
  pts.push(wps[3]);
  const gates: GateDef[] = pts.map((p, i) => {
    let { x, y } = at(p.u, p.v);
    // Keep every gate well clear of the planets.
    for (const b of bodies.slice(1, 3)) {
      const dx = x - (b.x ?? 0);
      const dy = y - (b.y ?? 0);
      const dd = Math.hypot(dx, dy);
      const clear = b.r + 170;
      if (dd < clear) {
        x = R((b.x ?? 0) + (dx / dd) * clear);
        y = R((b.y ?? 0) + (dy / dd) * clear);
      }
    }
    return { x, y, r: i === pts.length - 1 ? 70 : 54, final: i === pts.length - 1 };
  });
  const belt = R(110 + 110 * d);
  const asteroids = [
    { count: belt, seed: seed + 1, around: 'gigante', rIn: rad + 300, rOut: rad + 1700, size: [6, 12] as [number, number], speed: 1.0 },
    { count: R(belt * 0.35), seed: seed + 2, around: 'gigante', rIn: rad + 300, rOut: rad + 1700, size: [6, 12] as [number, number], speed: -0.9 },
    { count: R(50 + 50 * d), seed: seed + 3, around: 'p2', rIn: p2.r + 380, rOut: p2.r + 900, size: [5, 10] as [number, number], speed: 1.0 },
  ];
  const mid = at(R(len * 0.5), 0);
  return stage({
    id: 1,
    name: `Travesía ${gName}–${fName.split(' ').slice(-1)[0]}`,
    blurb: `Sprint por el espacio: salís de ${gName}, pasás junto a ${w1[0]} y ${w2[0]} y cruzás la meta en ${fName}, a ${len} unidades. Sin aterrizaje: el último aro es la llegada.`,
    skulls: Math.max(3, Math.min(5, 3 + Math.round(d * 2))),
    bodies,
    gates,
    asteroids,
    fields: r(15) < 0.5 ? [{ x: mid.x, y: mid.y, r: 700, kind: 'radiation', dps: 4, color: '#ff2bd6', label: 'NEBULOSA' }] : [],
    cells: [at(R(len * 0.2), 0), at(R(len * 0.5), R(-side * 200)), at(R(len * 0.82), 0)].map((p) => ({ ...p, fuel: 30 })),
    start: { body: 'gigante', angle: a },
    rivalStart: { body: 'gigante', angle: a + 0.1 },
    sprint: true,
    rival: { skill: 0.94, name: pickName(r(16)), delay: 4, ai: { noise: 0.12, interval: 0.15 } },
    finish: { body: 'puesto', pad: 0 },
    par: 75,
    kind: 'Sprint',
  });
}
