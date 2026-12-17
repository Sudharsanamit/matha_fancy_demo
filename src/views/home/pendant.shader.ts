/** The hero pendant: a photograph given relief, a cursor-held light, a falling ruby and a dive. */
export const pendantShader = `#version 300 es
precision highp float;
uniform sampler2D uEmpty, uRuby;
uniform vec2 uRes, uMouse, uGem, uGemR;
uniform float uAspect, uFocus, uTime, uDrop, uLock, uRing, uDive, uLight;
out vec4 color;

vec2 cover(vec2 s){
  float ca = uRes.x / uRes.y; vec2 uv = s;
  if (ca > uAspect) { float h = uAspect / ca; uv.y = s.y * h + (1. - h) * .5; }
  else { float w = ca / uAspect; uv.x = s.x * w + (1. - w) * uFocus; }
  return uv;
}
float lum(vec3 c){ return dot(c, vec3(.3, .59, .11)); }
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }

void main(){
  vec2 s = vec2(gl_FragCoord.x / uRes.x, 1. - gl_FragCoord.y / uRes.y);
  vec2 wide = vec2(uAspect, 1.);

  // Scrolling dives into the ruby.
  float zoom = 1. + pow(uDive, 2.2) * 11.;
  vec2 uv = uGem + (cover(s) - mix(uGem, cover(vec2(.5)), smoothstep(0., .6, uDive))) / zoom;

  // Relief: the nearer the middle of the pendant, the more it shifts against the ground.
  float dist = length((uv - uGem) * wide);
  uv -= uMouse * vec2(.009, .012) * exp(-dist * dist * 6.) * (1. - uDive);

  vec3 c = mix(texture(uEmpty, uv).rgb, texture(uRuby, uv).rgb, uLock);

  if (uLock < 1.) {
    float h = 1. - uDrop;
    vec2 at = uGem + vec2(sin(h * 9.) * .012 * h, -h * .86);
    float turn = h * 1.3, cs = cos(turn), sn = sin(turn);
    vec2 d = (uv - at) * wide / (1. + h * .55);
    vec2 g = uGem + (mat2(cs, -sn, sn, cs) * d) / wide;
    float under = 1. - smoothstep(.5, 1.5, length((uv - uGem) / uGemR));
    c *= 1. - under * .6 * smoothstep(.45, 0., h) * (1. - uLock);
    c += vec3(.62, .02, .1) * exp(-length((uv - at) * wide) * 6.5) * (lum(c) * 1.8 + .12);
    float inside = 1. - smoothstep(.94, 1., length((g - uGem) / uGemR));
    c = mix(c, texture(uRuby, g).rgb * (1. + .4 * h), inside * (1. - uLock));
  }

  float gold = smoothstep(.1, .4, c.r - c.b * .9) * smoothstep(.16, .45, lum(c));

  // The cursor carries a warm light; engraving catches it.
  vec2 px = vec2(1.4) / vec2(textureSize(uRuby, 0));
  float dx = lum(texture(uRuby, uv + vec2(px.x, 0.)).rgb) - lum(texture(uRuby, uv - vec2(px.x, 0.)).rgb);
  float dy = lum(texture(uRuby, uv + vec2(0., px.y)).rgb) - lum(texture(uRuby, uv - vec2(0., px.y)).rgb);
  vec3 n = normalize(vec3(-dx, -dy, .2));
  vec2 toLight = (cover(uMouse * .5 + .5) - uv) * wide;
  vec3 l = normalize(vec3(toLight, .26));
  float spec = pow(max(dot(n, normalize(l + vec3(0., 0., 1.))), 0.), 26.);
  c += vec3(1., .76, .4) * spec * exp(-length(toLight) * 4.2) * gold * uLight;

  // When the stone seats, light runs outward through the gold.
  float band = exp(-pow((dist - uRing * 1.05) * 13., 2.)) * (1. - uRing) * step(.001, uRing);
  c += vec3(1., .8, .46) * band * (gold * 1.5 + .05);
  vec2 star = (uv - uGem - vec2(-.34, -.46) * uGemR) * wide;
  float flare = exp(-abs(star.y) * 900.) * exp(-abs(star.x) * 26.) + exp(-abs(star.x) * 900.) * exp(-abs(star.y) * 26.) + exp(-dot(star, star) * 9000.);
  c += vec3(1., .93, .85) * flare * smoothstep(0., .08, uRing) * (1. - smoothstep(.1, .7, uRing));

  for (int i = 0; i < 2; i++) {
    float k = float(i);
    vec2 g = s * vec2(uRes.x / uRes.y, 1.) * (6. + 5. * k) + vec2(-uMouse.x * .25 * (k + 1.), uTime * .05 * (k + 1.) - uMouse.y * .2);
    vec2 cell = floor(g);
    float r = hash(cell + k * 17.);
    vec2 off = (vec2(hash(cell + 3.1), hash(cell + 7.7)) - .5) * .7;
    float d = length(fract(g) - .5 - off);
    c += vec3(1., .74, .38) * step(.7, r) * (.5 + .5 * sin(uTime * 1.2 + r * 60.)) * exp(-d * d * 1400.) * .6 * (1. - uDive);
  }

  c *= 1. - smoothstep(.7, .98, uDive);
  color = vec4(c, 1.);
}`;
