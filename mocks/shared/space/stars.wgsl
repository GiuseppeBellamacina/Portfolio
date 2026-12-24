// Every star of the journey: one procedural instanced draw per place, no buffers.
// The galaxy is the site's own (hero/galaxy/stars.wgsl), seen through a free camera.
import { pcg3d, unitFloat } from "@vgpu/wgsl-std/hash";

struct Cam {
  pos: vec3f, focal: f32,
  right: vec3f, time: f32,
  up: vec3f, dist: f32,
  fwd: vec3f, spin: f32,
  vel: vec3f, hover: f32,
  res: vec2f, center: vec2f,
  mouse: vec2f, wide: f32, core: f32,
}
struct Lay {
  off: vec3f, kind: f32,
  gain: f32, blend: f32, sel: f32, size: f32,
  pulse: vec4f, // origin xyz, radius (negative: none)
  scale: vec4f, // x: size of the place in the world
}
struct Pal { c: array<vec4f, 12>, space: vec4f }
// Constellations: nodes (xyz, brightness) and edges (from, to), the shape before and the one after.
// count = nodes, edges, nodes, edges; a shape without nodes is the galaxy itself
struct Graph {
  count: vec4f,
  n0: array<vec4f, 128>, e0: array<vec4f, 160>,
  n1: array<vec4f, 128>, e1: array<vec4f, 160>,
}
@group(0) @binding(0) var<uniform> cam: Cam;
@group(0) @binding(1) var<uniform> pal: Pal;
@group(0) @binding(2) var<uniform> lay: Lay;
@group(0) @binding(3) var<uniform> graph: Graph;

const PI: f32 = 3.14159265;
const GALAXY_R: f32 = 1.5;
const SCALE: f32 = 0.1875;
const FIELD: f32 = 16.0;

struct Star { p: vec3f, lum: f32, tone: f32, white: f32 }
struct Out {
  @builtin(position) position: vec4f,
  @location(0) q: vec2f,
  @location(1) color: vec3f,
}

fn rnd(i: u32, k: u32) -> vec3f {
  let h = pcg3d(vec3u(i, k, 0x9e3779b9u));
  return vec3f(unitFloat(h.x), unitFloat(h.y), unitFloat(h.z));
}
fn gauss(u: vec3f) -> f32 { return (u.x + u.y + u.z - 1.5) * 2.0; }
fn gauss3(i: u32, k: u32) -> vec3f { return vec3f(gauss(rnd(i, k)), gauss(rnd(i, k + 1u)), gauss(rnd(i, k + 2u))); }

fn armPhase(r: f32) -> f32 {
  return 2.2 / (1.0 + 0.25 * (cam.wide - 1.0)) * log(sqrt(r * r + 0.0196) / 0.14);
}
fn pcol(d: f32) -> vec3f {
  var e = array<f32, 12>(0.0, 0.05, 0.1, 0.17, 0.25, 0.34, 0.44, 0.54, 0.64, 0.74, 0.86, 1.0);
  var col = pal.c[0].rgb;
  for (var i = 1; i < 12; i++) { col = mix(col, pal.c[i].rgb, smoothstep(e[i - 1], e[i], d)); }
  return mix(pal.c[4].rgb, col, smoothstep(0.0, 0.3, d));
}

fn galaxyStar(ii: u32) -> Star {
  let a = rnd(ii, 0u); let b = rnd(ii, 1u); let c = rnd(ii, 2u); let d = rnd(ii, 3u); let e = rnd(ii, 4u);
  var s: Star;
  if (a.x < 0.79) {
    let rd = 0.45 * (1.0 + 0.3 * (cam.wide - 1.0));
    let r = -rd * log(1.0 - a.y * (1.0 - exp(-GALAXY_R / rd)));
    let inArm = a.z < 0.72;
    var phi = b.y * 2.0 * PI + cam.spin;
    if (inArm) { phi = armPhase(r) + floor(b.x * 3.0) * 2.0 * PI / 3.0 + gauss(c) * 0.22 * cam.wide + cam.spin; }
    s.p = vec3f(r * cos(phi), r * sin(phi), gauss(d) * (0.015 + 0.03 * r));
    s.lum = pow(e.x, 3.0) * select(1.0, 1.4, inArm) * mix(cam.core, 1.0, smoothstep(0.0, 0.35, r));
  } else if (a.x < 0.96) {
    let q = vec3f(gauss(b), gauss(c), gauss(d)) * 0.12 * vec3f(1.0, 1.0, 0.75) * (0.5 + 1.5 * e.x * e.x);
    s.p = q;
    s.lum = pow(e.y, 4.0) * 0.8 * cam.core;
  } else {
    let dir = normalize(vec3f(gauss(b), gauss(c), gauss(d)) + vec3f(0.0001));
    s.p = dir * (0.4 + e.x) * vec3f(1.0, 1.0, 0.7);
    s.lum = pow(e.y, 4.0) * 0.5;
  }
  // the cursor opens a small ring in the disc, as on the site today
  let diff = s.p.xy - cam.mouse;
  let vel = smoothstep(SCALE, 0.0, length(vec3f(diff, s.p.z))) * cam.hover;
  s.p += vec3f(normalize(diff + vec2f(0.0001)) * vel * 0.3 * SCALE, vel * 0.15 * SCALE);
  s.tone = length(s.p.xy) / GALAXY_R;
  return s;
}

// Dust and young stars of the nebula, folded into filaments
fn nebulaStar(ii: u32) -> Star {
  let e = rnd(ii, 9u);
  var p = gauss3(ii, 0u) * vec3f(1.5, 1.1, 0.95);
  for (var k = 0; k < 3; k++) {
    p += 0.34 / (1.0 + f32(k) * 0.6) * sin(p.yzx * (1.7 + f32(k) * 1.5) + vec3f(0.3, 2.1, 4.0) + cam.time * 0.03);
  }
  var s: Star;
  s.p = p;
  s.lum = pow(e.x, 6.0) * 1.3;
  s.tone = clamp(0.3 + length(p) * 0.28 + (e.y - 0.5) * 0.3, 0.0, 1.0);
  s.white = select(0.0, 0.8, e.z > 0.97);
  return s;
}

// Belt of small bodies on Keplerian orbits
fn beltStar(ii: u32) -> Star {
  let a = rnd(ii, 0u); let e = rnd(ii, 1u);
  let g = gauss3(ii, 2u);
  let r = select(1.75 + g.x * 0.13, 2.7 + g.x * 0.3, a.y > 0.6);
  let phi = a.x * 2.0 * PI + cam.time * 0.1 / pow(r, 1.5);
  var s: Star;
  s.p = vec3f(r * cos(phi), r * sin(phi), g.y * 0.03 * r);
  s.lum = pow(e.x, 5.0);
  s.tone = 0.25 + 0.6 * a.z;
  return s;
}

// Twelve open clusters, one per skill category; the first 126 stars are the technologies
fn clusterStar(ii: u32) -> Star {
  let a = rnd(ii, 0u);
  let named = ii < 126u;
  let g = f32(ii % 12u);
  let phi = g * 2.39996;
  let z = 1.0 - (g + 0.5) / 6.0;
  let c = vec3f(sqrt(1.0 - z * z) * cos(phi) * 1.9, sqrt(1.0 - z * z) * sin(phi) * 1.0, z * 1.15);
  let tight = 0.10 + 0.05 * fract(g * 0.37);
  var s: Star;
  s.p = c + gauss3(ii, 1u) * tight * (0.5 + 2.2 * a.y * a.y);
  s.lum = select(pow(a.x, 5.0) * 0.8, 1.6, named);
  s.tone = fract(g * 0.083 + 0.18);
  s.white = select(0.0, 0.75, named);
  if (lay.sel >= 0.0) { s.lum *= select(0.12, 2.6, abs(g - lay.sel) < 0.5); }
  return s;
}

fn swirlIn(ii: u32) -> Star {
  let a = rnd(ii, 0u); let e = rnd(ii, 1u); let g = gauss3(ii, 2u);
  let life = fract(a.x + cam.time * 0.012);
  let r = 0.5 + 3.4 * pow(1.0 - life, 0.7);
  let phi = a.y * 2.0 * PI + 5.0 * log(4.2 / r);
  var s: Star;
  s.p = vec3f(r * cos(phi), r * sin(phi), g.x * 0.05 * r);
  s.lum = pow(e.x, 5.0) * smoothstep(0.0, 0.15, life);
  s.tone = clamp(r / 4.0, 0.0, 1.0);
  return s;
}

// A constellation made of dust: the first stars are its nodes, the others lie along its lines
fn shape(ii: u32, after: bool) -> Star {
  let nn = u32(select(graph.count.x, graph.count.z, after));
  let ne = u32(select(graph.count.y, graph.count.w, after));
  if (nn == 0u) { return galaxyStar(ii); }
  let a = rnd(ii, 20u); let g = gauss3(ii, 21u);
  var s: Star;
  s.tone = 0.35 + 0.4 * a.z;
  if (ii < 128u) {
    let id = ii % nn;
    let n = select(graph.n0[id], graph.n1[id], after);
    s.p = n.xyz;
    s.lum = select(0.0, 3.5 * n.w, ii < nn);
    s.white = 0.8;
    return s;
  }
  if (a.x < 0.22) {
    // a wide, faint veil, so the sky never looks empty
    s.p = g * vec3f(3.0, 1.7, 1.6);
    s.lum = pow(a.y, 6.0) * 0.6;
  } else if (a.x < 0.5 || ne == 0u) {
    let id = u32(a.y * f32(nn)) % nn;
    let n = select(graph.n0[id], graph.n1[id], after);
    // a soft cloud around each node, dense in the middle
    s.p = n.xyz + g * 0.062 * n.w * (0.25 + 1.5 * a.z * a.z);
    s.lum = (0.12 + 0.9 * pow(rnd(ii, 25u).y, 7.0)) * min(n.w, 1.0);
  } else {
    let id = u32(a.y * f32(ne)) % max(ne, 1u);
    let ed = select(graph.e0[id], graph.e1[id], after);
    let p0 = select(graph.n0[u32(ed.x)], graph.n1[u32(ed.x)], after).xyz;
    let p1 = select(graph.n0[u32(ed.y)], graph.n1[u32(ed.y)], after).xyz;
    s.p = mix(p0, p1, a.z) + g * 0.009;
    s.lum = (0.10 + 0.5 * pow(rnd(ii, 25u).x, 6.0)) * min(1.0, 1.4 * select(graph.n0[u32(ed.y)], graph.n1[u32(ed.y)], after).w);
  }
  return s;
}

fn morphStar(ii: u32) -> Star {
  let s0 = shape(ii, false);
  if (lay.blend <= 0.0) { return s0; }
  let s1 = shape(ii, true);
  // each star leaves at its own moment and takes a slightly curved way
  let k = rnd(ii, 30u);
  let t = smoothstep(0.0, 1.0, clamp(lay.blend * 1.6 - k.x * 0.6, 0.0, 1.0));
  let away = sin(t * PI);
  var s: Star;
  s.p = mix(s0.p, s1.p, t) + away * 0.55 * sin(s0.p.yzx * 2.0 + k * 6.0) * (0.4 + k.y);
  s.lum = mix(s0.lum, s1.lum, t);
  s.tone = mix(s0.tone, s1.tone, t);
  s.white = mix(s0.white, s1.white, t);
  return s;
}

fn toNdc(rel: vec3f) -> vec3f {
  let depth = dot(rel, cam.fwd);
  let s = cam.focal / max(depth, 0.0000001);
  return vec3f(dot(rel, cam.right) * s * cam.res.y / cam.res.x + cam.center.x, dot(rel, cam.up) * s + cam.center.y, depth);
}

@vertex fn vs_main(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> Out {
  var corners = array<vec2f, 6>(vec2f(-1.0, -1.0), vec2f(1.0, -1.0), vec2f(-1.0, 1.0), vec2f(-1.0, 1.0), vec2f(1.0, -1.0), vec2f(1.0, 1.0));
  let kind = i32(lay.kind + 0.5);
  var s: Star;
  var rel: vec3f;
  var fade = 1.0;
  if (kind == 0) {
    // Field: a box of stars that wraps around the camera, so there is always something to fly past
    let a = rnd(ii, 40u); let b = rnd(ii, 41u);
    rel = (a - 0.5) * FIELD - cam.pos;
    rel = rel - FIELD * floor(rel / FIELD + 0.5);
    s.lum = pow(b.x, 7.0) * 1.2;
    s.tone = b.y; s.white = 0.65;
    fade = smoothstep(FIELD * 0.5, FIELD * 0.34, length(rel));
  } else {
    if (kind == 1) { s = galaxyStar(ii); }
    else if (kind == 2) { s = nebulaStar(ii); }
    else if (kind == 3) { s = beltStar(ii); }
    else if (kind == 4) { s = clusterStar(ii); }
    else if (kind == 5) { s = morphStar(ii); }
    else { s = swirlIn(ii); }
    rel = s.p * lay.scale.x + lay.off - cam.pos;
  }

  let b = rnd(ii, 1u);
  let lifeEnd = 3.0 + sin(b.y * 100.0) * 1.5;
  let lifeTime = (b.x * 100.0 + cam.time * 0.5) % lifeEnd;
  let breath = 0.3 + 0.7 * (smoothstep(0.01, 0.5, lifeTime) - smoothstep(0.5, 1.0, lifeTime / lifeEnd));

  // A wave of light that runs through the stars (a terminal command, a tap on Turi)
  var wave = 0.0;
  if (lay.pulse.w >= 0.0) {
    let d = abs(length(rel + cam.pos - lay.pulse.xyz) / clamp(cam.dist, 0.001, 1.0) - lay.pulse.w);
    wave = smoothstep(0.32, 0.0, d) * exp(-lay.pulse.w * 0.5);
  }

  let c = toNdc(rel);
  let depth = c.z;
  // stars brushing past the camera fade instead of popping
  fade *= smoothstep(0.0, 0.06 * min(cam.dist * 2.0, 1.0), depth);
  var out: Out;
  out.q = corners[vi];
  if (depth <= 0.002 * min(cam.dist, 1.0) || fade <= 0.0) {
    out.position = vec4f(2.0, 2.0, 0.5, 1.0);
    out.color = vec3f(0.0);
    return out;
  }
  let depthScale = clamp(cam.dist / depth, 0.6, 2.6);
  let depthDim = clamp(1.0 + (1.0 - depth / max(cam.dist, 0.4)) * 0.36, 0.5, 1.35);
  var col = pcol(s.tone);
  col = mix(col, mix(vec3f(1.0), pal.c[2].rgb, 0.5), s.white);
  out.color = col * (0.15 + s.lum + wave * 1.6) * lay.gain * breath * depthDim * fade;
  let sizePx = max(mix(1.0, 2.6, sqrt(min(s.lum, 4.0))) * depthScale * (0.6 + 0.4 * breath) * lay.size, 0.8);

  // While travelling the star is drawn along the way it moved on screen
  let prev = toNdc(rel + cam.vel);
  var way = (c.xy - prev.xy) * cam.res * 0.5;
  way = select(vec2f(0.0), way, prev.z > 0.01);
  let len = min(length(way), 70.0);
  let dir = select(vec2f(1.0, 0.0), way / max(length(way), 0.0001), len > 0.5);
  let q = corners[vi];
  let px = dir * q.x * (sizePx + len * 0.5) + vec2f(-dir.y, dir.x) * q.y * sizePx;
  out.color *= sizePx / (sizePx + len * 0.25);
  out.position = vec4f(c.xy + px * 2.0 / cam.res, 0.5, 1.0);
  return out;
}

@fragment fn fs_main(@location(0) q: vec2f, @location(1) color: vec3f) -> @location(0) vec4f {
  return vec4f(color * exp(-dot(q, q) * 3.5), 1.0);
}
