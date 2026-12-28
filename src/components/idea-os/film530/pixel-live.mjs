// Pixel drawn and lit by the visitor's own graphics chip: the same parts, joints and light as the painted sample, about fifteen small draws a frame.
// What one picture covers, in his own units, with the floor at 0. The taller one has room for the slip on his head.
const BOX = [-230, -352, 460, 446], TALL = [-230, -470, 460, 564], CAP = 64;
const head = `#version 300 es
precision highp float; precision highp sampler2D;
`;
const vert = `#version 300 es
  in vec2 c;
  uniform vec4 rect;
  uniform vec4 box;
  uniform mat3 M;
  out vec2 p;
  out vec2 w;
  void main() {
    p = rect.xy + c * rect.zw;
    w = (M * vec3(p, 1.)).xy;
    vec2 q = (w - box.xy) / box.zw;
    gl_Position = vec4(q.x * 2. - 1., 1. - q.y * 2., 0., 1.);
  }
`;
const outs = `
  layout(location=0) out vec4 o0;
  layout(location=1) out vec4 o1;
  layout(location=2) out vec4 o2;
  layout(location=3) out vec4 o3;
  void give(vec3 rgb, vec2 n, float ink, float pale, float skin, float gloss, float h, float ao, float eye, float a) {
    o0 = vec4(rgb * a, a);
    o1 = vec4((n * .5 + .5) * a, ink * a, a);
    o2 = vec4(vec3(pale, skin, gloss) * a, a);
    o3 = vec4(vec3(h / ${CAP}., ao, eye) * a, a);
  }
`;
const part = head + `
  in vec2 p;
  uniform sampler2D t0, t1, t2, t3;
  uniform vec4 uv, box0;
  uniform vec2 atlas;
  uniform mat2 N;
  uniform int warp;
  uniform vec2 k;
  uniform float base, tone, yaw;
` + outs + `
  vec2 bend(vec2 q) {
    if (warp == 1) {
      float b = k.x * smoothstep(52., 74., q.x), c = cos(b), s = sin(b);
      vec2 d = q - vec2(62., 50.);
      return vec2(62. + d.x * c - d.y * s, 50. + d.x * s + d.y * c);
    }
    if (warp == 2) {
      float g = smoothstep(196., 244., q.y), x = q.x - k.x * g * (1. + .3 * sin((q.x - 200.) * .06));
      return vec2(x, q.y + k.y * g * smoothstep(200., 236., x));
    }
    if (warp == 3) {
      float g = smoothstep(160., 196., q.y), c = cos(k.x * g), s = -sin(k.x * g);
      vec2 d = q - vec2(212., 160.);
      return vec2(212. + d.x * c - d.y * s, 160. + d.x * s + d.y * c);
    }
    return q;
  }
  void main() {
    vec2 q = bend(p), f = (q - box0.xy) / box0.zw;
    if (any(lessThan(f, vec2(0.))) || any(greaterThan(f, vec2(1.)))) discard;
    vec2 at = (uv.xy + f * uv.zw) / atlas;
    if (yaw != 0.) at.x -= yaw * texture(t3, at).g * 20. / box0.z * uv.z / atlas.x;
    vec3 a = texture(t0, at).rgb, b = texture(t1, at).rgb, c = texture(t2, at).rgb, d = texture(t3, at).rgb;
    if (d.r < .004) discard;
    give(a * tone, N * (b.rg * 2. - 1.), b.b, c.r, c.g, c.b, base + d.g * 7., d.b, 0., d.r);
  }
`;
const limb = head + `
  in vec2 w;
  uniform vec2 P[15];
  uniform float At[15];
  uniform float U, w0, w1, joint, total, inner, amount, tone, base, seam, lit;
  uniform bool leg;
` + outs + `
  const vec3 SUIT = vec3(.3137, .2275, .2510), PIPE = vec3(.6588, .4667, .3882);
  float gs(float x) { return exp(-x * x); }
  float fold(float s, float q, float p) {
    float h = amount * smoothstep(-.55, .75, q) * (2.6 * gs((s - joint + 1.5) / 2.3) + 1.9 * gs((s - joint - 6.5 - .9 * q * 5.) / 2.1)
        + 1.8 * gs((s - joint + 9. + .9 * q * 5.) / 2.2));
    h *= smoothstep(-.75, -.1, q);
    if (leg) h += .55 * gs((s - total * .30 - 1.3 * p * 6.) / 3.2) + .95 * gs((s - total * .86 + .8 * p * 6.) / 2.2)
        + .7 * gs((s - total * .74 - .8 * p * 6.) / 2.4);
    else h += .8 * gs((s - total * .20 - 1.2 * p * 6.) / 3.) + .8 * gs((s - total * .80 - .9 * p * 6.) / 2.2)
        + .7 * gs((s - total * .90 + .8 * p * 6.) / 1.8);
    return h;
  }
  void main() {
    float best = 1e9, s = 0., side = 0.;
    vec2 t = vec2(1., 0.), o = vec2(0.);
    for (int i = 0; i < 14; i++) {
      vec2 e = P[i + 1] - P[i];
      float l = length(e);
      if (l < 1e-4) continue;
      vec2 d = e / l, q = w - P[i];
      float u = clamp(dot(q, d), 0., l);
      vec2 r = q - u * d;
      float m = dot(r, r);
      if (m < best) {
        best = m;
        s = At[i] + u;
        side = d.x * q.y - d.y * q.x;
        t = d;
        o = r;
      }
    }
    vec2 le = normalize(P[14] - P[13]);
    float past = dot(w - P[14], le), r = sqrt(best), f = s / total, hl = (w0 + (w1 - w0) * smoothstep(0., 1., f)) / 2.
        + gs((s - joint) / 9.) * 1.1 * amount, hem = 0.;
    bool tail = s > total - 11.;
    if (leg) {
      float z = clamp(side / 16., -1., 1.);
      hem = tail ? smoothstep(-7.4, -6.9, past - 1.8 * (1. - z * z)) : 0.;
      hl += hem * 1.5 + gs((s - total + 12.) / 5.);
      if (tail && past > -9.) {
        r = abs(side);
        o = side * vec2(-t.y, t.x);
      }
    }
    float p = sign(side) * clamp(r / hl, 0., 1.4), q = p * inner, ds = (fold(s + .5, q, p) - fold(s - .5, q, p));
    vec2 v = o / hl;
    v *= min(1., .985 / max(length(v), 1e-3));
    float nz = sqrt(clamp(1. - dot(v, v), .03, 1.));
    vec3 n = normalize(vec3(v - ds * 1.15 * t * nz, nz));
    float over = hl - r, z = clamp(side / hl, -1., 1.);
    if (leg && tail) over = min(over, -(past - 1.6 * (1. - side * side / hl / hl)));
    float a = clamp((over + 3.2) * U + .5, 0., 1.), body = clamp(over * U + .5, 0., 1.);
    if (a < .004) discard;
    float ink = 1. - body;
    vec3 c = SUIT * tone;
    if (leg && tail) ink = max(ink, clamp((.75 - abs(past + 7.2 - 1.8 * (1. - z * z))) * U + .5, 0., 1.) * body);
    c = mix(c, SUIT * tone * 1.12, hem);
    float g = smoothstep(-.1, .9, q) * smoothstep(1.15, .8, q), cr = abs(amount) * 1.15 > .35 ? min(1.,
        amount * 1.3) * body * (clamp((.85 * g - abs(s - joint - 2.4 - .5 * (q - .6) * 9.)) * U + .5, 0.,
        1.) * clamp(.85 * smoothstep(-.1, .9, q) * U * 1.5, 0., 1.) + clamp((.7 * g - abs(s - joint + 4.6 + .6 * (q - .6) * 9.)) * U + .5, 0.,
        1.) * clamp(.7 * smoothstep(-.1, .9, q) * U * 1.5, 0., 1.)) : 0.;
    float fc = -t.y * lit * -.56 + t.x * lit * -.62,
        pipe = clamp((.62 - abs(abs(p) - .70) * hl) * U + .5, 0., 1.) * (sign(p) == lit ? 1. : 0.) * smoothstep(.06, .22, f) * smoothstep(.93, .72,
        f) * smoothstep(.15, .55, fc) * (1. - hem) * seam;
    c = mix(c, PIPE, pipe * .85);
    give(c, n.xy, max(ink, clamp(cr, 0., 1.) * .85), 0., 0., 0., base + nz * 5., 0., 0., a);
  }
`;
const sheet = head + `
  in vec2 w;
  uniform vec2 P[40], F[3];
  uniform vec2 mid;
  uniform float U, lift, base, flat_;
` + outs + `
  float near_(vec2 a, vec2 b) {
    vec2 e = b - a, q = w - a;
    return length(q - e * clamp(dot(q, e) / max(dot(e, e), 1e-6), 0., 1.));
  }
  bool cross_(vec2 a, vec2 b) {
    return (a.y > w.y) != (b.y > w.y) && w.x < (b.x - a.x) * (w.y - a.y) / (b.y - a.y) + a.x;
  }
  void main() {
    float d = 1e9, g = 1e9;
    bool in_ = false, on = false;
    for (int i = 0; i < 40; i++) {
      vec2 a = P[i], b = P[(i + 1) % 40];
      d = min(d, near_(a, b));
      if (cross_(a, b)) in_ = !in_;
    }
    for (int i = 0; i < 3; i++) {
      vec2 a = F[i], b = F[(i + 1) % 3];
      g = min(g, near_(a, b));
      if (cross_(a, b)) on = !on;
    }
    float edge = clamp((2.1 - .95 * flat_ - d) * U + .5, 0., 1.), full = clamp((in_ ? d : -d) * U + .5, 0., 1.), a = max(edge, full),
        ink = max(edge, clamp((1.6 - .58 * flat_ - g) * U + .5, 0., 1.));
    if (a < .004) discard;
    vec2 e = (w - mid) / vec2(120., 118.);
    float v = .22 * sin((w.x * .8 + w.y * .35) * .055 + lift * 2.4);
    vec3 n = normalize(vec3(e.x * .9 + v, e.y * .8 - .1, sqrt(clamp(1.5 - min(dot(e, e), 1.4), .1, 2.))));
    give(mix(mix(vec3(1., .9529, .8392), vec3(1., .9647, .8549), flat_), mix(vec3(.9098, .7804, .5608), vec3(.9255, .8039, .5922), flat_),
        clamp((on ? g : -g) * U + .5, 0., 1.)), n.xy, ink, 1. - ink, 0., 0., base, 0., .5, a);
  }
`;
const lens = `
  float el(vec2 p, vec4 e, float a, out float r) {
    float c = cos(a), s = sin(a);
    vec2 d = p - e.xy;
    r = length(vec2(d.x * c + d.y * s, -d.x * s + d.y * c) / e.zw);
    return clamp((1. - r) * min(e.z, e.w) * U + .5, 0., 1.);
  }
  float ringAt(vec2 p, float soft) {
    float a, b;
    el(p, vec4(73.4, 78.6, 21., 20.), -.31416, a);
    el(p, vec4(117.2, 67.5, 18.3, 19.4), -.34907, b);
    float k = U / soft;
    return max(clamp((1.25 - abs(a - 1.) * 20.) * k + .5, 0., 1.), clamp((1.25 - abs(b - 1.) * 18.3) * k + .5, 0., 1.));
  }
`;
const face = head + `
  in vec2 p;
  uniform sampler2D h0, h1, h2, h3, h4, h5;
  uniform vec4 box0;
  uniform mat2 N;
  uniform float U, base, yaw, pitch;
  uniform vec2 key;
  uniform float w_, c_, o_, v_, wave, round_, lids, slant, pupil, grin;
  uniform vec2 gaze, turn, lift;
` + outs + lens + `
  const vec3 SKIN = vec3(.9608, .5647, .2863), CREAM = vec3(.9922, .9333, .8157);
  vec2 at(vec2 q) { return (q - box0.xy) / box0.zw; }
  float seg(vec2 q, vec2 a, vec2 b, float w) {
    vec2 e = b - a;
    float t = clamp(dot(q - a, e) / dot(e, e), 0., 1.);
    return clamp((w - length(q - a - e * t)) * U + .5, 0., 1.);
  }
  float tap(float t, float k) {
    return (k + (1. - k) * smoothstep(0., .35, t)) * (k + (1. - k) * smoothstep(0., .35, 1. - t));
  }
  vec2 about(vec2 q, vec2 m, float a, vec2 d) {
    float c = cos(a), s = sin(a);
    vec2 e = q - m - d;
    return vec2(e.x * c + e.y * s, -e.x * s + e.y * c) + m;
  }
  void main() {
    vec2 q0 = p;
    float H = texture(h5, at(p)).g * 40.;
    q0 -= vec2(yaw, pitch) * H;
    float o = o_ * (1. - grin), drop = min(5.6, .36 * max(0., o - 1.5));
    vec2 j = q0 - vec2(0., drop * smoothstep(106., 120., q0.y) * smoothstep(50., 70., q0.x));
    vec2 u = at(q0), uj = at(j);
    vec3 a = texture(h0, uj).rgb, b = texture(h1, uj).rgb, d = texture(h2, uj).rgb, e = texture(h3, u).rgb;
    float solid = d.r, hair = a.r, tache = texture(h1, u).b, nose = e.r, keep = 1. - tache;
    vec3 c = mix(SKIN, mix(vec3(.1725, .1098, .0902), vec3(.4902, .3412, .2471), a.g * .72), hair);
    float ink = a.b + e.b * grin, ao = d.g, pale = e.g * grin, gloss = pale * .25;
    c = mix(c, CREAM, pale);
    float AX = -.21642, ca = cos(AX), sa = sin(AX);
    vec2 m = q0 - vec2(101., 104.6);
    vec2 g = vec2(m.x * ca + m.y * sa, -m.x * sa + m.y * ca - v_);
    float q = g.x / w_, i2 = clamp(1. - pow(abs(q), 2.1), 0., 1.), up = round_ * o * .34, top = -c_ * q * q
        + wave * sin(3.14159 * q) - up * pow(i2, .55), low = top + (o + up) * pow(i2, .62 - .08 * round_),
        sl = sqrt(1. + pow((-2. * c_ * q + wave * 3.14159 * cos(3.14159 * q)) / w_, 2.)), t = clamp((q + 1.) / 2., 0., 1.),
        ends = length(vec2(max(0., abs(g.x) - w_), g.y + c_)), dt = abs(q) < 1. ? abs(g.y - top) / sl : ends, mi, ins = 0.;
    if (o < .9) mi = clamp((1.25 * tap(t, .45) - dt) * U + .5, 0., 1.);
    else {
      float slo = sqrt(1. + pow((o + up) * 1.3 * q / w_ / max(pow(i2, .38), .25), 2.));
      ins = abs(q) < 1. ? clamp((g.y - top) / sl * U + .5, 0., 1.) * clamp((low - g.y) / slo * U + .5, 0., 1.) : 0.;
      mi = max(clamp((1.35 * tap(t, .6) - dt) * U + .5, 0., 1.), clamp((1.1 * tap(t, .7) - (abs(q) < 1. ? abs(g.y - low) / slo : ends)) * U + .5, 0.,
          1.));
    }
    float tk = max(0., 1. - round_) * smoothstep(.3, 1.6, abs(c_));
    mi = max(mi, tk * max(max(seg(g, vec2(-w_ - .8, -c_ - 2.1), vec2(-w_ - .4, -c_), .6), seg(g, vec2(-w_ - .4, -c_), vec2(-w_ + .5, -c_ + 1.8), .5)),
        max(seg(g, vec2(w_ + .2, -c_ - 2.), vec2(w_ + .4, -c_), .6), seg(g, vec2(w_ + .4, -c_), vec2(w_ - .4, -c_ + 1.7), .5))));
    float mk = keep * (1. - grin);
    ins *= mk;
    mi *= mk;
    float te = ins * clamp((top + min(.36 * o + .8, 6.2) * (1. - .45 * round_) - g.y) * U + .5, 0., 1.) * smoothstep(.95, .84,
        abs(q)) * smoothstep(2.2, 4.2, o), to = ins * clamp((1. - length(vec2(g.x - 1.2, g.y + c_ * .1 - o * 1.02) / vec2(w_ * .62,
        max(o * .42, .1)))) * o * .42 * U + .5, 0., 1.) * smoothstep(3.5, 7., o);
    hair *= 1. - ins;
    c = mix(c, vec3(.2353, .0745, .0627), ins);
    c = mix(c, vec3(.8510, .3137, .2471), to * .95);
    c = mix(c, CREAM, te);
    pale = max(pale, te);
    ink = max(ink * (1. - ins), mi);
    ao = max(ao * (1. - te), .35 * ins * (1. - te));
    float eye = 0.;
    for (int k = 0; k < 2; k++) {
      vec4 E = k == 0 ? vec4(73.7, 79., 16.8, 18.1) : vec4(111.9, 68.6, 12.2, 16.2);
      float an = k == 0 ? -.24435 : -.22689, r, wh = el(q0, E, an, r) * (1. - nose) * solid, cc = cos(an), ss = sin(an);
      vec2 f = q0 - E.xy;
      float vv = (-f.x * ss + f.y * cc) / E.w, uu = (f.x * cc + f.y * ss) / E.z;
      vec2 pm = k == 0 ? vec2(71.2, 82.) : vec2(107.6, 71.6), gz = gaze * vec2(k == 0 ? 1. : .72, 1.);
      float pu = texture(h4, at((q0 - pm - gz) / pupil + pm)).g * wh, lid = -1.25 + 2.35 * lids + .2 * uu * uu + slant * (k == 0 ? -1. : 1.) * uu,
          shut = clamp((lid - vv) * E.w * U + .5, 0., 1.) * wh,
          rl = clamp((.42 + .85 * smoothstep(.5, -.9, uu) - abs(r - 1.03) * min(E.z, E.w)) * U + .5, 0., 1.) * solid * (1. - nose);
      c = mix(c, CREAM, wh);
      pale = max(pale, wh);
      c = mix(c, vec3(.1333, .0706, .0588), pu);
      c = mix(c, vec3(.4196, .2039, .0902), pu * smoothstep(-.1, .75, vv) * .75);
      pale *= 1. - pu;
      gloss = max(gloss, pu * .4);
      c = mix(c, SKIN * .93, shut);
      pale *= 1. - shut;
      ink = max(ink * (1. - wh), max(rl, clamp((1.2 - abs(lid - vv) * E.w) * U + .5, 0., 1.) * wh));
      eye = max(eye, wh * (1. - shut));
      hair *= 1. - wh;
    }
    vec2 b0 = about(q0, vec2(57.5, 52.), radians(turn.x), vec2(0., -lift.x)), b1 = about(q0, vec2(105.5, 40.), radians(turn.y), vec2(0., -lift.y));
    ink = max(ink, max(b0.x < 84. ? texture(h4, at(b0)).r : 0., b1.x >= 84. ? texture(h4, at(b1)).r : 0.));
    c = mix(c, SKIN * vec3(1., .955, .93), nose);
    ink = max(ink * (1. - nose), texture(h5, u).r);
    float arm = texture(h4, u).b;
    vec2 k2 = key * 2.6, k4 = key * 4.2;
    float shd = max(max(ringAt(q0 + k2, 2.), texture(h4, at(q0 + k2)).b) * .75, texture(h3, at(q0 + k4)).r * (1. - nose) * .8);
    ao = max(ao, shd * (1. - ink));
    float skin = (1. - hair) * (1. - pale);
    give(c, N * (b.rg * 2. - 1.), clamp(ink, 0., 1.), pale, skin, skin > .5 ? d.b * (1. - arm) : gloss, base + H * .22, ao, eye, solid);
  }
`;
const glass = head + `
  in vec2 p;
  uniform sampler2D h2, h3, h4, h5, arm;
  uniform vec4 box0;
  uniform vec2 px;
  uniform float U, yaw, pitch, side, masked;
  uniform vec4 sheen;
  uniform vec2 gaze;
  out vec4 o;
` + lens + `
  vec2 at(vec2 q) { return (q - box0.xy) / box0.zw; }
  void main() {
    vec2 q = p - vec2(yaw, pitch) * texture(h5, at(p)).g * 40.;
    float nose = texture(h3, at(q)).r, solid = texture(h2, at(q)).r, ring = max(ringAt(q, 1.), texture(h4, at(q)).b) * (1. - nose), g = 0., sh = 0.,
        gl = 0.;
    for (int k = 0; k < 2; k++) {
      vec4 E = k == 0 ? vec4(73.4, 78.6, 21., 20.) : vec4(117.2, 67.5, 18.3, 19.4);
      float an = k == 0 ? -.31416 : -.34907, r, m = el(q, E, an, r);
      g = max(g, m);
      float i = el(q, vec4(E.xy, E.zw - 1.6), an, r), l = (q.x - E.x) * .78 * side + (q.y - E.y) * .62;
      sh = max(sh, i * max(smoothstep(1.2, .2, abs(l + E.z * .74)), smoothstep(.7, .1, abs(l + E.z * .5)) * .8));
      float t = degrees(atan(q.y - E.y, q.x - E.x));
      gl = max(gl, max(exp(-pow((t + 128.) / 26., 2.)), .5 * exp(-pow((t - 40.) / 14., 2.))));
    }
    float pu = max(textureLod(h4, at(q - gaze), 2.5).g, 0.), a = sh * sheen.a * (.35 + .65 * (1. - clamp(pu * 2., 0., 1.))) * solid;
    vec4 c = vec4(sheen.rgb * a, a);
    float ov = g * (1. - solid) * .16;
    c = c * (1. - ov) + vec4(vec3(.93, .95, 1.) * ov, ov);
    vec3 metal = mix(vec3(.1255, .0667, .0588), vec3(.7882, .5451, .2902), smoothstep(.25, .95, gl) * .85);
    o = c * (1. - ring) + vec4(metal * ring, ring);
    if (masked > 0.) o *= 1. - texture(arm, gl_FragCoord.xy / px).a;
  }
`;
const lit = head + `
  in vec2 w;
  uniform sampler2D g0, g1, g2, g3;
  uniform vec4 box;
  uniform vec3 key, warm, white, shade, pale, skin, eye, glow;
  uniform vec4 floorc, sky, rimw[2], rimc[2], fillw[1], fillc[1];
  uniform vec2 edge;
  uniform float power, shinek, through, flat_;
  uniform int nrim, nfill, room;
  uniform float U, open_, dir, touch, stand;
  uniform vec4 wallS, floorS;
  uniform vec4 feet, hands;
  uniform vec2 hip;
  out vec4 o;
  vec2 at(vec2 q) {
    vec2 f = (q - box.xy) / box.zw;
    return vec2(f.x, 1. - f.y);
  }
  float cov(vec2 q, float l) { return textureLod(g0, at(q), l).a; }
  float soft(vec2 q, float r) {
    float l = log2(max(1., r * U * 1.1));
    return (cov(q, l) * 2. + cov(q + vec2(r, 0.) * .7, l) + cov(q - vec2(r, 0.) * .7, l) + cov(q + vec2(0., r) * .7, l)
        + cov(q - vec2(0., r) * .7, l)) / 6.;
  }
  float over(float a, float b) { return 1. - (1. - a) * (1. - clamp(b, 0., 1.)); }
  float ground() {
    float s = 0., X = w.x, Y = w.y;
    if (room == 0) {
      float sx = -52. * dir, t = clamp(-Y / 71., 0., 1.);
      s = (Y < -71. ? soft(vec2(X - sx, Y - 15.), 5.) : Y <= 1.5 ? soft(vec2(X - sx * t, -86. * t), 5.) : 0.) * .24;
    } else if (room == 1) {
      float t = clamp(-Y / 62., 0., 1.25);
      s = Y <= 1.5 ? soft(vec2(X - 150. * dir * t, -190. * t), 6.) * clamp(1.25 - t, 0., 1.) * .42 : 0.;
    } else if (room == 2) s = soft(vec2(X + 34., Y - 4.), 7.) * smoothstep(-1., 14., 14. - Y) * .26;
    else if (room == 3) {
      float t = clamp(-Y / 40., 0., 1.3);
      s = Y <= 1.5 ? soft(vec2(X - 96. * dir * t, -150. * t), 5.) * clamp(1.3 - t, 0., 1.) * .30 : 0.;
    } else if (room == 5) {
      // any other place: a wall behind him, a floor under him, or neither
      if (wallS.w > 0.) s = over(s, soft(vec2(X - wallS.x, Y - wallS.y), wallS.z) * wallS.w);
      if (floorS.w > 0.) {
        float t = clamp((floorS.z < 0. ? Y : -Y) / abs(floorS.z), 0., 1.3);
        bool on = floorS.z < 0. ? Y >= -2. : Y <= 1.5;
        if (on) s = over(s, soft(vec2(X - floorS.x * t, -floorS.y * t), 5.) * clamp(1.3 - t, 0., 1.) * floorS.w);
      }
    } else {
      float t = clamp(Y / 78., 0., 1.4), q = min(t, 1.);
      s = Y >= -2. ? soft(vec2(X / (1. + .3 * t) - 3. * t, -Y * 1.75 - 3.), mix(2., 5., q)) * (.08 + .36 * open_) * (1. - .45 * q) : 0.;
    }
    for (int i = 0; i < 2; i++) {
      float x = i == 0 ? feet.x : feet.z, up = max(0., -(i == 0 ? feet.y : feet.w)),
          q = length(vec2((X - x) / (44. + up * .5), (Y - 1.5) / (5.2 + up * .1)));
      s = over(s, pow(clamp(1.15 - q, 0., 1.), 1.3) * .55 * stand / (1. + up * .075));
    }
    s = over(s, clamp(1. - length(vec2((X - hip.x - 6.) / 92., (Y - 3.) / 11.)), 0., 1.) * .24 * stand);
    return s;
  }
  void main() {
    vec2 u = at(w);
    vec4 A = texture(g0, u);
    float a = A.a;
    vec3 c = vec3(0.);
    if (a > .003) {
      vec4 B = texture(g1, u), C = texture(g2, u), D = texture(g3, u);
      vec3 al = A.rgb / a;
      vec2 xy = B.rg / a * 2. - 1.;
      vec3 n = normalize(vec3(xy, sqrt(max(.02, 1. - dot(xy, xy)))));
      float ink = B.b / a, pa = C.r / a, sk = C.g / a, gl = C.b / a, ao = D.g / a, raw = D.b / a, paper = step(.4, raw) * step(raw, .6) * pa,
          ey = raw * (1. - paper), h = D.r / a * ${CAP}.;
      vec2 way = -key.xy / key.z * -1.;
      float shd = 0.;
      for (int i = 1; i <= 8; i++) {
        float dz = float(i) * 1.55;
        vec4 q = textureLod(g3, at(w + way * dz), 1.6);
        shd = max(shd, smoothstep(.3, 3.2, q.r * ${CAP}. - h * q.a - dz * .82) * smoothstep(.3, .9, q.a));
      }
      shd *= .85;
      float d = dot(n, key), mid = (edge.x + edge.y) / 2., hf = (edge.y - edge.x) / 2. * (1. + .55 * sk),
          t = smoothstep(mid - hf, mid + hf, d) * (1. - shd) * (1. - .75 * ao) * power;
      vec3 tint = mix(mix(mix(shade, pale, pa), eye, ey), skin, sk), li = al * mix(warm, white, pa) * (1. + .16 * clamp(d - .55, 0., 1.)),
          dk = al * tint * (1. - .28 * clamp(-d, 0., 1.));
      c = mix(dk, li, t);
      float bell = (t > .02 && t < .98) ? exp(-pow((t - .42) / .24, 2.)) : 0.;
      c += bell * sk * glow * al.r;
      float up = clamp(-n.y, 0., 1.), dn = clamp(n.y, 0., 1.);
      c += al * floorc.rgb * dn * (1. - t) * floorc.a * (1. + 1.4 * pa) + al * sky.rgb * up * (1. - t) * sky.a;
      for (int i = 0; i < nfill; i++) c += (al * .8 + .2 * (al.r + al.g + al.b) / 3.) * fillc[i].rgb * pow(clamp(dot(n, fillw[i].xyz), 0., 1.),
          1.3) * fillc[i].a * (1. - .6 * t) * (1. - .6 * shd) * (1. - .5 * ao);
      for (int i = 0; i < nrim; i++) {
        float r = smoothstep(.52, .93, 1. - n.z) * clamp(dot(n, rimw[i].xyz) * 1.7, 0., 1.) * (1. - ink) * (1. - shd * .6);
        c = mix(c, rimc[i].rgb * .55 + al * .62, r * rimc[i].a);
      }
      vec3 hv = normalize(key + vec3(0., 0., 1.));
      float sp = clamp(dot(n, hv), 0., 1.), gg = sk > .5 ? 0. : gl;
      c += gg * (smoothstep(.955, .985, sp) * .62 + smoothstep(.80, .97, sp) * .16) * t * vec3(1., .97, .88);
      c = mix(c, vec3(1., .97, .86), paper * through * .30);
      if (sk > .5) c = mix(c, vec3(1., .915, .72) * warm, clamp(gl * (.22 + .78 * t) * shinek, 0., 1.));
      c = clamp(mix(c, vec3(.105, .055, .06) * (1. + .7 * t * vec3(1.3, .9, .8)), ink), 0., 1.);
      c = mix(c, mix(al, vec3(.3098, .2314, .3373), ink), step(.4, raw) * step(raw, .6) * flat_);
    }
    float s = a < .999 ? ground() : 0.;
    if (touch > 0. && a < .999) s = over(s, soft(w - hands.xy, 3.) * touch * .34 * smoothstep(34., 20., length(w - hands.xy - hands.zw)));
    s *= 1. - a;
    o = vec4(c * a + vec3(.17, .08, .20) * s, a + s);
  }
`;

/** Where each part lies on the sheets, what it covers in his own units, and where it is held. */
const meta = {
  torso: { uv: [2, 2, 269, 278], box: [144, 136, 112, 116] },
  shoe: { uv: [275, 2, 254, 158], box: [-4, -3, 106, 66] },
  stained: { uv: [533, 2, 254, 158], box: [-4, -3, 106, 66] },
  open: { uv: [791, 2, 214, 223], box: [-2, -2, 89, 93], anchor: [71, 32], size: .9, native: 151 },
  wave: { uv: [2, 284, 233, 242], box: [-2, -2, 97, 101], anchor: [27, 79], size: .9, native: -57 },
  reach: { uv: [239, 284, 156, 101], box: [-2, -2, 65, 42], anchor: [11, 20], size: 1.17, native: -6 },
  relax: { uv: [399, 284, 118, 125], box: [0, 0, 49, 52], anchor: [28, 11], size: 1.12, native: 98 },
  fist: { uv: [521, 284, 103, 110], box: [0, 0, 43, 46], anchor: [12, 32], size: 1.18, native: -35 },
  tie: { uv: [628, 284, 82, 120], box: [196, 147, 34, 50] },
  atlas: [1024, 528],
  head: { box: [-6, -6, 160, 152], px: [384, 365] },
};

const R = Math.PI / 180, rot = (x, y, a) => {
  const c = Math.cos(a * R), s = Math.sin(a * R);
  return [x * c - y * s, x * s + y * c];
};
const place = (at, anchor, angle, sx, sy = sx, mirror = false) => {
  const m = mirror ? -1 : 1, a = rot(sx * m, 0, angle), b = rot(0, sy, angle);
  return [a[0], a[1], 0, b[0], b[1], 0, at[0] - a[0] * anchor[0] - b[0] * anchor[1], at[1] - a[1] * anchor[0] - b[1] * anchor[1], 1];
};
const ease = (a, b, t) => {
  const q = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return q * q * q * (q * (q * 6 - 15) + 10);
};

/** Gets the graphics chip ready for him. `dress` brings his painted parts in, and `draw` paints one frame. `null` where the browser cannot. */
export async function pixelLive(canvas) {
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, failIfMajorPerformanceCaveat: true });
  if (!gl) return null;
  const ext = gl.getExtension("KHR_parallel_shader_compile"), prog = {};
  const made = Object.entries({ part, limb, face, sheet, glass, lit }).map(([name, code]) => {
    const p = gl.createProgram(), all = [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, code]].map(([kind, text]) => {
      const s = gl.createShader(kind);
      gl.shaderSource(s, text);
      gl.compileShader(s);
      gl.attachShader(p, s);
      return s;
    });
    gl.bindAttribLocation(p, 0, "c");
    gl.linkProgram(p);
    return { name, p, all };
  });
  // The driver builds them on the side. Asking too early would make the page wait.
  while (ext && !made.every(({ p }) => gl.getProgramParameter(p, ext.COMPLETION_STATUS_KHR))) {
    if (gl.isContextLost()) return null;
    await new Promise((next) => setTimeout(next, 40));
  }
  for (const { name, p, all } of made) {
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`${name}: ${gl.getProgramInfoLog(p)} ${all.map((s) => gl.getShaderInfoLog(s)).join(" ")}`);
    const u = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const { name: key } = gl.getActiveUniform(p, i);
      u[key.replace("[0]", "")] = gl.getUniformLocation(p, key);
    }
    prog[name] = { p, u };
  }
  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const texture = (...image) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, ...image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  const names = ["atlas0", "atlas1", "atlas2", "atlas3", "head0", "head1", "head2", "head3", "head4", "head5"];
  const blank = texture(1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array(3));
  let atlas = [blank, blank, blank, blank], heads = [blank, blank, blank, blank, blank, blank];
  let W = 0, H = 0, fb = null, mb = null, mt = null, rt = [], B = BOX;
  const size = () => {
    if (canvas.width === W && canvas.height === H) return;
    W = canvas.width;
    H = canvas.height;
    rt.forEach((t) => gl.deleteTexture(t));
    fb ??= gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    const lv = Math.floor(Math.log2(Math.max(W, H))) + 1;
    rt = [0, 1, 2, 3].map((i) => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texStorage2D(gl.TEXTURE_2D, i === 0 || i === 3 ? lv : 1, gl.RGBA8, W, H);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, i === 0 || i === 3 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0);
      return t;
    });
    gl.drawBuffers([0, 1, 2, 3].map((i) => gl.COLOR_ATTACHMENT0 + i));
    gl.deleteTexture(mt);
    mt = null;
  };
  const mask = (paint) => {
    if (!mt) {
      mb ??= gl.createFramebuffer();
      mt = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, mt);
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, W, H);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, mb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, mt, 0);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, mb);
    gl.clear(gl.COLOR_BUFFER_BIT);
    paint();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  };
  const ready = (n, tex) => {
    const { p, u } = prog[n];
    gl.useProgram(p);
    gl.uniform4fv(u.box, B);
    tex.forEach(([k, t], i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.uniform1i(u[k], i);
    });
    return u;
  }, go = (u, M, rect) => {
    gl.uniformMatrix3fv(u.M, false, M);
    gl.uniform4fv(u.rect, rect);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  function piece(name, M, angle, mirror, z, { warp = 0, k = [0, 0], tone = 1, yaw = 0, pad = 8 } = {}) {
    const u = ready("part", [["t0", atlas[0]], ["t1", atlas[1]], ["t2", atlas[2]], ["t3", atlas[3]]]), q = meta[name], c = Math.cos(angle * R),
        s = Math.sin(angle * R), m = mirror ? -1 : 1;
    gl.uniform4fv(u.uv, q.uv);
    gl.uniform4fv(u.box0, q.box);
    gl.uniform2fv(u.atlas, meta.atlas);
    gl.uniformMatrix2fv(u.N, false, [c * m, s * m, -s, c]);
    gl.uniform1i(u.warp, warp);
    gl.uniform2fv(u.k, k);
    gl.uniform1f(u.base, z);
    gl.uniform1f(u.tone, tone);
    gl.uniform1f(u.yaw, yaw);
    go(u, M, [q.box[0] - pad, q.box[1] - pad, q.box[2] + pad * 2, q.box[3] + pad * 2]);
  }
  function tube(a, b, c, w0, w1, leg, tone, z, seam = 1) {
    const r = leg ? .46 : .52, mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], p = mix(b, a, r), q = mix(b, c, r),
        pts = [a, mix(a, p, .5)];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      pts.push(mix(mix(p, b, t), mix(b, q, t), t));
    }
    pts.push(mix(q, c, .5), c);
    const at = [0];
    for (let i = 1; i < 15; i++) at.push(at[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const va = [b[0] - a[0], b[1] - a[1]], vc = [c[0] - b[0], c[1] - b[1]], bend = Math.atan2(va[0] * vc[1] - va[1] * vc[0],
        va[0] * vc[0] + va[1] * vc[1]), t = [c[0] - a[0], c[1] - a[1]], u = ready("limb", []);
    gl.uniform2fv(u.P, pts.flat());
    gl.uniform1fv(u.At, at);
    for (const [k, v] of Object.entries({ U: W / BOX[2], w0, w1, joint: at[7], total: at[14], inner: Math.abs(bend) > .02 ? Math.sign(bend) : 1,
        amount: Math.min(1.2, Math.abs(bend) / 1.15), tone, base: z, seam, lit: t[1] * .56 + t[0] * .62 > 0 ? -1 : 1 })) gl.uniform1f(u[k], v);
    gl.uniform1i(u.leg, leg ? 1 : 0);
    const m = w0 / 2 + 8, xs = pts.map((v) => v[0]), ys = pts.map((v) => v[1]), x = Math.min(...xs) - m, y = Math.min(...ys) - m;
    go(u, [1, 0, 0, 0, 1, 0, 0, 0, 1], [x, y, Math.max(...xs) + m - x, Math.max(...ys) + m - y]);
  }
  // The first use of a program is slow, so each has a moment of its own while nothing moves yet.
  canvas.width = canvas.height = 64;
  size();
  for (const name of Object.keys(prog)) {
    await new Promise((next) => setTimeout(next, 50));
    gl.bindFramebuffer(gl.FRAMEBUFFER, name === "glass" || name === "lit" ? null : fb);
    ready(name, [["", blank]]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.flush();
  }
  return { /** How long one frame takes here, in milliseconds. */
  async pace(f, wide) {
    const from = performance.now();
    for (let i = 0; i < 3; i++) this.draw(f, wide);
    const done = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    do await new Promise((next) => setTimeout(next, 1));
    while (!gl.isContextLost() && gl.clientWaitSync(done, 0, 0) === gl.TIMEOUT_EXPIRED);
    gl.deleteSync(done);
    return (performance.now() - from) / 3;
  }, /** Fetches his painted parts. They go to the graphics chip one at a time, so that the film beside them keeps its pace. */
  async dress(base, type = "avif") {
    const pictures = await Promise.all(names.map(async (name) => createImageBitmap(await (await fetch(`${base}/${name}.${type}`)).blob(),
        { premultiplyAlpha: "none", colorSpaceConversion: "none" }))), sheets = [];
    for (const bitmap of pictures) {
      await new Promise((next) => setTimeout(next, 30));
      sheets.push(texture(gl.RGB, gl.UNSIGNED_BYTE, bitmap));
      bitmap.close();
    }
    atlas = sheets.slice(0, 4);
    heads = sheets.slice(4);
  }, /** Paints one frame, `wide` pixels across. */ draw(f, wide = canvas.width) {
    B = f.slip == null && !f.tall ? BOX : TALL;
    if (canvas.width !== wide) canvas.width = wide;
    const tall = Math.round(B[3] * canvas.width / B[2]);
    if (canvas.height !== tall) canvas.height = tall;
    size();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.viewport(0, 0, W, H);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const { hip, lean, sq } = f, T = (x, y) => {
      const q = rot(x / Math.sqrt(sq), y * sq, lean);
      return [hip[0] + q[0], hip[1] + q[1]];
    };
    const shoe = (q, z, name) => piece(name, place(q.ankle, [28, 13], q.a, .87, .87, q.m), q.a, q.m, z,
        { warp: Math.abs(q.toe) >= .5 ? 1 : 0, k: [q.toe * R, 0] }), leg = (q, z, tone) => {
      const e = rot(q.m ? -(-3) : -3, 5.5, q.a * .8);
      tube(q.hip, q.knee, [q.ankle[0] + e[0], q.ankle[1] + e[1]], 31, 25, true, tone, z);
    };
    const sleeve = (h, z, tone) => tube(h.s, h.e, h.w, 27.5 * h.t, 21.5 * h.t, false, tone, z), glove = (h, z) => {
      const q = meta[h.k], ang = h.a ?? Math.atan2(h.w[1] - h.e[1], h.w[0] - h.e[0]) / R,
          flip = h.m ?? Math.cos(ang * R) * Math.cos(q.native * R) < 0, a = ang - (flip ? 180 - q.native : q.native);
      piece(h.k, place(h.w, q.anchor, a, q.size, q.size, flip), a, flip, z);
    };
    const across = !f.na.b && (f.na.f || (f.na.w[1] - hip[1] < -34 && f.na.w[0] - hip[0] > -62)), front = f.fa.f, s = Math.sqrt(sq);
    const far = (z) => {
      sleeve(f.fa, z, .88);
      glove(f.fa, z + 2);
    }, near = (z) => {
      sleeve(f.na, z, 1);
      glove(f.na, z + 2);
    };
    if (!front) far(0);
    shoe(f.far, 0, f.stain ? "stained" : "shoe");
    const p = (x, y) => T(x, y);
    tube(p(-6, -4), p(0, -3), p(6, -4), 28, 28, false, .9, 8, 0);
    leg(f.far, 2.6, .84);
    shoe(f.near, 8, "shoe");
    leg(f.near, 10.5, 1);
    piece("torso", place(hip, [201, 243], lean, 1 / s, sq), lean, false, 15, { warp: 2, k: [f.hem, f.flap], yaw: f.yaw * .35 });
    piece("tie", place(T(8.5 + f.yaw * 6, -88), [209.5, 155], lean, 1 / s, sq), lean, false, 17, { warp: 3, k: [f.tie * R, 0], pad: 24 });
    if (front) far(23);
    const top = T(-1, -93), tilt = f.head.tilt, hm = place([top[0] + f.head.at[0], top[1] + f.head.at[1]], [99, 139], tilt, .935), hb = meta.head.box,
        hr = [hb[0], hb[1], hb[2], hb[3]], c = Math.cos(tilt * R), sn = Math.sin(tilt * R), L = f.L, m = f.m,
        kx = (L.key[0] * c + L.key[1] * sn) / L.key[2], ky = (-L.key[0] * sn + L.key[1] * c) / L.key[2];
    const paper = (z) => {
      const lift = f.slip, q = ease(.3, 1.2, lift), x = 74 + lift * 6, y = -146 - lift * 30, k = .935 + .065 * q, a = tilt * (1 - q) + f.fn[2] * q,
          at = [(top[0] + f.head.at[0]) * (1 - q) + f.fn[0] * q, (top[1] + f.head.at[1]) * (1 - q) + f.fn[1] * q], turn = ([x, y]) => {
        const r = rot(x * k, y * k, a);
        return [r[0] + at[0], r[1] + at[1]];
      };
      let fold = [[x - 24, y - 20], [x - 25, y + 5], [x, y + 6]].map(turn);
      const pts = [], curve = (a, b, c, n) => {
        for (let i = 0; i < n; i++) {
          const t = i / n, s = 1 - t;
          pts.push(turn([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]));
        }
      };
      curve([-104, -92], [-96, -140], [-66, -166], 9);
      curve([-66, -166], [0, -190], [x - 24, y - 20], 11);
      pts.push(turn([x - 24, y - 20]));
      curve([x, y + 6], [x - 14, y + 24 + lift * 8], [54, -96], 7);
      curve([54, -96], [-20, -122], [-104, -92], 12);
      if (f.flat) {
        const [m, open] = f.flat, line = (a, b, n) =>
            Array.from({ length: n }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]),
            lay = ([x, y]) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]], to = (from, end) => from.map((p, i) => {
          const e = lay(end[i]);
          return [p[0] + (e[0] - p[0]) * open, p[1] + (e[1] - p[1]) * open];
        });
        pts.splice(0, 40, ...to(pts, [...line([-100, 64], [-100, -64], 9), ...line([-100, -64], [72, -64], 11), [72, -64],
            ...line([100, -36], [100, 64], 7), ...line([100, 64], [-100, 64], 12)]));
        fold = to(fold, [[72, -64], [72, -36], [100, -36]]);
      }
      const u = ready("sheet", []), xs = pts.map((v) => v[0]), ys = pts.map((v) => v[1]), l = Math.min(...xs) - 6, t = Math.min(...ys) - 6;
      gl.uniform2fv(u.P, pts.flat());
      gl.uniform2fv(u.F, fold.flat());
      gl.uniform1f(u.flat_, f.flat ? f.flat[1] : 0);
      gl.uniform2fv(u.mid, turn([0, -60]));
      gl.uniform1f(u.U, W / B[2]);
      gl.uniform1f(u.lift, lift);
      gl.uniform1f(u.base, z);
      go(u, [1, 0, 0, 0, 1, 0, 0, 0, 1], [l, t, Math.max(...xs) + 6 - l, Math.max(...ys) + 6 - t]);
    };
    const skull = (z) => {
      const u = ready("face", heads.map((t, i) => [`h${i}`, t]));
      gl.uniform4fv(u.box0, hb);
      gl.uniformMatrix2fv(u.N, false, [c, sn, -sn, c]);
      gl.uniform2f(u.key, kx, ky);
      for (const [k, v] of Object.entries({ U: W / BOX[2] * .935, base: z, yaw: f.head.yaw, pitch: f.head.pitch, w_: m.w, c_: m.c, o_: m.o, v_: m.v,
          wave: m.wave, round_: m.round, lids: m.lids, slant: m.slant, pupil: m.pupil, grin: f.grin })) gl.uniform1f(u[k], v);
      gl.uniform2f(u.gaze, m.gx, m.gy);
      gl.uniform2f(u.turn, m.turn0, m.turn1);
      gl.uniform2f(u.lift, m.raise0, m.raise1);
      go(u, hm, hr);
      if (f.slip != null) paper(z + 12);
    };
    if (across) {
      skull(24);
      near(32);
      mask(() => near(32));
    } else if (front && !f.na.b) {
      skull(28);
      near(26);
    } else {
      near(22);
      skull(26);
    }
    for (const i of [0, 3]) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, rt[i]);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, W, H);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.disable(gl.BLEND);
    const u = ready("lit", rt.map((t, i) => [`g${i}`, t]));
    for (const k of ["key", "warm", "white", "shade", "pale", "skin", "eye", "glow"]) gl.uniform3fv(u[k], L[k]);
    gl.uniform4fv(u.floorc, L.floor);
    gl.uniform4fv(u.sky, L.sky);
    gl.uniform2fv(u.edge, L.edge);
    const pad = (a) => [...a, 0];
    const rims = [0, 1].map((i) => L.rims[i] ?? L.rims[0]);
    gl.uniform4fv(u.rimw, rims.flatMap((r) => pad(r.slice(0, 3))));
    gl.uniform4fv(u.rimc, rims.flatMap((r) => r.slice(3)));
    if (L.fills[0]) {
      gl.uniform4fv(u.fillw, pad(L.fills[0].slice(0, 3)));
      gl.uniform4fv(u.fillc, L.fills[0].slice(3));
    }
    gl.uniform1i(u.nrim, L.rims.length);
    gl.uniform1i(u.nfill, L.fills.length);
    const { kind = 5, wall = [0, 0, 1, 0], floor = [0, 0, 1, 0], open = 0, through = 0, touch = [0, 0, 0], stand = 1 } = f.room;
    gl.uniform1i(u.room, kind);
    gl.uniform4fv(u.wallS, wall);
    gl.uniform4fv(u.floorS, floor);
    const foot = (q) => [q.ankle[0] + (q.m ? -13 : 13), q.low];
    gl.uniform4f(u.feet, ...foot(f.near), ...foot(f.far));
    gl.uniform2fv(u.hip, hip);
    const dirn = [f.fa.w[0] - f.fa.e[0], f.fa.w[1] - f.fa.e[1]], dl = Math.hypot(...dirn);
    gl.uniform4f(u.hands, touch[1], touch[2], f.fa.w[0] + dirn[0] / dl * 16, f.fa.w[1] + dirn[1] / dl * 16);
    for (const [k, v] of Object.entries({ power: L.power, shinek: L.shinek, U: W / BOX[2], open_: open, through, dir: f.face, touch: touch[0], stand,
        flat_: f.flat ? f.flat[1] : 0 })) gl.uniform1f(u[k], v);
    go(u, [1, 0, 0, 0, 1, 0, 0, 0, 1], B);
    gl.enable(gl.BLEND);
    const g = ready("glass", [["h2", heads[2]], ["h3", heads[3]], ["h4", heads[4]], ["h5", heads[5]], ...(across ? [["arm", mt]] : [])]);
    gl.uniform2f(g.px, W, H);
    gl.uniform1f(g.masked, across ? 1 : 0);
    gl.uniform4fv(g.box0, hb);
    for (const [k, v] of Object.entries({ U: W / BOX[2] * .935, yaw: f.head.yaw, pitch: f.head.pitch, side: kx <= 0 ? 1 : -1 })) gl.uniform1f(g[k],
        v);
    gl.uniform4fv(g.sheen, L.sheen);
    gl.uniform2f(g.gaze, m.gx, m.gy);
    go(g, hm, hr);
  }, gl, /** Gives the graphics memory back. */ close() { gl.getExtension("WEBGL_lose_context")?.loseContext(); }
  };
}
