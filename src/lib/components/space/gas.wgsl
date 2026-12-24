// Everything soft, at half resolution: the galaxy's gas and dust, and the nebula's clouds.
// rgb: light, a: how much of the stars behind gets through.
import { hash2 } from "@vgpu/wgsl-std/hash";

struct Cam {
  pos: vec3f, focal: f32,
  right: vec3f, time: f32,
  up: vec3f, dist: f32,
  fwd: vec3f, spin: f32,
  vel: vec3f, hover: f32,
  res: vec2f, center: vec2f,
  mouse: vec2f, wide: f32, core: f32,
}
struct Pal { c: array<vec4f, 12>, space: vec4f }
struct Gas { neb: vec4f, w: vec4f } // nebula centre + radius; weights: galaxy, nebula, steps
@group(0) @binding(0) var<uniform> cam: Cam;
@group(0) @binding(1) var<uniform> pal: Pal;
@group(0) @binding(2) var<uniform> gas: Gas;

const PI: f32 = 3.14159265;

fn armPhase(r: f32) -> f32 {
  return 2.2 / (1.0 + 0.25 * (cam.wide - 1.0)) * log(sqrt(r * r + 0.0196) / 0.14);
}
fn pcol(d: f32) -> vec3f {
  var e = array<f32, 12>(0.0, 0.05, 0.1, 0.17, 0.25, 0.34, 0.44, 0.54, 0.64, 0.74, 0.86, 1.0);
  var col = pal.c[0].rgb;
  for (var i = 1; i < 12; i++) { col = mix(col, pal.c[i].rgb, smoothstep(e[i - 1], e[i], d)); }
  return mix(pal.c[4].rgb, col, smoothstep(0.0, 0.3, d));
}
fn vnoise(p: vec2f) -> f32 {
  let i = floor(p); let f = fract(p); let u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash2(i).x, hash2(i + vec2f(1.0, 0.0)).x, u.x), mix(hash2(i + vec2f(0.0, 1.0)).x, hash2(i + vec2f(1.0, 1.0)).x, u.x), u.y);
}
fn fbm2(p: vec2f) -> f32 {
  var s = 0.0; var a = 0.5; var q = p;
  for (var k = 0; k < 4; k++) { s += a * vnoise(q); q = q * 2.03 + vec2f(17.0, 9.0); a *= 0.5; }
  return s;
}
fn h3(p: vec3f) -> f32 {
  var q = fract(p * 0.1031);
  q += dot(q, q.zyx + 31.32);
  return fract((q.x + q.y) * q.z);
}
fn noise3(p: vec3f) -> f32 {
  let i = floor(p); let f = fract(p); let u = f * f * (3.0 - 2.0 * f);
  let a = mix(h3(i), h3(i + vec3f(1.0, 0.0, 0.0)), u.x);
  let b = mix(h3(i + vec3f(0.0, 1.0, 0.0)), h3(i + vec3f(1.0, 1.0, 0.0)), u.x);
  let c = mix(h3(i + vec3f(0.0, 0.0, 1.0)), h3(i + vec3f(1.0, 0.0, 1.0)), u.x);
  let d = mix(h3(i + vec3f(0.0, 1.0, 1.0)), h3(i + vec3f(1.0, 1.0, 1.0)), u.x);
  return mix(mix(a, b, u.y), mix(c, d, u.y), u.z);
}
fn fbm3(p: vec3f) -> f32 {
  return noise3(p) * 0.55 + noise3(p * 2.1 + 5.2) * 0.28 + noise3(p * 4.3 + 11.7) * 0.17;
}
fn armOffset(t: f32) -> f32 {
  let period = 2.0 * PI / 3.0;
  return t - period * floor(t / period + 0.5);
}

@fragment fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  let ndc = vec2f(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0);
  let sx = (ndc.x - cam.center.x) * cam.res.x / cam.res.y;
  let sy = ndc.y - cam.center.y;
  let d = normalize(cam.right * sx + cam.up * sy + cam.fwd * cam.focal);
  let o = cam.pos;
  var light = vec3f(0.0);
  var through = 1.0;

  if (gas.w.x > 0.001) {
    let os = vec3f(o.xy, o.z / 0.75);
    let ds = normalize(vec3f(d.xy, d.z / 0.75));
    let tca = -dot(os, ds);
    let closest = os + max(tca, 0.0) * ds;
    let b2 = dot(closest, closest);
    let bulge = exp(-b2 / 0.0392) + 0.35 * exp(-b2 / 0.2048);
    var disk = vec3f(0.0);
    var tau = 0.0;
    var r = 10.0;
    let sHit = -o.z / d.z;
    if (sHit > 0.0 && abs(d.z) > 0.0001) {
      let hit = o + sHit * d;
      r = length(hit.xy);
      let phi = atan2(hit.y, hit.x);
      let theta = phi - armPhase(r) - cam.spin;
      let m = armOffset(theta);
      // no arms in the core, see stars.wgsl
      let arm = mix(0.45, exp(-m * m / (0.1352 * cam.wide * cam.wide)), smoothstep(0.04, 0.3, r));
      let ml = armOffset(theta - 0.14);
      let lane = exp(-ml * ml / (0.0648 * cam.wide * cam.wide));
      let nang = phi - cam.spin;
      let n = fbm2(vec2f(r * cos(nang), r * sin(nang)) * 6.0);
      let path = clamp(1.0 / abs(d.z), 1.0, 5.0);
      let edge = smoothstep(1.55, 1.1, r) * smoothstep(0.0, 0.12, sHit);
      let glow = mix(cam.core, 1.0, smoothstep(0.0, 0.35, r)) * exp(-r / 0.45) * edge * (0.25 + 0.75 * arm) * (0.6 + 0.8 * n) * sqrt(path);
      disk = pcol(r / 1.5) * glow * 0.16;
      tau = 2.4 * smoothstep(0.02, 0.2, r) * exp(-r / 0.55) * (0.3 + 0.9 * lane) * (0.45 + 1.1 * n) * edge * path;
    }
    let front = mix(smoothstep(0.45, 0.9, r), 1.0, smoothstep(-0.15, 0.15, tca - sHit));
    through = mix(1.0, mix(1.0, exp(-tau), front), gas.w.x);
    light = (pcol(0.02) * bulge * 0.5 * cam.core * through + disk) * gas.w.x;
  }

  if (gas.w.y > 0.001) {
    // March through the cloud: dark folds in front, light of the young stars inside
    let oc = o - gas.neb.xyz;
    let b = dot(oc, d);
    let h = b * b - dot(oc, oc) + gas.neb.w * gas.neb.w;
    if (h > 0.0) {
      let t0 = max(-b - sqrt(h), 0.0);
      let t1 = -b + sqrt(h);
      let steps = i32(gas.w.z);
      let dt = (t1 - t0) / gas.w.z;
      var tr = 1.0;
      var glow = vec3f(0.0);
      let jitter = hash2(uv * cam.res).x;
      for (var i = 0; i < steps; i++) {
        if (t1 <= t0) { break; }
        let p = oc + d * (t0 + (f32(i) + jitter) * dt);
        let r = length(p) / gas.neb.w;
        // Two folds of the space, then ridges: sheets of gas with thin bright edges and dark lanes
        let w1 = vec3f(noise3(p * 0.8 + 3.0), noise3(p * 0.8 + 17.0), noise3(p * 0.8 + 41.0)) - 0.5;
        let q = p * 1.25 + w1 * 2.6 + vec3f(0.0, 0.0, cam.time * 0.01);
        let base = fbm3(q);
        let ridge = 1.0 - abs(2.0 * noise3(q * 2.3 + w1 * 1.5) - 1.0);
        let fine = 1.0 - abs(2.0 * noise3(q * 5.6 + 9.0) - 1.0);
        let shape = base * 0.72 + 0.2 * ridge * ridge + 0.12 * fine * fine;
        let dens = max(shape - 0.46 - r * r * 0.34, 0.0) * 4.2;
        if (dens > 0.0) {
          let lit = pow(clamp(1.0 - r, 0.0, 1.0), 1.6);
          let tone = clamp(0.62 - 0.42 * ridge * lit + (w1.y + w1.z) * 0.75, 0.05, 1.0);
          let edge = ridge * ridge * ridge;
          glow += tr * pcol(tone) * dens * dt * (0.03 + 0.10 * lit + 0.75 * edge * (0.25 + lit));
          tr *= exp(-dens * dt * 1.5);
        }
      }
      light = light * tr + glow * gas.w.y;
      through *= mix(1.0, 0.35 + 0.65 * tr, gas.w.y); // part of the stars lie in front
    }
  }
  return vec4f(light, through);
}
