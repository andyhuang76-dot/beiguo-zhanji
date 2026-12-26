'use strict';
/* 標題頁動態：把同一張主視覺用 WebGL 做局部變形（呼吸、頭髮、公文、鋼尺反光、夕陽），上面再疊飛過的公文和光塵。
   不支援 WebGL 或玩家開了「減少動態效果」就維持原本的靜態圖。 */
(() => {
  const T = $('ttl'), IW = 1451, IH = 816; if (calm) return;
  const cv = document.createElement('canvas'), ov = document.createElement('canvas'); cv.className = ov.className = 'tcv'; cv.setAttribute('aria-hidden', 'true'); ov.setAttribute('aria-hidden', 'true');
  const gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' }); if (!gl) return;
  const VS = 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;v.y=1.-v.y;gl_Position=vec4(a,0.,1.);}';
  const FS = `precision highp float;varying vec2 v;uniform sampler2D I;uniform vec4 R;uniform vec2 C;uniform float t;
  float b(vec2 p,vec2 c,vec2 r){vec2 q=(p-c)/r;return exp(-dot(q,q)*1.4);}
  vec2 spin(vec2 p,vec2 c,float r,float a){vec2 q=p-c;return (vec2(q.x*cos(a)-q.y*sin(a),q.x*sin(a)+q.y*cos(a))-q)*b(p,c,vec2(r));}
  void main(){
    vec2 p=R.xy+v*R.zw,d=vec2(0.);
    float fu=b(p,vec2(610.,440.),vec2(170.,330.)),ch=b(p,vec2(335.,350.),vec2(115.,200.)),li=b(p,vec2(835.,340.),vec2(75.,200.)),zh=b(p,vec2(1060.,420.),vec2(130.,250.)),nu=b(p,vec2(1270.,400.),vec2(85.,250.));
    float up=1.-smoothstep(560.,760.,p.y);
    float dep=fu+.55*(ch*(1.-fu)+li*(1.-fu))+.7*zh+.6*nu+.55*smoothstep(520.,814.,p.y)*(1.-fu);
    d+=C*dep;
    d+=fu*up*vec2(5.*sin(t*1.7),4.5*sin(t*3.4));
    d+=ch*(1.-fu)*up*vec2(3.*sin(t*1.3+1.),2.5*sin(t*2.6+1.));
    d+=li*(1.-fu)*up*vec2(-3.*sin(t*1.5+2.),3.*sin(t*3.+2.));
    d+=zh*up*vec2(3.*sin(t*1.9+.6),4.*sin(t*3.8+.6));
    d+=nu*up*vec2(2.*sin(t*1.1+3.),2.5*sin(t*2.2+3.));
    float h=b(p,vec2(550.,165.),vec2(78.,52.));d+=h*vec2(6.*sin(t*6.+p.y*.05),3.*sin(t*5.+p.x*.06))*(1.-smoothstep(150.,232.,p.y));
    h=b(p,vec2(1270.,285.),vec2(56.,50.));d+=h*vec2(3.5*sin(t*4.+p.y*.05),0.)*smoothstep(240.,310.,p.y);
    h=b(p,vec2(567.,410.),vec2(38.,62.));d+=h*vec2(3.*sin(t*3.4+.8),0.);
    vec2 A=vec2(72.,388.),B=vec2(470.,515.),ab=B-A;float s=clamp(dot(p-A,ab)/dot(ab,ab),0.,1.),ds=length(p-A-ab*s),rl=exp(-ds*ds/5200.);
    d+=rl*(1.-s)*vec2(2.,8.)*sin(t*1.7+.5);
    d+=spin(p,vec2(105.,655.),85.,.13*sin(t*1.7))+spin(p,vec2(925.,715.),66.,.14*sin(t*2.1+1.))+spin(p,vec2(1145.,668.),64.,.16*sin(t*2.4+2.))+spin(p,vec2(381.,669.),48.,.14*sin(t*1.9+3.))+spin(p,vec2(1405.,710.),85.,.1*sin(t*1.5+5.));
    d+=vec2(0.,4.*sin(t*1.8))*b(p,vec2(105.,655.),vec2(75.));
    float st=b(p,vec2(1432.,380.),vec2(42.,46.));d+=st*vec2(5.*sin(p.y*.085+t*4.),4.*sin(p.x*.09-t*4.6))*smoothstep(1385.,1415.,p.x);
    vec3 c=texture2D(I,clamp((p-d)/vec2(${IW}.,${IH}.),.001,.999)).rgb;
    float warm=smoothstep(.12,.5,c.r-c.b);
    float ray=.5+.5*sin((p.x+p.y*.75)*.011-t*.35);ray*=.5+.5*sin((p.x+p.y*.75)*.0043+t*.21);
    c+=warm*vec3(.26,.13,.03)*(ray-.22)*(1.+.25*sin(t*.9));
    c+=vec3(.10,.055,.015)*ray*smoothstep(300.,1100.,p.x)*(1.-smoothstep(420.,814.,p.y));
    float g=fract(t*.17)*2.6-.5,lum=dot(c,vec3(.33)),sat=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));
    c+=vec3(.55,.58,.6)*exp(-pow((s-g)*11.,2.))*smoothstep(38.,24.,ds)*smoothstep(.42,.62,lum)*(1.-smoothstep(.1,.22,sat))*step(.001,s)*step(s,.93);
    gl_FragColor=vec4(c,1.);
  }`;
  const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
  let U; const im = new Image(), ox = ov.getContext('2d');
  const init = () => {
    const P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw Error('link'); gl.useProgram(P);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(P, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    U = { R: gl.getUniformLocation(P, 'R'), C: gl.getUniformLocation(P, 'C'), t: gl.getUniformLocation(P, 't') };
  };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const sheet = (o, first) => Object.assign(o, { x: first ? rnd(-.1, 1) : -.15, y: Math.random() < .5 ? rnd(.0, .13) : rnd(.62, .92), z: rnd(.5, 1.1), v: rnd(.07, .15), a: rnd(0, 6), b: rnd(0, 6), va: rnd(.8, 1.8), vb: rnd(1.2, 2.6), w: rnd(.02, .06) });
  const PAP = Array.from({ length: 9 }, () => sheet({}, true)), MOTE = Array.from({ length: 34 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(.7, 2.1), p: rnd(0, 6), v: rnd(.006, .022) }));
  let cw = 0, chh = 0, dpr = 1, last = 0, t = 0, mx = 0, my = 0, sx = 0, sy = 0, dead = false;
  const fit = () => { const w = T.clientWidth, h = T.clientHeight, k = Math.min(devicePixelRatio || 1, 1.6); if (w === cw && h === chh && k === dpr) return; cw = w; chh = h; dpr = k; for (const c of [cv, ov]) { c.width = Math.round(w * k); c.height = Math.round(h * k); } gl.viewport(0, 0, cv.width, cv.height); };
  function paper(q) { // 一張翻飛的公文：兩個角度各自縮放，看起來就像在翻面
    const s = Math.min(cw, chh) * .062 * q.z, f = Math.cos(q.a), back = f < 0; ox.save(); ox.translate(q.x * cw, (q.y + Math.sin(q.b) * q.w) * chh); ox.rotate(Math.sin(q.b * .7) * .7 + .3); ox.transform(1, Math.sin(q.a) * .35, 0, Math.max(.12, Math.abs(f)), 0, 0);
    ox.beginPath(); ox.moveTo(-s * .7, -s); ox.quadraticCurveTo(0, -s * (1 + .16 * Math.sin(q.b)), s * .7, -s); ox.lineTo(s * .7, s); ox.quadraticCurveTo(0, s * (1 + .16 * Math.sin(q.b)), -s * .7, s); ox.closePath(); { const g = ox.createLinearGradient(-s, -s, s, s); g.addColorStop(0, back ? '#8f8b90' : '#cfc8c2'); g.addColorStop(.55, back ? '#c3b6a8' : '#f1ebe0'); g.addColorStop(1, back ? '#d8b48a' : '#ffe2b8'); ox.fillStyle = g; } ox.fill(); ox.strokeStyle = '#1b2029'; ox.lineWidth = Math.max(1, s * .035); ox.stroke();
    if (back) { ox.fillStyle = 'rgba(40,46,58,.13)'; for (let i = 0; i < 6; i++) ox.fillRect(-s * .5, -s * .5 + i * s * .2, s, s * .045); }
    if (!back) { ox.fillStyle = 'rgba(40,46,58,.55)'; ox.fillRect(-s * .5, -s * .78, s * .6, s * .1); for (let i = 0; i < 6; i++) ox.fillRect(-s * .5, -s * .5 + i * s * .2, s * (i % 3 === 2 ? .6 : 1), s * .045); if (q.z > .95) { ox.strokeStyle = '#c8402f'; ox.lineWidth = s * .05; ox.strokeRect(s * .05, s * .5, s * .45, s * .3); } } ox.restore();
  }
  function frame(now) {
    if (dead) return; requestAnimationFrame(frame); if (T.hidden || document.hidden || !$('vid').hidden || !$('story').hidden) { last = 0; return; } if (last && now - last < 21) return;
    const dt = last ? Math.min(.06, (now - last) / 1000) : .016; last = now; t += dt; fit(); if (!cw) return; sx += (mx - sx) * Math.min(1, dt * 4); sy += (my - sy) * Math.min(1, dt * 4);
    // 取景：照原本的裁切位置，再加一點鏡頭推移。直式手機看得窄，就慢慢左右帶過每個人
    const z = 1.045 + .012 * Math.sin(t * .23), k = Math.max(cw / IW, chh / IH) * z, w = cw / k, h = chh / k, tall = w < IW * .55, base = cw <= 820 ? .5 : .5, pan = tall ? .53 + .33 * Math.sin(t * .15 - .48) : base + .25 * Math.sin(t * .17);
    gl.uniform4f(U.R, (IW - w) * Math.max(0, Math.min(1, pan)), (IH - h) * (.5 + .3 * Math.sin(t * .19) ), w, h); gl.uniform2f(U.C, -sx * 12 + 5 * Math.sin(t * .31), -sy * 7); gl.uniform1f(U.t, t % 1000); gl.drawArrays(gl.TRIANGLES, 0, 3);
    ox.setTransform(dpr, 0, 0, dpr, 0, 0); ox.clearRect(0, 0, cw, chh); ox.fillStyle = '#ffd79a';
    for (const m of MOTE) { m.x += m.v * dt; m.y -= m.v * .5 * dt; if (m.x > 1.02) m.x = -.02; if (m.y < -.02) m.y = 1.02; ox.globalAlpha = (.25 + .35 * Math.sin(t * 1.3 + m.p)) * Math.min(1, .3 + m.x); if (ox.globalAlpha > 0) { ox.beginPath(); ox.arc(m.x * cw, m.y * chh, m.r, 0, 7); ox.fill(); } }
    ox.globalAlpha = 1; const n = cw < 600 ? 6 : 9; for (let i = 0; i < n; i++) { const q = PAP[i]; q.x += q.v * q.z * dt * (cw < 600 ? 1.5 : 1); q.y += .004 * dt; q.a += q.va * dt; q.b += q.vb * dt; if (q.x > 1.15) sheet(q); paper(q); }
    if (!T.classList.contains('live')) T.classList.add('live');
  }
  im.onload = () => { try { init(); } catch (e) { return; } T.prepend(cv, ov); T.addEventListener('pointermove', e => { mx = e.clientX / cw * 2 - 1; my = e.clientY / chh * 2 - 1; }); requestAnimationFrame(frame); };
  cv.addEventListener('webglcontextlost', () => { dead = true; cv.remove(); ov.remove(); T.classList.remove('live'); }); // 顯示晶片被系統收走時退回靜態圖
  im.src = 'img/title3.jpg';
})();
