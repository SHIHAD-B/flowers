export const GRID_W = 176;
export const GRID_H = 214;

export const MAT_EMPTY = 0;
export const MAT_TULIP = 1;
export const MAT_STEM = 2;
export const MAT_LEAF = 3;
export const MAT_BUD = 4;
export const MAT_PAPER = 5;
export const MAT_RIBBON = 6;

export type BouquetPhase = "rising" | "gathering" | "tying" | "rotating";

export interface BouquetAnimState {
  time: number;
  phase: BouquetPhase;
  phaseProgress: number;
  rotY: number;
  rotX: number;
}

export interface GridFrame {
  width: number;
  height: number;
  depth: Float32Array;
  r: Uint8Array;
  g: Uint8Array;
  b: Uint8Array;
  mat: Uint8Array;
  lum: Uint8Array;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface TulipSpec {
  targetX: number;
  targetY: number;
  targetZ: number;
  tiltX: number;
  tiltZ: number;
  yaw: number;
  scale: number;
  spreadX: number;
  spreadZ: number;
  delay: number;
  hueShift: number;
}

// 13 plump, tightly packed velvety coral-pink Dutch tulips arranged in a lush florist dome
const TULIP_SPECS: TulipSpec[] = [
  // Top crown row (3)
  { targetX: -0.46, targetY: 1.32, targetZ: -0.18, tiltX: -0.05, tiltZ: 0.14, yaw: 0.4, scale: 1.06, spreadX: -1.12, spreadZ: -0.25, delay: 0.0, hueShift: -6 },
  { targetX: -0.04, targetY: 1.48, targetZ: -0.20, tiltX: -0.08, tiltZ: 0.02, yaw: 1.3, scale: 1.08, spreadX: 0.02, spreadZ: -0.32, delay: 0.07, hueShift: 4 },
  { targetX: 0.46, targetY: 1.24, targetZ: -0.16, tiltX: -0.05, tiltZ: -0.16, yaw: 2.2, scale: 1.05, spreadX: 1.12, spreadZ: -0.22, delay: 0.14, hueShift: -3 },

  // Upper-mid lush ring (4)
  { targetX: -0.66, targetY: 0.90, targetZ: 0.04, tiltX: 0.10, tiltZ: 0.24, yaw: 0.8, scale: 1.04, spreadX: -1.38, spreadZ: 0.08, delay: 0.20, hueShift: -5 },
  { targetX: -0.24, targetY: 1.06, targetZ: 0.12, tiltX: 0.10, tiltZ: 0.08, yaw: 1.8, scale: 1.08, spreadX: -0.62, spreadZ: 0.15, delay: 0.26, hueShift: 5 },
  { targetX: 0.24, targetY: 1.02, targetZ: 0.12, tiltX: 0.10, tiltZ: -0.08, yaw: 0.3, scale: 1.06, spreadX: 0.64, spreadZ: 0.14, delay: 0.32, hueShift: 2 },
  { targetX: 0.66, targetY: 0.86, targetZ: 0.04, tiltX: 0.10, tiltZ: -0.24, yaw: 2.6, scale: 1.04, spreadX: 1.38, spreadZ: 0.08, delay: 0.38, hueShift: -4 },

  // Front focal plump row (3 big hero tulips + 1 side accent)
  { targetX: -0.50, targetY: 0.58, targetZ: 0.34, tiltX: 0.24, tiltZ: 0.20, yaw: 1.4, scale: 1.10, spreadX: -1.04, spreadZ: 0.42, delay: 0.44, hueShift: 3 },
  { targetX: 0.02, targetY: 0.74, targetZ: 0.36, tiltX: 0.20, tiltZ: -0.02, yaw: 0.2, scale: 1.10, spreadX: -0.14, spreadZ: 0.46, delay: 0.50, hueShift: 6 },
  { targetX: 0.50, targetY: 0.62, targetZ: 0.32, tiltX: 0.22, tiltZ: -0.22, yaw: 2.1, scale: 1.08, spreadX: 1.04, spreadZ: 0.40, delay: 0.56, hueShift: -4 },
  { targetX: 0.22, targetY: 0.42, targetZ: 0.44, tiltX: 0.28, tiltZ: -0.08, yaw: 1.1, scale: 1.08, spreadX: 0.38, spreadZ: 0.50, delay: 0.62, hueShift: 4 },

  // Back fill tulips so 3D rotation looks full from behind too (2)
  { targetX: -0.34, targetY: 0.88, targetZ: -0.44, tiltX: -0.26, tiltZ: 0.18, yaw: 2.8, scale: 1.04, spreadX: -0.82, spreadZ: -0.55, delay: 0.24, hueShift: -5 },
  { targetX: 0.34, targetY: 0.86, targetZ: -0.42, tiltX: -0.26, tiltZ: -0.18, yaw: 1.6, scale: 1.04, spreadX: 0.82, spreadZ: -0.55, delay: 0.30, hueShift: 2 },
];

// Soft sage-green & warm-cream flower buds tucked naturally between the pink tulips
const FILLER_BUDS: Vec3[] = [
  { x: -0.52, y: 1.04, z: 0.22 },
  { x: -0.46, y: 1.12, z: 0.18 },
  { x: -0.38, y: 0.88, z: 0.32 },
  { x: -0.14, y: 0.96, z: 0.34 },
  { x: 0.28, y: 0.90, z: 0.30 },
  { x: 0.36, y: 0.98, z: 0.24 },
  { x: 0.46, y: 0.82, z: 0.24 },
  { x: -0.02, y: 1.24, z: 0.08 },
  { x: -0.22, y: 1.36, z: -0.06 },
  { x: 0.22, y: 1.30, z: -0.06 },
  { x: -0.06, y: 0.42, z: 0.42 },
  { x: -0.24, y: 0.62, z: 0.38 },
];

function clamp01(t: number): number {
  return t < 0 ? 0 : t > 1 ? 1 : t;
}

function easeOutCubic(t: number): number {
  const u = 1 - clamp01(t);
  return 1 - u * u * u;
}

function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function easeOutBack(t: number): number {
  const x = clamp01(t);
  const c1 = 1.45;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function createGridFrame(): GridFrame {
  const size = GRID_W * GRID_H;
  return {
    width: GRID_W,
    height: GRID_H,
    depth: new Float32Array(size),
    r: new Uint8Array(size),
    g: new Uint8Array(size),
    b: new Uint8Array(size),
    mat: new Uint8Array(size),
    lum: new Uint8Array(size),
  };
}

export function clearGridFrame(frame: GridFrame): void {
  frame.depth.fill(-1e9);
  frame.mat.fill(MAT_EMPTY);
}

export function getPhaseInfo(time: number): { phase: BouquetPhase; phaseProgress: number } {
  if (time < 2.6) {
    return { phase: "rising", phaseProgress: clamp01(time / 2.6) };
  }
  if (time < 5.0) {
    return { phase: "gathering", phaseProgress: clamp01((time - 2.6) / 2.4) };
  }
  if (time < 7.8) {
    return { phase: "tying", phaseProgress: clamp01((time - 5.0) / 2.8) };
  }
  return { phase: "rotating", phaseProgress: 1 };
}

function rotateEuler(v: Vec3, rx: number, ry: number, rz: number): Vec3 {
  const cz = Math.cos(rz);
  const sz = Math.sin(rz);
  const x1 = v.x * cz - v.y * sz;
  const y1 = v.x * sz + v.y * cz;
  const z1 = v.z;

  const cx = Math.cos(rx);
  const sx = Math.sin(rx);
  const y2 = y1 * cx - z1 * sx;
  const z2 = y1 * sx + z1 * cx;
  const x2 = x1;

  const cy = Math.cos(ry);
  const sy = Math.sin(ry);
  return {
    x: x2 * cy + z2 * sy,
    y: y2,
    z: -x2 * sy + z2 * cy,
  };
}

function normalize(v: Vec3): Vec3 {
  const len = Math.hypot(v.x, v.y, v.z) || 1;
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

function cross(a: Vec3, b: Vec3): Vec3 {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

function sub(a: Vec3, b: Vec3): Vec3 {
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
}

// Warm golden key light from upper-left matching the volumetric light beam + soft bounce
const LIGHT_KEY = normalize({ x: -0.62, y: 0.58, z: 0.54 });
const LIGHT_FILL = normalize({ x: 0.42, y: -0.15, z: 0.78 });
const LIGHT_RIM = normalize({ x: 0.58, y: 0.38, z: -0.55 });
const HALF_KEY = normalize({ x: LIGHT_KEY.x, y: LIGHT_KEY.y, z: LIGHT_KEY.z + 1.0 });

interface ProjectedVertex {
  sx: number;
  sy: number;
  z: number;
  nx: number;
  ny: number;
  nz: number;
  cr: number;
  cg: number;
  cb: number;
  ao: number;
}

const CAM_Z = 5.45;
const FOV_SCALE = 245;
const CENTER_X = GRID_W * 0.5;
const CENTER_Y = GRID_H * 0.45;

function transformDir(
  d: Vec3,
  cosY: number,
  sinY: number,
  cosX: number,
  sinX: number
): Vec3 {
  const rx = d.x * cosY + d.z * sinY;
  const rz = -d.x * sinY + d.z * cosY;
  const ry = d.y;
  const wy = ry * cosX - rz * sinX;
  const wz = ry * sinX + rz * cosX;
  return normalize({ x: rx, y: wy, z: wz });
}

function transformAndProject(
  p: Vec3,
  n: Vec3,
  cr: number,
  cg: number,
  cb: number,
  ao: number,
  cosY: number,
  sinY: number,
  cosX: number,
  sinX: number
): ProjectedVertex {
  const rx = p.x * cosY + p.z * sinY;
  const rz = -p.x * sinY + p.z * cosY;
  const ry = p.y;

  const wy = ry * cosX - rz * sinX;
  const wz = ry * sinX + rz * cosX;
  const wx = rx;

  const wn = transformDir(n, cosY, sinY, cosX, sinX);
  const invZ = 1 / Math.max(0.8, CAM_Z - wz);
  return {
    sx: CENTER_X + wx * FOV_SCALE * invZ,
    sy: CENTER_Y - wy * FOV_SCALE * invZ,
    z: wz,
    nx: wn.x,
    ny: wn.y,
    nz: wn.z,
    cr,
    cg,
    cb,
    ao,
  };
}

function clampByte(n: number): number {
  return n < 0 ? 0 : n > 255 ? 255 : n | 0;
}

// Velvety matte per-pixel shaded scanline triangle rasterizer (organic, non-plastic)
function rasterizeTriangleSmooth(
  frame: GridFrame,
  v0: ProjectedVertex,
  v1: ProjectedVertex,
  v2: ProjectedVertex,
  mat: number
): void {
  const area = (v1.sx - v0.sx) * (v2.sy - v0.sy) - (v2.sx - v0.sx) * (v1.sy - v0.sy);
  if (Math.abs(area) < 0.01) return;

  const minX = Math.max(0, Math.floor(Math.min(v0.sx, v1.sx, v2.sx)));
  const maxX = Math.min(GRID_W - 1, Math.ceil(Math.max(v0.sx, v1.sx, v2.sx)));
  const minY = Math.max(0, Math.floor(Math.min(v0.sy, v1.sy, v2.sy)));
  const maxY = Math.min(GRID_H - 1, Math.ceil(Math.max(v0.sy, v1.sy, v2.sy)));

  const invArea = 1 / area;
  const isTulip = mat === MAT_TULIP;
  const isRibbon = mat === MAT_RIBBON;
  const isPaper = mat === MAT_PAPER;

  for (let py = minY; py <= maxY; py++) {
    const cy = py + 0.5;
    for (let px = minX; px <= maxX; px++) {
      const cx = px + 0.5;
      const w0 = ((v1.sx - cx) * (v2.sy - cy) - (v2.sx - cx) * (v1.sy - cy)) * invArea;
      const w1 = ((v2.sx - cx) * (v0.sy - cy) - (v0.sx - cx) * (v2.sy - cy)) * invArea;
      const w2 = 1 - w0 - w1;
      if (w0 >= -0.001 && w1 >= -0.001 && w2 >= -0.001) {
        const z = w0 * v0.z + w1 * v1.z + w2 * v2.z;
        const idx = py * GRID_W + px;
        if (z > frame.depth[idx]) {
          let nx = w0 * v0.nx + w1 * v1.nx + w2 * v2.nx;
          let ny = w0 * v0.ny + w1 * v1.ny + w2 * v2.ny;
          let nz = w0 * v0.nz + w1 * v1.nz + w2 * v2.nz;
          const nLen = Math.hypot(nx, ny, nz) || 1;
          nx /= nLen;
          ny /= nLen;
          nz /= nLen;
          if (nz < 0) {
            nx = -nx;
            ny = -ny;
            nz = -nz;
          }

          // Soft wrap-diffuse lighting for velvety organic petals (no harsh plastic terminator)
          const rawKey = nx * LIGHT_KEY.x + ny * LIGHT_KEY.y + nz * LIGHT_KEY.z;
          const ndl = isTulip ? Math.max(0, (rawKey + 0.25) / 1.25) : Math.max(0, rawKey);
          const fill = Math.max(0, nx * LIGHT_FILL.x + ny * LIGHT_FILL.y + nz * LIGHT_FILL.z) * 0.22;
          const rimRaw = Math.max(0, nx * LIGHT_RIM.x + ny * LIGHT_RIM.y + nz * LIGHT_RIM.z);
          const rim = rimRaw * rimRaw * 0.16;

          // Subtle velvet sheen on tulip cheek + soft satin sheen only on ribbon
          const ndh = Math.max(0, nx * HALF_KEY.x + ny * HALF_KEY.y + nz * HALF_KEY.z);
          const spec = isRibbon ? Math.pow(ndh, 12) * 0.20 : isTulip ? Math.pow(ndh, 5) * 0.06 : 0;

          // Soft pearl-blush edge translucency on petals
          const velvet = isTulip ? Math.pow(1 - Math.min(1, nz), 2.2) * 0.14 : 0;

          const ao = w0 * v0.ao + w1 * v1.ao + w2 * v2.ao;
          const cr = w0 * v0.cr + w1 * v1.cr + w2 * v2.cr;
          const cg = w0 * v0.cg + w1 * v1.cg + w2 * v2.cg;
          const cb = w0 * v0.cb + w1 * v1.cb + w2 * v2.cb;

          // Subtle organic grain
          const grain = isPaper
            ? (((px + py) & 1) ? 5 : -5)
            : (((px & 1) ^ (py & 1)) ? 3 : -3);

          const lit = (0.24 + ndl * 0.78 + fill + rim) * ao;
          const fr = clampByte(cr * lit + (spec + velvet * 0.85) * 255 + grain);
          const fg = clampByte(cg * lit + (spec + velvet * 0.65) * 230 + grain * 0.85);
          const fb = clampByte(cb * lit + (spec + velvet * 0.62) * 224 + grain * 0.75);

          frame.depth[idx] = z;
          frame.r[idx] = fr;
          frame.g[idx] = fg;
          frame.b[idx] = fb;
          frame.mat[idx] = mat;
          frame.lum[idx] = clampByte(fr * 0.299 + fg * 0.587 + fb * 0.114);
        }
      }
    }
  }
}

function rasterizeQuadSmooth(
  frame: GridFrame,
  p00: ProjectedVertex,
  p10: ProjectedVertex,
  p11: ProjectedVertex,
  p01: ProjectedVertex,
  mat: number
): void {
  rasterizeTriangleSmooth(frame, p00, p10, p11, mat);
  rasterizeTriangleSmooth(frame, p00, p11, p01, mat);
}

function renderTubeSmooth(
  frame: GridFrame,
  points: Vec3[],
  radii: number[],
  sides: number,
  r: number,
  g: number,
  b: number,
  mat: number,
  cosY: number,
  sinY: number,
  cosX: number,
  sinX: number,
  aoStart = 0.65,
  aoEnd = 1.05
): void {
  const rings: ProjectedVertex[][] = [];

  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    const prev = points[Math.max(0, i - 1)];
    const next = points[Math.min(points.length - 1, i + 1)];
    const tangent = normalize(sub(next, prev));
    const up = Math.abs(tangent.y) < 0.92 ? { x: 0, y: 1, z: 0 } : { x: 1, y: 0, z: 0 };
    const right = normalize(cross(tangent, up));
    const forward = normalize(cross(right, tangent));
    const rad = radii[i];
    const ao = lerp(aoStart, aoEnd, i / Math.max(1, points.length - 1));

    const ring: ProjectedVertex[] = [];
    for (let s = 0; s < sides; s++) {
      const a = (s / sides) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const nDir: Vec3 = {
        x: right.x * ca + forward.x * sa,
        y: right.y * ca + forward.y * sa,
        z: right.z * ca + forward.z * sa,
      };
      const pt: Vec3 = {
        x: p.x + nDir.x * rad,
        y: p.y + nDir.y * rad,
        z: p.z + nDir.z * rad,
      };
      ring.push(transformAndProject(pt, nDir, r, g, b, ao, cosY, sinY, cosX, sinX));
    }
    rings.push(ring);
  }

  for (let i = 0; i < rings.length - 1; i++) {
    const r0 = rings[i];
    const r1 = rings[i + 1];
    for (let s = 0; s < sides; s++) {
      const sn = (s + 1) % sides;
      rasterizeQuadSmooth(frame, r0[s], r0[sn], r1[sn], r1[s], mat);
    }
  }
}

// Render one plump, velvety Dutch coral-pink tulip with deep burgundy inner cup & lush stem
function renderTulip(
  frame: GridFrame,
  spec: TulipSpec,
  headPos: Vec3,
  stemBase: Vec3,
  tiltX: number,
  tiltZ: number,
  bloomOpen: number,
  scale: number,
  cosY: number,
  sinY: number,
  cosX: number,
  sinX: number
): void {
  // 1. Thick, rich dark-olive green stem visible through the V-opening
  const stemPts: Vec3[] = [];
  const stemRadii: number[] = [];
  const stemSteps = 6;
  const midControl: Vec3 = {
    x: lerp(stemBase.x, headPos.x, 0.45) * 0.85,
    y: lerp(stemBase.y, headPos.y, 0.5),
    z: lerp(stemBase.z, headPos.z, 0.45) * 0.85,
  };
  for (let i = 0; i <= stemSteps; i++) {
    const t = i / stemSteps;
    const it = 1 - t;
    stemPts.push({
      x: it * it * stemBase.x + 2 * it * t * midControl.x + t * t * headPos.x,
      y: it * it * stemBase.y + 2 * it * t * midControl.y + t * t * headPos.y,
      z: it * it * stemBase.z + 2 * it * t * midControl.z + t * t * headPos.z,
    });
    stemRadii.push(lerp(0.046, 0.056, t) * scale);
  }
  renderTubeSmooth(
    frame,
    stemPts,
    stemRadii,
    6,
    68,
    108,
    34,
    MAT_STEM,
    cosY,
    sinY,
    cosX,
    sinX,
    0.45,
    1.02
  );

  // 2. Cupped tulip leaves hugging the stem bundle inside the V-opening
  const leafConfigs = [
    { rootIdx: 1, angleOff: 0.7, len: 0.92, arch: 0.22, width: 0.095 },
    { rootIdx: 2, angleOff: 3.6, len: 0.76, arch: 0.18, width: 0.082 },
  ];

  for (let lc = 0; lc < leafConfigs.length; lc++) {
    const cfg = leafConfigs[lc];
    const leafRoot = stemPts[cfg.rootIdx];
    const leafAngle = spec.yaw + cfg.angleOff;
    const dirX = Math.cos(leafAngle);
    const dirZ = Math.sin(leafAngle);
    const perpX = -dirZ;
    const perpZ = dirX;

    const leafSegs = 6;
    const leftPts: ProjectedVertex[] = [];
    const midPts: ProjectedVertex[] = [];
    const rightPts: ProjectedVertex[] = [];

    for (let i = 0; i <= leafSegs; i++) {
      const t = i / leafSegs;
      const reach = (0.04 + Math.pow(t, 1.35) * cfg.arch) * scale;
      const rise = (t * cfg.len - t * t * 0.12) * scale;
      const halfW = Math.sin(Math.pow(t, 0.72) * Math.PI) * cfg.width * scale;
      const cupDepth = halfW * 0.36;

      const cx = leafRoot.x + dirX * reach;
      const cy = leafRoot.y + rise;
      const cz = leafRoot.z + dirZ * reach;

      const nMid = normalize({ x: dirX * 0.6, y: 0.55, z: dirZ * 0.6 });
      const nLeft = normalize({ x: dirX * 0.4 + perpX * 0.75, y: 0.52, z: dirZ * 0.4 + perpZ * 0.75 });
      const nRight = normalize({ x: dirX * 0.4 - perpX * 0.75, y: 0.52, z: dirZ * 0.4 - perpZ * 0.75 });

      const aoBase = lerp(0.45, 0.98, Math.pow(t, 0.75));
      const gr = lerp(42, 78, t);
      const gg = lerp(74, 122, t);
      const gb = lerp(20, 38, t);

      midPts.push(
        transformAndProject(
          { x: cx - dirX * cupDepth * 0.4, y: cy, z: cz - dirZ * cupDepth * 0.4 },
          nMid,
          gr * 0.9,
          gg * 0.92,
          gb * 0.88,
          aoBase * 0.85,
          cosY,
          sinY,
          cosX,
          sinX
        )
      );
      leftPts.push(
        transformAndProject(
          { x: cx + perpX * halfW + dirX * cupDepth * 0.3, y: cy, z: cz + perpZ * halfW + dirZ * cupDepth * 0.3 },
          nLeft,
          gr,
          gg,
          gb,
          aoBase * 1.02,
          cosY,
          sinY,
          cosX,
          sinX
        )
      );
      rightPts.push(
        transformAndProject(
          { x: cx - perpX * halfW + dirX * cupDepth * 0.3, y: cy, z: cz - perpZ * halfW + dirZ * cupDepth * 0.3 },
          nRight,
          gr * 0.94,
          gg * 0.96,
          gb * 0.92,
          aoBase * 0.94,
          cosY,
          sinY,
          cosX,
          sinX
        )
      );
    }

    for (let i = 0; i < leafSegs; i++) {
      rasterizeQuadSmooth(frame, leftPts[i], midPts[i], midPts[i + 1], leftPts[i + 1], MAT_LEAF);
      rasterizeQuadSmooth(frame, midPts[i], rightPts[i], rightPts[i + 1], midPts[i + 1], MAT_LEAF);
    }
  }

  // 3. Deep dark-burgundy inner tulip heart (visible in the top cup opening like the reference!)
  const coreLocalCenter = rotateEuler({ x: 0, y: 0.30 * scale, z: 0 }, tiltX, 0, tiltZ);
  const coreNorm = rotateEuler({ x: 0, y: 1, z: 0 }, tiltX, 0, tiltZ);
  const coreCenter = transformAndProject(
    { x: headPos.x + coreLocalCenter.x, y: headPos.y + coreLocalCenter.y, z: headPos.z + coreLocalCenter.z },
    coreNorm,
    44,
    10,
    16,
    0.55,
    cosY,
    sinY,
    cosX,
    sinX
  );
  const coreSegs = 8;
  const coreRing: ProjectedVertex[] = [];
  for (let s = 0; s < coreSegs; s++) {
    const a = (s / coreSegs) * Math.PI * 2;
    const rad = 0.145 * scale * (0.86 + bloomOpen * 0.16);
    const local = rotateEuler(
      { x: Math.cos(a) * rad, y: 0.48 * scale, z: Math.sin(a) * rad },
      tiltX,
      spec.yaw,
      tiltZ
    );
    coreRing.push(
      transformAndProject(
        { x: headPos.x + local.x, y: headPos.y + local.y, z: headPos.z + local.z },
        coreNorm,
        74,
        22,
        28,
        0.68,
        cosY,
        sinY,
        cosX,
        sinX
      )
    );
  }
  for (let s = 0; s < coreSegs; s++) {
    const sn = (s + 1) % coreSegs;
    rasterizeTriangleSmooth(frame, coreCenter, coreRing[s], coreRing[sn], MAT_TULIP);
  }

  // 4. Six plump, overlapping velvety coral-rose tulip petals (classic rounded Dutch goblet)
  const baseR = clampByte(192 + spec.hueShift);
  const baseG = clampByte(54 + spec.hueShift * 0.5);
  const baseB = clampByte(66 + spec.hueShift * 0.5);

  const midR = clampByte(226 + spec.hueShift);
  const midG = clampByte(94 + spec.hueShift * 0.6);
  const midB = clampByte(104 + spec.hueShift * 0.6);

  const rimR = 248;
  const rimG = 186;
  const rimB = 190;

  const uSteps = 7;
  const vSteps = 6;

  for (let pIdx = 0; pIdx < 6; pIdx++) {
    const isOuter = pIdx >= 3;
    const baseAngle = spec.yaw + (pIdx % 3) * ((Math.PI * 2) / 3) + (isOuter ? Math.PI / 3 : 0);
    // Plump, fuller egg-goblet proportions matching the reference tulips
    const radiusMult = (isOuter ? 1.04 : 0.92) * (0.86 + bloomOpen * 0.16);
    const petalHeight = (isOuter ? 0.58 : 0.61) * scale;
    const angularWidth = isOuter ? 1.62 : 1.50;

    const grid: ProjectedVertex[][] = [];
    for (let iu = 0; iu <= uSteps; iu++) {
      const u = iu / uSteps;
      // Full rounded belly curving softly inward at the top rim
      const cupRadius =
        (0.055 + Math.sin(Math.pow(u, 0.58) * Math.PI * 0.88) * 0.255) *
        radiusMult *
        scale;
      const yLocal = u * petalHeight;
      const widthScale = Math.sin(Math.pow(u, 0.52) * Math.PI * 0.88) * 0.92 + 0.14;

      const colR = u < 0.52 ? lerp(baseR, midR, u / 0.52) : lerp(midR, rimR, ((u - 0.52) / 0.48) * 0.62);
      const colG = u < 0.52 ? lerp(baseG, midG, u / 0.52) : lerp(midG, rimG, ((u - 0.52) / 0.48) * 0.68);
      const colB = u < 0.52 ? lerp(baseB, midB, u / 0.52) : lerp(midB, rimB, ((u - 0.52) / 0.48) * 0.68);

      const nyLocal = lerp(-0.52, 0.38, u);

      const row: ProjectedVertex[] = [];
      for (let iv = 0; iv <= vSteps; iv++) {
        const v = iv / vSteps - 0.5;
        const theta = baseAngle + v * angularWidth * widthScale;
        const bulge = (1 - 4 * v * v) * 0.036 * Math.sin(u * Math.PI) * scale;
        const r = cupRadius + bulge;
        const tipDrop = 4 * v * v * Math.pow(u, 2.0) * 0.036 * scale;

        const posLocal = rotateEuler(
          { x: Math.cos(theta) * r, y: yLocal - tipDrop, z: Math.sin(theta) * r },
          tiltX,
          0,
          tiltZ
        );
        const normLocal = normalize(
          rotateEuler(
            { x: Math.cos(theta), y: nyLocal, z: Math.sin(theta) },
            tiltX,
            0,
            tiltZ
          )
        );

        // Deep velvety crease darkening along petal edges so each overlapping petal reads clearly
        const vEdge = Math.abs(v) * 2;
        const ao =
          lerp(0.62, 1.12, Math.pow(u, 0.65)) *
          lerp(1.06, 0.72, vEdge * vEdge) *
          (isOuter ? 1.0 : 0.90);

        row.push(
          transformAndProject(
            { x: headPos.x + posLocal.x, y: headPos.y + posLocal.y, z: headPos.z + posLocal.z },
            normLocal,
            colR,
            colG,
            colB,
            ao,
            cosY,
            sinY,
            cosX,
            sinX
          )
        );
      }
      grid.push(row);
    }

    for (let iu = 0; iu < uSteps; iu++) {
      for (let iv = 0; iv < vSteps; iv++) {
        rasterizeQuadSmooth(frame, grid[iu][iv], grid[iu][iv + 1], grid[iu + 1][iv + 1], grid[iu + 1][iv], MAT_TULIP);
      }
    }
  }
}

// Soft sage-green & warm-cream flower buds tucked between tulips
function renderFillerBuds(
  frame: GridFrame,
  gatherT: number,
  riseT: number,
  cosY: number,
  sinY: number,
  cosX: number,
  sinX: number
): void {
  if (riseT <= 0.15) return;

  const yOffset = (1 - easeOutCubic(riseT)) * -2.2;
  const spreadMult = lerp(1.75, 1.0, easeInOutCubic(gatherT));

  for (let i = 0; i < FILLER_BUDS.length; i++) {
    const b = FILLER_BUDS[i];
    const cx = b.x * spreadMult;
    const cy = b.y + yOffset;
    const cz = b.z * spreadMult;

    const s = 0.052 + (i % 3) * 0.010;
    const topV = transformAndProject(
      { x: cx, y: cy + s * 0.7, z: cz },
      { x: 0, y: 1, z: 0 },
      214,
      218,
      152,
      1.12,
      cosY,
      sinY,
      cosX,
      sinX
    );
    const botV = transformAndProject(
      { x: cx, y: cy - s * 0.7, z: cz },
      { x: 0, y: -1, z: 0 },
      118,
      142,
      68,
      0.85,
      cosY,
      sinY,
      cosX,
      sinX
    );

    const sides = 5;
    const ring: ProjectedVertex[] = [];
    for (let k = 0; k < sides; k++) {
      const a = (k / sides) * Math.PI * 2 + i * 0.7;
      const n = normalize({ x: Math.cos(a), y: 0.2, z: Math.sin(a) });
      ring.push(
        transformAndProject(
          { x: cx + Math.cos(a) * s, y: cy, z: cz + Math.sin(a) * s },
          n,
          196,
          204,
          134,
          1.05,
          cosY,
          sinY,
          cosX,
          sinX
        )
      );
    }
    for (let k = 0; k < sides; k++) {
      const kn = (k + 1) % sides;
      rasterizeTriangleSmooth(frame, topV, ring[k], ring[kn], MAT_BUD);
      rasterizeTriangleSmooth(frame, botV, ring[kn], ring[k], MAT_BUD);
    }
  }
}

// Multi-layered realistic florist kraft paper bouquet wrap with wide wings & crisp V-fold
interface PaperLayerSpec {
  thetaStart: number;
  thetaEnd: number;
  yBottom: number;
  yTopBack: number;
  vDipDepth: number;
  radOffset: number;
  wingFlare: number;
  pleatFreq: number;
  pleatAmp: number;
  colorR: number;
  colorG: number;
  colorB: number;
  edgeLip: boolean;
  delay: number;
}

const PAPER_LAYERS: PaperLayerSpec[] = [
  // Layer 1: Backing kraft sheet forming a clean, even collar framing both sides of the tulips
  {
    thetaStart: 0,
    thetaEnd: Math.PI * 2,
    yBottom: -1.46,
    yTopBack: 1.40,
    vDipDepth: 1.72,
    radOffset: 0.0,
    wingFlare: 1.12,
    pleatFreq: 10,
    pleatAmp: 0.016,
    colorR: 186,
    colorG: 146,
    colorB: 100,
    edgeLip: true,
    delay: 0.0,
  },
  // Layer 2: Right-side overlapping folded V-lapel sheet
  {
    thetaStart: -0.18,
    thetaEnd: Math.PI * 1.12,
    yBottom: -1.48,
    yTopBack: 1.32,
    vDipDepth: 1.78,
    radOffset: 0.02,
    wingFlare: 1.06,
    pleatFreq: 8,
    pleatAmp: 0.018,
    colorR: 204,
    colorG: 162,
    colorB: 114,
    edgeLip: true,
    delay: 0.14,
  },
  // Layer 3: Left-side overlapping folded V-lapel sheet
  {
    thetaStart: Math.PI * 0.88,
    thetaEnd: Math.PI * 2.18,
    yBottom: -1.50,
    yTopBack: 1.30,
    vDipDepth: 1.80,
    radOffset: 0.04,
    wingFlare: 1.04,
    pleatFreq: 9,
    pleatAmp: 0.018,
    colorR: 214,
    colorG: 172,
    colorB: 122,
    edgeLip: true,
    delay: 0.24,
  },
];

function renderKraftPaper(
  frame: GridFrame,
  wrapProgress: number,
  cinchProgress: number,
  cosY: number,
  sinY: number,
  cosX: number,
  sinX: number
): void {
  if (wrapProgress <= 0.01) return;

  const cp = easeInOutCubic(cinchProgress);
  const yWaist = -0.62;

  for (let lIdx = 0; lIdx < PAPER_LAYERS.length; lIdx++) {
    const layer = PAPER_LAYERS[lIdx];
    const localWrap = clamp01((wrapProgress - layer.delay) / (1 - layer.delay));
    if (localWrap <= 0.01) continue;
    const wp = easeOutCubic(localWrap);

    const uSteps = 18;
    const vSteps = lIdx === 0 ? 32 : 22;
    const isClosed = lIdx === 0;

    const posGrid: Vec3[][] = [];
    const uVals: number[] = [];

    for (let iu = 0; iu <= uSteps; iu++) {
      const u = (iu / uSteps) * wp;
      uVals.push(u);
      const row: Vec3[] = [];

      for (let iv = 0; iv <= vSteps; iv++) {
        const frac = iv / vSteps;
        const theta = lerp(layer.thetaStart, layer.thetaEnd, frac);
        const frontFactor = Math.cos(theta);

        // Clean flat-topped florist paper shoulders on left & right, dipping sharply to a V-neck in front
        const vDip = Math.max(0, (frontFactor - 0.16) / 0.84);
        const backDip = Math.max(0, -frontFactor) * 0.14;
        const localTopY = layer.yTopBack - backDip - Math.pow(vDip, 1.35) * layer.vDipDepth;
        const y = lerp(layer.yBottom, localTopY, u);

        let rad: number;
        let zBackShift = 0;
        if (y < yWaist) {
          // Snug gathered bottom skirt below the ribbon
          const tb = (yWaist - y) / (yWaist - layer.yBottom);
          rad = lerp(0.25, 0.46, Math.pow(tb, 0.72));
        } else {
          // Smooth florist V-cone: flares cleanly up to tulip shoulders, then rises neatly parallel to the outer petals
          const tu = clamp01((y - yWaist) / (layer.yTopBack - yWaist));
          const topTuck = tu > 0.70 ? 1 - Math.pow((tu - 0.70) / 0.30, 1.6) * 0.08 : 1;
          rad = lerp(0.25, 1.22 * layer.wingFlare, Math.pow(tu, 0.72)) * topTuck;
          zBackShift = -Math.pow(tu, 1.6) * 0.08 * (1 - Math.max(0, frontFactor));
        }

        const waistProximity = Math.exp(-Math.pow((y - yWaist) * 2.8, 2));
        const lapelFlare = Math.pow(u, 2.2) * (lIdx === 0 ? 0 : 0.022);
        rad = (rad + layer.radOffset + lapelFlare) * lerp(1.18, 1.0, wp);
        rad *= 1 - waistProximity * cp * 0.16;

        const pleat =
          Math.sin(theta * layer.pleatFreq + lIdx * 1.3 + y * 1.1) *
          layer.pleatAmp *
          (0.4 + 0.6 * Math.abs(y - yWaist));
        const rx = (rad + pleat) * 1.05;
        const rz = (rad + pleat) * 0.78;

        row.push({
          x: Math.sin(theta) * rx,
          y: y - (1 - wp) * 0.42,
          z: Math.cos(theta) * rz + zBackShift,
        });
      }
      posGrid.push(row);
    }

    const projGrid: ProjectedVertex[][] = [];
    for (let iu = 0; iu <= uSteps; iu++) {
      const u = uVals[iu];
      const row: ProjectedVertex[] = [];
      for (let iv = 0; iv <= vSteps; iv++) {
        const p = posGrid[iu][iv];
        const pUp = posGrid[Math.min(uSteps, iu + 1)][iv];
        const pDn = posGrid[Math.max(0, iu - 1)][iv];
        const ivNext = isClosed ? (iv + 1) % vSteps : Math.min(vSteps, iv + 1);
        const ivPrev = isClosed ? (iv - 1 + vSteps) % vSteps : Math.max(0, iv - 1);
        const du = sub(pUp, pDn);
        const dv = sub(posGrid[iu][ivNext], posGrid[iu][ivPrev]);
        const n = normalize(cross(du, dv));

        const theta = lerp(layer.thetaStart, layer.thetaEnd, iv / vSteps);
        const pleatShade = 0.92 + Math.sin(theta * layer.pleatFreq + lIdx * 1.3 + u * 4) * 0.09;
        // Bright sunlit edge highlight along the folded kraft paper lapel
        const lipShade =
          layer.edgeLip && iu === uSteps
            ? 1.24
            : layer.edgeLip && iu === uSteps - 1
              ? 0.82
              : 1.0;
        const waistShadow = 1 - Math.exp(-Math.pow((u - 0.34) * 5.8, 2)) * 0.24;
        const seamShadow = !isClosed && (iv === 0 || iv === vSteps) ? 0.80 : 1.0;
        const ao = pleatShade * lipShade * waistShadow * seamShadow;

        row.push(
          transformAndProject(p, n, layer.colorR, layer.colorG, layer.colorB, ao, cosY, sinY, cosX, sinX)
        );
      }
      projGrid.push(row);
    }

    for (let iu = 0; iu < uSteps; iu++) {
      for (let iv = 0; iv < vSteps; iv++) {
        rasterizeQuadSmooth(
          frame,
          projGrid[iu][iv],
          projGrid[iu][iv + 1],
          projGrid[iu + 1][iv + 1],
          projGrid[iu + 1][iv],
          MAT_PAPER
        );
      }
    }
  }
}

// Dusty-rose satin ribbon & wide-looped bow with long splayed tails
function renderRibbonAndBow(
  frame: GridFrame,
  tieProgress: number,
  cosY: number,
  sinY: number,
  cosX: number,
  sinX: number
): void {
  if (tieProgress <= 0.01) return;

  const bandT = clamp01(tieProgress / 0.38);
  const bowT = easeOutBack(clamp01((tieProgress - 0.25) / 0.45));
  const tailT = easeOutCubic(clamp01((tieProgress - 0.42) / 0.58));

  const yWaist = -0.62;
  const ribR = 206;
  const ribG = 104;
  const ribB = 110;

  // 1. Satin waist band
  const bandSegs = 24;
  const bandMax = Math.max(2, Math.floor(bandSegs * easeOutCubic(bandT)));
  const bandHalfH = 0.072;
  const topRing: ProjectedVertex[] = [];
  const botRing: ProjectedVertex[] = [];

  for (let i = 0; i <= bandMax; i++) {
    const theta = (i / bandSegs) * Math.PI * 2;
    const rx = 0.345 * 1.10;
    const rz = 0.345 * 0.86;
    const x = Math.sin(theta) * rx;
    const z = Math.cos(theta) * rz;
    const n = normalize({ x: Math.sin(theta), y: 0.15, z: Math.cos(theta) });
    topRing.push(transformAndProject({ x, y: yWaist + bandHalfH, z }, n, ribR, ribG, ribB, 1.05, cosY, sinY, cosX, sinX));
    botRing.push(transformAndProject({ x, y: yWaist - bandHalfH, z }, n, ribR, ribG, ribB, 0.90, cosY, sinY, cosX, sinX));
  }
  for (let i = 0; i < bandMax; i++) {
    rasterizeQuadSmooth(frame, botRing[i], botRing[i + 1], topRing[i + 1], topRing[i], MAT_RIBBON);
  }

  // 2. Satin center knot
  if (bowT > 0.05) {
    const ks = Math.min(1.08, bowT) * 0.115;
    const kz = 0.335;
    renderTubeSmooth(
      frame,
      [
        { x: -ks * 0.9, y: yWaist, z: kz },
        { x: 0, y: yWaist, z: kz + ks * 0.55 },
        { x: ks * 0.9, y: yWaist, z: kz },
      ],
      [ks * 0.75, ks * 0.90, ks * 0.75],
      8,
      ribR,
      ribG,
      ribB,
      MAT_RIBBON,
      cosY,
      sinY,
      cosX,
      sinX,
      0.94,
      1.14
    );
  }

  // 3. Two wide hollow 3D satin bow loops
  if (bowT > 0.05) {
    const loopScale = Math.max(0.05, bowT);
    const loopSteps = 18;
    for (const side of [-1, 1]) {
      const loopPts: Vec3[] = [];
      const loopRadii: number[] = [];
      for (let i = 0; i <= loopSteps; i++) {
        const t = i / loopSteps;
        const a = t * Math.PI * 2;
        const lx = side * (0.04 + (0.5 - 0.5 * Math.cos(a)) * 0.62 * loopScale);
        const ly = yWaist + Math.sin(a) * 0.165 * loopScale + (0.5 - 0.5 * Math.cos(a)) * 0.015;
        const lz = 0.28 + Math.sin(a * 0.5) * 0.12 * loopScale;
        loopPts.push({ x: lx, y: ly, z: lz });
        loopRadii.push(lerp(0.048, 0.072, Math.sin(t * Math.PI)) * Math.min(1, loopScale));
      }
      renderTubeSmooth(
        frame,
        loopPts,
        loopRadii,
        8,
        ribR,
        ribG,
        ribB,
        MAT_RIBBON,
        cosY,
        sinY,
        cosX,
        sinX,
        0.90,
        1.12
      );
    }
  }

  // 4. Two long splayed satin ribbon tails extending past the bottom of the paper skirt
  if (tailT > 0.02) {
    const tailSegs = 12;
    const tails = [
      { side: -1, length: 1.08, spread: 0.52, sway: 0.04 },
      { side: 1, length: 1.14, spread: 0.48, sway: -0.05 },
    ];
    for (const tail of tails) {
      const leftEdge: ProjectedVertex[] = [];
      const rightEdge: ProjectedVertex[] = [];
      const curLen = tail.length * tailT;
      for (let i = 0; i <= tailSegs; i++) {
        const t = i / tailSegs;
        const cx =
          tail.side * (0.05 + Math.pow(t, 0.88) * tail.spread * tailT) +
          Math.sin(t * Math.PI * 1.3) * tail.sway;
        const cy = yWaist - 0.04 - t * curLen;
        const cz = 0.30 + Math.sin(t * Math.PI) * 0.14 + t * 0.06;
        const halfW = lerp(0.068, 0.094, t);
        const tilt = tail.side * 0.28;
        const dx = Math.cos(tilt) * halfW;
        const dz = Math.sin(tilt) * halfW;
        const n = normalize({ x: -Math.sin(tilt), y: 0.15, z: Math.cos(tilt) });
        const ao = lerp(0.94, 1.14, t);

        leftEdge.push(transformAndProject({ x: cx - dx, y: cy, z: cz - dz }, n, ribR, ribG, ribB, ao, cosY, sinY, cosX, sinX));
        rightEdge.push(transformAndProject({ x: cx + dx, y: cy, z: cz + dz }, n, ribR, ribG, ribB, ao, cosY, sinY, cosX, sinX));
      }
      for (let i = 0; i < tailSegs; i++) {
        rasterizeQuadSmooth(frame, leftEdge[i], rightEdge[i], rightEdge[i + 1], leftEdge[i + 1], MAT_RIBBON);
      }
    }
  }
}

export function renderBouquetToGrid(frame: GridFrame, anim: BouquetAnimState): void {
  clearGridFrame(frame);

  const cosY = Math.cos(anim.rotY);
  const sinY = Math.sin(anim.rotY);
  const cosX = Math.cos(anim.rotX);
  const sinX = Math.sin(anim.rotX);

  const t = anim.time;

  const gatherT = easeInOutCubic(clamp01((t - 2.6) / 2.3));
  const wrapT = clamp01((t - 4.9) / 1.55);
  const cinchT = clamp01((t - 5.9) / 0.9);
  const tieT = clamp01((t - 6.05) / 1.75);
  const breath = Math.sin(t * 1.45) * 0.015;

  // 1. Render all 13 plump coral-pink tulips
  for (let i = 0; i < TULIP_SPECS.length; i++) {
    const spec = TULIP_SPECS[i];
    const localRise = clamp01((t - spec.delay) / 1.85);
    if (localRise <= 0.001) continue;

    const riseEase = easeOutCubic(localRise);
    const yRiseOffset = (1 - riseEase) * -2.65;
    const sway = Math.sin(t * 2.2 + i * 0.8) * (1 - gatherT) * 0.04 + breath * (i % 2 === 0 ? 1 : -1);

    const headX = lerp(spec.spreadX, spec.targetX, gatherT) + sway;
    const headY = spec.targetY + yRiseOffset + Math.sin(t * 1.6 + i) * 0.009;
    const headZ = lerp(spec.spreadZ, spec.targetZ, gatherT);

    const stemBaseX = lerp(spec.spreadX * 0.85, spec.targetX * 0.14, gatherT);
    const stemBaseY = -0.95 + yRiseOffset * 0.7;
    const stemBaseZ = lerp(spec.spreadZ * 0.85, spec.targetZ * 0.14, gatherT);

    const tiltX = lerp(0.05, spec.tiltX, gatherT);
    const tiltZ = lerp(-spec.spreadX * 0.04, spec.tiltZ, gatherT);
    const bloomOpen = lerp(0.25, 1.0, easeOutCubic(clamp01((t - spec.delay - 0.5) / 1.9)));

    renderTulip(
      frame,
      spec,
      { x: headX, y: headY, z: headZ },
      { x: stemBaseX, y: stemBaseY, z: stemBaseZ },
      tiltX,
      tiltZ,
      bloomOpen,
      spec.scale,
      cosY,
      sinY,
      cosX,
      sinX
    );
  }

  // 2. Render soft sage-green & warm-cream filler buds
  renderFillerBuds(frame, gatherT, clamp01((t - 0.4) / 2.0), cosY, sinY, cosX, sinX);

  // 3. Render wide-winged kraft paper wrap
  renderKraftPaper(frame, wrapT, cinchT, cosY, sinY, cosX, sinX);

  // 4. Render dusty-rose satin ribbon & wide bow
  renderRibbonAndBow(frame, tieT, cosY, sinY, cosX, sinX);
}
