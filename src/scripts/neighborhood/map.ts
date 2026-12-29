// The interactive map (PlanMap.astro): pan, zoom, pick a lot, change one setting at a time.
import { BASE_PLAN, add, addCone, addPolygon, draw, loadPlan, whenNear, type Lot, type Plan } from './plan';

type View = [x: number, y: number, width: number, height: number];

const map = document.querySelector<HTMLElement>('.plan-map')!;
const find = <T extends Element>(selector: string) => map.querySelector<T>(selector)!;
const stage = find<HTMLElement>('.stage');
const svg = find<SVGSVGElement>('svg');
const panel = find<HTMLElement>('.lot-panel');
const showTrees = find<HTMLInputElement>('[name=show-trees]');
const showCameras = find<HTMLInputElement>('[name=show-cameras]');

const MIN_WIDTH = 30; // meters across, zoomed all the way in

let plan: Plan;
let trees: SVGElement;
let everyCone: SVGElement;
let lotCones: SVGElement;
let lotCameras: SVGElement;
let lotShapes = new Map<number, SVGElement>();
let selected: number | null = null;
let view: View;

// ---- view ----

/** The whole map, padded to the shape of the frame so a dragged pixel is the same distance both ways. */
function wholeMap(): View {
  const { w, d } = plan.map;
  const aspect = svg.clientWidth / svg.clientHeight;
  const [width, height] = w / d > aspect ? [w, w / aspect] : [d * aspect, d];
  return [-width / 2, -height / 2, width, height];
}

function setView(next: View) {
  view = next;
  svg.setAttribute('viewBox', next.join(' '));
  svg.classList.toggle('zoomed', next[2] < wholeMap()[2] - 0.01);
}

/** Zooms by `factor`, keeping the point at (fx, fy) of the frame where it is. */
function zoom(factor: number, fx = 0.5, fy = 0.5) {
  const [x, y, width, height] = view;
  const next = Math.min(wholeMap()[2], Math.max(MIN_WIDTH, width * factor));
  if (next === wholeMap()[2]) return setView(wholeMap());
  const nextHeight = (next * height) / width;
  setView([x + (width - next) * fx, y + (height - nextHeight) * fy, next, nextHeight]);
}

function zoomTo(lot: Lot) {
  const xs = lot.p.map(([x]) => x);
  const ys = lot.p.map(([, y]) => y);
  const [left, right, bottom, top] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  // On wide screens the panel covers the right of the map: center the lot in what is left.
  const covered = getComputedStyle(panel).position === 'absolute' ? panel.offsetWidth / svg.clientWidth : 0;
  const width = Math.max(90, 2.4 * Math.max(right - left, top - bottom)) / (1 - covered);
  const height = (width * svg.clientHeight) / svg.clientWidth;
  setView([(left + right) / 2 - (width * (1 - covered)) / 2, -(bottom + top) / 2 - height / 2, width, height]);
}

// ---- drawing ----

function show(next: Plan) {
  plan = next;
  const { root, groups } = draw(svg, plan, ['ground', 'zones', 'roads', 'houses', 'trees']);
  trees = groups.trees!;
  const lots = add(root, 'g');
  everyCone = add(root, 'g');
  lotCones = add(root, 'g');
  lotCameras = add(root, 'g');
  setView(wholeMap());

  lotShapes = new Map(
    plan.lots.map((lot) => {
      const label = `Lot ${lot.id}, ${lot.house ? words(lot.house.style) : 'no house'}`;
      const shape = addPolygon(lots, lot.p, { class: 'lot', tabindex: 0, role: 'button', 'aria-label': label });
      add(shape, 'title').textContent = label;
      shape.addEventListener('click', () => !dragged && select(lot.id));
      shape.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        select(lot.id);
      });
      return [lot.id, shape];
    }),
  );
  applyLayers();
  showStats();
  selected = null;
  panel.hidden = true;
}

function applyLayers() {
  trees.style.display = showTrees.checked ? '' : 'none';
  everyCone.replaceChildren();
  if (showCameras.checked) plan.lots.forEach((lot) => lot.cameras.forEach((camera) => addCone(everyCone, camera, 14)));
}

function showStats() {
  const cameras = plan.lots.flatMap((lot) => lot.cameras);
  const covered = cameras.filter((camera) => camera.covered).length;
  find('.camera-count').textContent = String(cameras.length);
  const stats: [string | number, string][] = [
    [plan.lots.length, 'lots'],
    [plan.counts.houses, 'houses'],
    [cameras.length, 'cameras'],
    [cameras.length ? `${Math.round((100 * covered) / cameras.length)}%` : '–', 'cameras see ≥ half their area'],
    [plan.trees.length, 'trees'],
    [plan.counts.parked_cars + plan.counts.driving_cars, 'cars'],
  ];
  find('.stats').innerHTML = stats.map(([value, name]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`).join('');
}

// ---- one lot ----

const WORDS: Record<string, string> = {
  culdesac: 'cul-de-sac',
  street_front: 'street-front',
  tudor_revival: 'Tudor revival',
};
const words = (value: unknown) => (value ? (WORDS[String(value)] ?? String(value).replace(/_/g, ' ')) : 'none');

function describe(lot: Lot): string {
  const { house, program = {}, household = {} } = lot;
  const rows: [string, string][] = house
    ? [
        ['House', `${words(house.style)}, ${house.storeys} ${house.storeys > 1 ? 'stories' : 'story'}`],
        ['Size', `${house.w} × ${house.d} m, ${house.h} m tall`],
        ['Garage', words(house.garage)],
        ['Setback', `${house.setback} m`],
      ]
    : [['House', 'none']];
  const fence = words(program.back_boundary);
  const back = [program.patio && 'patio', program.pool && 'pool', fence !== 'none' && fence];
  rows.push(
    ['Frontage', words(program.frontage)],
    ['Drive', words(program.drive)],
    ['Walk', `${words(program.walk_shape)}, ${words(program.walk_surface)}`],
    ['Back', back.filter(Boolean).join(', ') || 'lawn'],
  );
  if (household.people != null) {
    const { people, cars, cars_home } = household;
    rows.push(['Household', `${people} people, ${cars} car${cars === 1 ? '' : 's'} (${cars_home} home)`]);
  }
  const pattern = plan.blocks[lot.block]?.pattern;
  return `
    <button type="button" class="close" aria-label="Close">×</button>
    <h3>Lot ${lot.id}</h3>
    <small>${words(lot.kind)} lot · ${Math.round(lot.area)} m² · ${words(pattern)} block</small>
    <dl>${rows.map(([name, value]) => `<dt>${name}</dt><dd>${value}</dd>`).join('')}</dl>
    ${lot.cameras
      .map(
        (camera) => `<div class="camera" tabindex="0"><b>${camera.name}</b> guards ${camera.guards.join(' + ')}
          <small>${camera.coverage}% of ${Math.round(camera.area)} m² seen · ${camera.pos[2]} m up · ${Math.round(camera.hfov)}° FOV</small>
          <div class="bar"><i class="${camera.covered ? 'seen' : 'missed'}" style="width:${Math.min(100, camera.coverage)}%"></i></div></div>`,
      )
      .join('')}
    <small>${lot.cameras[0]?.sensor ?? ''}</small>`;
}

function deselect() {
  if (selected !== null) lotShapes.get(selected)?.classList.remove('selected');
  selected = null;
  lotCones.replaceChildren();
  lotCameras.replaceChildren();
  panel.hidden = true;
}

function select(id: number) {
  deselect();
  selected = id;
  lotShapes.get(id)!.classList.add('selected');
  const lot = plan.lots.find((l) => l.id === id)!;
  panel.innerHTML = describe(lot);
  panel.hidden = false;
  panel.scrollTop = 0;
  panel.style.top = `${stage.offsetTop + 12}px`;
  panel.style.maxHeight = getComputedStyle(panel).position === 'absolute' ? `${stage.offsetHeight - 24}px` : '';
  panel.querySelector('.close')!.addEventListener('click', () => {
    deselect();
    setView(wholeMap());
  });

  // Pointing at a camera, on the map or in the panel, picks out its cone.
  const rows = panel.querySelectorAll<HTMLElement>('.camera');
  const cones = lot.cameras.map((camera) => addCone(lotCones, camera, 14));
  const dots = lot.cameras.map(({ pos }) => add(lotCameras, 'circle', { class: 'camera', cx: pos[0], cy: pos[1], r: 0.9 }));
  const point = (index: number, on: boolean) => {
    dots[index].classList.toggle('pointed', on);
    rows[index].classList.toggle('pointed', on);
    cones.forEach((cone, i) => (cone.style.opacity = on && i !== index ? '0.15' : ''));
  };
  lot.cameras.forEach((_, i) => {
    for (const element of [dots[i], rows[i]]) {
      element.addEventListener('pointerenter', () => point(i, true));
      element.addEventListener('pointerleave', () => point(i, false));
    }
    rows[i].addEventListener('focus', () => point(i, true));
    rows[i].addEventListener('blur', () => point(i, false));
  });
  zoomTo(lot);
}

// ---- pan and zoom ----

let drag: { x: number; y: number; view: View } | null = null;
let dragged = false;
// The wheel zooms only after a click on the map, until the pointer leaves; before that it scrolls the page.
let wheelZooms = false;

svg.addEventListener('pointerdown', (e) => {
  if (!view) return;
  drag = { x: e.clientX, y: e.clientY, view };
  dragged = false;
  wheelZooms = true;
});
svg.addEventListener('pointermove', (e) => {
  if (!drag || !svg.classList.contains('zoomed')) return;
  const [dx, dy] = [e.clientX - drag.x, e.clientY - drag.y];
  if (Math.abs(dx) + Math.abs(dy) > 4) dragged = true;
  if (!dragged) return;
  svg.classList.add('dragging');
  const [x, y, width, height] = drag.view;
  const scale = width / svg.clientWidth;
  setView([x - dx * scale, y - dy * scale, width, height]);
});
for (const end of ['pointerup', 'pointercancel']) {
  addEventListener(end, () => {
    drag = null;
    svg.classList.remove('dragging');
  });
}
svg.addEventListener('pointerleave', () => (wheelZooms = false));
svg.addEventListener(
  'wheel',
  (e) => {
    if (!view || !(wheelZooms || e.ctrlKey)) return; // a trackpad pinch arrives as a wheel with ctrlKey
    e.preventDefault();
    const box = svg.getBoundingClientRect();
    zoom(Math.exp(e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)), (e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height);
  },
  { passive: false },
);
map.querySelectorAll<HTMLElement>('[data-zoom]').forEach((button) => {
  button.addEventListener('click', () => view && zoom(Number(button.dataset.zoom)));
});
find('[data-reset]').addEventListener('click', () => {
  if (!view) return;
  deselect();
  setView(wholeMap());
});
showTrees.addEventListener('change', () => plan && applyLayers());
showCameras.addEventListener('change', () => plan && applyLayers());

// ---- settings ----

const network = find<HTMLSelectElement>('[name=network]');
const seed = find<HTMLInputElement>('[name=seed]');
const stepped = ['density', 'trees'].map((name) => {
  const input = find<HTMLInputElement>(`[name=${name}]`);
  const steps: { shown: string; plan?: string }[] = JSON.parse(input.dataset.steps!);
  return { input, step: () => steps[Number(input.value)] };
});
const sliders = [{ input: seed, shown: () => seed.value }, ...stepped.map(({ input, step }) => ({ input, shown: () => step().shown }))];
const label = () => sliders.forEach(({ input, shown }) => (input.closest('label')!.querySelector('output')!.textContent = shown()));

const plannedKey = () => stepped.map(({ step }) => step().plan).find(Boolean) ?? `net-${network.value}-${seed.value}`;

let latest = 0;
async function load() {
  const request = ++latest;
  map.setAttribute('aria-busy', 'true');
  const problem = find('.problem');
  try {
    const next = await loadPlan(plannedKey());
    if (request !== latest) return;
    show(next);
    problem.textContent = '';
  } catch (error) {
    console.error(error);
    if (request === latest) problem.textContent = "That plan didn't load.";
  }
  if (request === latest) map.setAttribute('aria-busy', 'false');
}

for (const { input } of sliders) input.addEventListener('input', label);
// Plans change one setting at a time: density and trees start again from the base plan, and
// the other controls go back to their defaults.
for (const input of [network, seed, ...stepped.map(({ input }) => input)]) {
  input.addEventListener('change', () => {
    const street = input === network || input === seed;
    if (!street) [network.value, seed.value] = BASE_PLAN.split('-').slice(1);
    for (const other of stepped) if (other.input !== input) other.input.value = other.input.defaultValue;
    label();
    load();
  });
}

whenNear(map, () => {
  load();
  new ResizeObserver(() => {
    if (view && !svg.classList.contains('zoomed')) setView(wholeMap());
  }).observe(svg);
});
