// ../wee-wonderer/src/scan/orient-scan.ts
import * as THREE from "three";
var UP = new THREE.Vector3(0, 1, 0);
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = a + 1831565813 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function robustFit(pos) {
  const n = pos.count;
  const stride = Math.max(1, Math.floor(n / 4e4));
  const xs = [], ys = [], zs = [];
  for (let i = 0; i < n; i += stride) {
    xs.push(pos.getX(i));
    ys.push(pos.getY(i));
    zs.push(pos.getZ(i));
  }
  const med = (a) => {
    a.sort((p, r) => p - r);
    return a[a.length >> 1];
  };
  const cx = med(xs), cy = med(ys), cz = med(zs);
  const d = [];
  for (let i = 0; i < n; i += stride) d.push(Math.hypot(pos.getX(i) - cx, pos.getY(i) - cy, pos.getZ(i) - cz));
  d.sort((p, r) => p - r);
  return { center: new THREE.Vector3(cx, cy, cz), radius: d[Math.floor(d.length * 0.9)] || 1 };
}
var PLANE_BAND = 0.012;
var NEAR = 0.1;
var FLOOR_SHARE_MIN = 0.02;
var MISS_ODDS = 1e-6;
var TRIES = Math.ceil(Math.log(MISS_ODDS) / Math.log(1 - FLOOR_SHARE_MIN));
var DRAWS_MAX = TRIES * 20;
var NEIGHBOUR_DRAWS = 32;
var CELLS_OUT = 500;
var REFITS_MAX = 20;
var SETTLED = THREE.MathUtils.degToRad(0.01);
var CANDIDATES = 8;
var SPREAD_MIN = Math.sin(THREE.MathUtils.degToRad(13)) ** 2;
var SAME_PLANE = THREE.MathUtils.degToRad(3);
function ransacFloorNormal(P, r, rng, maxTiltDeg = 35) {
  const thresh = r * PLANE_BAND, near = r * NEAR;
  const minCos = Math.cos(THREE.MathUtils.degToRad(maxTiltDeg));
  const W = 2 * CELLS_OUT + 1, inGrid = (i) => Math.abs(i) <= CELLS_OUT;
  const cellOf = (x, y, z) => {
    const ix = Math.floor(x / near), iy = Math.floor(y / near), iz = Math.floor(z / near);
    return inGrid(ix) && inGrid(iy) && inGrid(iz) ? ((ix + CELLS_OUT) * W + iy + CELLS_OUT) * W + iz + CELLS_OUT : -1;
  };
  const cells = /* @__PURE__ */ new Map();
  P.forEach((p, i) => {
    const k = cellOf(p.x, p.y, p.z);
    if (k < 0) return;
    const c = cells.get(k);
    if (c) c.push(i);
    else cells.set(k, [i]);
  });
  const neighbour = (a) => {
    for (let t = 0; t < NEIGHBOUR_DRAWS; t++) {
      const c = cells.get(cellOf(a.x + ((rng() * 3 | 0) - 1) * near, a.y + ((rng() * 3 | 0) - 1) * near, a.z + ((rng() * 3 | 0) - 1) * near));
      if (!c) continue;
      const q = P[c[rng() * c.length | 0]], d = q.distanceTo(a);
      if (d > near / 3 && d < near) return q;
    }
    return null;
  };
  const e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), nrm = new THREE.Vector3();
  const found = [];
  const step = Math.max(1, Math.floor(P.length / 8e3));
  for (let tries = 0, draws = 0; tries < TRIES && draws < DRAWS_MAX; draws++) {
    const a = P[rng() * P.length | 0], b = neighbour(a), c = b && neighbour(a);
    if (!b || !c) continue;
    e1.subVectors(b, a);
    e2.subVectors(c, a);
    nrm.crossVectors(e1, e2);
    if (nrm.lengthSq() < e1.lengthSq() * e2.lengthSq() * SPREAD_MIN) continue;
    tries++;
    nrm.normalize();
    if (nrm.y < 0) nrm.negate();
    if (nrm.y < minCos) continue;
    const d = nrm.dot(a);
    let count = 0;
    for (let i = 0; i < P.length; i += step) if (Math.abs(nrm.dot(P[i]) - d) < thresh) count++;
    const same = found.find((f) => f.n.angleTo(nrm) < SAME_PLANE && Math.abs(f.off - d) < thresh);
    if (same) {
      if (count > same.count) {
        same.n.copy(nrm);
        same.off = d;
        same.count = count;
      }
      continue;
    }
    if (found.length < CANDIDATES) found.push({ n: nrm.clone(), off: d, count });
    else {
      const least = found.reduce((m, f) => f.count < m.count ? f : m);
      if (count > least.count) {
        least.n.copy(nrm);
        least.off = d;
        least.count = count;
      }
    }
  }
  if (!found.length) return new THREE.Vector3(0, 1, 0);
  let best = found[0], bestCount = -1;
  for (const f of found) {
    refitPlane(P, f, thresh);
    if (f.n.y < 0) {
      f.n.negate();
      f.off = -f.off;
    }
    let count = 0;
    for (const q of P) if (Math.abs(f.n.dot(q) - f.off) < thresh) count++;
    if (count > bestCount) {
      bestCount = count;
      best = f;
    }
  }
  return best.n;
}
function refitPlane(P, plane, thresh) {
  const best = plane.n, u = new THREE.Vector3(), v = new THREE.Vector3(), was = new THREE.Vector3();
  let off = plane.off;
  for (let pass = 0; pass < REFITS_MAX; pass++) {
    was.copy(best);
    u.set(1, 0, 0).cross(best);
    if (u.lengthSq() < 0.5) u.set(0, 0, 1).cross(best);
    u.normalize();
    v.crossVectors(best, u);
    let suu = 0, suv = 0, svv = 0, su = 0, sv = 0, sw = 0, suw = 0, svw = 0, n = 0;
    for (const p of P) {
      const w = best.dot(p) - off;
      if (Math.abs(w) >= thresh) continue;
      const pu = u.dot(p), pv = v.dot(p);
      suu += pu * pu;
      suv += pu * pv;
      svv += pv * pv;
      su += pu;
      sv += pv;
      sw += w;
      suw += pu * w;
      svw += pv * w;
      n++;
    }
    if (n < 3) break;
    const M = [[suu, suv, su], [suv, svv, sv], [su, sv, n]], rhs = [suw, svw, sw];
    const det3 = (m) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
    const D = det3(M);
    if (D === 0) break;
    const col = (k) => M.map((row, i) => row.map((x, j) => j === k ? rhs[i] : x));
    const alpha = det3(col(0)) / D, beta = det3(col(1)) / D, gamma = det3(col(2)) / D;
    const len = Math.hypot(1, alpha, beta);
    best.addScaledVector(u, -alpha).addScaledVector(v, -beta).divideScalar(len);
    off = (off + gamma) / len;
    if (best.angleTo(was) < SETTLED) break;
  }
  plane.off = off;
}
function dominantYaw(xs, zs) {
  const n = xs.length;
  if (n < 16) return 0;
  const xr = new Float64Array(n), zr = new Float64Array(n);
  const robustExtent = (a) => {
    a.sort();
    return a[Math.floor(n * 0.98)] - a[Math.floor(n * 0.02)];
  };
  let bestTheta = 0, bestArea = Infinity;
  for (let deg = 0; deg < 90; deg++) {
    const th = THREE.MathUtils.degToRad(deg), c = Math.cos(th), s = Math.sin(th);
    for (let i = 0; i < n; i++) {
      xr[i] = xs[i] * c - zs[i] * s;
      zr[i] = xs[i] * s + zs[i] * c;
    }
    const area = robustExtent(xr) * robustExtent(zr);
    if (area < bestArea) {
      bestArea = area;
      bestTheta = th;
    }
  }
  return bestTheta;
}
function orientScan(pos, roughFlipXDeg = 180) {
  const fit = robustFit(pos);
  const rough = new THREE.Quaternion().setFromEuler(new THREE.Euler(THREE.MathUtils.degToRad(roughFlipXDeg), 0, 0));
  const S = [];
  const st = Math.max(1, Math.floor(pos.count / 6e4));
  for (let i = 0; i < pos.count; i += st)
    S.push(new THREE.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i)).sub(fit.center).applyQuaternion(rough));
  const rng = mulberry32(2654435769);
  const normal = ransacFloorNormal(S, fit.radius, rng);
  const fix = new THREE.Quaternion().setFromUnitVectors(normal, UP);
  const lev = S.map((p) => p.clone().applyQuaternion(fix));
  const stepYaw = Math.max(1, Math.floor(lev.length / 8e3));
  const xs = [], zs = [];
  for (let i = 0; i < lev.length; i += stepYaw) {
    xs.push(lev[i].x);
    zs.push(lev[i].z);
  }
  const yaw = dominantYaw(xs, zs);
  const yawQuat = new THREE.Quaternion().setFromAxisAngle(UP, -yaw);
  const quaternion = yawQuat.clone().multiply(fix).multiply(rough);
  const ys = lev.map((p) => p.y).sort((a, b) => a - b);
  const floorY = ys[Math.floor(ys.length * 0.06)];
  return { center: fit.center, quaternion, floorOffsetY: -floorY, radius: fit.radius, tiltDeg: THREE.MathUtils.radToDeg(normal.angleTo(UP)) };
}

// ../wee-wonderer/src/scan/clean-scan-core.ts
import * as THREE2 from "three";
var median = (a) => {
  a.sort((p, q) => p - q);
  return a[a.length >> 1];
};
var pct = (sorted, p) => sorted[Math.min(sorted.length - 1, Math.max(0, Math.floor(sorted.length * p)))];
function eigenExtremes(xx, xy, xz, yy, yz, zz) {
  const off = xy * xy + xz * xz + yz * yz;
  const q = (xx + yy + zz) / 3;
  const p = Math.sqrt(((xx - q) ** 2 + (yy - q) ** 2 + (zz - q) ** 2 + 2 * off) / 6);
  if (p < 1e-30) return { largest: q, smallest: q };
  const a = (xx - q) / p, d = (yy - q) / p, f = (zz - q) / p, b = xy / p, c = xz / p, e = yz / p;
  const r = Math.max(-1, Math.min(1, (a * (d * f - e * e) - b * (b * f - e * c) + c * (b * e - d * c)) / 2));
  const phi = Math.acos(r) / 3;
  return { largest: q + 2 * p * Math.cos(phi), smallest: q + 2 * p * Math.cos(phi + 2 * Math.PI / 3) };
}
var FLAT_MAX = 0.1;
var SOLID_MIN = 0.5;
function cleanMasks(scan, opts = {}) {
  const ALPHA_MIN = opts.alphaMin ?? 0.35;
  const SCALE_CAP_MUL = opts.scaleCapMul ?? 4;
  const MIN_MASS = opts.minMass ?? 4;
  const GRID = opts.grid ?? 160;
  const CEIL_PCT = opts.ceil ?? 0.98;
  const WALL_PCT = opts.wall ?? 0.99;
  const MARGIN = opts.margin ?? 0.08;
  const FLOOR_MARGIN = opts.floorMargin ?? 0.03;
  const { centers, covariances, colors } = scan;
  const count = centers.length / 3;
  const o = orientScan(new THREE2.BufferAttribute(centers, 3));
  const cx = o.center.x, cy = o.center.y, cz = o.center.z, radius = o.radius;
  const alpha = new Float32Array(count), sizeOf = new Float32Array(count), surface = new Uint8Array(count);
  for (let i = 0; i < count; i++) {
    alpha[i] = colors[i * 4 + 3] / 255;
    const c = i * 6, e = eigenExtremes(covariances[c], covariances[c + 1], covariances[c + 2], covariances[c + 3], covariances[c + 4], covariances[c + 5]);
    sizeOf[i] = Math.sqrt(Math.max(0, e.largest));
    surface[i] = Math.sqrt(Math.max(0, e.smallest)) <= FLAT_MAX * sizeOf[i] && alpha[i] >= SOLID_MIN ? 1 : 0;
  }
  const sampleStride = Math.max(1, Math.floor(count / 4e4));
  const sizeSample = [];
  for (let i = 0; i < count; i += sampleStride) sizeSample.push(sizeOf[i]);
  const scaleCap = median(sizeSample) * SCALE_CAP_MUL;
  const voxel = 2 * radius / GRID;
  const key = (i) => {
    const vx = Math.floor((centers[i * 3] - cx) / voxel), vy = Math.floor((centers[i * 3 + 1] - cy) / voxel), vz = Math.floor((centers[i * 3 + 2] - cz) / voxel);
    return (vx + 524288) * 1099511627776 + (vy + 524288) * 1048576 + (vz + 524288);
  };
  const solid = new Uint8Array(count), mass = /* @__PURE__ */ new Map();
  for (let i = 0; i < count; i++) {
    if (alpha[i] < ALPHA_MIN || sizeOf[i] > scaleCap) continue;
    solid[i] = 1;
    const k = key(i);
    mass.set(k, (mass.get(k) ?? 0) + alpha[i]);
  }
  let solidCount = 0;
  for (let i = 0; i < count; i++) if (solid[i] && (mass.get(key(i)) ?? 0) < MIN_MASS) solid[i] = 0;
  else if (solid[i]) solidCount++;
  const boxFrom = solidCount ? solid : new Uint8Array(count).fill(1);
  const drawn = new Uint8Array(count).fill(1);
  if (opts.crop ?? true) {
    const lx = new Float32Array(count), ly = new Float32Array(count), lz = new Float32Array(count);
    const v = new THREE2.Vector3();
    for (let i = 0; i < count; i++) {
      v.set(centers[i * 3], centers[i * 3 + 1], centers[i * 3 + 2]).sub(o.center).applyQuaternion(o.quaternion);
      lx[i] = v.x;
      ly[i] = v.y + o.floorOffsetY;
      lz[i] = v.z;
    }
    const pick = (a) => {
      const out = [];
      for (let i = 0; i < count; i++) if (boxFrom[i]) out.push(a[i]);
      return Float32Array.from(out).sort();
    };
    const sx = pick(lx), sy = pick(ly), sz = pick(lz);
    const spanX = pct(sx, WALL_PCT) - pct(sx, 1 - WALL_PCT), spanZ = pct(sz, WALL_PCT) - pct(sz, 1 - WALL_PCT), ceil = pct(sy, CEIL_PCT);
    const minX = pct(sx, 1 - WALL_PCT) - MARGIN * spanX, maxX = pct(sx, WALL_PCT) + MARGIN * spanX;
    const minZ = pct(sz, 1 - WALL_PCT) - MARGIN * spanZ, maxZ = pct(sz, WALL_PCT) + MARGIN * spanZ;
    const minY = -FLOOR_MARGIN * radius, maxY = ceil + MARGIN * ceil;
    for (let i = 0; i < count; i++) drawn[i] = lx[i] >= minX && lx[i] <= maxX && ly[i] >= minY && ly[i] <= maxY && lz[i] >= minZ && lz[i] <= maxZ ? 1 : 0;
  }
  const collision = new Uint8Array(count);
  for (let i = 0; i < count; i++) collision[i] = drawn[i] && (sizeOf[i] <= scaleCap || surface[i]) ? 1 : 0;
  return { drawn, collision, tiltDeg: o.tiltDeg };
}

// ../wee-wonderer/src/scan/parse-scan.ts
import { GaussianSplatPLYLoader } from "three/addons/loaders/GaussianSplatPLYLoader.js";
import { SPZLoader } from "three/addons/loaders/SPZLoader.js";
async function parseScan(body) {
  const head = new Uint8Array(body, 0, Math.min(3, body.byteLength));
  if (String.fromCharCode(...head) === "ply") return new GaussianSplatPLYLoader().parse(body);
  return await new SPZLoader().parse(body);
}
async function parseScanArrays(body) {
  const geometry = await parseScan(body);
  const sphericalHarmonics = {};
  for (const name of Object.keys(geometry.attributes)) {
    if (name.startsWith("sphericalHarmonics")) sphericalHarmonics[name] = geometry.getAttribute(name).array;
  }
  return {
    centers: geometry.getAttribute("position").array,
    covariances: geometry.getAttribute("covariance").array,
    colors: geometry.getAttribute("color").array,
    sphericalHarmonics
  };
}
export {
  cleanMasks,
  orientScan,
  parseScanArrays
};
