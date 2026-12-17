/** A drop of liquid gold: ray-marched, lit by a made-up studio, pulled about by the cursor. */
export const liquidShader = `#version 300 es
precision highp float;
uniform vec2 uRes, uMouse;
uniform float uTime, uPull, uPoke;
out vec4 color;

float smin(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }

float map(vec3 p){
  float t = uTime;
  float wave = sin(p.x * 2.1 + t * 1.1) * sin(p.y * 1.9 - t * .9) * sin(p.z * 2.3 + t * .7);
  float ripple = sin(length(p.xy - uMouse) * 8. - t * 10.) * uPoke * uPoke * .02;
  // a hanging drop: full below, drawn up to a point above
  vec3 q = p + vec3(0., .12, 0.);
  float neck = smoothstep(-.35, 1.35, q.y);
  q.xz *= 1. + neck * .62;
  q.y *= 1. - neck * .22;
  float d = length(q) - .84 - wave * (.06 + uPoke * .08) - ripple;
  float bead = length(p - vec3(uMouse * 1.1, .55)) - .15 * uPull;
  d = smin(d, bead, .02 + .5 * uPull);
  float a = t * .55;
  float moon = length(p - vec3(cos(a) * 1.18, sin(a * 1.3) * .42 - .1, sin(a) * .8)) - .075;
  return smin(d, moon, .2) * .7;
}

vec3 normal(vec3 p){
  vec2 e = vec2(.0016, 0.);
  return normalize(vec3(map(p + e.xyy) - map(p - e.xyy), map(p + e.yxy) - map(p - e.yxy), map(p + e.yyx) - map(p - e.yyx)));
}

float box(vec2 p, vec2 c, vec2 r, float soft){ vec2 d = abs(p - c) - r; return 1. - smoothstep(0., soft, max(d.x, d.y)); }

// A bright tent with a thin dark horizon: what polished gold needs to look like gold.
vec3 studio(vec3 r){
  vec3 c = mix(vec3(.74, .66, .6), vec3(1.05, .99, .94), smoothstep(-.7, .8, r.y));
  c = mix(c, vec3(.16, .07, .05), (1. - smoothstep(.0, .3, abs(r.y + .2 + r.x * .12))) * .8);
  c = mix(c, vec3(.2, .07, .06), (1. - smoothstep(.0, .16, abs(r.x - .34 - r.y * .2))) * .5 * smoothstep(0., .5, r.y));
  c += vec3(1., .97, .92) * 2.4 * box(r.xy, vec2(-.45, .58), vec2(.22, .16), .16) * step(0., r.z + .4);
  c += vec3(1., .93, .86) * 1.1 * box(r.xy, vec2(.74, .1), vec2(.04, .4), .12);
  c += vec3(1., .62, .6) * .25 * box(r.xy, vec2(-.8, -.4), vec2(.1, .2), .25);
  return c;
}

void main(){
  vec2 s = (gl_FragCoord.xy * 2. - uRes) / min(uRes.x, uRes.y) * 1.42;
  vec3 ro = vec3(0., 0., 4.2), rd = normalize(vec3(s, -4.2));
  float t = 2.6, near = 1e3;
  bool hit = false;
  for (int i = 0; i < 80; i++) {
    float d = map(ro + rd * t);
    near = min(near, d);
    if (d < .0015) { hit = true; break; }
    t += d;
    if (t > 6.2) break;
  }
  if (!hit) {
    // one soft pixel of edge
    float a = 1. - smoothstep(0., 4.5 / min(uRes.x, uRes.y), near);
    color = vec4(vec3(.72, .47, .17) * a, a);
    return;
  }
  vec3 p = ro + rd * t, n = normal(p), r = reflect(rd, n);
  float facing = max(dot(n, -rd), 0.);
  vec3 f = mix(vec3(1., .72, .29), vec3(1., .95, .84), pow(1. - facing, 4.));
  vec3 c = studio(r) * f;
  vec3 l = normalize(vec3(uMouse * 1.6, 1.4) - p);
  c += vec3(1., .85, .55) * pow(max(dot(r, l), 0.), 48.) * .9;
  c = c * 1.3 / (1. + c * .3);
  color = vec4(pow(c, vec3(.9)), 1.);
}`;
