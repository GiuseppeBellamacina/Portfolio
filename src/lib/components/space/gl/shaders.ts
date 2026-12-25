// The sky's shaders for WebGL2: the same pictures as ../*.wgsl, line by line. What changes there
// changes here too. Pictures are read bottom up, as WebGL draws them.

const HEAD = /* glsl */ `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
const float PI = 3.14159265;
struct Cam {
  vec3 pos; float focal;
  vec3 right; float time;
  vec3 up; float dist;
  vec3 fwd; float spin;
  vec3 vel; float hover;
  vec2 res; vec2 center;
  vec2 mouse; float wide; float core;
};
struct Pal { vec4 c[12]; vec4 space; };
// GLSL leaves smoothstep undefined when the edges come in reverse, which these shaders do a lot
float ss(float a, float b, float x) {
  float t = clamp((x - a) / (b - a), 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}
`;

const PALETTE = /* glsl */ `
uniform Cam cam;
uniform Pal pal;
vec3 ramp(float d) {
  const float e[12] = float[12](0.0, 0.05, 0.1, 0.17, 0.25, 0.34, 0.44, 0.54, 0.64, 0.74, 0.86, 1.0);
  vec3 col = pal.c[0].rgb;
  for (int i = 1; i < 12; i++) { col = mix(col, pal.c[i].rgb, ss(e[i - 1], e[i], d)); }
  return col;
}
`;

const GALAXY = /* glsl */ `
float armPhase(float r) {
  return 2.2 / (1.0 + 0.25 * (cam.wide - 1.0)) * log(sqrt(r * r + 0.0196) / 0.14);
}
vec3 pcol(float d) { return mix(pal.c[4].rgb, ramp(d), ss(0.0, 0.3, d)); }
float unitFloat(uint h) { return float(h >> 8u) * (1.0 / 16777216.0); }
`;

const NOISE = /* glsl */ `
float h3(vec3 p) {
  vec3 q = fract(p * 0.1031);
  q += dot(q, q.zyx + 31.32);
  return fract((q.x + q.y) * q.z);
}
float noise3(vec3 p) {
  vec3 i = floor(p); vec3 f = fract(p); vec3 u = f * f * (3.0 - 2.0 * f);
  float a = mix(h3(i), h3(i + vec3(1.0, 0.0, 0.0)), u.x);
  float b = mix(h3(i + vec3(0.0, 1.0, 0.0)), h3(i + vec3(1.0, 1.0, 0.0)), u.x);
  float c = mix(h3(i + vec3(0.0, 0.0, 1.0)), h3(i + vec3(1.0, 0.0, 1.0)), u.x);
  float d = mix(h3(i + vec3(0.0, 1.0, 1.0)), h3(i + vec3(1.0, 1.0, 1.0)), u.x);
  return mix(mix(a, b, u.y), mix(c, d, u.y), u.z);
}
`;

const FRAGMENT = /* glsl */ `
in vec2 uv;
out vec4 result;
`;

export const stars = {
	vertex:
		HEAD +
		PALETTE +
		GALAXY +
		/* glsl */ `
struct Lay {
  vec3 off; float kind;
  float gain; float sel; float size;
  vec4 pulse; // origin xyz, radius (negative: none)
  vec4 scale; // x: size of the place in the world, yzw: axis of its orbits
};
uniform Lay lay;
out vec2 q;
flat out vec3 color;

const float GALAXY_R = 1.5;
const float SCALE = 0.1875;
const float FIELD = 16.0;
struct Star { vec3 p; float lum; float tone; float white; };

uvec3 pcg3d(uvec3 v) {
  v = v * 1664525u + 1013904223u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  v ^= v >> 16u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  v ^= v >> 16u;
  return v;
}
vec3 rnd(uint i, uint k) {
  uvec3 h = pcg3d(uvec3(i, k, 0x9e3779b9u));
  return vec3(unitFloat(h.x), unitFloat(h.y), unitFloat(h.z));
}
float gauss(vec3 u) { return (u.x + u.y + u.z - 1.5) * 2.0; }
vec3 gauss3(uint i, uint k) { return vec3(gauss(rnd(i, k)), gauss(rnd(i, k + 1u)), gauss(rnd(i, k + 2u))); }

Star galaxyStar(uint ii) {
  vec3 a = rnd(ii, 0u); vec3 b = rnd(ii, 1u); vec3 c = rnd(ii, 2u); vec3 d = rnd(ii, 3u); vec3 e = rnd(ii, 4u);
  Star s = Star(vec3(0.0), 0.0, 0.0, 0.0);
  if (a.x < 0.79) {
    float rd = 0.45 * (1.0 + 0.3 * (cam.wide - 1.0));
    float r = -rd * log(1.0 - a.y * (1.0 - exp(-GALAXY_R / rd)));
    bool inArm = a.z < 0.72;
    float phi = b.y * 2.0 * PI + cam.spin;
    float melt = 1.6 * exp(-r * r / 0.03);
    if (inArm) { phi = armPhase(r) + floor(b.x * 3.0) * 2.0 * PI / 3.0 + gauss(c) * (0.22 * cam.wide + melt) + cam.spin; }
    s.p = vec3(r * cos(phi), r * sin(phi), gauss(d) * (0.015 + 0.03 * r));
    s.p += vec3(gauss(rnd(ii, 5u)), gauss(rnd(ii, 6u)), 0.0) * 0.03 * exp(-r * r / 0.03);
    s.lum = pow(e.x, 3.0) * (inArm ? 1.4 : 1.0) * mix(cam.core, 1.0, ss(0.0, 0.35, r));
  } else if (a.x < 0.96) {
    s.p = vec3(gauss(b), gauss(c), gauss(d)) * 0.12 * vec3(1.0, 1.0, 0.75) * (0.5 + 1.5 * e.x * e.x);
    s.lum = pow(e.y, 4.0) * 0.8 * cam.core;
  } else {
    vec3 dir = normalize(vec3(gauss(b), gauss(c), gauss(d)) + vec3(0.0001));
    s.p = dir * (0.4 + e.x) * vec3(1.0, 1.0, 0.7);
    s.lum = pow(e.y, 4.0) * 0.5;
  }
  vec2 diff = s.p.xy - cam.mouse;
  float vel = ss(SCALE, 0.0, length(vec3(diff, s.p.z))) * cam.hover;
  s.p += vec3(normalize(diff + vec2(0.0001)) * vel * 0.3 * SCALE, vel * 0.15 * SCALE);
  s.tone = length(s.p.xy) / GALAXY_R;
  return s;
}

Star nebulaStar(uint ii) {
  vec3 e = rnd(ii, 9u);
  vec3 p = gauss3(ii, 0u) * vec3(1.5, 1.1, 0.95);
  for (int k = 0; k < 3; k++) {
    p += 0.34 / (1.0 + float(k) * 0.6) * sin(p.yzx * (1.7 + float(k) * 1.5) + vec3(0.3, 2.1, 4.0) + cam.time * 0.03);
  }
  return Star(
    p,
    pow(e.x, 6.0) * 1.3,
    clamp(0.3 + length(p) * 0.28 + (e.y - 0.5) * 0.3, 0.0, 1.0),
    e.z > 0.97 ? 0.8 : 0.0
  );
}

Star beltStar(uint ii) {
  const float gaps[3] = float[3](2.42, 2.78, 3.1);
  vec3 a = rnd(ii, 0u); vec3 e = rnd(ii, 1u);
  vec3 g = gauss3(ii, 2u);
  vec3 c = rnd(ii, 5u);
  float orbit = 2.75 + g.x * 0.3;
  for (int k = 0; k < 3; k++) {
    float away = orbit - gaps[k];
    orbit += sign(away) * 0.05 * exp(-away * away / 0.004);
  }
  float phi = a.x * 2.0 * PI + cam.time * 0.12 / pow(orbit, 1.5);
  float r = orbit * (1.0 - 0.04 * abs(g.z) * cos(phi - c.x * 2.0 * PI));
  vec3 up = normalize(lay.scale.yzw);
  vec3 u = normalize(cross(up, vec3(0.0, 1.0, 0.3)));
  return Star(
    r * (u * cos(phi) + cross(up, u) * sin(phi) + up * g.y * 0.05 * sin(phi - c.y * 2.0 * PI)),
    pow(e.x, 6.0) * 7.5 / (r * r),
    0.25 + 0.6 * a.z,
    0.0
  );
}

Star clusterStar(uint ii) {
  vec3 a = rnd(ii, 0u);
  bool named = ii < 126u;
  float g = float(ii % 12u);
  float phi = g * 2.39996;
  float z = 1.0 - (g + 0.5) / 6.0;
  vec3 c = vec3(sqrt(1.0 - z * z) * cos(phi) * 1.9, sqrt(1.0 - z * z) * sin(phi), z * 1.15);
  float tight = 0.10 + 0.05 * fract(g * 0.37);
  Star s = Star(
    c + gauss3(ii, 1u) * tight * (0.5 + 2.2 * a.y * a.y),
    named ? 1.6 : pow(a.x, 5.0) * 0.8,
    fract(g * 0.083 + 0.18),
    named ? 0.75 : 0.0
  );
  if (lay.sel >= 0.0) { s.lum *= abs(g - lay.sel) < 0.5 ? 2.6 : 0.12; }
  return s;
}

vec3 toNdc(vec3 rel) {
  float depth = dot(rel, cam.fwd);
  float s = cam.focal / max(depth, 0.0000001);
  return vec3(dot(rel, cam.right) * s * cam.res.y / cam.res.x + cam.center.x, dot(rel, cam.up) * s + cam.center.y, depth);
}

void main() {
  const vec2 corners[6] = vec2[6](vec2(-1.0, -1.0), vec2(1.0, -1.0), vec2(-1.0, 1.0), vec2(-1.0, 1.0), vec2(1.0, -1.0), vec2(1.0, 1.0));
  uint ii = uint(gl_InstanceID);
  int kind = int(lay.kind + 0.5);
  Star s = Star(vec3(0.0), 0.0, 0.0, 0.0);
  vec3 rel;
  float fade = 1.0;
  if (kind == 0) {
    vec3 a = rnd(ii, 40u); vec3 f = rnd(ii, 41u);
    rel = (a - 0.5) * FIELD - cam.pos;
    rel = rel - FIELD * floor(rel / FIELD + 0.5);
    s.lum = pow(f.x, 7.0) * 1.2;
    s.tone = f.y; s.white = 0.65;
    fade = ss(FIELD * 0.5, FIELD * 0.34, length(rel));
  } else {
    if (kind == 1) { s = galaxyStar(ii); }
    else if (kind == 2) { s = nebulaStar(ii); }
    else if (kind == 3) { s = beltStar(ii); }
    else { s = clusterStar(ii); }
    rel = s.p * lay.scale.x + lay.off - cam.pos;
  }

  vec3 b = rnd(ii, 1u);
  float lifeEnd = 3.0 + sin(b.y * 100.0) * 1.5;
  float lifeTime = mod(b.x * 100.0 + cam.time * 0.5, lifeEnd);
  float breath = 0.3 + 0.7 * (ss(0.01, 0.5, lifeTime) - ss(0.5, 1.0, lifeTime / lifeEnd));

  float wave = 0.0;
  if (lay.pulse.w >= 0.0) {
    float d = abs(length(rel + cam.pos - lay.pulse.xyz) / clamp(cam.dist, 0.001, 1.0) - lay.pulse.w);
    wave = ss(0.32, 0.0, d) * exp(-lay.pulse.w * 0.5);
  }

  vec3 c = toNdc(rel);
  float depth = c.z;
  fade *= ss(0.0, 0.06 * min(cam.dist * 2.0, 1.0), depth);
  vec2 corner = corners[gl_VertexID];
  q = corner;
  if (depth <= 0.002 * min(cam.dist, 1.0) || fade <= 0.0) {
    gl_Position = vec4(2.0, 2.0, 0.5, 1.0);
    color = vec3(0.0);
    return;
  }
  float depthScale = clamp(cam.dist / depth, 0.6, 2.6);
  float depthDim = clamp(1.0 + (1.0 - depth / max(cam.dist, 0.4)) * 0.36, 0.5, 1.35);
  vec3 col = pcol(s.tone);
  col = mix(col, mix(vec3(1.0), pal.c[2].rgb, 0.5), s.white);
  color = col * (0.15 + s.lum + wave * 1.6) * lay.gain * breath * depthDim * fade;
  float sizePx = max(mix(1.0, 2.6, sqrt(min(s.lum, 4.0))) * depthScale * (0.6 + 0.4 * breath) * lay.size, 0.8);

  vec3 prev = toNdc(rel + cam.vel);
  vec2 way = prev.z > 0.01 ? (c.xy - prev.xy) * cam.res * 0.5 : vec2(0.0);
  float len = min(length(way), 70.0);
  vec2 dir = len > 0.5 ? way / max(length(way), 0.0001) : vec2(1.0, 0.0);
  vec2 px = dir * corner.x * (sizePx + len * 0.5) + vec2(-dir.y, dir.x) * corner.y * sizePx;
  color *= sizePx / (sizePx + len * 0.25);
  gl_Position = vec4(c.xy + px * 2.0 / cam.res, 0.5, 1.0);
}`,
	fragment:
		HEAD +
		/* glsl */ `
in vec2 q;
flat in vec3 color;
out vec4 result;
void main() { result = vec4(color * exp(-dot(q, q) * 3.5), 1.0); }`
};

export const gas =
	HEAD +
	PALETTE +
	GALAXY +
	NOISE +
	FRAGMENT +
	/* glsl */ `
struct Gas { vec4 neb; vec4 w; }; // nebula centre + radius; weights: galaxy, nebula, steps
uniform Gas gas;

float hash(vec2 seed) {
  uvec2 h = floatBitsToUint(seed) * 1664525u + 1013904223u;
  h.x += h.y * 1664525u; h.y += h.x * 1664525u;
  h ^= h >> 16u;
  h.x += h.y * 1664525u; h.y += h.x * 1664525u;
  h ^= h >> 16u;
  return unitFloat(h.x);
}
float vnoise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm2(vec2 p) {
  float s = 0.0; float a = 0.5; vec2 q = p;
  for (int k = 0; k < 4; k++) { s += a * vnoise(q); q = q * 2.03 + vec2(17.0, 9.0); a *= 0.5; }
  return s;
}
float fbm3(vec3 p) {
  return noise3(p) * 0.55 + noise3(p * 2.1 + 5.2) * 0.28 + noise3(p * 4.3 + 11.7) * 0.17;
}
float armOffset(float t) {
  float period = 2.0 * PI / 3.0;
  return t - period * floor(t / period + 0.5);
}

void main() {
  vec2 ndc = uv * 2.0 - 1.0;
  float sx = (ndc.x - cam.center.x) * cam.res.x / cam.res.y;
  float sy = ndc.y - cam.center.y;
  vec3 d = normalize(cam.right * sx + cam.up * sy + cam.fwd * cam.focal);
  vec3 o = cam.pos;
  vec3 light = vec3(0.0);
  float through = 1.0;

  if (gas.w.x > 0.001) {
    vec3 os = vec3(o.xy, o.z / 0.75);
    vec3 ds = normalize(vec3(d.xy, d.z / 0.75));
    float tca = -dot(os, ds);
    vec3 closest = os + max(tca, 0.0) * ds;
    float b2 = dot(closest, closest);
    float bulge = exp(-b2 / 0.0392) + 0.35 * exp(-b2 / 0.2048);
    vec3 disk = vec3(0.0);
    float tau = 0.0;
    float r = 10.0;
    float sHit = -o.z / d.z;
    if (sHit > 0.0 && abs(d.z) > 0.0001) {
      vec3 hit = o + sHit * d;
      r = length(hit.xy);
      float phi = atan(hit.y, hit.x);
      float theta = phi - armPhase(r) - cam.spin;
      float m = armOffset(theta);
      float arm = mix(0.45, exp(-m * m / (0.1352 * cam.wide * cam.wide)), ss(0.04, 0.3, r));
      float ml = armOffset(theta - 0.14);
      float lane = exp(-ml * ml / (0.0648 * cam.wide * cam.wide));
      float nang = phi - cam.spin;
      float n = fbm2(vec2(r * cos(nang), r * sin(nang)) * 6.0);
      float path = clamp(1.0 / abs(d.z), 1.0, 5.0);
      float edge = ss(1.55, 1.1, r) * ss(0.0, 0.12, sHit);
      float glow = mix(cam.core, 1.0, ss(0.0, 0.35, r)) * exp(-r / 0.45) * edge * (0.25 + 0.75 * arm) * (0.6 + 0.8 * n) * sqrt(path);
      disk = pcol(r / 1.5) * glow * 0.16;
      tau = 2.4 * ss(0.02, 0.2, r) * exp(-r / 0.55) * (0.3 + 0.9 * lane) * (0.45 + 1.1 * n) * edge * path;
    }
    float front = mix(ss(0.45, 0.9, r), 1.0, ss(-0.15, 0.15, tca - sHit));
    through = mix(1.0, mix(1.0, exp(-tau), front), gas.w.x);
    light = (pcol(0.02) * bulge * 0.5 * cam.core * through + disk) * gas.w.x;
  }

  if (gas.w.y > 0.001) {
    vec3 oc = o - gas.neb.xyz;
    float b = dot(oc, d);
    float h = b * b - dot(oc, oc) + gas.neb.w * gas.neb.w;
    if (h > 0.0) {
      float t0 = max(-b - sqrt(h), 0.0);
      float t1 = -b + sqrt(h);
      int steps = int(gas.w.z);
      float dt = (t1 - t0) / gas.w.z;
      float tr = 1.0;
      vec3 glow = vec3(0.0);
      float jitter = hash(uv * cam.res);
      for (int i = 0; i < steps; i++) {
        if (t1 <= t0) { break; }
        vec3 p = oc + d * (t0 + (float(i) + jitter) * dt);
        float r = length(p) / gas.neb.w;
        vec3 w1 = vec3(noise3(p * 0.8 + 3.0), noise3(p * 0.8 + 17.0), noise3(p * 0.8 + 41.0)) - 0.5;
        vec3 q = p * 1.25 + w1 * 2.6 + vec3(0.0, 0.0, cam.time * 0.01);
        float base = fbm3(q);
        float ridge = 1.0 - abs(2.0 * noise3(q * 2.3 + w1 * 1.5) - 1.0);
        float fine = 1.0 - abs(2.0 * noise3(q * 5.6 + 9.0) - 1.0);
        float shape = base * 0.72 + 0.2 * ridge * ridge + 0.12 * fine * fine;
        float dens = max(shape - 0.46 - r * r * 0.34, 0.0) * 4.2;
        if (dens > 0.0) {
          float lit = pow(clamp(1.0 - r, 0.0, 1.0), 1.6);
          float tone = clamp(0.62 - 0.42 * ridge * lit + (w1.y + w1.z) * 0.75, 0.05, 1.0);
          float edge = ridge * ridge * ridge;
          glow += tr * pcol(tone) * dens * dt * (0.03 + 0.10 * lit + 0.75 * edge * (0.25 + lit));
          tr *= exp(-dens * dt * 1.5);
        }
      }
      light = light * tr + glow * gas.w.y;
      through *= mix(1.0, 0.35 + 0.65 * tr, gas.w.y);
    }
  }
  result = vec4(light, through);
}`;

export const bodies =
	HEAD +
	PALETTE +
	NOISE +
	FRAGMENT +
	/* glsl */ `
struct Bodies { vec4 ball[7]; vec4 look[7]; vec4 axis[7]; vec4 sun[7]; vec4 dim; };
uniform Bodies bodies;
uniform sampler2D stars;
uniform sampler2D clouds;
uniform sampler2D holePicture; // light above, how much it hides below: see gl.ts

const float HOLE_DISTANCE = 13.5;
const float HOLE_FOCAL = 2.14;

float fbm3(vec3 p) {
  return noise3(p) * 0.5 + noise3(p * 2.03 + 5.2) * 0.26 + noise3(p * 4.1 + 11.7) * 0.15 + noise3(p * 8.3 + 2.9) * 0.09;
}
vec3 sky(vec2 at) {
  vec4 g = textureLod(clouds, at, 0.0);
  return textureLod(stars, at, 0.0).rgb * g.a + g.rgb;
}
vec3 hole(vec3 under, vec3 d, vec3 c, vec3 axis, float weight) {
  float D = length(c);
  vec3 to = c / D;
  float ahead = dot(d, to);
  if (ahead < 0.05) { return under; }
  vec3 up = normalize(axis - to * dot(axis, to));
  vec3 right = cross(up, to);
  vec3 p = d / ahead - to;
  vec2 at = vec2(dot(p, right), dot(p, up)) * D;
  float r = length(at);

  vec2 push = -at * (7.0 / (r * r + 4.0)) * exp(-r * 0.05) / D;
  vec2 ndcPush = (right.xy * push.x + up.xy * push.y) * cam.focal * vec2(cam.res.y / cam.res.x, 1.0);
  vec3 color = mix(under, sky(clamp(uv + ndcPush * 0.5, vec2(0.0), vec2(1.0))), weight);

  vec2 size = vec2(textureSize(holePicture, 0)) * vec2(1.0, 0.5);
  vec2 q = at / HOLE_DISTANCE * HOLE_FOCAL * vec2(0.5, 1.0);
  if (max(abs(q.x), abs(q.y)) >= 0.995) { return color; }
  float texels = D / HOLE_DISTANCE * HOLE_FOCAL * size.y / (cam.focal * cam.res.y);
  int n = clamp(int(ceil(texels * 0.5)), 1, 6);
  float light = 0.0;
  float hidden = 0.0;
  for (int j = 0; j < n; j++) {
    for (int i = 0; i < n; i++) {
      vec2 o = ((vec2(float(i), float(j)) + 0.5) / float(n) - 0.5) * texels / size;
      vec2 t = vec2(q.x, -q.y) * 0.5 + 0.5 + o;
      t.y = clamp(t.y, 0.002, 0.998) * 0.5; // never across the two halves
      float l = textureLod(holePicture, t, 0.0).r;
      light += l * l * 4.0;
      hidden += textureLod(holePicture, t + vec2(0.0, 0.5), 0.0).r;
    }
  }
  light *= weight / float(n * n);
  hidden *= weight / float(n * n);
  vec3 glow = mix(ramp(0.44), ramp(0.0), ss(0.25, 1.5, light));
  return color * (1.0 - hidden) + glow * light * 1.9;
}

void main() {
  vec3 color = sky(uv);
  vec2 ndc = uv * 2.0 - 1.0;
  vec3 d = normalize(vec3((ndc.x - cam.center.x) * cam.res.x / cam.res.y, ndc.y - cam.center.y, cam.focal));

  for (int i = 0; i < 7; i++) { // far to near
    vec4 look = bodies.look[i];
    if (look.x < 0.5 || look.w <= 0.001) { continue; }
    float R = bodies.ball[i].w;
    vec3 c = bodies.ball[i].xyz / R; // in radii
    float b = dot(c, d);
    float h2 = max(dot(c, c) - b * b, 0.0);
    float h = sqrt(h2);
    float px = max(b, 0.001) / (cam.focal * cam.res.y * 0.5);
    vec3 axis = bodies.axis[i].xyz;
    if (look.x > 3.5) {
      color = hole(color, d, c, axis, look.w);
      continue;
    }
    vec3 L = bodies.sun[i].xyz;
    float ahead = b > 0.0 ? 1.0 : 0.0;
    float globe = ss(1.0 + px, 1.0 - px, h) * ahead;
    float cover = globe * look.w;
    float tb = b - sqrt(max(1.0 - h2, 0.0));

    if (cover > 0.0) {
      vec3 n = normalize(d * tb - c);
      vec3 u = normalize(cross(axis, vec3(0.21, 0.13, 0.97)));
      vec3 v = cross(axis, u);
      float turn = cam.time * 0.02 + look.z;
      vec2 lon = vec2(dot(n, u) * cos(turn) - dot(n, v) * sin(turn), dot(n, u) * sin(turn) + dot(n, v) * cos(turn));
      vec3 q = vec3(lon, dot(n, axis));
      float mu = clamp(-dot(n, d), 0.0, 1.0);
      vec3 body = vec3(0.0);
      if (look.x < 1.5) {
        float cell = fbm3(q * 9.0 + cam.time * 0.06);
        float big = fbm3(q * 2.6 - cam.time * 0.03);
        float heat = 0.55 + 0.9 * cell + 0.7 * (big - 0.5);
        body = mix(ramp(look.y + 0.12), ramp(look.y * 0.4), clamp(heat - 0.35, 0.0, 1.0)) * (0.45 + 1.1 * heat) * mix(0.4, 1.15, pow(mu, 0.6));
      } else {
        float day = dot(n, L);
        float lit = ss(-0.12, 0.65, day);
        vec3 skin;
        if (look.x < 2.5) {
          float w = fbm3(q * vec3(2.2, 2.2, 6.0) + look.z);
          float bands = 0.5 + 0.5 * sin(q.z * 15.0 + (w - 0.5) * 5.0 + look.z);
          float fine = noise3(vec3(q.xy * 2.0, q.z * 34.0) + w * 2.0);
          skin = mix(ramp(look.y), ramp(clamp(look.y + 0.3, 0.0, 1.0)), bands) * (0.5 + 0.6 * fine);
          skin = mix(vec3(dot(skin, vec3(0.3, 0.5, 0.2))) * vec3(1.05, 1.0, 1.02), skin, 0.62);
        } else {
          float land = fbm3(q * 2.4 + look.z);
          float cloud = ss(0.52, 0.75, fbm3(q * vec3(3.4, 3.4, 5.0) + 20.0 + cam.time * 0.01));
          skin = mix(ramp(look.y) * 0.16, ramp(look.y + 0.2) * 0.42, ss(0.46, 0.58, land)) + cloud * 0.4 * mix(vec3(1.0), ramp(0.3), 0.4);
        }
        body = skin * skin * (0.012 + 1.6 * lit);
        body += ramp(look.y) * pow(1.0 - mu, 4.0) * ss(-0.35, 0.5, day) * 0.9;
        float rs = bodies.axis[i].w;
        if (rs > 0.0) {
          float along = dot(L, axis);
          float s = -dot(n, axis) / (abs(along) < 0.001 ? 0.001 : along);
          float rr = length(n + L * s);
          if (s > 0.0 && rr > 1.35 && rr < rs) { body *= 0.45; }
        }
      }
      color = mix(color, body, cover);
    }
    float e = max(h - 1.0, 0.0);
    if (look.x < 1.5) {
      color += ramp(look.y) * (0.5 * exp(-e * 5.0) + 0.10 * exp(-e * 1.1)) * ahead * (1.0 - globe) * look.w;
    } else {
      vec3 rim = normalize(d * b - c + vec3(0.00001));
      color += ramp(look.y) * exp(-e * 26.0) * ss(-0.25, 0.8, dot(rim, L)) * 0.55 * ahead * (1.0 - globe) * look.w;
    }
    float ringR = bodies.axis[i].w;
    if (ringR > 0.0) {
      float dn = dot(d, axis);
      float t = dot(c, axis) / (abs(dn) < 0.0001 ? 0.0001 : dn);
      vec3 hit = d * t - c;
      float r = length(hit);
      if (t > 0.0 && r > 1.35 && r < ringR && !(globe > 0.5 && t > tb)) {
        float k = (r - 1.35) / (ringR - 1.35);
        float grain = noise3(vec3(r * 26.0, 3.0, look.z)) * 0.6 + noise3(vec3(r * 90.0, 7.0, look.z)) * 0.4;
        float gap = ss(0.0, 0.03, abs(k - 0.62) - 0.02);
        float a = ss(0.0, 0.06, k) * ss(1.0, 0.86, k) * grain * gap * 0.75 * look.w;
        float s = dot(hit, L);
        float shade = s < 0.0 && length(hit - L * s) < 1.0 ? 0.12 : 1.0;
        color = mix(color, ramp(look.y + 0.1) * 0.55 * shade, a);
      }
    }
  }
  result = vec4(color * bodies.dim.x, 1.0);
}`;

export const bloom =
	HEAD +
	FRAGMENT +
	/* glsl */ `
struct Bloom { vec2 sourceSize; vec2 direction; vec4 params; };
uniform Bloom bloom;
uniform sampler2D source;

vec3 at(vec2 p) { return texture(source, p).rgb; }
vec3 downsample() {
  vec2 o = 0.5 / bloom.sourceSize;
  vec3 color = (at(uv - o) + at(uv + vec2(o.x, -o.y)) + at(uv + vec2(-o.x, o.y)) + at(uv + o)) * 0.25;
  float threshold = bloom.params.x;
  if (threshold <= 0.0) { return color; }
  float brightness = dot(color, vec3(0.2126, 0.7152, 0.0722));
  float knee = max(min(bloom.params.y, threshold), 0.000001);
  float soft = clamp(brightness - threshold + knee, 0.0, 2.0 * knee);
  return color * max(brightness - threshold, soft * soft / (4.0 * knee + 0.0001)) / max(brightness, 0.0001);
}
vec3 blur() {
  float sigma = max(bloom.params.z, 0.5);
  float k = 0.5 / (sigma * sigma);
  float w1 = exp(-k); float w2 = exp(-4.0 * k); float w3 = exp(-9.0 * k); float w4 = exp(-16.0 * k);
  float near = w1 + w2;
  float far = w3 + w4;
  vec2 texel = bloom.direction / bloom.sourceSize;
  vec2 a = texel * (w1 + 2.0 * w2) / max(near, 0.000001);
  vec2 b = texel * (3.0 * w3 + 4.0 * w4) / max(far, 0.000001);
  return (at(uv) + (at(uv + a) + at(uv - a)) * near + (at(uv + b) + at(uv - b)) * far) / (1.0 + 2.0 * (near + far));
}
void main() { result = vec4(bloom.params.w > 0.5 ? blur() : downsample(), 1.0); }`;

export const glow =
	HEAD +
	FRAGMENT +
	/* glsl */ `
struct Glow { vec4 params; vec4 space; };
uniform Glow glow;
uniform sampler2D scene;
uniform sampler2D bloomNear;
uniform sampler2D bloomMedium;
uniform sampler2D bloomFar;

vec3 aces(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}
void main() {
  vec3 halo = texture(bloomNear, uv).rgb * 0.50 + texture(bloomMedium, uv).rgb * 0.32 + texture(bloomFar, uv).rgb * 0.18;
  vec3 color = aces(texture(scene, uv).rgb + halo * glow.params.x);
  color *= mix(0.8, 1.0, 1.0 - ss(0.6, 1.2, length(uv - 0.5) * 1.6));
  vec3 lit = pow(color, vec3(1.0 / 2.2));
  result = vec4(lit + glow.space.rgb * (1.0 - lit), 1.0);
}`;
