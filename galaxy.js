/* ===================================================
   Galaxy - Animated Starfield Background
   Ported from React + OGL to raw WebGL for LSOP
   Renders behind all UI as a premium cosmic backdrop
   =================================================== */

(function initGalaxy() {
  'use strict';

  // --- Configuration (Lamprell maritime palette) ---
  var CFG = {
    focal: [0.5, 0.5],
    rotation: [1.0, 0.0],
    starSpeed: 0.3,
    density: 1.2,
    hueShift: 200,
    speed: 0.6,
    glowIntensity: 0.4,
    saturation: 0.2,
    mouseRepulsion: true,
    repulsionStrength: 1.2,
    twinkleIntensity: 0.4,
    rotationSpeed: 0.03,
    autoCenterRepulsion: 0,
    transparent: true
  };

  // Skip on mobile / touch
  var isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  if (isTouch) return;

  // --- DOM Setup ---
  var container = document.createElement('div');
  container.className = 'galaxy-bg';
  document.body.insertBefore(container, document.body.firstChild);

  var canvas = document.createElement('canvas');
  container.appendChild(canvas);

  var gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: false })
    || canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false });
  if (!gl) { console.warn('Galaxy: WebGL not available'); return; }

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  // --- Shaders (array.join for reliable newlines) ---
  var VERT = [
    'attribute vec2 position;',
    'attribute vec2 uv;',
    'varying vec2 vUv;',
    'void main(){',
    '  vUv=uv;',
    '  gl_Position=vec4(position,0,1);',
    '}'
  ].join('\n');

  var FRAG = [
    'precision highp float;',
    '',
    'uniform float uTime;',
    'uniform vec3 uResolution;',
    'uniform vec2 uFocal;',
    'uniform vec2 uRotation;',
    'uniform float uStarSpeed;',
    'uniform float uDensity;',
    'uniform float uHueShift;',
    'uniform float uSpeed;',
    'uniform vec2 uMouse;',
    'uniform float uGlowIntensity;',
    'uniform float uSaturation;',
    'uniform bool uMouseRepulsion;',
    'uniform float uTwinkleIntensity;',
    'uniform float uRotationSpeed;',
    'uniform float uRepulsionStrength;',
    'uniform float uMouseActiveFactor;',
    'uniform float uAutoCenterRepulsion;',
    'uniform bool uTransparent;',
    '',
    'varying vec2 vUv;',
    '',
    '#define NUM_LAYER 4.0',
    '#define STAR_COLOR_CUTOFF 0.2',
    '#define MAT45 mat2(0.7071,-0.7071,0.7071,0.7071)',
    '#define PERIOD 3.0',
    '',
    'float Hash21(vec2 p){',
    '  p=fract(p*vec2(123.34,456.21));',
    '  p+=dot(p,p+45.32);',
    '  return fract(p.x*p.y);',
    '}',
    '',
    'float tri(float x){return abs(fract(x)*2.0-1.0);}',
    '',
    'float tris(float x){',
    '  float t=fract(x);',
    '  return 1.0-smoothstep(0.0,1.0,abs(2.0*t-1.0));',
    '}',
    '',
    'float trisn(float x){',
    '  float t=fract(x);',
    '  return 2.0*(1.0-smoothstep(0.0,1.0,abs(2.0*t-1.0)))-1.0;',
    '}',
    '',
    'vec3 hsv2rgb(vec3 c){',
    '  vec4 K=vec4(1.0,2.0/3.0,1.0/3.0,3.0);',
    '  vec3 p=abs(fract(c.xxx+K.xyz)*6.0-K.www);',
    '  return c.z*mix(K.xxx,clamp(p-K.xxx,0.0,1.0),c.y);',
    '}',
    '',
    'float Star(vec2 uv,float flare){',
    '  float d=length(uv);',
    '  float m=(0.05*uGlowIntensity)/d;',
    '  float rays=smoothstep(0.0,1.0,1.0-abs(uv.x*uv.y*1000.0));',
    '  m+=rays*flare*uGlowIntensity;',
    '  uv*=MAT45;',
    '  rays=smoothstep(0.0,1.0,1.0-abs(uv.x*uv.y*1000.0));',
    '  m+=rays*0.3*flare*uGlowIntensity;',
    '  m*=smoothstep(1.0,0.2,d);',
    '  return m;',
    '}',
    '',
    'vec3 StarLayer(vec2 uv){',
    '  vec3 col=vec3(0.0);',
    '  vec2 gv=fract(uv)-0.5;',
    '  vec2 id=floor(uv);',
    '  for(int y=-1;y<=1;y++){',
    '    for(int x=-1;x<=1;x++){',
    '      vec2 offset=vec2(float(x),float(y));',
    '      vec2 si=id+offset;',
    '      float seed=Hash21(si);',
    '      float size=fract(seed*345.32);',
    '      float glossLocal=tri(uStarSpeed/(PERIOD*seed+1.0));',
    '      float flareSize=smoothstep(0.9,1.0,size)*glossLocal;',
    '      float red=smoothstep(STAR_COLOR_CUTOFF,1.0,Hash21(si+1.0))+STAR_COLOR_CUTOFF;',
    '      float blu=smoothstep(STAR_COLOR_CUTOFF,1.0,Hash21(si+3.0))+STAR_COLOR_CUTOFF;',
    '      float grn=min(red,blu)*seed;',
    '      vec3 base=vec3(red,grn,blu);',
    '      float hue=atan(base.g-base.r,base.b-base.r)/(2.0*3.14159)+0.5;',
    '      hue=fract(hue+uHueShift/360.0);',
    '      float sat=length(base-vec3(dot(base,vec3(0.299,0.587,0.114))))*uSaturation;',
    '      float val=max(max(base.r,base.g),base.b);',
    '      base=hsv2rgb(vec3(hue,sat,val));',
    '      vec2 pad=vec2(tris(seed*34.0+uTime*uSpeed/10.0),tris(seed*38.0+uTime*uSpeed/30.0))-0.5;',
    '      float star=Star(gv-offset-pad,flareSize);',
    '      float twinkle=trisn(uTime*uSpeed+seed*6.2831)*0.5+1.0;',
    '      twinkle=mix(1.0,twinkle,uTwinkleIntensity);',
    '      star*=twinkle;',
    '      col+=star*size*base;',
    '    }',
    '  }',
    '  return col;',
    '}',
    '',
    'void main(){',
    '  vec2 focalPx=uFocal*uResolution.xy;',
    '  vec2 uv=(vUv*uResolution.xy-focalPx)/uResolution.y;',
    '  vec2 mouseNorm=uMouse-vec2(0.5);',
    '  if(uAutoCenterRepulsion>0.0){',
    '    vec2 centerUV=vec2(0.0,0.0);',
    '    float centerDist=length(uv-centerUV);',
    '    vec2 repulsion=normalize(uv-centerUV)*(uAutoCenterRepulsion/(centerDist+0.1));',
    '    uv+=repulsion*0.05;',
    '  }else if(uMouseRepulsion){',
    '    vec2 mousePosUV=(uMouse*uResolution.xy-focalPx)/uResolution.y;',
    '    float mouseDist=length(uv-mousePosUV);',
    '    vec2 repulsion=normalize(uv-mousePosUV)*(uRepulsionStrength/(mouseDist+0.1));',
    '    uv+=repulsion*0.05*uMouseActiveFactor;',
    '  }else{',
    '    vec2 mouseOffset=mouseNorm*0.1*uMouseActiveFactor;',
    '    uv+=mouseOffset;',
    '  }',
    '  float autoRotAngle=uTime*uRotationSpeed;',
    '  mat2 autoRot=mat2(cos(autoRotAngle),-sin(autoRotAngle),sin(autoRotAngle),cos(autoRotAngle));',
    '  uv=autoRot*uv;',
    '  uv=mat2(uRotation.x,-uRotation.y,uRotation.y,uRotation.x)*uv;',
    '  vec3 col=vec3(0.0);',
    '  for(float i=0.0;i<1.0;i+=1.0/NUM_LAYER){',
    '    float depth=fract(i+uStarSpeed*uSpeed);',
    '    float scale=mix(20.0*uDensity,0.5*uDensity,depth);',
    '    float fade=depth*smoothstep(1.0,0.9,depth);',
    '    col+=StarLayer(uv*scale+i*453.32)*fade;',
    '  }',
    '  if(uTransparent){',
    '    float alpha=length(col);',
    '    alpha=smoothstep(0.0,0.3,alpha);',
    '    alpha=min(alpha,1.0);',
    '    gl_FragColor=vec4(col,alpha);',
    '  }else{',
    '    gl_FragColor=vec4(col,1.0);',
    '  }',
    '}'
  ].join('\n');

  // --- Compile Shader ---
  function compileShader(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.error('Galaxy shader error:', gl.getShaderInfoLog(s));
      gl.deleteShader(s);
      return null;
    }
    return s;
  }

  var vs = compileShader(gl.VERTEX_SHADER, VERT);
  var fs = compileShader(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return;

  var program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error('Galaxy link error:', gl.getProgramInfoLog(program));
    return;
  }
  gl.useProgram(program);

  // --- Fullscreen Triangle Geometry ---
  // Oversized triangle covers entire viewport
  var posData = new Float32Array([-1, -1, 3, -1, -1, 3]);
  var uvData = new Float32Array([0, 0, 2, 0, 0, 2]);

  var posBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
  gl.bufferData(gl.ARRAY_BUFFER, posData, gl.STATIC_DRAW);
  var posLoc = gl.getAttribLocation(program, 'position');
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

  var uvBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
  gl.bufferData(gl.ARRAY_BUFFER, uvData, gl.STATIC_DRAW);
  var uvLoc = gl.getAttribLocation(program, 'uv');
  gl.enableVertexAttribArray(uvLoc);
  gl.vertexAttribPointer(uvLoc, 2, gl.FLOAT, false, 0, 0);

  // --- Uniforms ---
  var uLocs = {};
  var uniformNames = [
    'uTime', 'uResolution', 'uFocal', 'uRotation', 'uStarSpeed',
    'uDensity', 'uHueShift', 'uSpeed', 'uMouse', 'uGlowIntensity',
    'uSaturation', 'uMouseRepulsion', 'uTwinkleIntensity',
    'uRotationSpeed', 'uRepulsionStrength', 'uMouseActiveFactor',
    'uAutoCenterRepulsion', 'uTransparent'
  ];
  uniformNames.forEach(function (n) { uLocs[n] = gl.getUniformLocation(program, n); });

  // Set static uniforms
  gl.uniform2fv(uLocs.uFocal, new Float32Array(CFG.focal));
  gl.uniform2fv(uLocs.uRotation, new Float32Array(CFG.rotation));
  gl.uniform1f(uLocs.uDensity, CFG.density);
  gl.uniform1f(uLocs.uHueShift, CFG.hueShift);
  gl.uniform1f(uLocs.uSpeed, CFG.speed);
  gl.uniform1f(uLocs.uGlowIntensity, CFG.glowIntensity);
  gl.uniform1f(uLocs.uSaturation, CFG.saturation);
  gl.uniform1i(uLocs.uMouseRepulsion, CFG.mouseRepulsion ? 1 : 0);
  gl.uniform1f(uLocs.uTwinkleIntensity, CFG.twinkleIntensity);
  gl.uniform1f(uLocs.uRotationSpeed, CFG.rotationSpeed);
  gl.uniform1f(uLocs.uRepulsionStrength, CFG.repulsionStrength);
  gl.uniform1f(uLocs.uAutoCenterRepulsion, CFG.autoCenterRepulsion);
  gl.uniform1i(uLocs.uTransparent, CFG.transparent ? 1 : 0);

  // --- Mouse State ---
  var targetMouse = { x: 0.5, y: 0.5 };
  var smoothMouse = { x: 0.5, y: 0.5 };
  var targetActive = 0.0;
  var smoothActive = 0.0;

  // --- Resize ---
  function resize() {
    var w = container.offsetWidth || window.innerWidth;
    var h = container.offsetHeight || window.innerHeight;
    canvas.width = w;
    canvas.height = h;
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    gl.viewport(0, 0, w, h);
    gl.useProgram(program);
    gl.uniform3f(uLocs.uResolution, w, h, w / h);
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  // --- Animation ---
  var raf = null;
  var visible = true;

  function animate(t) {
    if (!visible) { raf = null; return; }
    raf = requestAnimationFrame(animate);

    var sec = t * 0.001;
    gl.useProgram(program);
    gl.uniform1f(uLocs.uTime, sec);
    gl.uniform1f(uLocs.uStarSpeed, (sec * CFG.starSpeed) / 10.0);

    // Smooth mouse lerp
    var lf = 0.05;
    smoothMouse.x += (targetMouse.x - smoothMouse.x) * lf;
    smoothMouse.y += (targetMouse.y - smoothMouse.y) * lf;
    smoothActive += (targetActive - smoothActive) * lf;

    gl.uniform2f(uLocs.uMouse, smoothMouse.x, smoothMouse.y);
    gl.uniform1f(uLocs.uMouseActiveFactor, smoothActive);

    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function startLoop() {
    if (!raf && visible) raf = requestAnimationFrame(animate);
  }

  // --- Pointer Events ---
  document.addEventListener('mousemove', function (e) {
    targetMouse.x = e.clientX / Math.max(1, window.innerWidth);
    targetMouse.y = 1.0 - e.clientY / Math.max(1, window.innerHeight);
    targetActive = 1.0;
  }, { passive: true });

  document.addEventListener('mouseleave', function () {
    targetActive = 0.0;
  }, { passive: true });

  // --- Visibility (pause when tab hidden) ---
  document.addEventListener('visibilitychange', function () {
    visible = !document.hidden;
    if (visible) startLoop();
  });

  // --- Theme Awareness ---
  function updateThemeVisibility() {
    var theme = document.documentElement.getAttribute('data-theme');
    container.style.opacity = theme === 'light' ? '0' : '1';
  }
  updateThemeVisibility();
  var obs = new MutationObserver(function (mutations) {
    mutations.forEach(function (m) {
      if (m.attributeName === 'data-theme') updateThemeVisibility();
    });
  });
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  // Start
  startLoop();
  console.log('%c%s', 'color:#B19EEF;font-weight:bold;', 'Galaxy background initialized');
})();
