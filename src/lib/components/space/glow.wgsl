// Last pass: bloom, tone map, the page's own ground under it
struct Glow { params: vec4f, space: vec4f }
@group(0) @binding(0) var<uniform> glow: Glow;
@group(0) @binding(1) var scene: texture_2d<f32>;
@group(0) @binding(2) var bloomNear: texture_2d<f32>;
@group(0) @binding(3) var bloomMedium: texture_2d<f32>;
@group(0) @binding(4) var bloomFar: texture_2d<f32>;
@group(0) @binding(5) var linearSampler: sampler;

fn aces(x: vec3f) -> vec3f {
  return clamp((x * (2.51 * x + vec3f(0.03))) / (x * (2.43 * x + vec3f(0.59)) + vec3f(0.14)), vec3f(0.0), vec3f(1.0));
}
@fragment fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  let bloom = textureSample(bloomNear, linearSampler, uv).rgb * 0.50
    + textureSample(bloomMedium, linearSampler, uv).rgb * 0.32
    + textureSample(bloomFar, linearSampler, uv).rgb * 0.18;
  var color = aces(textureSample(scene, linearSampler, uv).rgb + bloom * glow.params.x);
  color *= mix(0.8, 1.0, 1.0 - smoothstep(0.6, 1.2, length(uv - vec2f(0.5)) * 1.6));
  let lit = pow(color, vec3f(1.0 / 2.2));
  return vec4f(lit + glow.space.rgb * (vec3f(1.0) - lit), 1.0);
}
