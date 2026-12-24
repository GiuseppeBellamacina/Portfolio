// Full resolution: puts the gas over the stars, then the solid bodies (suns and planets), whose
// centres arrive in camera space so they stay precise however far the camera has zoomed.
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
// ball: centre xyz + radius. look: kind (0 none, 1 sun, 2 banded, 3 world), tone, seed, weight.
// axis: xyz + ring size (0 none). sun: direction of the light, in camera space
struct Bodies { ball: array<vec4f, 7>, look: array<vec4f, 7>, axis: array<vec4f, 7>, sun: array<vec4f, 7>, dim: vec4f }
@group(0) @binding(0) var<uniform> cam: Cam;
@group(0) @binding(1) var<uniform> pal: Pal;
@group(0) @binding(2) var<uniform> bodies: Bodies;
@group(0) @binding(3) var stars: texture_2d<f32>;
@group(0) @binding(4) var clouds: texture_2d<f32>;
@group(0) @binding(5) var linearSampler: sampler;

fn pcol(d: f32) -> vec3f {
  var e = array<f32, 12>(0.0, 0.05, 0.1, 0.17, 0.25, 0.34, 0.44, 0.54, 0.64, 0.74, 0.86, 1.0);
  var col = pal.c[0].rgb;
  for (var i = 1; i < 12; i++) { col = mix(col, pal.c[i].rgb, smoothstep(e[i - 1], e[i], d)); }
  return col;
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
  return noise3(p) * 0.5 + noise3(p * 2.03 + 5.2) * 0.26 + noise3(p * 4.1 + 11.7) * 0.15 + noise3(p * 8.3 + 2.9) * 0.09;
}

@fragment fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  let g = textureSample(clouds, linearSampler, uv);
  var color = textureSample(stars, linearSampler, uv).rgb * g.a + g.rgb;
  let ndc = vec2f(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0);
  let d = normalize(vec3f((ndc.x - cam.center.x) * cam.res.x / cam.res.y, ndc.y - cam.center.y, cam.focal));

  for (var i = 0; i < 7; i++) { // far to near
    let look = bodies.look[i];
    if (look.x < 0.5 || look.w <= 0.001) { continue; }
    let R = bodies.ball[i].w;
    let c = bodies.ball[i].xyz / R; // in radii
    let b = dot(c, d);
    let h2 = max(dot(c, c) - b * b, 0.0);
    let h = sqrt(h2);
    let px = max(b, 0.001) / (cam.focal * cam.res.y * 0.5);
    let axis = bodies.axis[i].xyz;
    let L = bodies.sun[i].xyz;
    let ahead = select(0.0, 1.0, b > 0.0);
    let cover = smoothstep(1.0 + px, 1.0 - px, h) * ahead * look.w;
    let tb = b - sqrt(max(1.0 - h2, 0.0));

    if (cover > 0.0) {
      let n = normalize(d * tb - c);
      // surface coordinates turning around the axis
      let u = normalize(cross(axis, vec3f(0.21, 0.13, 0.97)));
      let v = cross(axis, u);
      let turn = cam.time * 0.02 + look.z;
      let lon = vec2f(dot(n, u) * cos(turn) - dot(n, v) * sin(turn), dot(n, u) * sin(turn) + dot(n, v) * cos(turn));
      let q = vec3f(lon, dot(n, axis));
      let mu = clamp(-dot(n, d), 0.0, 1.0);
      var body = vec3f(0.0);
      if (look.x < 1.5) {
        let cell = fbm3(q * 9.0 + cam.time * 0.06);
        let big = fbm3(q * 2.6 - cam.time * 0.03);
        let heat = 0.55 + 0.9 * cell + 0.7 * (big - 0.5);
        body = mix(pcol(look.y + 0.12), pcol(look.y * 0.4), clamp(heat - 0.35, 0.0, 1.0)) * (0.45 + 1.1 * heat) * mix(0.4, 1.15, pow(mu, 0.6));
      } else {
        let day = dot(n, L);
        let lit = smoothstep(-0.12, 0.65, day);
        var skin: vec3f;
        if (look.x < 2.5) {
          let w = fbm3(q * vec3f(2.2, 2.2, 6.0) + look.z);
          let bands = 0.5 + 0.5 * sin(q.z * 15.0 + (w - 0.5) * 5.0 + look.z);
          let fine = noise3(vec3f(q.xy * 2.0, q.z * 34.0) + w * 2.0);
          skin = mix(pcol(look.y), pcol(clamp(look.y + 0.3, 0.0, 1.0)), bands) * (0.5 + 0.6 * fine);
          // real gas giants are dusty, not neon
          skin = mix(vec3f(dot(skin, vec3f(0.3, 0.5, 0.2))) * vec3f(1.05, 1.0, 1.02), skin, 0.62);
        } else {
          let land = fbm3(q * 2.4 + look.z);
          let cloud = smoothstep(0.52, 0.75, fbm3(q * vec3f(3.4, 3.4, 5.0) + 20.0 + cam.time * 0.01));
          skin = mix(pcol(look.y) * 0.16, pcol(look.y + 0.2) * 0.42, smoothstep(0.46, 0.58, land)) + cloud * 0.4 * mix(vec3f(1.0), pcol(0.3), 0.4);
        }
        body = skin * skin * (0.012 + 1.6 * lit);
        // air: a thin lit rim on the day side
        body += pcol(look.y) * pow(1.0 - mu, 4.0) * smoothstep(-0.35, 0.5, day) * 0.9;
        // the rings' shadow across the globe
        let rs = bodies.axis[i].w;
        if (rs > 0.0) {
          let along = dot(L, axis);
          let s = -dot(n, axis) / select(along, 0.001, abs(along) < 0.001);
          let rr = length(n + L * s);
          if (s > 0.0 && rr > 1.35 && rr < rs) { body *= 0.45; }
        }
      }
      color = mix(color, body, cover);
    }
    if (look.x < 1.5) {
      // corona
      let e = max(h - 1.0, 0.0);
      color += pcol(look.y) * (0.5 * exp(-e * 5.0) + 0.10 * exp(-e * 1.1)) * ahead * (1.0 - cover) * look.w;
    } else {
      let e = max(h - 1.0, 0.0);
      let rim = normalize(d * b - c + vec3f(0.00001));
      color += pcol(look.y) * exp(-e * 26.0) * smoothstep(-0.25, 0.8, dot(rim, L)) * 0.55 * ahead * (1.0 - cover) * look.w;
    }
    let ringR = bodies.axis[i].w;
    if (ringR > 0.0) {
      let dn = dot(d, axis);
      let t = dot(c, axis) / select(dn, 0.0001, abs(dn) < 0.0001);
      let hit = d * t - c;
      let r = length(hit);
      if (t > 0.0 && r > 1.35 && r < ringR && !(cover > 0.5 && t > tb)) {
        let k = (r - 1.35) / (ringR - 1.35);
        let grain = noise3(vec3f(r * 26.0, 3.0, look.z)) * 0.6 + noise3(vec3f(r * 90.0, 7.0, look.z)) * 0.4;
        let gap = smoothstep(0.0, 0.03, abs(k - 0.62) - 0.02);
        let a = smoothstep(0.0, 0.06, k) * smoothstep(1.0, 0.86, k) * grain * gap * 0.75 * look.w;
        // the globe's shadow on the ring
        let s = dot(hit, L);
        let shade = select(1.0, 0.12, s < 0.0 && length(hit - L * s) < 1.0);
        color = mix(color, pcol(look.y + 0.1) * 0.55 * shade, a);
      }
    }
  }
  return vec4f(color * bodies.dim.x, 1.0);
}
