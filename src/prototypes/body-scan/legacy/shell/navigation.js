
const stage = document.querySelector('.stage');
const samples = [...document.querySelectorAll('.sample')];
const sky = document.querySelector('.sky');
const toggle = document.querySelector('#refraction');
const status = document.querySelector('#status');
const skyContext = sky.getContext('2d');


const parameterIds = ['edge-width','chroma','palette-shift','saturation','diffusion','halo','halo-size','frost'];
// 雾紫 / 银白 / 钢蓝：色彩只沿弧边展开，保持黑色内部。
const originalColors = ['#C5BED0','#A69BB8','#92869F','#746B80','#746B80','#746B80'];
const initialColors = [
  originalColors,
  ['#D8DDDD','#D8DDDD','#CDD3D3','#B5BEBF','#919FA2','#919FA2'],
  ['#B2C7D0','#B2C7D0','#A0BAC7','#729AAF','#658698','#526C7E']
];
let selectedFrame = 0;
const frameSettings = samples.map((sample,index) => ({
  ...Object.fromEntries(parameterIds.map(id => [id, Number(document.getElementById(id).value)])),
  'edge-width': 3,
  chroma: 100,
  saturation: 150,
  diffusion: 24,
  halo: 45,
  'halo-size': 15,
  frost: 20,
  colors: [...initialColors[index]],
  refraction: toggle.checked
}));
const recommendedSettings = frameSettings.map(settings => ({...settings, colors:[...settings.colors]}));
const vertex = `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`;
const fragment = `
precision mediump float;
uniform sampler2D sky;
uniform vec2 size, skySize, origin;
uniform float density, refraction, edgeWidth, chroma;
uniform vec3 paletteA, paletteB, paletteC;
uniform float phase, variant, paletteShift, saturation, diffusion, frost;
uniform vec3 c0, c1, c2, c3, c4, c5;
vec3 spectral(float hue) {
  return clamp(abs(mod(hue * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
}

vec3 sharedSpectrum(float t) {
  float position = clamp(t, 0.0, 1.0) * 5.0;
  vec3 color = mix(c0, c1, smoothstep(0.0, 1.0, position));
  color = mix(color, c2, smoothstep(1.0, 2.0, position));
  color = mix(color, c3, smoothstep(2.0, 3.0, position));
  color = mix(color, c4, smoothstep(3.0, 4.0, position));
  return mix(color, c5, smoothstep(4.0, 5.0, position));
}
vec3 rotateHue(vec3 color, float angle) {
  vec3 axis = normalize(vec3(1.0));
  return clamp(color * cos(angle) + cross(axis, color) * sin(angle)
    + axis * dot(axis, color) * (1.0 - cos(angle)), 0.0, 1.0);
}
void main() {
  vec2 pixelCoord = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y);
  vec2 point = pixelCoord / density;
  float radius = size.y / (2.0 * density);
  // Capsule axis projection and exponential edge/rim falloff from liquid-glass-js.
  float axisX = clamp(point.x, radius, size.x / density - radius);
  vec2 normalDir = point - vec2(axisX, radius);
  float normalLength = length(normalDir);
  vec2 shapeNormal = normalLength > 0.0 ? normalDir / normalLength : vec2(0.0, 1.0);
  float distance = radius - normalLength;
  float depth = max(distance, 0.0);
  float edge = exp(-depth * 0.13);
  float rim = exp(-depth * 0.75);
  vec2 offset = shapeNormal * (13.0 * edge + 9.0 * rim) * density * refraction;
  vec2 uv = (origin + pixelCoord + offset) / skySize;
  vec2 blur = vec2(1.5 * density) / skySize;
  vec3 color = texture2D(sky, uv).rgb * 0.50;
  color += texture2D(sky, uv + vec2(blur.x, 0.0)).rgb * 0.125;
  color += texture2D(sky, uv - vec2(blur.x, 0.0)).rgb * 0.125;
  color += texture2D(sky, uv + vec2(0.0, blur.y)).rgb * 0.125;
  color += texture2D(sky, uv - vec2(0.0, blur.y)).rgb * 0.125;
  float lit = pow(max(dot(shapeNormal, normalize(vec2(-0.8, -1.0))), 0.0), 4.0);
  float reflected = pow(max(dot(shapeNormal, normalize(vec2(0.75, 1.0))), 0.0), 5.0);
  color += vec3(0.014 + edge * (0.045 + 0.20 * lit + 0.12 * reflected)
    + rim * (0.16 + 0.31 * lit + 0.22 * reflected));
  // Interference colors follow depth within the rim, not the panel's fill.
  float angular = 0.5 + 0.5 * shapeNormal.x;
  float band = exp(-pow((depth - edgeWidth * 0.44) / (edgeWidth * 0.40), 2.0));
  float bandPosition = clamp(depth / edgeWidth, 0.0, 1.0);
  // Overlapping windows on one continuous warm-to-cool spectrum.
  float spectrumPosition = bandPosition * 0.60 + variant * 0.20;
  vec3 spectrum = rotateHue(sharedSpectrum(spectrumPosition), paletteShift);
  float luminance = dot(spectrum, vec3(0.2126, 0.7152, 0.0722));
  spectrum = clamp(mix(vec3(luminance), spectrum, saturation), 0.0, 1.0);
  float scatteredLight = exp(-depth / (edgeWidth * mix(0.45, 3.8, diffusion)));
  color += spectrum * scatteredLight * chroma * mix(0.03, 0.33, diffusion);
  color += spectrum * band * chroma * (0.38 + 0.65 * reflected + 0.22 * lit);
  // Narrow crown highlight and inner occlusion give the rim a slight raised profile.
  float crown = exp(-pow((depth - 0.65) / 0.48, 2.0));
  float innerShadow = exp(-pow((depth - 2.7) / 0.9, 2.0));
  // No dark occlusion ring at the glass edge.
  color += vec3(crown * (0.10 + 0.22 * lit + 0.09 * reflected));
  float softEdge = 1.0 - smoothstep(0.0, 1.5, depth);
  color = mix(color, max(color, spectrum * 0.64 + vec3(0.16)), softEdge);
  float grain = fract(sin(dot(floor(pixelCoord / density), vec2(12.9898, 78.233))) * 437.5) - 0.5;
  color += vec3(grain * frost * (0.025 + 0.08 * scatteredLight));
  // CSS clips the capsule once. Keep outer glass pixels opaque and luminous;
  // a second alpha cut here would create a dark seam against the halo.
  gl_FragColor = vec4(color, 1.0);
}
`;

function createRenderer(sample, index) {
const lens = sample.querySelector('.lens');
const gl = lens.getContext('webgl', {alpha:false, antialias:true});
function compile(type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
  return shader;
}


  if (!gl) throw Error('WebGL unavailable');
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl.VERTEX_SHADER, vertex));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragment));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'position');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const mode of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, mode, gl.CLAMP_TO_EDGE);
  for (const mode of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, mode, gl.LINEAR);
  const uniforms = Object.fromEntries(['size','skySize','origin','density','refraction','edgeWidth','chroma','paletteA','paletteB','paletteC','phase','variant','paletteShift','saturation','diffusion','frost','c0','c1','c2','c3','c4','c5'].map(name => [name, gl.getUniformLocation(program, name)]));
  const palettes = [
    ['#FA362B', '#FFD52A', '#24CE69'],
    ['#B9D93D', '#25C687', '#16A8D8'],
    ['#1275FF', '#453CF5', '#AE32EA']
  ];
  function rgb(hex) {
    return [1,3,5].map(start => parseInt(hex.slice(start, start+2), 16) / 255);
  }
  return (density) => {
    const settings = frameSettings[index];
    lens.width = Math.round(sample.clientWidth * density);
    lens.height = Math.round(sample.clientHeight * density);
    gl.viewport(0, 0, lens.width, lens.height);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sky);
    gl.uniform2f(uniforms.size, lens.width, lens.height);
    gl.uniform2f(uniforms.skySize, sky.width, sky.height);
    gl.uniform2f(uniforms.origin, (sample.getBoundingClientRect().left - sky.getBoundingClientRect().left) * density, (sample.getBoundingClientRect().top - sky.getBoundingClientRect().top) * density);
    gl.uniform1f(uniforms.density, density);
    gl.uniform1f(uniforms.refraction, settings.refraction ? 1 : 0);
    gl.uniform1f(uniforms.edgeWidth, settings['edge-width']);
    gl.uniform1f(uniforms.chroma, settings['chroma'] / 100);
    gl.uniform1f(uniforms.variant, index);
    gl.uniform1f(uniforms.paletteShift, settings['palette-shift'] * Math.PI / 180);
    ['paletteA', 'paletteB', 'paletteC'].forEach((name, colorIndex) => {
      gl.uniform3fv(uniforms[name], rgb(palettes[index][colorIndex]));
    });
    gl.uniform1f(uniforms.phase, [0.02, 0.08, -0.04][index]);
    for (let i = 0; i < 6; i++) {
      gl.uniform3fv(uniforms['c'+i], rgb(settings.colors[i]));
    }
    gl.uniform1f(uniforms.saturation, settings['saturation'] / 100);
    gl.uniform1f(uniforms.diffusion, settings['diffusion'] / 100);
    gl.uniform1f(uniforms.frost, settings['frost'] / 100);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
}
let renderers = [];
try {
  renderers = samples.filter(sample => !sample.closest(".entry-arc")).map(createRenderer);
} catch (error) {
  console.warn(error);
  toggle.checked = false;
  toggle.disabled = true;
  status.textContent = '当前浏览器使用基础玻璃，色散需要 WebGL';
  document.getElementById('edge-width').disabled = true;
  document.getElementById('chroma').disabled = true;
  document.getElementById('palette-shift').disabled = true;
}

const STAR_BLACK = '#050607';
let starSeed = 7193;
function starRandom() {
  starSeed = (Math.imul(starSeed, 1664525) + 1013904223) >>> 0;
  return starSeed / 4294967296;
}

const stars = Array.from({length: 1250}, () => {
  const angle = starRandom() * Math.PI * 2;
  const radius = Math.sqrt(starRandom()) * 1.25;
  const depth = .15 + starRandom() * 1.65;
  return {angle, radius, depth, initialDepth: depth, light: .14 + starRandom() * .6, size: .32 + starRandom() * .72};
});
const reducedSkyMotion = matchMedia('(prefers-reduced-motion: reduce)');
let skyMode = 'dynamic';
let skyFrame = 0;
let starPrevious = 0;
let rotation = 0;
let bodyTime = 0;
const skyMoves = () => ['dynamic','tunnel','body-breathing'].includes(skyMode) && !reducedSkyMotion.matches;

function draw() {
  const width = stage.clientWidth;
  const height = stage.clientHeight;
  if (!width || !height) return;
  const density = Math.min(devicePixelRatio || 1, 2);
  const pixelWidth = Math.round(width * density);
  const pixelHeight = Math.round(height * density);
  if (sky.width !== pixelWidth) sky.width = pixelWidth;
  if (sky.height !== pixelHeight) sky.height = pixelHeight;

  skyContext.fillStyle = skyMode === 'pure-black' ? '#000' : stage.querySelector('.home.active') ? (stage.style.getPropertyValue("--workbench-sky") || STAR_BLACK) : STAR_BLACK;
  skyContext.fillRect(0, 0, pixelWidth, pixelHeight);
  if (skyMode !== 'black' && skyMode !== 'pure-black') {
    const tunnel = skyMode === 'tunnel';
    const body = skyMode === 'body-breathing';
    const moving = skyMoves();
    const now = performance.now();
    const delta = moving && starPrevious ? Math.min(.04, (now - starPrevious) / 1000) : 0;
    starPrevious = moving ? now : 0;
    if (body) bodyTime += delta;
    else if (!tunnel) rotation += delta * .17;
    const span = Math.hypot(width, height) * (tunnel ? .46 : .63);
    skyContext.save();
    skyContext.scale(density, density);
    skyContext.fillStyle = '#e9eef3';
    skyContext.strokeStyle = '#dceaf8';
    for (const star of stars) {
      if (moving && !body) {
        star.depth += delta * (tunnel ? .068 : -.22);
        if (star.depth > 1.8) star.depth = .16;
        if (star.depth < .16) star.depth = 1.8;
      }
      const depth = moving && !body ? star.depth : star.initialDepth;
      const angle = tunnel ? star.angle : star.angle + (moving && !body ? rotation : 0) + .42 / depth;
      const pulse = body && moving ? Math.sin(bodyTime * Math.PI * 2 / 5.5 + star.initialDepth * .55) : 0;
      const distance = star.radius * span / depth * (1 + pulse * .011);
      const driftX = body && moving ? 8 * Math.sin(bodyTime * .12 + star.angle * 3) : 0;
      const driftY = body && moving ? 9 * Math.sin(bodyTime * .10 + star.angle * 5) : 0;
      const x = width * .5 + Math.cos(angle) * distance + driftX;
      const y = height * .5 + Math.sin(angle) * distance + driftY;
      if (x < 0 || x > width || y < 0 || y > height) continue;
      if (tunnel && moving && depth < 1.55) {
        const tail = Math.min(5, distance * .021 / depth);
        skyContext.globalAlpha = star.light * .20;
        skyContext.lineWidth = .5 + star.size * .35;
        skyContext.beginPath();
        skyContext.moveTo(x + Math.cos(angle) * tail, y + Math.sin(angle) * tail);
        skyContext.lineTo(x, y);
        skyContext.stroke();
      }
      skyContext.globalAlpha = star.light * Math.min(1, (1.8 - depth) * 3 + .15) * (1 + pulse * .12);
      skyContext.beginPath();
      skyContext.arc(x, y, Math.min(1.65, star.size / Math.sqrt(depth)), 0, Math.PI * 2);
      skyContext.fill();
    }
    skyContext.restore();
  }
  if (document.querySelector('.home.active')) {
    renderers.forEach(render => render(density));
    updateHalos();
  }
}

function animateSky() {
  skyFrame = 0;
  if (!skyMoves() || document.hidden) return;
  draw();
  skyFrame = requestAnimationFrame(animateSky);
}

function setSkyMode(mode) {
  if (skyFrame) cancelAnimationFrame(skyFrame);
  skyFrame = 0;
  starPrevious = 0;
  if (mode !== skyMode && (mode === 'tunnel' || skyMode === 'tunnel')) {
    stars.forEach(star => { star.depth = star.initialDepth; });
  }
  skyMode = mode;
  stage.dataset.sky = mode;
  draw();
  if (skyMoves() && !document.hidden) {
    skyFrame = requestAnimationFrame(animateSky);
  }
}

document.addEventListener('visibilitychange', () => setSkyMode(skyMode));
reducedSkyMotion.addEventListener('change', () => setSkyMode(skyMode));

samples.forEach(button => {
  button.addEventListener('click', () => {
    samples.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
  });
});


function updateHalos() {
  samples.forEach((sample,index) => {
    const settings = frameSettings[index];
    const alpha = settings.halo / 100;
    const saturation = settings.saturation / 100;
    const shift = settings['palette-shift'] * Math.PI / 180;
    function haloColor(hex) {
      const rgb = [1,3,5].map(start => parseInt(hex.slice(start,start+2),16)/255);
      const axis = 1 / Math.sqrt(3);
      const dot = rgb.reduce((a,b) => a+b,0) * axis;
      const cross = [(rgb[2]-rgb[1])*axis,(rgb[0]-rgb[2])*axis,(rgb[1]-rgb[0])*axis];
      const rotated = rgb.map((c,i) => Math.min(1,Math.max(0,c*Math.cos(shift)+cross[i]*Math.sin(shift)+axis*dot*(1-Math.cos(shift)))));
      const luminance = rotated[0]*.2126+rotated[1]*.7152+rotated[2]*.0722;
      const values = rotated.map(c => Math.round(Math.min(1,Math.max(0,luminance+(c-luminance)*saturation))*255));
      return 'rgba('+values.join(',')+','+alpha+')';
    }
    sample.style.setProperty('--halo-radius', settings['halo-size']+'px');
    sample.style.setProperty('--halo-left',haloColor(settings.colors[index]));
    sample.style.setProperty('--halo-right',haloColor(settings.colors[index+3]));
    sample.querySelector('span').style.setProperty('--text-glow',haloColor(settings.colors[index+2]));
  });
}
function updateLabels() {
  const outputIds = {'edge-width':'width-value',chroma:'chroma-value','palette-shift':'palette-value'};
  parameterIds.forEach(id => {
    const unit = id === 'palette-shift' ? '°' : ['edge-width','halo-size'].includes(id) ? 'px' : '%';
    document.getElementById(outputIds[id] || id+'-value').value = document.getElementById(id).value + unit;
  });
}
function loadFrame() {
  const settings = frameSettings[selectedFrame];
  const names = ['外缘细光', '主要色带', '内缘过渡', '向内散光'];
  for (let i=0;i<6;i++) {
    const label = document.getElementById('color-'+i).parentElement;
    const offset = i - selectedFrame;
    label.hidden = offset < 0 || offset > 3;
    if (!label.hidden) label.firstChild.textContent = names[offset];
  }
  parameterIds.forEach(id => { document.getElementById(id).value = settings[id]; });
  settings.colors.forEach((color,i) => { document.getElementById('color-'+i).value = color; });
  toggle.checked = settings.refraction;
  updateLabels();
  draw();
}
function saveFrame() {
  frameSettings[selectedFrame] = {
    ...Object.fromEntries(parameterIds.map(id => [id,Number(document.getElementById(id).value)])),
    colors: Array.from({length:6},(_,i) => document.getElementById('color-'+i).value),
    refraction: toggle.checked
  };
  updateLabels();
  draw();
}
parameterIds.forEach(id => document.getElementById(id).addEventListener('input',saveFrame));
for (let i=0;i<6;i++) document.getElementById('color-'+i).addEventListener('input',saveFrame);
toggle.addEventListener('change',saveFrame);
document.getElementById('target-frame').addEventListener('change',event => {
  selectedFrame = Number(event.target.value);
  loadFrame();
});
document.getElementById('reset-colors').addEventListener('click',() => {
  frameSettings[selectedFrame] = {...recommendedSettings[selectedFrame], colors:[...initialColors[selectedFrame]]};
  loadFrame();
});
new ResizeObserver(draw).observe(stage);
loadFrame();
document.fonts.load('18px KeHei').then(fonts => {
  if (!fonts.length) status.textContent = '刻黑体未加载，使用系统字体';
}).catch(() => { status.textContent = '刻黑体未加载，使用系统字体'; });

const introVideo=document.getElementById("designer-intro");
const loginScreen=introVideo.closest(".login");
let current='login', user={nickname:'',color:'lilac'},typeTimer,editing=false;
const introKey='nylos-entry-intro-seen-v1';
let introSeen=false;
try{introSeen=localStorage.getItem(introKey)==='1'}catch{}
try{user=JSON.parse(localStorage.getItem('nylos-glow-profile'))||user}catch{}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function show(name){
 if(name!=='login'){introVideo.pause();introScore.pause();showWelcomeStill();}
 current=name;window.syncAppNav?.(name);document.querySelectorAll('.screen').forEach(el=>{const active=el.dataset.screen===name;el.classList.toggle('active',active);el.inert=!active});if(name==='profile')document.querySelector('#nickname').value=user.nickname;
 if(name!=='feature')setSkyMode(name==='home'?'static':'dynamic');
}
function avatarMarkup(){return '<span class="glass-avatar '+user.color+'"><i class="head"></i><i class="shoulders"></i></span>'}
function syncAvatar(){document.querySelector('#profile-avatar').innerHTML=avatarMarkup();document.querySelector('.account').innerHTML=avatarMarkup();document.querySelectorAll('.choice').forEach(el=>el.setAttribute('aria-pressed',el.dataset.color===user.color));}
syncAvatar();
const introWordmarkAt=8.62;
const introMottoAt=9.18;
const introVisualEnd=10.56;
document.getElementById('intro-original-still').decode?.().catch(()=>{});
const introScore=document.getElementById('intro-score');
const introStart=document.getElementById('intro-start');
let introAttempt=0;
function beginAudibleIntro(){
 const attempt=++introAttempt;
 introStart.hidden=true;
 introScore.currentTime=0;
 introScore.play().then(()=>{
   if(attempt!==introAttempt || current!=='login')return;
   introVideo.play().catch(error=>{
     if(attempt===introAttempt && error.name!=='AbortError')showWelcomeStill();
   });
 }).catch(error=>{
   if(attempt!==introAttempt || current!=='login' || error.name==='AbortError')return;
   if(error.name==='NotAllowedError'){introStart.hidden=false;return;}
   showWelcomeStill();
 });
}
introStart.onclick=beginAudibleIntro;
function showWelcomeStill(){
 introAttempt++;
 introStart.hidden=true;
 introScore.pause();
 introVideo.hidden=true;
 loginScreen.classList.remove('intro-playing','intro-settled','intro-title','intro-subtitle','intro-awaiting');
}
function revealLogin(){
 if(current!=='login')return;
 introStart.hidden=true;
 introVideo.hidden=false;
 loginScreen.classList.remove('intro-playing');
 loginScreen.classList.add('intro-settled','intro-title','intro-subtitle');
}
function updateIntroText(){
 if(current!=='login' || !Number.isFinite(introVideo.duration) || introVideo.hidden)return;
 if(loginScreen.classList.contains('intro-settled'))return;
 const time=introVideo.currentTime;
 if(!introScore.paused && Math.abs(introScore.currentTime-introVideo.currentTime)>.16)introScore.currentTime=introVideo.currentTime;
 loginScreen.classList.toggle('intro-title',time>=introWordmarkAt);
 loginScreen.classList.toggle('intro-subtitle',time>=introMottoAt);
 if(time>=introVisualEnd)revealLogin();
}
introVideo.addEventListener('timeupdate',updateIntroText);
function watchIntroFrame(){
 updateIntroText();
 if(!introVideo.paused && !introVideo.ended)introVideo.requestVideoFrameCallback(watchIntroFrame);
}
if(typeof introVideo.requestVideoFrameCallback==='function'){
 introVideo.addEventListener('play',()=>introVideo.requestVideoFrameCallback(watchIntroFrame));
}
introVideo.addEventListener('ended',revealLogin);
introVideo.addEventListener('error',showWelcomeStill);
introVideo.addEventListener('playing',()=>{
 if(current==='login'){
   introVideo.hidden=false;
   loginScreen.classList.add('intro-playing');
   loginScreen.classList.remove('intro-awaiting');
   if(Math.abs(introScore.currentTime-introVideo.currentTime)>.08)introScore.currentTime=introVideo.currentTime;
   updateIntroText();
 }else introVideo.pause();
});
introVideo.addEventListener('click',()=>{
 if(!Number.isFinite(introVideo.duration))return;
 introVideo.pause();
 introScore.pause();
 introVideo.currentTime=introVisualEnd;
 introVideo.addEventListener('seeked',revealLogin,{once:true});
});
function welcomeArrival(){
 if(reduced || (introSeen && !window.NylosSession?.isReplaying()))return;
 showWelcomeStill();
 introVideo.currentTime=0;
 introVideo.muted=true;
 loginScreen.classList.add('intro-awaiting');
 beginAudibleIntro();
}
// In the local prototype only, a saved profile simulates a restored sign-in.
if (typeof user.nickname === 'string' && user.nickname.trim()) {
 if(!introSeen)markIntroSeen();
 finishOpening();
} else {
 show('login');
 welcomeArrival();
}
document.querySelector('#apple').onclick=()=>{if(user.nickname)enterAfterLogin();else{editing=false;show('profile')}};
document.querySelectorAll('[data-back]').forEach(el=>el.onclick=()=>{if(editing){editing=false;openUtilityScreen('account')}else show(el.dataset.back)});
document.querySelectorAll('.choice').forEach(el=>el.onclick=()=>{user.color=el.dataset.color;syncAvatar()});
document.querySelector('.profile').onsubmit=e=>{e.preventDefault();const name=document.querySelector('#nickname').value.trim();if(!name){document.querySelector('#nickname').setCustomValidity('请填写昵称');document.querySelector('#nickname').reportValidity();return}user.nickname=name;try{localStorage.setItem('nylos-glow-profile',JSON.stringify(user))}catch{}if(editing){editing=false;syncAvatar();openUtilityScreen('account')}else enterAfterLogin()};
document.querySelector('#nickname').oninput=e=>e.target.setCustomValidity('');
function markIntroSeen(){
 introSeen=true;
 try{localStorage.setItem(introKey,'1')}catch{}
}
function enterAfterLogin(){
 if(introSeen && !window.NylosSession?.isReplaying()){
   finishOpening();
 }else if(window.NylosSession)window.NylosSession.enter();
 else startOpening();
}
function startOpening(){
 clearTimeout(typeTimer);
 const line=document.querySelector('.opening .line');
 const copy=line.parentElement.getAttribute('aria-label');
 const button=document.querySelector('#skip');
 let index=0;
 line.textContent='';
 button.hidden=true;
 show('opening');
 function type(){
   if(current!=='opening')return;
   line.textContent=copy.slice(0,++index);
   if(index<copy.length){
     const pause=copy[index-1]==='，'?420:225;
     typeTimer=setTimeout(type,pause);
   }else typeTimer=setTimeout(()=>{if(current==='opening')button.hidden=false;},300);
 }
 if(reduced){line.textContent=copy;button.hidden=false;}
 else typeTimer=setTimeout(type,320);
}
function finishOpening(){
 clearTimeout(typeTimer);
 document.querySelector('.greeting').textContent='Hello, '+user.nickname;
 syncAvatar();
 show('home');
}
document.querySelector('#skip').onclick=()=>{markIntroSeen();finishOpening()};
document.querySelector('.account').onclick=()=>openUtilityScreen('account');
document.querySelector('.replay').onclick=()=>{window.NylosSession?.replayCheckin();window.suspendFeatures?.();editing=false;clearTimeout(typeTimer);show('login');welcomeArrival()};
// Keep profile entry usable when the iOS keyboard occupies the lower viewport.
function syncMobileKeyboard(){
 const vp=window.visualViewport;
 document.body.classList.toggle('keyboard-open',!!vp && window.innerHeight-vp.height>140);
}
window.visualViewport?.addEventListener('resize',syncMobileKeyboard);
document.querySelector('#nickname').addEventListener('focus',()=>{syncMobileKeyboard();setTimeout(()=>document.querySelector('#nickname').scrollIntoView({block:'nearest',behavior:'smooth'}),250)});
document.querySelector('#nickname').addEventListener('blur',()=>document.body.classList.remove('keyboard-open'));

const utility = document.querySelector('#utility');
const utilityContent = utility.querySelector('.utility-content');
const utilityDialog = utility.querySelector('dialog');
const utilityTitle = utility.querySelector('h1');
const utilityBack = utility.querySelector('.utility-back');
let language = '简体中文';
try { if (localStorage.getItem('nylos-demo-language') === 'English') language = 'English'; } catch {}

const accountRows = [
  ['profile','头像与昵称'], ['identity','我的账户'], ['subscription','订阅'],
  ['language','语言'], ['terms','用户协议'], ['privacy','隐私政策'],
  ['logout','退出登录'], ['delete','注销账号']
];
const accountDetails = {
  identity: ['我的账户', '登录方式', '通过 Apple 登录'],
  subscription: ['订阅', '当前方案', '免费版'],
  terms: ['用户协议', '协议页面', '正式版本在这里展示适用的用户协议。'],
  privacy: ['隐私政策', '隐私说明', '正式版本在这里展示适用的隐私政策。']
};

function utilityPage(title, body, goBack) {
  utilityTitle.textContent = title;
  utilityContent.innerHTML = body;
  utilityBack.onclick = goBack;
  utilityContent.scrollTop = 0;
  show('utility');
}
function confirmAccountAction(action) {
  const deleting = action === 'delete';
  utilityDialog.querySelector('h2').textContent = deleting ? '注销账号？' : '退出登录？';
  utilityDialog.querySelector('p').textContent = deleting
    ? '正式提交前会先验证身份，并说明注销对账号、记录和订阅的影响。当前为流程预览。'
    : '退出后会回到欢迎页。再次登录可继续使用。';
  const confirm = utilityDialog.querySelector('[data-confirm]');
  confirm.textContent = deleting ? '确认注销' : '退出登录';
  confirm.onclick = () => {
    utilityDialog.close();
    if (deleting) {
      utilityContent.querySelector('[role=status]').textContent = '已完成注销流程预览';
      return;
    }
    try { localStorage.removeItem('nylos-glow-profile'); } catch {}
    user = {nickname:'',color:'lilac'};
    window.suspendFeatures?.();
    editing = false;
    clearTimeout(typeTimer);
    syncAvatar();
    show('login');
    welcomeArrival();
  };
  utilityDialog.showModal();
}
function renderAccount(view = 'account') {
  if (view === 'account') {
    const rows = accountRows.map(([id,title]) =>
      `<button type="button" data-account="${id}"${id==='delete'?' class="utility-danger"':''}><span>${title}</span><small>${id==='language'?language+' ':''}<svg class="ui-sign ui-sign-next" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></small></button>`);
    utilityPage('我的', `<div class="utility-profile">${avatarMarkup()}<strong data-display-name></strong></div>
      <div class="utility-list">${rows.slice(0,6).join('')}</div>
      <div class="utility-list">${rows.slice(6).join('')}</div><p class="utility-note" role="status"></p>`, finishOpening);
    utilityContent.querySelector('[data-display-name]').textContent = user.nickname || '我的资料';
    utilityContent.querySelectorAll('[data-account]').forEach(button => button.onclick = () => {
      const next = button.dataset.account;
      if (next === 'profile') { editing = true; show('profile'); }
      else if (next === 'logout' || next === 'delete') confirmAccountAction(next);
      else renderAccount(next);
    });
    return;
  }
  if (view === 'language') {
    utilityPage('语言', `<div class="utility-list">${['简体中文','English'].map(name =>
      `<button type="button" data-language="${name}" aria-pressed="${language===name}"><span>${name}</span><small>${language===name?'✓':''}</small></button>`).join('')}</div>
      <p class="utility-note">演示会记住选择，正式版本切换后应用对应语言。</p>`, () => renderAccount());
    utilityContent.querySelectorAll('[data-language]').forEach(button => button.onclick = () => {
      language = button.dataset.language;
      try { localStorage.setItem('nylos-demo-language',language); } catch {}
      renderAccount('language');
    });
    return;
  }
  const [title, heading, copy] = accountDetails[view];
  const extra = view === 'subscription' ? '<p class="utility-note">正式版本在这里查看订阅详情和管理续订。</p>' :
    view === 'identity' ? '<p class="utility-note">正式版本在这里显示当前登录账号及账户资料。</p>' : '';
  utilityPage(title, `<div class="utility-detail"><h2>${heading}</h2><p>${copy}</p></div>${extra}`, () => renderAccount());
}

const states = {
  startup: ['启动与登录','正在恢复登录…','暂时无法连接。','重试','已恢复登录',''],
  chat: ['聊天回复','正在回复…','回复中断了。','重试','我在听，我们可以慢慢说。','今天有点累。'],
  speech: ['语音转写','正在转成文字…','没听清，可以再试一次。','返回输入','今天有点累。','想说的话先记在这里'],
  body: ['身体记录','正在保存…','暂时没保存成功，内容还在。','重试','已保存身体记录','肩颈 · 有一点紧'],
  radio: ['自然声音电台','正在接收录音…','这个电台暂时无法播放。','重试播放','正在播放','瓦卡努伊的轻浪']
};
const emptyStates = [
  ['我的对话','还没有对话记录','开始对话','talk'],
  ['搜索对话','没找到相关对话','清空搜索','history'],
  ['身体记录','还没有身体感受记录','开始身体扫描','body'],
  ['练习记录','还没有练习记录','去工具包','toolkit']
];
function renderStateGallery() {
  const cards = Object.entries(states).map(([id,[title,loading,error,action,success,draft]]) =>
    `<section class="utility-detail state-card" data-state="${id}"><h2>${title}</h2>${draft?`<p class="state-draft">${draft}</p>`:''}
      <div class="state-switch"><button data-preview="loading">加载中</button><button data-preview="error">出错</button></div>
      <div class="state-result" role="status"></div></section>`).join('');
  utilityPage('空状态、加载与错误', `<div class="state-gallery">${emptyStates.map(([title,text,action,route]) =>
    `<section class="utility-detail"><h2>${title}</h2><p>${text}</p><button class="utility-pill" data-state-route="${route}">${action}</button></section>`).join('')}${cards}</div>`, finishOpening);
  utilityContent.querySelectorAll('[data-state-route]').forEach(button => button.onclick = () => routeApp(button.dataset.stateRoute,{resetSearch:button.dataset.stateRoute==='history'}));
  utilityContent.querySelectorAll('.state-card').forEach(card => {
    const [,loading,error,action,success] = states[card.dataset.state];
    const result = card.querySelector('.state-result');
    let timer;
    function render(state) {
      clearTimeout(timer);
      card.querySelectorAll('[data-preview]').forEach(button => button.setAttribute('aria-pressed',button.dataset.preview===state));
      if (state === 'loading') result.innerHTML = `<p><i class="state-dot"></i>${loading}</p>`;
      else if (state === 'error') {
        result.innerHTML = `<p>${error}</p><button class="utility-pill">${action}</button>`;
        result.querySelector('button').onclick = () => {
          if (card.dataset.state === 'speech') { routeApp('talk',{draft:states.speech[5]}); return; }
          render('loading');
          timer = setTimeout(() => { if (result.isConnected) result.textContent = success; }, 850);
        };
      }
    }
    card.querySelectorAll('[data-preview]').forEach(button => button.onclick = () => render(button.dataset.preview));
    render('loading');
  });
}

function openUtilityScreen(route) {
  if (route === 'account') renderAccount();
  else if (route === 'states') renderStateGallery();
  else return false;
  return true;
}

const featureCache=new Map();
let entryTimer=0;let activeFrame=null,activeRoute='home',bodyReturn='calm',bodyReturnPayload={},lastChatRoute='history';
const moduleMap={'practice-records':'manual',history:'chat',talk:'chat',task:'chat',manual:'manual',support:'manual',reference:'manual',report:'manual',coach:'manual',preferences:'preferences',toolkit:'toolkit',records:'toolkit',gratitude:'toolkit',sentence:'toolkit',emotion:'toolkit',joy:'toolkit',night:'toolkit','expression-packs':'toolkit','action-record':'toolkit',calm:'legacy-flow',breath:'legacy-flow',practice:'legacy-flow','breath-science':'legacy-flow',sound:'sound',body:'body-flow'};
const routeNav=route=>['practice-records','manual','preferences','support','reference','report','coach'].includes(route)?'我的手册':['toolkit','records','gratitude','sentence','emotion','joy','night','expression-packs','action-record'].includes(route)?'工具包':['history','talk','task'].includes(route)?'我的对话':'此刻';
window.syncAppNav=name=>{document.querySelector('.app-nav').hidden=!['home','feature'].includes(name);if(name==='home')setAppNav('此刻')};
function setAppNav(name,immersive=false){document.querySelectorAll('.app-nav [data-nav]').forEach(b=>{if(b.dataset.nav===name)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});document.querySelector('.app-nav').hidden=immersive||!['home','feature'].includes(current);}
window.suspendFeatures=()=>{clearTimeout(entryTimer);featureCache.forEach(frame=>frame.contentWindow?.postMessage({type:'nylos-suspend'},'*'))};
function routeApp(route,payload={}){
 clearTimeout(entryTimer);
 if(route==='end-session'){window.NylosSession?.checkout();return;}
 if(route==='return-body'){route=bodyReturn;payload={...bodyReturnPayload,...(payload.bodyRecord?{bodyRecord:payload.bodyRecord}:{})};}
 if(route==='home'||moduleMap[route]) window.NylosSession?.checkpoint(route,payload);
 if(route==='body'){bodyReturnPayload=payload.fromChat?{chatId:payload.chatId,draft:payload.draft}:{};bodyReturn=['talk','task','history'].includes(activeRoute)?lastChatRoute:moduleMap[activeRoute]==='toolkit'?'toolkit':'calm';}
 if(['talk','task'].includes(route))lastChatRoute=route;
 if(activeFrame)activeFrame.contentWindow?.postMessage({type:'nylos-suspend'},'*');
 if(route==='home'){samples.forEach(button=>button.setAttribute('aria-pressed','false'));featureCache.forEach(f=>{f.hidden=true;f.inert=true});activeFrame=null;activeRoute='home';show('home');setAppNav('此刻');draw();return;}
 const module=moduleMap[route];if(!module)return;
 activeRoute=route;
 const section=routeNav(route);
 const pureBlack=section==='我的手册'||section==='工具包'||['talk','task'].includes(route);
 setSkyMode(route==='calm'?'dynamic':route==='practice'?'tunnel':['breath','breath-science'].includes(route)?'pure-black':pureBlack?'black':'static');
 show('feature');
 featureCache.forEach(f=>{f.hidden=true;f.inert=true});
 let frame=featureCache.get(module);
 payload={...payload,nickname:user.nickname};
 if(!frame){frame=document.createElement('iframe');frame.className='feature-frame';frame.title=({chat:'我的对话',manual:'我的手册',preferences:'交流偏好与个人模式',toolkit:'工具包',sound:'自然声音电台','body-flow':'身体觉察','legacy-flow':'先缓一缓'})[module];frame.setAttribute('allow',module==='body-flow'?'autoplay *':'autoplay');frame.srcdoc=portableFeature(module,route);featureCache.set(module,frame);document.querySelector('#feature-host').append(frame);frame.onload=()=>{if(module==='body-flow') window.frameElement.mountScan(frame,payload);if(frame===activeFrame)frame.contentWindow.postMessage({type:'nylos-navigate',route:activeRoute,payload},'*')};}
 else frame.contentWindow?.postMessage({type:'nylos-navigate',route,payload},'*');
 frame.hidden=false;frame.inert=false;activeFrame=frame;
 setAppNav(routeNav(route),['talk','task','body','breath','practice','breath-science','sound'].includes(route));
}
const entryRoutes = ['talk','calm','task'];
samples.forEach((button,index) => button.addEventListener('click', () => {
 if(current!=='home')return;
 clearTimeout(entryTimer);
 entryTimer=setTimeout(() => {
  if(current==='home')routeApp(entryRoutes[index]);
 },200);
}));
document.querySelectorAll('.app-nav [data-nav]').forEach(button=>button.onclick=()=>routeApp({'此刻':'home','我的对话':'history','我的手册':'manual','工具包':'toolkit'}[button.dataset.nav]));
window.addEventListener('message',event=>{
 if(!activeFrame||event.source!==activeFrame.contentWindow)return;
 if(event.data?.type==='nylos-practice-reminder'&&moduleMap[activeRoute]==='toolkit')updatePracticeReminder(event.data);
 if(event.data?.type==='nylos-completed' && ['legacy-flow','body-flow'].includes(moduleMap[activeRoute])) window.NylosSession?.complete();
 if(event.data?.type==='nylos-route'){if(activeRoute==='body' && event.data.route==='practice-records' && event.data.payload?.completed) window.NylosSession?.complete();routeApp(event.data.route,event.data.payload);}
 if(event.data?.type==='nylos-feature-state'){
  if(moduleMap[activeRoute]==='legacy-flow'&&['dynamic','static','tunnel','pure-black'].includes(event.data.sky))setSkyMode(event.data.sky);
  if(activeRoute==='body'&&['static','body-breathing'].includes(event.data.sky))setSkyMode(event.data.sky);
  if(moduleMap[activeRoute]==='chat')setSkyMode(event.data.immersive?'black':'static');
  if(event.data.chatId)lastChatRoute='history';
  setAppNav(({home:'此刻',history:'我的对话',manual:'我的手册',toolkit:'工具包'})[event.data.nav]||routeNav(activeRoute),event.data.immersive);
 }
 if(event.data==='start-self')routeApp('talk');if(event.data==='start-task')routeApp('task');
 if(event.data==='home')routeApp('home');if(event.data==='manual')routeApp('manual');
});
window.syncAppNav(current);
// Review-only deep links don't change normal first-login behavior.
const fullFeatureDemo = true;
const bodyScanReview = new URLSearchParams(location.search).get('preview')!=='home';
const reviewRoute=fullFeatureDemo ? (bodyScanReview?'body':'home') : 'home';
if(reviewRoute){user.nickname=user.nickname||'Dean';syncAvatar();if(!openUtilityScreen(reviewRoute)) {if(reviewRoute==='home'){document.querySelector('.greeting').textContent='Hello, '+user.nickname;routeApp('home')}else if(['login','profile','opening'].includes(reviewRoute)){show(reviewRoute);if(reviewRoute==='opening')startOpening()}else routeApp(reviewRoute);}}

const practiceReminderKey = 'nylos-glow-practice-reminders-v1';
let practiceReminders = {};
try { practiceReminders = JSON.parse(localStorage.getItem(practiceReminderKey)) || {}; } catch {}
const practiceAlerts = [];
const practiceReminderBar = document.createElement('aside');
practiceReminderBar.className = 'practice-reminder-bar';
practiceReminderBar.hidden = true;
practiceReminderBar.innerHTML = '<p role="status"></p><div><button type="button" data-remind-open>现在记录</button><button type="button" data-remind-close>关闭</button></div>';
stage.append(practiceReminderBar);

function savePracticeReminders() {
  try { localStorage.setItem(practiceReminderKey,JSON.stringify(practiceReminders)); } catch {}
}

function showPracticeAlert() {
  const alert = practiceAlerts[0];
  practiceReminderBar.hidden = !alert;
  practiceReminderBar.querySelector('p').textContent = alert?.message || '';
}

function advancePracticeAlert(open) {
  const alert = practiceAlerts.shift();
  showPracticeAlert();
  if (open && alert) routeApp(alert.route);
}

practiceReminderBar.querySelector('[data-remind-open]').onclick = () => advancePracticeAlert(true);
practiceReminderBar.querySelector('[data-remind-close]').onclick = () => advancePracticeAlert(false);

function checkPracticeReminders() {
  const now = Date.now();
  const emotion = practiceReminders.emotion;
  const gratitude = practiceReminders.gratitude;
  if (emotion?.due && now >= emotion.due && !emotion.fired) {
    emotion.fired = true;
    savePracticeReminders();
    practiceAlerts.push({route:'emotion',message:'时间到了，可以回来记下刚才的感受。'});
    showPracticeAlert();
  }
  if (!gratitude?.enabled || !/^\d\d:\d\d$/.test(gratitude.time)) return;
  const today = new Date(now);
  const day = today.toDateString();
  if (gratitude.lastDay === day) return;
  const [hours,minutes] = gratitude.time.split(':').map(Number);
  const due = today.setHours(hours,minutes,0,0);
  if (now < due || due < gratitude.configuredAt) return;
  gratitude.lastDay = day;
  savePracticeReminders();
  practiceAlerts.push({route:'gratitude',message:gratitude.message || '留一点时间给自己，记下今天的感受'});
  showPracticeAlert();
}

function updatePracticeReminder({kind,settings}) {
  if (!settings || typeof settings !== 'object') return;
  if (kind==='emotion' && Number.isFinite(settings.due) && settings.due>=0) {
    if (practiceReminders.emotion?.due !== settings.due) practiceReminders.emotion={due:settings.due,fired:false};
  } else if (kind==='gratitude' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(settings.time)) {
    const old = practiceReminders.gratitude;
    const enabled = settings.enabled===true;
    const message = typeof settings.message==='string' ? settings.message.slice(0,160) : '';
    if (old?.time!==settings.time || old.enabled!==enabled || old.message!==message) {
      practiceReminders.gratitude={enabled,time:settings.time,message,configuredAt:Date.now(),lastDay:old?.lastDay};
    }
  } else return;
  savePracticeReminders();
  checkPracticeReminders();
}

setInterval(checkPracticeReminders,1000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkPracticeReminders()});
checkPracticeReminders();

