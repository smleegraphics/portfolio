// Loads a generated neighborhood plan and draws it into an SVG, layer by layer.
// Used by the pipeline pictures and by the map, so both draw the same way.
export type Point = [number, number];
/** An outline as whole-decimeter steps: x0, y0, dx, dy, ... */
type PackedOutline = number[];

export interface Camera {
  name: string;
  pos: [number, number, number];
  target: [number, number, number];
  hfov: number;
  coverage: number;
  covered: boolean;
  guards: string[];
  area: number;
  sensor: string;
}

interface Surface<Outline> {
  k: string;
  p: Outline;
}

export interface Lot<Outline = Point[]> {
  id: number;
  kind: string;
  block: number;
  area: number;
  p: Outline;
  zones: Surface<Outline>[];
  house?: {
    style: string;
    storeys: number;
    garage?: string;
    setback: number;
    w: number;
    d: number;
    h: number;
    fp?: Outline;
  } | null;
  place?: { fp: Outline; drive: Point[] } | null;
  program?: Record<string, string | boolean | null>;
  household?: { people?: number; cars?: number; cars_home?: number };
  cameras: Camera[];
}

export interface Plan<Outline = Point[]> {
  map: { w: number; d: number };
  bulbs: Point[];
  bulb_r: number;
  roads: { closed?: boolean; pts: Point[]; w: number }[];
  ground: Surface<Outline>[];
  /** x, y, radius */
  trees: [number, number, number][];
  /** x, y, heading, kind ("p…" is a person, "cd" a driving car). Only in the base plan. */
  agents?: [number, number, number, string][];
  blocks: { id: number; pattern: string }[];
  lots: Lot<Outline>[];
  counts: Record<string, number>;
}

export const BASE_PLAN = 'net-mainline-7';

function unpackOutline(steps: PackedOutline): Point[] {
  const points: Point[] = [];
  let x = 0;
  let y = 0;
  for (let i = 0; i < steps.length; i += 2) {
    x += steps[i];
    y += steps[i + 1];
    points.push([x / 10, y / 10]);
  }
  return points;
}

const unpackSurface = ({ k, p }: Surface<PackedOutline>) => ({ k, p: unpackOutline(p) });

function unpack(plan: Plan<PackedOutline>): Plan {
  return {
    ...plan,
    ground: plan.ground.map(unpackSurface),
    lots: plan.lots.map((lot) => ({
      ...lot,
      p: unpackOutline(lot.p),
      zones: lot.zones.map(unpackSurface),
      house: lot.house && { ...lot.house, fp: lot.house.fp && unpackOutline(lot.house.fp) },
      place: lot.place && { ...lot.place, fp: unpackOutline(lot.place.fp) },
    })),
  };
}

const plans = new Map<string, Promise<Plan>>();

export function loadPlan(key: string): Promise<Plan> {
  let plan = plans.get(key);
  if (!plan) {
    plan = fetch(`/media/neighborhood-generator/maps/${key}.json`).then(async (response) => {
      if (!response.ok) throw new Error(`Plan ${key}: ${response.status}`);
      return unpack(await response.json());
    });
    plan.catch(() => plans.delete(key)); // so the next pick tries again
    plans.set(key, plan);
  }
  return plan;
}

const SURFACES: Record<string, string> = {
  lawn: '#b9cf9c', grass: '#c2d3a6', verge_grass: '#b4c995', mulch: '#9c7d5f', concrete: '#dcd8cf',
  granite: '#bdb8ad', asphalt: '#7d7a75', bluestone: '#8f9aa3', brick: '#b97b62', flagstone: '#a99f8c',
  gravel: '#cfc5ae', pavers: '#b8a48a', water: '#86c0dc',
};

type Attributes = Record<string, string | number>;

export function add(parent: Element, tag: string, attributes: Attributes = {}): SVGElement {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, String(value));
  parent.append(element);
  return element;
}

const list = (points: Point[]) => points.map((point) => point.join(',')).join(' ');
export const addPolygon = (parent: Element, points: Point[], attributes: Attributes = {}) =>
  add(parent, 'polygon', { points: list(points), ...attributes });

/** A camera's view in plan: from the lens, along its aim, out to `reach` meters. */
export function addCone(parent: Element, { pos, target, hfov, covered }: Camera, reach: number) {
  const aim = Math.atan2(target[1] - pos[1], target[0] - pos[0]);
  const half = (hfov * Math.PI) / 360;
  const steps = 16;
  const points: Point[] = [[pos[0], pos[1]]];
  for (let i = 0; i <= steps; i++) {
    const angle = aim - half + (2 * half * i) / steps;
    points.push([pos[0] + reach * Math.cos(angle), pos[1] + reach * Math.sin(angle)]);
  }
  return addPolygon(parent, points, { class: covered ? 'cone seen' : 'cone missed' });
}

const surface = (group: Element) => ({ k, p }: Surface<Point[]>) =>
  addPolygon(group, p, { fill: SURFACES[k] ?? '#c8d3b5' });

const LAYERS = {
  ground: (plan: Plan, group: Element) => plan.ground.forEach(surface(group)),
  zones: (plan: Plan, group: Element) => plan.lots.forEach((lot) => lot.zones.forEach(surface(group))),
  roads: (plan: Plan, group: Element) => {
    for (const { closed, pts, w } of plan.roads)
      add(group, closed ? 'polygon' : 'polyline', { class: 'road', points: list(pts), 'stroke-width': w });
    for (const [cx, cy] of plan.bulbs) add(group, 'circle', { class: 'bulb', cx, cy, r: plan.bulb_r });
  },
  lotlines: (plan: Plan, group: Element) =>
    plan.lots.forEach((lot) => addPolygon(group, lot.p, { class: 'lotline' })),
  placement: (plan: Plan, group: Element) =>
    plan.lots.forEach(({ place }) => {
      if (!place) return;
      addPolygon(group, place.fp, { class: 'placement' });
      if (place.drive.length > 1) add(group, 'polyline', { class: 'drive', points: list(place.drive) });
    }),
  houses: (plan: Plan, group: Element) =>
    plan.lots.forEach(({ house }) => house?.fp && addPolygon(group, house.fp, { class: 'house' })),
  trees: (plan: Plan, group: Element) =>
    plan.trees.forEach(([cx, cy, r]) => add(group, 'circle', { class: 'tree', cx, cy, r })),
  agents: (plan: Plan, group: Element) =>
    plan.agents?.forEach(([x, y, heading, kind]) => {
      if (kind.startsWith('p')) add(group, 'circle', { class: 'person', cx: x, cy: y, r: 0.6 });
      else
        add(group, 'rect', {
          class: kind === 'cd' ? 'car moving' : 'car',
          x: -2.3, y: -0.95, width: 4.6, height: 1.9, rx: 0.4,
          transform: `translate(${x} ${y}) rotate(${heading})`,
        });
    }),
  cameras: (plan: Plan, group: Element) =>
    plan.lots.forEach((lot) => lot.cameras.forEach((camera) => addCone(group, camera, 9))),
};

export type Layer = keyof typeof LAYERS;

/** Draws `layers`, bottom to top. World y points up and SVG y down, so the root is flipped once. */
export function draw(svg: SVGSVGElement, plan: Plan, layers: Layer[]) {
  const { w, d } = plan.map;
  svg.classList.add('plan');
  svg.replaceChildren();
  const root = add(svg, 'g', { transform: 'scale(1,-1)' });
  add(root, 'rect', { x: -w / 2, y: -d / 2, width: w, height: d, fill: '#d3dcc2' });
  const groups: Partial<Record<Layer, SVGElement>> = {};
  for (const layer of layers) {
    const group = add(root, 'g');
    LAYERS[layer](plan, group);
    groups[layer] = group;
  }
  return { root, groups };
}

/** Runs `start` once, shortly before `element` scrolls into view. */
export function whenNear(element: Element, start: () => void) {
  const near = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      near.disconnect();
      start();
    },
    { rootMargin: '800px' },
  );
  near.observe(element);
}
