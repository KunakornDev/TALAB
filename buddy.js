/* The owner's little 3D figure: a skinned mesh, a pose for each mood, springs between poses. */
function startBuddy(cv, fx, d, bg, kitOut) {
  const gl = cv.getContext('webgl', { alpha: true, antialias: true, preserveDrawingBuffer: true });
  if (!gl) return null;
  const raw = (s) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, `
attribute vec3 p; attribute vec4 m, c, b; attribute float x;
uniform vec4 B[93]; uniform mat3 R; uniform vec3 cam, Z; uniform vec2 f; uniform float s, X, T; uniform vec4 W;
varying vec3 n, w, h; varying vec4 k; varying float t, g;
vec3 at(int i, vec4 v){ return vec3(dot(B[i],v), dot(B[i+1],v), dot(B[i+2],v)); }
void main(){ h = p*s; int i = int(b.x+.5)*3, j = int(b.y+.5)*3; float q = b.z/255.; t = m.w*127.; k = vec4(c.rgb, c.a*x); g = 0.;
 vec3 e = h;
 if(X < .5){ // the figure himself: which part is this, and how much does the outfit pad it out
  int mt = int(t+.5), bi = i/3;
  if(mt==2 && bi==0) g = 1.; else if(mt==2 && (bi==2||bi==5)) g = 2.; else if(mt==0 && (bi==2||bi==3||bi==5||bi==6)) g = 3.; else if(mt==0 && (bi==4||bi==7||(bi>14&&bi<21))) g = 4.; else if(mt==1 || (mt==2 && bi==1)) g = 5.;
  if(g > .5 && g < 4.5){ float O = mix(at(i,vec4(h,1.)), at(j,vec4(h,1.)), q).y > Z.x ? Z.z : Z.y;
   e += m.xyz*(O < .5 ? 0. : O < 1.5 ? (g<2.5?.03:g<3.5?.055:0.) : O < 2.5 ? (g<1.5?.05:g<2.5?.06:g<3.5?.095:.03) : (g<2.5?.012:g<3.5?.035:.022)); }
 } else if(b.w > .5){ // cloth in the wind
  float v = b.w/255., a = T*2.+h.y*2.2+h.x*1.7, o = v*(1.+W.x*2.);
  e.x += o*.03*sin(a*1.1) + W.x*v*(.40+.07*sin(T*9.+h.y*5.)); e.z += o*.045*sin(a+h.x*2.) - W.x*v*.10*(1.+sin(T*7.+h.y*4.)); e.y += W.x*v*.16;
  float l = -W.y*v, sl = sin(l), cl = cos(l), sp = 1.+.20*abs(W.y)*v; e.xz = vec2(cl*e.x+sl*e.z, cl*e.z-sl*e.x)*sp; }
 w = R*mix(at(i,vec4(e,1.)), at(j,vec4(e,1.)), q); n = R*mix(at(i,vec4(m.xyz,0.)), at(j,vec4(m.xyz,0.)), q);
 vec3 v = w - cam; gl_Position = vec4(v.xy*f, (-v.z*34. - 240.)/26., -v.z); }`));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `
precision highp float; varying vec3 n, w, h; varying vec4 k; varying float t, g; uniform vec3 cam, Z; uniform float X, T; uniform vec4 W;
float r1(float x){ return fract(sin(x*127.1)*43758.5453); }
float n1(float x){ float i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(r1(i),r1(i+1.),f); }
float ln(float x, float c, float r){ return 1.-smoothstep(r*.6, r, abs(x-c)); }
/* repaints his shirt, arms and hands to match the outfit */
void dress(float O, inout int m, inout vec3 c, inout float o){
 float y = h.y, x = abs(h.x);
 if(g > 4.5){ if(O < 1.5 ? h.y > -.20+.10*h.z : O > 2.5 && h.y > .36) discard; return; }
 if(O < 1.5){ float wr = (h.z-.55)*.68-(y+4.2)*.73; if(wr > .055) return; m = 2;
  float we = .97+.03*sin(h.y*70.)*sin((h.x+h.z*.5)*70.);
  if(g < 2.5){ c = vec3(.93,.84,.66)*we; float d = abs(fract(y*5.)-.5)*.16;
   if(g < 1.5 && h.z > 0.){ c = mix(c, vec3(.70,.28,.14), max(ln(x,.17,.02), ln(x,.03+d,.022))); }
   if(g > 1.5){ float u = atan(h.x-sign(h.x)*1.06, h.z+.2), z = -2.80+.035*(abs(fract(u*2.5)-.5)*2.-.5); c = mix(c, vec3(.70,.28,.14), max(max(ln(y,-2.70,.018), ln(y,-2.92,.022)), ln(y,z,.018))); } }
  else { c = vec3(.80,.68,.49)*we; if(y < -3.62){ float b = fract((wr+h.x*.25*sign(h.x))*8.); c = mix(vec3(.42,.26,.15), vec3(.24,.14,.08), smoothstep(.75,.95,b)); m = 3; } } }
 else if(O < 2.5){ m = 3; c = vec3(.93,.95,.97);
  if(g < 1.5){ float sd = smoothstep(.70,.72,x); c = mix(c, vec3(.17,.24,.42), sd*step(y,-2.1)); o *= 1.-.45*max(max(ln(x,.71,.018), ln(y,-3.02,.018)), ln(y,-2.02,.018)); }
  else if(g < 2.5){ o *= 1.-.35*ln(y,-2.45,.016); }
  else if(g < 3.5){ float b = smoothstep(-3.02,-3.1,y)*(1.-smoothstep(-3.6,-3.68,y)); o *= 1.-.45*b*(.5+.5*cos(y*62.)); c = mix(c, vec3(.17,.24,.42), smoothstep(-4.02,-4.03,y)); c = mix(c, vec3(1.,.42,.29), ln(y,-3.94,.06)); }
  else { c = vec3(.17,.24,.42); m = 2; } }
 else { if(g > 3.5 || (g > 2.5 && y < -3.92)){ m = 10; c = vec3(.80,.84,.90); o *= 1.-.28*ln(fract(y*5.),.5,.10); return; }
  vec2 q = vec2(g < 1.5 ? h.x+h.z*sign(h.x)*.6 : atan(h.x-sign(h.x)*1.08, h.z+.2)*.30, y)*vec2(15.,19.); q.x += .5*mod(floor(q.y),2.); q = fract(q)-.5; float d = length(q*vec2(1.,.9)); float a = smoothstep(.14,.24,d)*(1.-smoothstep(.42,.52,d)); m = 12; c = mix(vec3(.10,.12,.17), vec3(.62,.67,.76), a*(.65+.5*q.y)); }
}
void main(){
 float O = w.y > Z.x ? Z.z : Z.y; if(X > .5 && abs(O-X) > .5) discard;
 vec3 N = normalize(n), V = normalize(cam-w), K = normalize(vec3(-.55,.62,.78)), F = normalize(vec3(.85,.05,.5));
 int m = int(t+.5); vec3 kc = k.rgb; float o = k.a;
 if(X > .5){ if(!gl_FrontFacing){ N = -N; if(m==10) o *= .22; } } else if(g > .5 && O > .5) dress(O, m, kc, o);
 if(m==13){ float li = mix(-1.75,1.0,W.z), fr = pow(1.-max(dot(N,V),0.),2.4); if(h.y > li) discard;
  float so = smoothstep(.865,.90,dot(N,normalize(vec3(-.60,.46,.62))))*(1.-smoothstep(.80,.88,dot(N,normalize(vec3(-.42,.30,.85))))) + .8*smoothstep(.985,.990,dot(N,normalize(vec3(-.30,.78,.52)))) + .30*smoothstep(.93,.96,dot(N,normalize(vec3(.74,-.22,.58))))*(1.-smoothstep(.88,.93,dot(N,normalize(vec3(.60,-.14,.76)))));
  float ed = (1.-smoothstep(0.,.045,li-h.y))*step(W.z,.985), al = clamp(.05+.60*fr+.50*so+ed,0.,1.); gl_FragColor = vec4(mix(mix(vec3(.62,.80,1.),vec3(1.),so), vec3(.55,.95,1.), ed)*al, al); return; }
 if(m==11){ float bl = k.a < .95 ? .55+.45*sin(T*3.+k.a*40.) : 1.; gl_FragColor = vec4(k.rgb*(.55+.5*bl),1.); return; }
 vec3 a = pow(kc, vec3(2.2)); float q = dot(N,K), e = max(dot(N,V),0.);
 vec3 wr = m==0 ? vec3(.62,.44,.34) : m==1 ? vec3(.2) : vec3(.26,.27,.30);
 vec3 kd = clamp((vec3(q)+wr)/(1.+wr),0.,1.); kd *= mix(.42,1.,smoothstep(.12,.85,o));
 vec3 am = mix(vec3(.24,.25,.36), vec3(.60,.68,.84), N.y*.5+.5) * mix(o, 1., .12);
 if(m==0) am *= vec3(1.06,1.0,.84);
 float st = .5;
 if(m==1){ vec3 b = h - vec3(.02,-.15,-.1); float an = atan(b.x,b.z), top = smoothstep(.36,.62,b.y);
  float s1 = n1(an*34.+b.y*3.)*.6+n1(an*71.)*.4, s2 = n1(b.z*30.+b.x*5.+b.y*4.)*.6+n1(b.z*62.+b.x*9.)*.4; st = mix(s1,s2,top); a *= .62+.85*st; }
 vec3 L = a*(kd*vec3(1.12,1.05,.95) + am*(m==0?.70:.66) + max(dot(N,F),0.)*(m==0?vec3(.13,.12,.11):vec3(.10,.15,.26))*o);
 vec3 H = normalize(K+V); float nh = max(dot(N,H),0.), g = 0.;
 if(m==0){ float lp = smoothstep(.10,.20,a.r-a.g*1.75); g = pow(nh,22.)*.085 + lp*pow(nh,34.)*.16; } else if(m==1) g = (pow(nh,11.)*.085 + pow(nh,48.)*.10)*(.15+1.7*st*st); else if(m==3) g = pow(nh,50.)*.30; else if(m==5) g = pow(nh,140.)*.5; else if(m==2) g = pow(nh,8.)*.018;
 if(m==4){ vec3 r = reflect(-V,N); L = a*(.30 + .75*smoothstep(-.3,.9,r.y-.35*r.x))*mix(o,1.,.3); g = pow(nh,60.)*.8; }
 L += g*smoothstep(.2,.7,o);
 float bk = max(dot(N,normalize(vec3(.80,.30,-.50))),0.); L += (a*vec3(.55,.62,.85)*.45 + vec3(.05,.07,.13)*(m==1||m==2?.35:m==0||m==10?.25:m==9?0.:1.))*bk*bk*smoothstep(.2,.8,o);
 L += pow(1.-e,3.2)*vec3(.20,.32,.62)*(m==1?.12:m==5||m==9?0.:m==0||m==10?.10:.42)*smoothstep(.15,.8,o);
 if(m==6) L = vec3(1.);
 if(m==10){ vec3 r = reflect(-V,N); float hz = smoothstep(-.10,.16,r.y), sky = .42+.55*smoothstep(.1,.9,r.y);
  vec3 en = mix(mix(vec3(.27,.30,.38), vec3(.55,.59,.68), smoothstep(-.08,-.50,r.y)), vec3(.88,.94,1.05)*sky, hz) + vec3(1.15,1.08,.98)*smoothstep(.72,.93,dot(r,K)) + vec3(.35,.45,.70)*smoothstep(.80,.95,dot(r,normalize(vec3(.9,.15,.35))));
  L = a*en*1.45*mix(o,1.,.18) + a*(max(q,0.)*.18+pow(1.-e,2.)*.30)*o; }
 if(m==12) L += a*.25*pow(nh,20.)*o;
 L += vec3(1.,.80,.35)*2.2*(1.-smoothstep(0.,.055,abs(w.y-Z.x)));
 float al = 1.;
 if(m==8){ if(dot(N,V)<0.) N = -N; float fr = pow(1.-max(dot(N,V),0.),4.);
  float rq = mod(w.y + w.x*.7 + (w.x-h.x)*1.4 + .30, .525), band = smoothstep(.12,.128,rq)*(1.-smoothstep(.215,.223,rq)) + .8*smoothstep(.25,.258,rq)*(1.-smoothstep(.28,.288,rq));
  L = a*(.75+.35*max(q,0.)) + vec3(.42,.52,.80)*(band*.09 + fr*.6) + pow(nh,220.)*.9; al = .78 + .22*max(fr,band*.3); }
 L = L*(1.+L*.10)/(1.+L*.16);
 gl_FragColor = vec4(pow(L,vec3(1./2.2))*al,al);
}`));
  gl.linkProgram(pr); gl.useProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(pr)); return null; }
  const buf = (data, kind) => { const q = gl.createBuffer(); gl.bindBuffer(kind || gl.ARRAY_BUFFER, q); gl.bufferData(kind || gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return q; };
  const LOC = {}; ['p', 'm', 'c', 'b', 'x'].forEach((q) => { LOC[q] = gl.getAttribLocation(pr, q); });
  const at = (name, q, n, type, norm) => { gl.bindBuffer(gl.ARRAY_BUFFER, q); gl.enableVertexAttribArray(LOC[name]); gl.vertexAttribPointer(LOC[name], n, type, norm, 0, 0); };
  const body = { count: d.n, p: new Float32Array(new Int16Array(raw(d.p).buffer)).map((q) => q / 32767 * d.s), n: new Int8Array(raw(d.m).buffer), b: raw(d.b), i: new Uint16Array(raw(d.i).buffer) };
  sculpt(body);
  const HIM = { p: buf(body.p.map((q) => q / d.s)), m: buf(body.n), c: buf(raw(d.c)), b: buf(body.b), i: buf(body.i, gl.ELEMENT_ARRAY_BUFFER), ao: null };
  const use = (q) => { at('p', q.p, 3, gl.FLOAT, false); at('m', q.m, 4, gl.BYTE, true); at('c', q.c, 4, gl.UNSIGNED_BYTE, true); at('b', q.b, 4, gl.UNSIGNED_BYTE, false);
    if (q.ao) at('x', q.ao, 1, gl.UNSIGNED_BYTE, true); else { gl.disableVertexAttribArray(LOC.x); gl.vertexAttrib1f(LOC.x, 1); } gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, q.i); };
  /* an outfit is made the first time he puts it on */
  const WARD = [null, null, null, null], fit = (n) => { if (!n || !kitOut) return null; if (!WARD[n]) { const q = kitOut.build(kitOut.list[n], body); WARD[n] = { p: buf(q.p.map((v) => v / d.s)), m: buf(q.n), c: buf(q.c), b: buf(q.b), i: buf(q.i, gl.ELEMENT_ARRAY_BUFFER), o: q.o, t: q.t, body: buf(q.ao) }; } return WARD[n]; };
  gl.enable(gl.DEPTH_TEST); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const u = (n) => gl.getUniformLocation(pr, n), uB = u('B'), uR = u('R'), uc = u('cam'), uf = u('f'), uX = u('X'), uT = u('T'), uZ = u('Z'), uW = u('W');
  gl.uniform1f(u('s'), d.s);
  const CAM = [0, -1.04, 12]; let HALF = 2.12, FY = 12 / HALF; // he steps back a little when a hat needs the room

  /* ---- small maths: a matrix is [r0,r1,r2] rows of [x,y,z,t] ---- */
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = (a) => Math.sqrt(dot(a, a)), unit = (a) => mul(a, 1 / (len(a) || 1e-6)), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const mm = (A, B) => [0, 1, 2].map((i) => [0, 1, 2, 3].map((j) => A[i][0] * B[0][j] + A[i][1] * B[1][j] + A[i][2] * B[2][j] + (j === 3 ? A[i][3] : 0)));
  const ap = (A, p) => [0, 1, 2].map((i) => A[i][0] * p[0] + A[i][1] * p[1] + A[i][2] * p[2] + A[i][3]), dr = (A, p) => [0, 1, 2].map((i) => A[i][0] * p[0] + A[i][1] * p[1] + A[i][2] * p[2]);
  const tr = (x, y, z) => [[1, 0, 0, x], [0, 1, 0, y], [0, 0, 1, z]];
  const rot = (yaw, pitch, roll) => { // roll, then pitch (positive looks down), then yaw
    const a = Math.cos(yaw), b = Math.sin(yaw), c = Math.cos(pitch), s = Math.sin(pitch), e = Math.cos(roll), f = Math.sin(roll);
    return mm(mm([[a, 0, b, 0], [0, 1, 0, 0], [-b, 0, a, 0]], [[1, 0, 0, 0], [0, c, -s, 0], [0, s, c, 0]]), [[e, -f, 0, 0], [f, e, 0, 0], [0, 0, 1, 0]]); };
  const about = (M, p, off) => mm(mm(tr(p[0] + (off ? off[0] : 0), p[1] + (off ? off[1] : 0), p[2] + (off ? off[2] : 0)), M), tr(-p[0], -p[1], -p[2]));
  const scale = (s, p) => [[s, 0, 0, p[0] * (1 - s)], [0, s, 0, p[1] * (1 - s)], [0, 0, s, p[2] * (1 - s)]];
  const basis = (x, z) => { x = unit(x); z = unit(sub(z, mul(x, dot(x, z)))); return [x, cross(z, x), z]; };
  const turn = (F, G) => [0, 1, 2].map((i) => [0, 1, 2].map((j) => F[0][i] * G[0][j] + F[1][i] * G[1][j] + F[2][i] * G[2][j]).concat(0)); // takes frame G to frame F
  const spin = (v, ax, a) => { const c = Math.cos(a), s = Math.sin(a); return add(add(mul(v, c), mul(cross(ax, v), s)), mul(ax, dot(ax, v) * (1 - c))); };

  /* ---- arms: two-bone reach towards a wrist target ---- */
  const J = d.j, L1 = len(sub(J.E, J.S)), L2 = len(sub(J.W, J.E));
  const side = (s) => { const f = (a) => [a[0] * s, a[1], a[2]], S = f(J.S), E = f(J.E), W = f(J.W), up = unit(sub(E, S)), fo = unit(sub(W, E)), N = unit(cross(up, fo)); return { s, S, E, W, U0: basis(up, N), F0: basis(fo, N), H0: basis(fo, [-s, 0, 0]), n0: 0 }; };
  const ARM = [side(1), side(-1)];
  ARM.forEach((A) => { A.n0 = Math.atan2(dot(cross(A.F0[2], A.H0[2]), A.F0[0]), dot(A.F0[2], A.H0[2])); });
  const reach = (A, T, pos, f, n) => {
    const S = ap(T, A.S); let v = sub(pos, S), l = clamp(len(v), 0.5, (L1 + L2) * 0.985); v = unit(v); const W = add(S, mul(v, l));
    const hi = clamp((pos[1] + 2.5) / 1.1, 0, 1), pole = unit([A.s * (0.34 - 0.22 * hi), -1, -0.30 + 0.95 * hi]), c = clamp((L1 * L1 + l * l - L2 * L2) / (2 * L1 * l), -1, 1), si = Math.sqrt(1 - c * c), h = unit(sub(pole, mul(v, dot(pole, v))));
    const E = add(S, add(mul(v, L1 * c), mul(h, L1 * si))), up = unit(sub(E, S)), fo = unit(sub(W, E)), N = unit(cross(up, fo));
    const H = basis(f, n); let tw = Math.atan2(dot(cross(N, H[2]), fo), dot(sub(N, mul(fo, dot(N, fo))), H[2])) - A.n0; tw = Math.atan2(Math.sin(tw), Math.cos(tw));
    const U = about(turn(basis(up, N), A.U0), A.S, sub(S, A.S)), Fm = about(turn(basis(fo, spin(N, fo, tw * 0.55)), A.F0), A.E, sub(E, A.E)), Hm = about(turn(H, A.H0), A.W, sub(W, A.W));
    return [U, Fm, Hm]; };

  /* fingers: a knuckle, a middle joint and a thumb for each hand, bent about axes of the resting hand */
  const arot = (ax, a, p) => { const c = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((e) => spin(e, ax, a)), M = [0, 1, 2].map((i) => [c[0][i], c[1][i], c[2][i], 0]); return p ? about(M, p) : M; };
  ARM.forEach((A) => { const f = A.H0[0], n = A.H0[2], u = mul(A.H0[1], A.s), at = (x, y, z) => add(A.W, add(mul(f, x * 1.42), add(mul(u, y * 1.42), mul(n, z * 1.42)))); // u points to the thumb
    A.fn = cross(f, n); A.un = cross(u, n); A.f0 = f; A.K1 = at(0.285, 0, 0.012); A.K2 = at(0.388, 0, 0.022); A.K3 = at(0.07, 0.10, 0.025);
    A.G = [0, 1, 2].map((i) => [f[i], u[i], n[i], A.W[i]]); });                                        // hand frame to the resting body
  const fingers = (A, M, c) => { const F1 = mm(M, arot(A.fn, c[0], A.K1)); return [F1, mm(F1, arot(A.fn, c[1], A.K2)), mm(M, mm(arot(A.fn, c[2], A.K3), arot(A.un, c[3], A.K3)))]; };

  /* ---- poses ---- */
  const DOWN = { hy: 0, hp: 0, hr: 0, ty: 0, tp: 0, tr: 0, by: 0, gl: 0, br: 0, bf: 0, li: 0, bk: 0, ph: 0, jw: 0, np: 0, nf: 0.30, nt: 0, nd: 0,
    a1: 0.22, a2: 0.30, a3: 0.10, a4: 0.25, c1: 0.22, c2: 0.30, c3: 0.10, c4: 0.25,
    ax: 1.235, ay: -4.40, az: 0.06, afx: 0.05, afy: -1, afz: 0.12, anx: -1, any: 0, anz: 0,
    cx: -1.235, cy: -4.40, cz: 0.06, cfx: -0.05, cfy: -1, cfz: 0.12, cnx: 1, cny: 0, cnz: 0 };
  const hand = (k, p, f, n, g = [0, 0, 0, 0]) => { const o = {}; g.forEach((q, i) => { o[k + (i + 1)] = q; }); ['x', 'y', 'z'].forEach((c, i) => { o[k + c] = p[i]; o[k + 'f' + c] = f[i]; o[k + 'n' + c] = n[i]; }); return o; };
  const both = (p, f, n, g) => Object.assign(hand('a', p, f, n, g), hand('c', [-p[0], p[1], p[2]], [-f[0], f[1], f[2]], [-n[0], n[1], n[2]], g));
  /* put a point of the hand (along the fingers, to the thumb, out of the palm) on a spot in the room */
  const hold = (k, pt, f, n, at, g) => { const F = unit(f), N = unit(sub(n, mul(F, dot(n, F)))), U = mul(cross(N, F), k === 'a' ? 1 : -1); return hand(k, sub(pt, add(mul(F, at[0]), add(mul(U, at[1]), mul(N, at[2])))), F, N, g); };
  const lean = (q, a) => { const c = Math.cos(a), s = Math.sin(a); return [q[0], q[1] * c + q[2] * s, q[2] * c - q[1] * s]; }; // tip the top towards himself
  const ease = (x, a, b) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, lerp = (a, b, t) => a.map((q, i) => q + (b[i] - q) * t);
  const KEYS = Object.keys(DOWN), P = Object.assign({}, DOWN), Q = {}; KEYS.forEach((k) => { Q[k] = 0; });
  const BOOK = [0, -2.50, 1.00], NEWS = [0, -2.06, 1.22];
  const CUP = 21, STICKS = 22, NOODLES = 23, MUG = 24, BAG = 25, CRISP = 26, PHONE = 27, PAPER = 28, JAW = 30, SWORD = 40;
  const HOLDS = { noodle: { a: CUP, c: STICKS }, coffee: { c: MUG }, snack: { a: BAG, c: CRISP }, phone: { c: PHONE } };
  const VIEW = [[2.12, -1.04], [2.24, -0.98], [2.24, -0.98], [2.46, -0.80]], ACT = [0, 6.2, 7.4, 6.6];
  const st = { mood: 'look', t: 0, dur: 5, base: 0, spd: 0, held: false, drag: -9, now: 0, gaze: [0, 0], gt: 0, ptr: null, tap: null, flip: 0, face: 0, swat: null, notes: 0,
    fit: 0, old: 0, tw: 1, wind: 0, lag: 0, lagv: 0, yaw: 0, dome: 1, due: true, zoom: 0, bits: [] };
  st.grip = { a: 0, c: 0 }; st.crisp = false; st.falling = [];
  const LAST = { read: 13, music: 13, sleep: 30, noodle: 17.6, coffee: 14.4, snack: 13.6, phone: 14.5, news: 14.6 }; let bag = [], first = true; // everything once in a random order before anything repeats; he does not start with a nap
  const next = () => { if (!bag.length) { bag = Object.keys(LAST).filter((m) => m !== st.was); for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } if (first) { first = false; bag = ['sleep'].concat(bag.filter((m) => m !== 'sleep')); } } return bag.pop(); };
  const go = (m, dur) => { if (LAST[m]) st.was = m; st.mood = m; st.t = 0; st.dur = dur; };

  /* each outfit has its own party piece */
  const act = (T, t) => {
    if (st.fit === 1) { // shades his eyes and searches the horizon while the wind picks up
      const on = ease(t, 0.3, 1.0) * (1 - ease(t, 5.2, 5.9)), scan = Math.sin((t - 1) * 1.25) * on; T.hy = 0.42 * scan; T.hp = -0.06 * on; T.ty = 0.16 * scan; T.hr = -0.05 * on; T.br = 0.35 * on; T.bf = 0.4 * on;
      if (on > 0.02 && t < 5.5) Object.assign(T, hand('c', [-0.98 + 0.30 * scan, -0.36, 0.98 + 0.12 * scan], [0.88, 0.30, 0.30], [0.10, -0.80, -0.60], [0.10, 0.12, 0.10, 0.10]));
    } else if (st.fit === 2) { // no gravity
      const on = ease(t, 0.2, 1.4) * (1 - ease(t, 6.2, 7.2)); T.by += on * (0.10 + 0.09 * Math.sin(t * 1.7)); T.tr = on * 0.13 * Math.sin(t * 1.15); T.hr = on * 0.16 * Math.sin(t * 1.15 + 0.6); T.hy = on * 0.35 * Math.sin(t * 0.8); T.hp = -0.08 * on; T.ty = on * 0.22 * Math.sin(t * 0.9); T.br = 0.5 * on; T.gl = -0.1 * on;
      if (on > 0.05 && t < 6.6) { Object.assign(T, hand('a', [1.34, -2.12 + 0.20 * Math.sin(t * 1.5), 0.62], [0.42, 0.62, 0.30], [-0.10, -0.35, 1], [0.12, 0.16, 0.05, 0.1])); Object.assign(T, hand('c', t > 3.0 && t < 5.6 ? [-1.20 + 0.10 * Math.sin(t * 7), -1.58, 0.80] : [-1.34, -2.22 + 0.20 * Math.sin(t * 1.5 + 1.6), 0.62], t > 3.0 && t < 5.6 ? [-0.10 + 0.32 * Math.sin(t * 7), 1, 0.05] : [-0.42, 0.62, 0.30], [0.05, 0, 1], [0.05, 0.05, 0.05, 0])); }
    } else if (st.fit === 3) { // draws his sword
      const up = ease(t, 0.55, 1.15), sky = ease(t, 1.9, 2.5) * (1 - ease(t, 4.4, 5.0)), out = ease(t, 5.4, 6.0), a = -0.16 + 0.30 * sky, p = lerp(lerp([-1.10, -4.3, 0.55], [-0.98, -2.10, 0.95], up), [-1.16, -1.36, 0.86], sky);
      p[1] -= 2.3 * out; T.hp = -0.12 * up - 0.10 * sky + 0.12 * out; T.hy = -0.20 * up * (1 - out) + 0.10 * sky; T.br = 0.2 + 0.5 * sky; T.bf = 0.8 * up * (1 - out); T.tp = -0.04 * sky; T.by += 0.03 * sky; T.jw = t > 2.1 && t < 3.0 ? 0.7 : 0;
      if (t > 0.35 && t < 5.9) { const U = unit([-0.10 - 0.06 * sky, Math.cos(a), 0.16 - 0.30 * sky]), q = [0.42, 0, 0.90], F = unit(sub(q, mul(U, dot(q, U)))); Object.assign(T, hold('c', p, F, cross(U, F), [0.30, 0, 0.13], [1.30, 1.15, 1.10, 0.35])); }
    } };
  const target = () => {
    const T = Object.assign({}, DOWN), t = st.t, n = st.now; let k = 60, z = 0.95;
    const breathe = Math.sin(n * 1.9) * 0.012; T.by = breathe;
    if (st.mood === 'look') {
      if (st.ptr) { T.hy = clamp(st.ptr[0] * 0.75 - st.base, -0.9, 0.9); T.hp = clamp(-st.ptr[1] * 0.45, -0.35, 0.45); }
      else { if (n > st.gt) { st.gt = n + 1.1 + Math.random() * 1.7; st.gaze = Math.random() < 0.35 ? [0, 0] : [(Math.random() * 2 - 1) * 0.72, (Math.random() * 2 - 1) * 0.16 + 0.02]; } T.hy = st.gaze[0]; T.hp = st.gaze[1]; }
      T.hr = -T.hy * 0.10; T.ty = T.hy * 0.22; k = 42;
    } else if (st.mood === 'read') {
      T.bk = 1; const scan = ((t * 0.42) % 1); T.hy = 0.17 - scan * 0.34; T.hp = 0.40; T.hr = 0.04; T.tp = 0.05; k = 34;
      Object.assign(T, both([0.86, -2.98, 1.13], [-0.66, 0.66, 0.16], [-0.35, -0.1, -1]));
      const pg = (t % 4.6) - 3.7; if (pg > 0) { const a = Math.sin(pg / 0.9 * Math.PI); T.ax -= 0.62 * a; T.ay += 0.30 * a; T.az -= 0.10 * a; T.br = 0.25; k = 70; }
    } else if (st.mood === 'music') {
      T.ph = 1; const b = t * Math.PI * 2 * 0.92, on = Math.min(1, t / 1.2); T.hp = 0.06 + Math.abs(Math.sin(b / 2)) * 0.17 * on; T.hr = Math.sin(b / 4) * 0.15 * on; T.hy = Math.sin(b / 8) * 0.22 * on; T.by = -Math.abs(Math.sin(b / 2)) * 0.055 * on; T.tr = Math.sin(b / 4) * 0.05 * on; T.br = 0.2; k = 90;
      if (t < 5.4) Object.assign(T, hand('a', [1.10, -1.22, 0.06], [-0.22, 1, 0.02], [-1, -0.1, 0]));
      if (t < 1.1) Object.assign(T, hand('c', [-1.10, -1.22, 0.06], [0.22, 1, 0.02], [1, -0.1, 0]));
    } else if (st.mood === 'noodle') {
      const q = t % 4.4, up = ease(q, 1.0, 1.7) * (1 - ease(q, 2.75, 3.3)), slurp = ease(q, 1.75, 2.65), chew = q > 2.9 || (t < 4.4 && q < 0) ? 1 : 0; k = 85;
      T.hp = 0.27 - 0.15 * up; T.tp = 0.05 + 0.05 * up; T.hy = 0.10 * (1 - up); T.nd = q > 0.85 && q < 2.9 ? 1 - slurp : 0; T.by += -0.02 * up;
      T.jw = up > 0.6 && slurp < 1 ? 0.55 : chew ? 0.32 + 0.32 * Math.sin(t * 13) : 0; T.br = up > 0.8 ? 0.35 : 0; if (chew) T.hr = 0.05 * Math.sin(t * 3.2);
      const cup = [0.30, -2.42 + 0.30 * up, 1.02], top = [cup[0] - 0.03, cup[1] + 0.34, cup[2]], M = ap(heads(T)[1], J.mouth), st1 = [top[0] + 0.07 * Math.cos(t * 7), top[1] + 0.05, top[2] + 0.06 * Math.sin(t * 7)], tip = lerp(st1, [M[0] - 0.02, M[1] - 0.05, M[2] + 0.13], up);
      Object.assign(T, hold('a', cup, [-0.42, 0.04, 0.9], [-0.92, 0, -0.42], [0.37, 0.03, 0.375], [0.75, 0.55, 1.15, 0]), hold('c', tip, lerp([0.86, -0.42, -0.24], [0.90, 0.16, -0.36], up), [0.15, -0.72, -0.62], [1.16, 0.02, 0.30], [0.62, 0.95, 0.55, 0.55]));
    } else if (st.mood === 'coffee') {
      const q = t % 7.2, up = ease(q, 2.1, 2.9) * (1 - ease(q, 4.7, 5.4)), sip = ease(q, 2.8, 3.7) * (1 - ease(q, 4.4, 4.9)), a = 0.15 * up + 0.72 * sip; k = 60;
      T.hp = 0.14 * (1 - up) - 0.15 * sip; T.hy = -0.12 * (1 - up) + (q < 2 ? 0.25 * Math.sin(q * 1.5) : 0); T.tp = -0.03 * sip; if (q > 5.1 && q < 6.7) { T.li = 1; T.hp = -0.05; T.hr = 0.10; T.br = 0.5; T.by += -0.03; }
      const M = ap(heads(T)[1], J.mouth), U = lean([0, 1, 0], a), rim = add(M, [0, -0.01 + Math.sin(a) * 0.185, 0.035 + Math.cos(a) * 0.185]), mug = lerp([-0.36, -2.42, 1.0], sub(rim, mul(U, 0.23)), up);
      Object.assign(T, hold('c', mug, lean([0.42, 0.02, 0.9], a), lean([0.92, 0, -0.42], a), [0.36, 0, 0.30], [0.95, 0.75, 1.2, 0]));
    } else if (st.mood === 'snack') {
      const q = t % 3.4, up = ease(q, 0.85, 1.5) * (1 - ease(q, 1.95, 2.5)), chew = q > 1.8 ? 1 : 0; k = 95; st.crisp = q > 0.5 && q < 1.72;
      T.hp = 0.24 * (1 - up) - 0.02 * up; T.hy = 0.20 * (1 - up); T.jw = q > 1.3 && q < 1.72 ? 0.95 : chew ? 0.36 + 0.36 * Math.sin(t * 17) : 0; T.br = q > 1.3 && q < 1.9 ? 0.6 : 0; if (chew) T.hr = 0.06 * Math.sin(t * 4);
      const sack = [0.44, -2.56 + 0.012 * Math.sin(t * 26) * (up < 0.05 ? 1 : 0), 0.98], M = ap(heads(T)[1], J.mouth), dip = [sack[0] - 0.04 + 0.05 * Math.sin(t * 9), sack[1] + 0.40 + 0.06 * Math.sin(t * 12), sack[2]];
      Object.assign(T, hold('a', sack, [-0.24, 0.06, 0.96], [-0.96, 0, -0.24], [0.345, 0.04, 0.385], [1.25, 0.25, 0.9, 0]), hold('c', lerp(dip, [M[0] - 0.03, M[1] - 0.04, M[2] + 0.09], up), lerp([0.80, -0.58, -0.08], [0.74, 0.60, -0.28], up), lerp([0.1, -0.35, -0.9], [0.25, 0.15, -0.95], up), [0.665, 0.075, 0.205], [0.72, 0.42, 0.45, 0.55]));
    } else if (st.mood === 'phone') {
      const self = ease(t, 8.4, 9.3) * (1 - ease(t, 12.4, 13.2)), ha = Math.max(0, Math.sin((t - 3.2) * 2.4)) * (t > 3.2 && t < 5.8 ? 1 : 0); k = 62; st.selfie = self;
      T.hp = 0.40 * (1 - self) - 0.06 * self; T.hy = -0.10 * (1 - self) - 0.46 * self; T.hr = -0.02 + 0.16 * self + 0.03 * ha; T.tp = 0.04 * (1 - self); T.br = 0.35 * ha + 0.4 * self; T.jw = ha * 0.6; T.by += ha * 0.04 * Math.sin(t * 24); T.tr = 0.05 * self;
      const scr = Math.max(0, Math.sin(t * 3.1)) * (1 - self);
      Object.assign(T, hold('c', lerp([-0.20, -2.30, 1.02], [-1.14, -1.02, 1.28], self), lerp([0.26, 0.92, 0.18], [0.10, 1, 0.06], self), lerp([0.10, 0.34, -0.94], [0.62, 0.02, -0.78], self), [0.74, 0, 0.118], [0.16, 0.30, 0.35 + 0.35 * scr, 0.75]));
      if (self > 0.05) Object.assign(T, hand('a', [1.06, -1.92, 0.95], [0.10 + 0.16 * Math.sin(t * 9), 1, 0.05], [-0.1, 0, 1]));
    } else if (st.mood === 'news') {
      T.np = 1; const q = (t % 7.4), fl = ease(q, 4.6, 5.0) * (1 - ease(q, 5.15, 5.5)), pk = t > 9.2 && t < 11.4 ? 1 : 0; k = 48;
      T.hy = 0.24 - ((t * 0.30) % 1) * 0.48; T.hp = 0.24; T.hr = 0.03; T.nf = 0.32 + 0.80 * fl; T.nt = pk; if (fl > 0.1) k = 110;
      if (pk) { T.hy = clamp(-st.base, -0.9, 0.9); T.hp = 0.10; T.hr = -0.08; T.gl = 0.75; T.br = 0.9; }
      const o = Math.cos(T.nf) * 0.80; Object.assign(T, both([0.30 + o, NEWS[1] - 0.62 - 0.52 * pk, NEWS[2] - 0.80 * Math.sin(T.nf) + 0.16], [-0.62, 0.72, 0.16], [-0.35, -0.1, -1], [0.05, 0.05, 0.3, 0]));
    } else if (st.mood === 'sleep') {
      const nod = Math.sin(t * 1.15); T.li = 1; T.hp = 0.50 + nod * 0.045; T.hr = 0.20; T.hy = 0.12; T.tp = 0.07 + nod * 0.012; T.by = -0.05 + nod * 0.022; T.gl = 0.18; k = 9; z = 1.05;
    } else if (st.mood === 'act') { act(T, t); k = st.fit === 2 ? 26 : 70;
    } else if (st.mood === 'startle') {
      const look = clamp(-Math.atan2(Math.sin(st.base), Math.cos(st.base)), -1.1, 1.1); T.hy = look;
      if (t < 0.85) { T.by = t < 0.16 ? 0.30 : 0; T.tp = -0.12; T.hp = -0.10; T.br = 1; T.jw = 0.85; T.gl = 1; Object.assign(T, both([1.16, -2.02, 0.95], [0.16, 1, 0.10], [0, 0, 1])); k = 330; z = 0.62; }
      else if (t < 1.75) { T.br = 0.5; T.gl = t < 1.25 ? 1 : 0; Object.assign(T, hand('a', [0.52, t < 1.25 ? -1.50 : -1.24, 1.22], [-0.40, 1, -0.22], [-0.25, 0.1, -1])); k = 120; z = 0.9; }
      else { T.hr = 0.10; T.br = 0.35 * (t < 2.6 ? 1 : 0); k = 60; }
    } else if (st.mood === 'swat') {
      const w = st.swat, s = w.s, kx = s > 0 ? 'a' : 'c', ph = clamp((t - 0.13) / 0.62, 0, 1), sw = Math.sin(ph * Math.PI * 3);
      const x = (0.62 + 0.42 * Math.cos(ph * Math.PI * 3)) * s, up = t < 0.80;
      if (up) Object.assign(T, hand(kx, [x, w.y - 0.62, 1.18], [-0.30 * s + 0.45 * sw * s, 1, 0.05], [-0.55 * s * (Math.cos(ph * Math.PI * 3) > 0 ? 1 : -1), 0, 1]));
      T.bf = 1; T.hr = -0.10 * s; T.hy = clamp(-st.base, -1, 1) - 0.16 * s; T.hp = -0.03; T.tr = 0.03 * s; k = up ? 260 : 60; z = 0.8;
    }
    return [T, k, z]; };

  const OWN = { bk: [40, 11], ph: [40, 11], np: [40, 11], nf: [90, 14], nt: [40, 11], jw: [420, 34], nd: [170, 24], a1: [90, 17], a2: [90, 17], a3: [90, 17], a4: [90, 17], c1: [90, 17], c2: [90, 17], c3: [90, 17], c4: [90, 17] };
  /* outfit changes, the wind, the glass helmet, the swing of a cape */
  const drift = (dt) => {
    const w0 = st.tw; if (st.tw < 1) st.tw = api.calm ? 1 : Math.min(1, st.tw + dt / 1.25); if (w0 < 1 && st.tw >= 1) { st.old = st.fit; if (st.want !== null && st.want !== undefined && st.want !== st.fit) api.wear(st.want); }
    const yaw = st.base + 2 * Math.PI * ease(st.tw, 0.04, 0.96), v = clamp((yaw - st.yaw) / dt, -9, 9); st.yaw = yaw;
    for (let i = 0; i < 2; i++) { st.lagv += (90 * (v * 0.10 - st.lag) - 9 * st.lagv) * dt / 2; st.lag += st.lagv * dt / 2; }
    const gust = st.mood === 'act' && st.fit === 1 ? ease(st.t, 0.3, 1.4) * (1 - ease(st.t, 4.9, 6)) * (0.80 + 0.20 * Math.sin(st.now * 2.3)) : st.mood === 'act' && st.fit === 3 ? 0.42 * ease(st.t, 1.8, 2.6) * (1 - ease(st.t, 4.4, 5.4)) : 0; st.wind += (gust - st.wind) * (1 - Math.exp(-dt * 5));
    const open = { noodle: 1, coffee: 1, snack: 1, music: 1, startle: 1, swat: 1 }[st.mood] ? 0 : 1; st.dome += (open - st.dome) * (1 - Math.exp(-dt * 7)); if (Math.abs(open - st.dome) < 0.004) st.dome = open;
    st.zoom = api.calm ? 1 : st.zoom; const A = VIEW[st.fit], q = api.calm ? 1 : 1 - Math.exp(-dt * 5); HALF += (A[0] - HALF) * q; CAM[1] += (A[1] - CAM[1]) * q; FY = CAM[2] / HALF; };
  const step = (dt) => {
    st.now += dt; st.t += dt;
    if (!st.held) { st.base += st.spd * dt * 60; st.spd *= Math.pow(0.93, dt * 60); if (st.now - st.drag > 3.5 || st.face > 0) { const f = Math.round(st.base / (2 * Math.PI)) * 2 * Math.PI; st.base += (f - st.base) * (1 - Math.exp(-dt * (st.face > 0 ? 7 : 2.2))); } }
    st.face = Math.max(0, st.face - dt);
    if (st.mood === 'swat' && st.t > 1.5) go('look', 3.5);
    else if (st.mood === 'startle' && st.t > 4) go('look', 3.5);
    else if (st.mood === 'look' && api.auto && st.due && !st.held && !api.calm && st.t > 2.2 && kitOut) { st.due = false; api.wear((st.fit + 1) % 4); }
    else if (st.mood === 'look' && st.tw >= 1 && st.show && !st.grip.a && !st.grip.c) { st.show = false; if (st.fit) go('act', ACT[st.fit]); else st.t = 0; }
    else if (st.t > st.dur && st.tw >= 1 && !st.show && !st.held && !api.calm) { if (st.mood === 'look') { const m = next(); go(m, LAST[m]); } else { st.due = st.mood !== 'act' && st.mood !== 'startle'; go('look', 3.2); } }
    ['a', 'c'].forEach((q) => { const w = (HOLDS[st.mood] || {})[q] || (st.mood === 'act' && st.fit === 3 && q === 'c' ? SWORD : 0); if (st.grip[q] !== w && (api.calm || P[q + 'y'] < -3.75)) st.grip[q] = w; });
    drift(dt);
    st.falling = st.falling.filter((q) => (q.t += dt) < 1.1);
    const [T, k, z] = target(), c = 2 * z * Math.sqrt(k);
    if (api.calm) { KEYS.forEach((q) => { P[q] = T[q]; Q[q] = 0; }); return; }
    for (let i = 0; i < 2; i++) KEYS.forEach((q) => { const s = OWN[q], kk = s ? s[0] : k, cc = s ? s[1] : c; Q[q] += (kk * (T[q] - P[q]) - cc * Q[q]) * dt / 2; P[q] += Q[q] * dt / 2; }); };

  const NECK = [0, -1.42, -0.26], HIP = [0, -4.2, -0.1], EYES = [0, (J.eyes[0][1]), J.eyes[0][2]], out = new Float32Array(372);
  const heads = (p) => { const T0 = mm(tr(0, p.by, 0), about(rot(p.ty, p.tp, p.tr), HIP)); return [T0, mm(T0, about(rot(p.hy - p.ty * 0.5, p.hp - p.tp, p.hr - p.tr), NECK, [0, 0, 0]))]; };
  const GONE = scale(0, [0, -9, 0]);
  const pose = () => {
    const B = [], p = P, [T0, Hd] = heads(p);
    B[0] = T0; B[1] = Hd;
    [['a', 2], ['c', 5]].forEach(([k, i], q) => { const r = reach(ARM[q], T0, [p[k + 'x'], p[k + 'y'] + p.by, p[k + 'z']], [p[k + 'fx'], p[k + 'fy'], p[k + 'fz']], [p[k + 'nx'], p[k + 'ny'], p[k + 'nz']]); B[i] = r[0]; B[i + 1] = r[1]; B[i + 2] = r[2]; fingers(ARM[q], r[2], [p[k + '1'], p[k + '2'], p[k + '3'], p[k + '4']]).forEach((M, j) => { B[15 + q * 3 + j] = M; }); });
    B[CUP] = B[STICKS] = B[NOODLES] = B[MUG] = B[BAG] = B[CRISP] = B[PHONE] = GONE;
    ['a', 'c'].forEach((q, i) => { const g = st.grip[q]; if (g && g !== SWORD && !(g === CRISP && !(st.crisp && st.mood === 'snack'))) B[g] = mm(B[4 + 3 * i], ARM[i].G); });
    if (st.grip.c === STICKS && p.nd > 0.02) { const o = ap(B[STICKS], [1.13, 0.02, 0.293]), l = clamp(p.nd, 0, 1.1); B[NOODLES] = mm(tr(o[0], o[1], o[2]), [[0.5 + 0.5 * l, 0, 0, 0], [0, l, 0, 0], [0, 0, 0.5 + 0.5 * l, 0]]); }
    B[SWORD] = st.grip.c === SWORD ? mm(B[7], ARM[1].G) : GONE;
    st.falling.forEach((f) => { B[f.i] = mm(tr(f.v[0] * f.t, f.v[1] * f.t - 7.5 * f.t * f.t, f.v[2] * f.t), about(rot(0, f.t * f.w, f.t * f.w * 0.7), f.o)); B[f.i] = mm(B[f.i], f.M); });
    st.mats = B;
    const g = clamp(p.gl, -0.1, 1.25); B[8] = api.bare ? scale(0, EYES) : mm(Hd, about(rot(0, g * 0.16, 0), [0, EYES[1], 0], [0, -0.200 * g, 0.060 * g]));
    const h = clamp(p.ph, 0, 1.1); B[9] = mm(Hd, mm(tr(0, (1 - h) * 1.6, 0), scale(h < 0.04 ? 0 : (0.55 + 0.45 * h) * [1, 1.13, 1, 1.17][st.fit], [0, -0.45, -0.1])));
    const b = clamp(p.bk, 0, 1.1); B[10] = mm(tr(BOOK[0], BOOK[1] - (1 - b) * 2.2 + p.by, BOOK[2]), mm(rot(0, -0.42, 0), scale(b < 0.03 ? 0 : 1, [0, 0, 0])));
    const np = clamp(p.np, 0, 1.1); [1, -1].forEach((s, i) => { B[PAPER + i] = np < 0.03 ? GONE : mm(tr(NEWS[0], NEWS[1] - (1 - np) * 2.6 - 0.52 * p.nt + p.by, NEWS[2]), mm(rot(0, -0.16 - 0.18 * p.nt, 0), rot(s * p.nf, 0, 0))); });
    B[JAW] = mm(Hd, about(rot(0, p.jw * 0.16, 0), [0, -1.0, -0.15], [0, -0.012 * p.jw, 0]));
    const jo = clamp(p.jw, 0, 1.2); B[11] = jo < 0.05 ? GONE : mm(Hd, [[1, 0, 0, 0], [0, jo, 0, J.mouth[1] * (1 - jo)], [0, 0, 1, 0]]);
    [1, -1].forEach((s, i) => { B[12 + i] = mm(Hd, about(rot(0, 0, s * (p.bf * 0.20 - p.br * 0.08)), [0.27 * s, -0.2, 0.5], [-0.012 * s * p.bf, 0.075 * p.br - 0.032 * p.bf, 0.006])); });
    B[14] = mm(Hd, scale(p.li > 0.55 || (st.now % 4.3 < 0.13 && st.mood !== 'startle') ? 1 : 0.01, EYES));
    pack(B, out); return Hd; };
  const pack = (B, to) => { for (let i = 0; i < 31; i++) B[i].forEach((r, j) => to.set(r, i * 12 + j * 4)); };
  /* the fox, the rocket, the dragon and the sword live in the slots his own props use */
  const gear = new Float32Array(372), riders = (n) => {
    const B = st.mats.slice(0, 31), T0 = B[0], t = st.now, busy = st.mood === 'startle' && st.t < 1.2 ? 1 : 0; for (let i = 8; i < 15; i++) B[i] = GONE;
    if (n === 1) { const w = st.wind, F = mm(T0, mm(tr(1.03, -1.90 + 0.05 * busy, 0.10), mm(rot(-0.22, 0, 0.03 * Math.sin(t * 1.1)), scale(1.18, [0, 0, 0])))), look = st.mood === 'act' ? 0.45 * Math.sin((st.t - 1) * 1.25) : 0.35 * Math.sin(t * 0.63) + 0.25 * Math.sin(t * 0.29);
      B[8] = F; const H = mm(F, mm(tr(0, 0.56 + 0.012 * Math.sin(t * 2.2), 0.05), rot(look, 0.05 * Math.sin(t * 0.9), 0.10 * Math.sin(t * 0.7)))); B[9] = H; B[10] = mm(F, about(rot(0.35 * Math.sin(t * 2.6) - 0.3 * w, 0, 0.12 * Math.sin(t * 2.6 + 1)), [0.08, 0.05, -0.1]));
      const tw = (s) => { const q = (t * 0.45 + s * 0.31) % 1; return q < 0.10 ? Math.sin(q * 94) * 0.16 : 0; }; [1, -1].forEach((s, i) => { B[11 + i] = mm(H, mm(tr(0.125 * s, 0.115, -0.02), mm(rot(0.22 * s, -0.12 - 0.25 * w, -s * (0.40 + 0.25 * busy) + tw(s) - 0.30 * w), scale(1.05, [0, 0, 0])))); }); }
    if (n === 2) { const sp = st.mood === 'act' ? 1.5 : 0.8; st.orb = (st.orb || 1.2) + (st.dt || 0) * sp; const pos = (q) => [1.52 * Math.cos(q), -0.72 + 0.90 * Math.sin(q) + 0.10 * Math.sin(q * 2.3), -1.30 * Math.sin(q)], a = pos(st.orb), b = pos(st.orb + 0.03), y = unit(sub(b, a)), z = unit(cross([0.2, 0.1, 1], y)), x = cross(y, z);
      const M = [0, 1, 2].map((i) => [x[i] * 1.15, y[i] * 1.15, z[i] * 1.15, a[i]]); B[8] = M; const fl = 0.85 + 0.25 * Math.sin(t * 41) + 0.12 * Math.sin(t * 67); B[9] = mm(M, [[1, 0, 0, 0], [0, fl, 0, -0.27], [0, 0, 1, 0]]); }
    if (n === 3) { const fire = st.mood === 'act' ? ease(st.t, 2.6, 2.9) * (1 - ease(st.t, 4.0, 4.3)) : 0, F = mm(T0, mm(tr(1.10, -1.72 + 0.10 * fire + 0.10 * busy, 0.02), mm(rot(-0.30, -0.10 * fire, 0.03 * Math.sin(t * 1.3)), scale(1.20, [0, 0, 0])))); st.fire = fire;
      B[8] = F; B[9] = mm(F, mm(tr(0, 0.55 + 0.012 * Math.sin(t * 2), 0.06), rot(0.30 * Math.sin(t * 0.57) * (1 - fire) + 0.35 * fire, -0.22 * fire + 0.06 * Math.sin(t * 0.8), 0.10 * Math.sin(t * 0.9)))); const fp = (0.18 + 0.55 * Math.max(fire, busy)) * Math.sin(t * (fire || busy ? 15 : 2.4));
      [1, -1].forEach((s, i) => { B[10 + i] = mm(F, mm(tr(0.10 * s, 0.32, -0.12), rot(s * (0.35 - fp), 0, s * fp * 0.6))); }); B[12] = st.mats[SWORD]; }
    pack(B, gear); st.ride = B; };

  /* ---- the bits that float around him: zzz, notes, the "!" ---- */
  const g2 = fx.getContext('2d');
  const project = (q, yaw) => { const c = Math.cos(yaw), s = Math.sin(yaw), x = c * q[0] + s * q[2], z = -s * q[0] + c * q[2], y = q[1], W = fx.width, H = fx.height, f = FY / (CAM[2] - z); return [W / 2 + (x - CAM[0]) * f * H / 2, H / 2 - (y - CAM[1]) * f * H / 2]; };
  const note = (x, y, s, a, c) => { g2.save(); g2.globalAlpha = a; g2.translate(x, y); g2.rotate(Math.sin(y * 0.05) * 0.25); g2.fillStyle = g2.strokeStyle = c; g2.lineWidth = s * 0.13; g2.lineJoin = 'round'; g2.beginPath(); g2.ellipse(-s * 0.28, s * 0.42, s * 0.2, s * 0.15, -0.35, 0, 7); g2.ellipse(s * 0.34, s * 0.3, s * 0.2, s * 0.15, -0.35, 0, 7); g2.fill(); g2.beginPath(); g2.moveTo(-s * 0.11, s * 0.38); g2.lineTo(-s * 0.11, -s * 0.38); g2.lineTo(s * 0.51, -s * 0.5); g2.lineTo(s * 0.51, s * 0.26); g2.stroke(); g2.restore(); };
  const extras = (Hd, yaw) => {
    const H = fx.height, S = H / 230; g2.clearRect(0, 0, fx.width, H); g2.textAlign = 'center'; g2.textBaseline = 'middle';
    if (st.mood === 'sleep' && st.t > 1.6) { const o = project(ap(Hd, [0.66, 0.36, 0.2]), yaw); for (let i = 0; i < 3; i++) { const q = ((st.t * 0.34 + i / 3) % 1), s = (9 + q * 13) * S; g2.globalAlpha = Math.min(1, q * 5) * Math.min(1, (1 - q) * 2.6); g2.fillStyle = '#ffffff'; g2.font = '600 ' + s + 'px Mitr, sans-serif'; g2.fillText('z', o[0] + (6 + q * 24 + Math.sin(q * 6 + i) * 4) * S, o[1] - q * 36 * S); } g2.globalAlpha = 1; }
    if (st.mood === 'music' && st.t > 1.3) { for (let i = 0; i < 4; i++) { const q = ((st.t * 0.36 + i / 4) % 1), sd = i % 2 ? 1 : -1, o = project(ap(Hd, [1.02 * sd, -0.42, 0]), yaw); note(o[0] + sd * (6 + q * 13 + Math.sin(q * 7 + i) * 4) * S, o[1] - q * 58 * S, (12 + 4 * (i % 3)) * S, Math.min(1, q * 5) * Math.min(1, (1 - q) * 3), i % 2 ? '#ffd23f' : '#ffffff'); } }
    if (st.mood === 'startle' && st.t < 1.0) { const o = project(ap(Hd, [0.84, 0.32, 0.1]), yaw), q = Math.min(1, st.t / 0.12), s = (0.6 + 0.4 * q) * S; g2.globalAlpha = Math.min(1, (1.0 - st.t) * 5); g2.fillStyle = '#ffd23f'; g2.save(); g2.translate(o[0] + 7 * S, o[1] - 8 * S); g2.rotate(0.22); g2.beginPath(); g2.moveTo(-4.2 * s, -17 * s); g2.lineTo(4.2 * s, -17 * s); g2.lineTo(2.2 * s, 3 * s); g2.lineTo(-2.2 * s, 3 * s); g2.closePath(); g2.fill(); g2.beginPath(); g2.arc(0, 9.5 * s, 3.4 * s, 0, 7); g2.fill(); g2.restore(); g2.globalAlpha = 1; } };

  const puff = (o, S, s) => { g2.lineCap = 'round'; g2.strokeStyle = '#ffffff'; for (let i = 0; i < 3; i++) { const q = (st.now * 0.42 + i / 3) % 1; g2.globalAlpha = 0.62 * Math.min(1, q * 4) * Math.min(1, (1 - q) * 2.2); g2.lineWidth = (2.2 + q * 1.6) * S; g2.beginPath(); for (let j = 0; j <= 8; j++) { const y = j / 8; g2.lineTo(o[0] + ((i - 1) * 8 * s + Math.sin(y * 5 + st.now * 2.4 + i * 2) * 2.6) * S, o[1] - (q * 17 + y * 13) * S); } g2.stroke(); } g2.globalAlpha = 1; };
  const word = (s, x, y, size, a, c, r) => { g2.save(); g2.globalAlpha = clamp(a, 0, 1); g2.translate(x, y); g2.rotate(r); g2.font = '600 ' + size + "px Mitr, 'IBM Plex Sans Thai', sans-serif"; g2.lineJoin = 'round'; g2.lineWidth = size * 0.24; g2.strokeStyle = '#1e4fa3'; g2.strokeText(s, 0, 0); g2.fillStyle = c; g2.fillText(s, 0, 0); g2.restore(); };
  const more = (Hd, yaw) => {
    const S = fx.height / 230, B = st.mats, t = st.t, mouth = project(ap(Hd, add(J.mouth, [0, 0, 0.1])), yaw), side = (x) => clamp(x, 26 * S, fx.width - 26 * S);
    if (st.grip.a === CUP && st.mood === 'noodle' && t > 0.7) { puff(project(ap(B[CUP], [0.37, 0.50, 0.375]), yaw), S, 1); const q = (t % 4.4) - 1.8; if (q > 0 && q < 1) word('ซู้ดด', side(mouth[0] + 46 * S), mouth[1] - (4 + q * 12) * S, 15 * S, Math.min(q * 8, (1 - q) * 4), '#ffd23f', 0.12); }
    if (st.grip.c === MUG && st.mood === 'coffee' && t > 0.7) { const q = t % 7.2; if (q < 2.7 || q > 5.2) puff(project(ap(B[MUG], [0.36, 0.30, 0.30]), yaw), S, 0.7); if (q > 5.2 && q < 6.6) word('อ่าา', side(mouth[0] + 50 * S), mouth[1] - (q - 5.2) * 12 * S, 15 * S, Math.min((q - 5.2) * 6, (6.6 - q) * 4), '#ffffff', 0.10); }
    if (st.mood === 'snack' && t > 1) { const q = (t % 3.4) - 1.72; if (q > 0) { g2.fillStyle = '#ffd23f'; for (let i = 0; i < 7; i++) { const a = q - (i % 3) * 0.12; if (a < 0 || a > 0.75) continue; g2.globalAlpha = 1 - a / 0.75; const r = (1.1 + (i % 3) * 0.5) * S; g2.beginPath(); g2.arc(mouth[0] + ((i - 3) * 9 * a + (i - 3) * 1.6) * S, mouth[1] + (3 - 16 * a + 92 * a * a) * S, r, 0, 7); g2.fill(); } g2.globalAlpha = 1; if (q < 1.3) word(q < 0.6 ? 'กรุบ' : 'กรุบ ๆ', side(mouth[0] + (q < 0.6 ? 46 : -48) * S), mouth[1] - (q < 0.6 ? 6 : 16) * S, 14 * S, Math.min((q % 0.65) * 12, (0.65 - (q % 0.65)) * 8), '#ffd23f', q < 0.6 ? 0.12 : -0.12); } }
    if (st.mood === 'phone') { if (t > 3.3 && t < 6.2) for (let i = 0; i < 3; i++) { const q = (t - 3.3 - i * 0.55) / 1.5; if (q > 0 && q < 1) word('555', side(mouth[0] + (i % 2 ? -52 : 50) * S), mouth[1] - (10 + q * 34) * S, (14 + i * 2) * S, Math.min(q * 6, (1 - q) * 3), i === 1 ? '#ffd23f' : '#ffffff', i % 2 ? -0.16 : 0.16); }
      const f = t - 10.9; if (f > 0 && f < 0.5) { const o = project(ap(B[PHONE], [1.04, -0.10, 0.06]), yaw), a = 1 - f / 0.5, G = g2.createRadialGradient(o[0], o[1], 0, o[0], o[1], 150 * S); G.addColorStop(0, 'rgba(255,255,255,' + a + ')'); G.addColorStop(0.25, 'rgba(255,255,255,' + 0.55 * a + ')'); G.addColorStop(1, 'rgba(255,255,255,0)'); g2.fillStyle = G; g2.fillRect(0, 0, fx.width, fx.height); g2.strokeStyle = 'rgba(255,255,255,' + a + ')'; g2.lineWidth = 2.4 * S; g2.lineCap = 'round'; for (let i = 0; i < 8; i++) { const h = i / 8 * 6.283; g2.beginPath(); g2.moveTo(o[0] + Math.cos(h) * 7 * S, o[1] + Math.sin(h) * 7 * S); g2.lineTo(o[0] + Math.cos(h) * 16 * S, o[1] + Math.sin(h) * 16 * S); g2.stroke(); } } } };

  /* what drifts in the air behind him (and, in a gust, in front) */
  const g3 = bg ? bg.getContext('2d') : null, AIR = []; for (let i = 0; i < 34; i++) AIR.push([Math.random(), Math.random(), Math.random(), Math.random()]);
  const glint = (g, x, y, r, a, c) => { g.save(); g.globalAlpha = clamp(a, 0, 1); g.translate(x, y); g.fillStyle = c; g.beginPath(); for (let i = 0; i < 8; i++) { const q = i / 8 * 2 * Math.PI, l = i % 2 ? r * 0.20 : r; g.lineTo(Math.sin(q) * l, -Math.cos(q) * l); } g.closePath(); g.fill(); g.restore(); };
  const ring = (g, yaw, back) => { if (st.tw >= 1 || api.calm) return; const o = project([0, st.cut, 0], 0), e = project([1.62, st.cut, 0], 0), rx = e[0] - o[0], S = fx.height / 230, a = Math.min(1, st.tw * 7, (1 - st.tw) * 7); g.save(); g.lineCap = 'round'; [[7, 0.22], [2.6, 0.95]].forEach(([l, q]) => { g.globalAlpha = a * q; g.strokeStyle = '#ffe07a'; g.lineWidth = l * S; g.beginPath(); g.ellipse(o[0], o[1], rx, rx * 0.17, 0, back ? Math.PI : 0, back ? 2 * Math.PI : Math.PI); g.stroke(); }); g.restore();
    AIR.slice(back ? 17 : 0, back ? 34 : 17).forEach((q, i) => { const h = q[0] * Math.PI + (back ? Math.PI : 0), f = (q[1] + st.tw * 2.2) % 1; glint(g, o[0] + Math.cos(h) * rx * (1 + 0.10 * f), o[1] + Math.sin(h) * rx * 0.17 - f * 26 * S, (2 + 4 * q[2]) * S, a * (1 - f), q[3] > 0.5 ? '#ffffff' : '#ffd23f'); }); };
  const air = (yaw) => { if (!g3) return; const W = bg.width, H = bg.height, S = H / 230, t = st.now, F = st.tw < 0.5 ? st.old : st.fit, on = st.tw < 1 ? Math.abs(st.tw * 2 - 1) : 1; g3.clearRect(0, 0, W, H);
    const rim = (x) => clamp(Math.min(x, W - x) / (16 * S), 0, 1);
    if (F === 1) { const sand = (g, a, n) => { g.lineCap = 'round'; for (let i = 0; i < n; i++) { const q = AIR[i], sp = 0.06 + 0.10 * q[2] + st.wind * (0.75 + 0.5 * q[2]), x = ((q[0] + (st.sand || 0) * (0.5 + q[2])) % 1) * W, y = (0.10 + 0.88 * q[1]) * H + Math.sin(t * 1.5 + q[3] * 9) * 4 * S; g.globalAlpha = a * rim(x) * (0.35 + 0.5 * q[3]); g.strokeStyle = q[3] > 0.6 ? '#ffe2a6' : '#e2b566'; g.lineWidth = (1.1 + 1.2 * q[2]) * S; g.beginPath(); g.moveTo(x, y); g.lineTo(x - (0.5 + 24 * st.wind * (0.4 + q[2])) * S, y + 0.6 * S); g.stroke(); } g.globalAlpha = 1; };
      sand(g3, 0.9 * on, 34); if (st.wind > 0.05) sand(g2, 0.55 * on * st.wind, 14); }
    if (F === 2) { AIR.slice(0, 26).forEach((q) => { const x = q[0] * W, y = q[1] * H * 0.96, b = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t * (0.8 + 1.8 * q[2]) + q[3] * 20), 2); if (q[2] > 0.72) glint(g3, x, y, (3.4 + 3 * q[3]) * S * (0.7 + 0.3 * b), b * on, '#fff3c4'); else { g3.globalAlpha = b * on; g3.fillStyle = '#ffffff'; g3.beginPath(); g3.arc(x, y, (0.7 + 0.9 * q[3]) * S, 0, 7); g3.fill(); } });
      const c = (t % 6.5) / 0.7; if (c < 1) { const x = W * (0.05 + 0.85 * c), y = H * (0.06 + 0.20 * c), G = g3.createLinearGradient(x - 34 * S, y - 9.5 * S, x, y); G.addColorStop(0, 'rgba(255,255,255,0)'); G.addColorStop(1, 'rgba(255,255,255,' + Math.sin(c * Math.PI) + ')'); g3.globalAlpha = on; g3.strokeStyle = G; g3.lineWidth = 1.8 * S; g3.beginPath(); g3.moveTo(x - 34 * S, y - 9.5 * S); g3.lineTo(x, y); g3.stroke(); } g3.globalAlpha = 1; }
    if (F === 3) { AIR.slice(0, 20).forEach((q) => { const u = (q[1] + t * (0.05 + 0.06 * q[2])) % 1, x = q[0] * W + Math.sin(t * 0.9 + q[3] * 12) * 7 * S, y = H * (1 - u), a = Math.sin(u * Math.PI) * (0.45 + 0.55 * Math.sin(t * 2.4 + q[3] * 30)) * on * rim(x), r = (1.0 + 1.3 * q[2]) * S; if (a <= 0) return; g3.fillStyle = '#ffd23f'; g3.globalAlpha = a * 0.25; g3.beginPath(); g3.arc(x, y, r * 2.8, 0, 7); g3.fill(); g3.globalAlpha = a; g3.fillStyle = '#fff0b0'; g3.beginPath(); g3.arc(x, y, r, 0, 7); g3.fill(); }); g3.globalAlpha = 1; }
    ring(g3, yaw, true); };
  const party = (Hd, yaw) => { // sounds and sparks that go with an act
    const S = fx.height / 230, t = st.t, side = (x) => clamp(x, 26 * S, fx.width - 26 * S), head = project(ap(Hd, [0, 0.2, 0.3]), yaw); ring(g2, yaw, false); if (st.mood !== 'act') return;
    if (st.fit === 1 && t > 1.2 && t < 5) { const q = ((t - 1.2) % 1.9) / 1.5; if (q < 1) word('ฟิ้ววว', side(head[0] + (40 + q * 20) * S), head[1] - (34 - q * 4) * S, 15 * S, Math.min(q * 6, (1 - q) * 4), '#ffe2a6', -0.08); }
    if (st.fit === 2 && t > 3.1 && t < 5.4) { const q = (t - 3.1) / 2.3, o = project([-1.18, -0.62, 0.8], yaw); word('ฮัลโหล', side(o[0]), o[1] - (4 + q * 10) * S, 13.5 * S, Math.min(q * 9, (1 - q) * 6), '#ffffff', -0.10); }
    if (st.fit === 3) { if (st.grip.c === SWORD) { const o = project(ap(st.mats[SWORD], [0.30, 1.80, 0.13]), yaw), a = 1 - Math.abs(t - 2.65) / 0.42; if (a > 0) { glint(g2, o[0], o[1], 26 * a * S, a, '#ffffff'); glint(g2, o[0], o[1], 13 * a * S, a, '#ffd23f'); } }
      if (t > 2.1 && t < 3.3) { const q = (t - 2.1) / 1.2; word('ย้าาก!', side(head[0] - 6 * S), head[1] - (50 + q * 6) * S, 17 * S, Math.min(q * 9, (1 - q) * 5), '#ffd23f', -0.07); }
      if (st.fire > 0.1) { const M = st.ride[9], a = project(ap(M, [0, -0.06, 0.36]), yaw), b = project(ap(M, [0, 0.02, 1.0]), yaw), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, ux = (dx / l) * 0.8 + 0.5, uy = (dy / l) * 0.5 - 0.35; for (let i = 0; i < 22; i++) { const u = 1 - ((1e4 - st.now * 2.1 + i / 22) % 1), r = (2.4 + 8.5 * u) * S; g2.globalAlpha = st.fire * Math.pow(1 - u, 0.7); g2.fillStyle = u < 0.25 ? '#fff6c8' : u < 0.55 ? '#ffc93a' : '#ff7a2a'; g2.beginPath(); g2.arc(a[0] + ux * u * 34 * S + Math.sin(i * 7 + st.now * 9) * u * 5 * S, a[1] + uy * u * 34 * S + Math.cos(i * 5 + st.now * 8) * u * 4 * S, r, 0, 7); g2.fill(); } g2.globalAlpha = 1; } } };

  const draw = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2), W = Math.round(cv.clientWidth * dpr), H = Math.round(cv.clientHeight * dpr); if (!W || !H) return;
    if (cv.width !== W || cv.height !== H) { cv.width = fx.width = W; cv.height = fx.height = H; if (bg) { bg.width = W; bg.height = H; } }
    const Hd = pose(), yaw = st.base + 2 * Math.PI * ease(st.tw, 0.04, 0.96), a = Math.cos(yaw), b = Math.sin(yaw), mid = st.tw < 1; st.cut = mid ? 1.75 - 5.3 * ease(st.tw, 0.10, 0.90) : -99;
    gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix3fv(uR, false, [a, 0, -b, 0, 1, 0, b, 0, a]); gl.uniform3fv(uc, CAM); gl.uniform2f(uf, FY * H / W, FY); gl.uniform1f(uT, st.now % 600); gl.uniform3f(uZ, st.cut, mid ? st.old : st.fit, st.fit); gl.uniform4f(uW, st.wind, clamp(st.lag, -1.1, 1.1), st.dome, 0);
    const on = (mid ? [st.old, st.fit] : [st.fit]).filter((n) => n && fit(n)), F = fit(st.fit), part = (q, from, to) => gl.drawElements(gl.TRIANGLES, to - from, gl.UNSIGNED_SHORT, from * 2);
    HIM.ao = F ? F.body : null; gl.disable(gl.BLEND); gl.uniform1f(uX, 0); gl.uniform4fv(uB, out); use(HIM); part(HIM, 0, d.o * 3);
    on.forEach((n) => { riders(n); gl.uniform1f(uX, n); gl.uniform4fv(uB, gear); use(WARD[n]); part(WARD[n], 0, WARD[n].o); });
    gl.enable(gl.BLEND); gl.uniform1f(uX, 0); gl.uniform4fv(uB, out); use(HIM); part(HIM, d.o * 3, d.t * 3);
    on.forEach((n) => { if (WARD[n].t === WARD[n].o) return; gl.enable(gl.CULL_FACE); gl.uniform1f(uX, n); gl.uniform4fv(uB, gear); use(WARD[n]); part(WARD[n], WARD[n].o, WARD[n].t); gl.disable(gl.CULL_FACE); });
    extras(Hd, yaw); more(Hd, yaw); air(yaw); party(Hd, yaw); };

  const api = { calm: false, auto: true, st, go, draw, make: fit,
    /* change clothes: a turn on the spot while a ring of light runs down him. The same outfit again replays its act */
    wear(n) { if (!kitOut) return st.fit; if (st.tw < 1) { st.want = n; return n; } st.want = null; fit(n); if (n === st.fit) { if (n && st.mood !== 'act') { st.show = true; go('look', 3.2); } return n; }
      st.old = st.fit; st.fit = n; st.tw = api.calm ? 1 : 0; st.show = !api.calm; st.due = false; if (api.calm) st.old = n; go('look', 3.2); if (api.onwear) api.onwear(n); return n; },
    frame(dt) { dt = Math.min(dt, 0.05); st.dt = dt; st.sand = (st.sand || 0) + dt * (0.05 + 0.9 * st.wind); step(dt); if (!api.mute) draw(); },
    /* a tap: wake or startle him if he is busy, otherwise he swats the finger away; x,y run -1..1 */
    tap(x, y) {
      if (st.tw < 1) return;
      st.face = 1.2; st.spd = 0; st.ptr = null;
      if (st.mats) ['a', 'c'].forEach((q, i) => { const g = st.grip[q]; if (g && P[q + 'y'] > -3.6 && !(g === CRISP && !st.crisp)) { const M = st.mats[g].map((r) => r.slice()), s = i ? -1 : 1; st.falling.push({ i: g, M, o: ap(M, [0.4, 0, 0.3]), t: 0, w: 2.6 * s, v: [0.35 * s, 1.9, 0.7] }); } st.grip[q] = 0; });
      if (st.mood === 'look' || st.mood === 'swat' || (st.mood === 'startle' && st.t > 1.75)) { st.swat = { s: x < 0 ? -1 : 1, y: clamp(CAM[1] + y * HALF, -1.6, -0.35) }; go('swat', 9); }
      else if (st.mood !== 'startle') go('startle', 9); },
    grab() { st.held = true; st.spd = 0; }, move(dx) { st.base += dx; st.spd = dx; st.drag = st.now; }, drop() { st.held = false; st.drag = st.now; },
    look(x, y) { st.ptr = x === null ? null : [x, y]; } };
  return api;
}

/* ปรับโครงหน้า: ตัวเลขยิ่งมาก หน้ายิ่งเรียว (0 = หน้าเดิม) */
const FACE = { jaw: 0.11, chin: 0.10, corner: 0.035, lift: 0.04 };
function sculpt(body) {
  const ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const bend = (x, y, z) => { const lo = ss(-0.46, -1.08, y), ch = ss(-0.95, -1.34, y), nk = ss(-1.22, -1.52, y) * ss(0.42, 0.10, z), cn = Math.exp(-Math.pow((y + 0.98) / 0.24, 2)) * ss(0.30, 0.58, Math.abs(x)), k = (1 - FACE.jaw * lo - FACE.chin * ch * ss(0.05, 0.40, z) - FACE.corner * cn), q = 1 - (1 - k) * (1 - nk * 0.75);
    return [x * q, y + FACE.lift * ch * ss(0.05, 0.40, z), z - 0.03 * ch * ss(0.2, 0.6, z)]; };
  const HEAD = { 1: 1, 30: 1, 11: 1 }, p = body.p, n = body.n, E = 0.004;
  for (let i = 0; i < body.count; i++) { if (!HEAD[body.b[i * 4]]) continue; const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2]; if (y > -0.40) continue;
    const a = bend(x, y, z), X = bend(x + E, y, z), Y = bend(x, y + E, z), Z = bend(x, y, z + E), u = X.map((q, j) => (q - a[j]) / E), v = Y.map((q, j) => (q - a[j]) / E), w = Z.map((q, j) => (q - a[j]) / E);
    const cr = (g, h) => [g[1] * h[2] - g[2] * h[1], g[2] * h[0] - g[0] * h[2], g[0] * h[1] - g[1] * h[0]], A = cr(v, w), B = cr(w, u), C = cr(u, v), N = [0, 1, 2].map((j) => A[j] * n[i * 4] + B[j] * n[i * 4 + 1] + C[j] * n[i * 4 + 2]), l = Math.hypot(...N) || 1;
    for (let j = 0; j < 3; j++) { p[i * 3 + j] = a[j]; n[i * 4 + j] = Math.round(N[j] / l * 127); } } }

/* Connects the figure to the page: loading, animation loop, tap / drag / keyboard, wardrobe buttons. */
(function () {
  const cv = document.getElementById('buddy'), fx = document.getElementById('buddy-fx'), poster = document.getElementById('buddy-poster');
  if (!cv || !fx || !window.BUDDY_MODEL) return;
  let him = null;
  try { him = startBuddy(cv, fx, window.BUDDY_MODEL, document.getElementById('buddy-bg'), window.BUDDY_OUTFITS); } catch (e) { console.warn(e); }
  window.BUDDY_MODEL = null;
  if (!him) return; // no WebGL: the still picture stays

  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  let raf = 0, last = 0, seen = false, from = null, lastX = 0, moved = false, still = 0;
  const show = (live) => { cv.style.opacity = live ? 1 : 0; poster.style.opacity = live ? 0 : 1; };
  const tick = (now) => { raf = 0; if (!him || !seen) return; him.frame(last ? (now - last) / 1000 : 0.016); last = now; if (!him.calm) raf = requestAnimationFrame(tick); };
  const wake = () => { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } };
  const spot = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2]; };
  const poke = (x, y) => {
    if (him.calm) { // reduced motion: still pictures, one mood per tap
      const stills = [['look', 3], ['noodle', 2], ['coffee', 1.5], ['snack', 1.6], ['phone', 4], ['news', 2], ['read', 3], ['music', 3], ['sleep', 3]];
      still = (still + 1) % stills.length; him.go(stills[still][0], 99); him.st.t = stills[still][1]; him.frame(0.016); return;
    }
    him.tap(x, y); wake(); };

  him.calm = calm.matches;
  calm.addEventListener('change', () => { if (him) { him.calm = calm.matches; wake(); } });
  new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; if (seen) wake(); }).observe(cv);
  new ResizeObserver(() => { if (him) him.draw(); }).observe(cv);
  cv.addEventListener('webglcontextlost', () => { him = null; show(false); });

  cv.addEventListener('pointerdown', (e) => { if (!him) return; from = [e.clientX, e.clientY]; lastX = e.clientX; moved = false; him.look(null); try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
  cv.addEventListener('pointermove', (e) => {
    if (!him) return;
    if (!from) { if (e.pointerType === 'mouse') him.look(...spot(e)); return; }
    if (!moved && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 7) { moved = true; him.grab(); }
    if (moved) { him.move((e.clientX - lastX) * 0.018); if (him.calm) him.draw(); }
    lastX = e.clientX; });
  cv.addEventListener('pointerup', (e) => { if (!him || !from) return; from = null; if (moved) him.drop(); else poke(...spot(e)); });
  cv.addEventListener('pointercancel', () => { if (!him) return; from = null; him.drop(); });
  cv.addEventListener('pointerleave', () => { if (him && !from) him.look(null); });
  cv.addEventListener('keydown', (e) => {
    if (!him) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); poke(0.2, 0.3); }
    const k = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
    if (k) { e.preventDefault(); him.move(k * 0.3); him.st.spd = 0; if (him.calm) him.draw(); } });

  /* ปุ่มเปลี่ยนชุด: ก่อนมีคนกด เขาจะเปลี่ยนเองไปเรื่อย ๆ */
  const row = document.getElementById('wardrobe'), btns = row ? [...row.querySelectorAll('button[data-fit]')] : [];
  const mark = (n) => btns.forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.fit === n)));
  him.onwear = mark;
  btns.forEach((b) => b.addEventListener('click', () => { if (!him) return; him.auto = false; him.st.face = 1.2; him.st.spd = 0; him.look(null); mark(him.wear(+b.dataset.fit)); if (him.calm) him.frame(0.016); else wake(); }));
  if (row && window.BUDDY_OUTFITS) row.hidden = false;

  him.frame(0.016);
  show(true);
  /* sew the outfits one at a time while the page is idle, so changing never stutters */
  const later = window.requestIdleCallback || ((f) => setTimeout(f, 300));
  let nx = 1; const sew = () => { if (him && nx < 4) { him.make(nx++); later(sew); } }; if (window.BUDDY_OUTFITS) setTimeout(() => later(sew), 400);
})();
