const stations = [
  {
    id: 'sawai', free: true, file: 'sawai.m4a', short: '塞兰岛', name: '塞兰岛 · 萨瓦伊湾', code: 'SAWAI BAY · IDN',
    location: '印度尼西亚 · 马鲁古', time: '夜间',
    description: '浪越过珊瑚礁，林子在岸边轻响。',
    inks: ['#352132', '#693752', '#b45d73', '#d9857e', '#f2b487', '#f3d1a5'], seconds: 596.38,
    author: 'RTB45', license: 'CC BY 4.0',
    source: 'https://freesound.org/people/RTB45/sounds/257822/'
  },
  {
    id: 'redwood', file: 'redwood.m4a', short: '雨后红杉林', name: '雨后红杉林', code: 'HUMBOLDT · USA',
    location: '美国 · 加州洪堡县', time: '雨后',
    description: '雨停之后，水滴还落在林间。',
    inks: ['#263028', '#394b3d', '#54725a', '#789171', '#a4ac83', '#d0c599'], seconds: 152.555,
    author: 'RTB45', license: 'CC BY 4.0',
    source: 'https://freesound.org/people/RTB45/sounds/641475/'
  },
  {
    id: 'cresnjevec', short: '切雷什涅韦茨', name: '钟楼与飞鸟', code: 'ČREŠNJEVEC · SVN',
    location: '斯洛文尼亚 · 切雷什涅韦茨', time: '白天',
    description: '钟声从远处传来，鸟鸣还在近处。',
    inks: ['#302237', '#50375b', '#76558a', '#9a76a7', '#be97b4', '#e2bbce'], seconds: 61.85,
    author: 'dibko', license: 'CC BY 4.0',
    source: 'https://freesound.org/people/dibko/sounds/787352/'
  },
  {
    id: 'penang', free: true, short: '槟城升旗山', name: '槟城 · 升旗山', code: 'PENANG HILL · MYS',
    location: '马来西亚 · 槟城', time: '夜间',
    description: '天黑以后，山里的蝉声此起彼伏。',
    inks: ['#203039', '#354f5b', '#50777f', '#79aba9', '#a0c5bc', '#c7ded0'], seconds: 129.5,
    author: 'FreeToUseSounds', license: 'CC BY 3.0',
    source: 'https://freesound.org/people/FreeToUseSounds/sounds/486437/'
  },
  {
    id: 'limbus', free: true, short: '林布什', name: '林布什 · 清晨树林', code: 'LIMBUŠ · SVN',
    location: '斯洛文尼亚 · 马里博尔', time: '清晨',
    description: '树间有鸟鸣，河对岸偶尔传来车声。',
    inks: ['#30291f', '#554933', '#76653e', '#9b8858', '#bfa778', '#e0c899'], seconds: 290.286,
    author: 'dibko', license: 'CC BY 4.0',
    source: 'https://freesound.org/people/dibko/sounds/701480/'
  },
  {
    id: 'dunes', file: 'dunes.m4a', short: '沙丘夜风', name: '沙丘夜风', code: 'WEST DENMARK · DNK',
    location: '丹麦西部 · 沙丘', time: '夜间',
    description: '夜里，风轻轻穿过沙丘。',
    inks: ['#322a27', '#5a4c3f', '#86705b', '#a68d74', '#c7ad91', '#e7d0b4'], seconds: 225.956,
    author: 'Kinoton', license: 'CC0',
    source: 'https://freesound.org/people/Kinoton/sounds/393567/'
  },
  {
    id: 'wakanui', free: true, file: 'wakanui.m4a', short: '瓦卡努伊海浪', name: '瓦卡努伊的轻浪', code: 'WAKANUI · NZL',
    location: '新西兰南岛 · 瓦卡努伊海滩 · 南太平洋', time: '',
    description: '小浪一阵阵漫到岸边，又轻轻退回海里。',
    inks: ['#1e2d36', '#304754', '#486575', '#6b8896', '#9ab3bb', '#ccdbd9'], seconds: 216,
    author: 'Desmond178', license: 'CC0', excerpt: '3 分 36 秒节选',
    source: 'https://freesound.org/people/Desmond178/sounds/844480/'
  },
  {
    id: 'tambopata', file: 'tambopata.m4a', short: '坦博帕塔', name: '坦博帕塔的夜', code: 'TAMBOPATA · PER',
    location: '秘鲁 · 坦博帕塔国家保护区', time: '夜间',
    description: '入夜后的亚马逊雨林，虫鸣从四面传来。',
    inks: ['#203226', '#325747', '#4d7461', '#79967b', '#a5b991', '#c8d0a6'], seconds: 391.209,
    author: 'RTB45', license: 'CC BY 4.0',
    source: 'https://freesound.org/people/RTB45/sounds/473570/'
  },
  {
    id: 'glacier', file: 'glacier.m4a', short: '冰川细流', name: '冰川边的细流', code: 'MOUNT HOOD · USA',
    location: '美国 · 俄勒冈州胡德山一带', time: '',
    description: '冰川边缘，融水从石缝间淌过。',
    inks: ['#243746', '#426279', '#658c9c', '#8cb3bf', '#b3d4db', '#d5e5e8'], seconds: 380.519,
    author: 'Tim Kahn', license: 'CC BY 4.0',
    source: 'https://freesound.org/people/tim.kahn/sounds/646189/'
  },
  {
    id: 'cave', file: 'cave.m4a', short: '海洞回声', name: '海洞回声', code: 'AYRSHIRE · GBR',
    location: '苏格兰 · 艾尔郡海岸', time: '',
    description: '潮水涌进海洞，和洞里的滴水声叠在一起。',
    inks: ['#202c44', '#3d4b6b', '#5f718b', '#809ab3', '#a4b9cb', '#ccd6df'], seconds: 311.279,
    author: 'Andy Gardner', license: 'CC0',
    source: 'https://freesound.org/people/Andy_Gardner/sounds/196713/'
  },
  {
    id: 'alps', file: 'alps.m4a', short: '山间草地', name: '山间草地的黄昏', code: 'FRENCH ALPS · FRA',
    location: '法国 · 阿尔卑斯山区', time: '黄昏',
    description: '夏天的草地上，有蟋蟀和不时响起的牛铃。',
    inks: ['#3d2a23', '#695239', '#94724c', '#b79863', '#d2b687', '#eacda1'], seconds: 203.36,
    author: 'Kevin Luce（kevp888）', license: 'CC BY 4.0',
    source: 'https://freesound.org/people/kevp888/sounds/701473/'
  },
  {
    id: 'marsh', free: true, file: 'marsh-demo.m4a', short: '细雨蛙声', name: '细雨里的蛙声', code: 'ST. MARKS · USA',
    location: '美国 · 佛州圣马克斯湿地附近', time: '夜间',
    description: '细雨落下来，蛙鸣和蟋蟀声还在继续。',
    inks: ['#25302b', '#3e5544', '#587561', '#7b9983', '#a7b59a', '#c6d0b2'], seconds: 300, excerpt: '5 分钟节选',
    author: 'Kevin Songer', license: 'CC BY 4.0',
    source: 'https://freesound.org/people/KevinSonger/sounds/689487/'
  }
];

const byId = id => document.getElementById(id);
const radio = byId('radio');
const channelStrip = byId('channel-strip');
const knob = byId('knob');
const volumeInput = byId('volume');
const players = [byId('player-a'), byId('player-b')];
const stepSize = 100;
const lastStation = stations.length - 1;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let preferences = {};
try { preferences = JSON.parse(localStorage.getItem('nylos-field-radio-v1')) || {}; } catch {}
const currentStationId = id => id === 'nile' ? 'wakanui' : id;
let index = stations.findIndex(station => station.id === currentStationId(preferences.station));
if (index < 0) index = 0;
let volume = Number.isFinite(preferences.volume) ? Math.min(1, Math.max(0, preferences.volume)) : .45;
let muted = false;
let playing = false;
let demoUnlocked = false;
const previewSeconds = 30;
const memberStationCount = stations.filter(station => !station.free).length;
byId('member-station-count').textContent = memberStationCount;
const lockedStation = () => !stations[index].free && !demoUnlocked;

function loadStation(player) {
  const station = stations[index];
  player.src = '/prototypes/sound-radio/audio/' + (station.file || station.id + '.m4a');
  player.loop = !lockedStation();
}

let current = players[0];
let operation = 0;
let fadeId = 0;
let deadline = 0;
let timerId = 0;
const paletteInputs = [...document.querySelectorAll('[data-color]')];
const defaultColors = Object.fromEntries(paletteInputs.map(input => [input.dataset.color, input.defaultValue]));
const customColors = Object.fromEntries(paletteInputs.flatMap(input => {
  const name = input.dataset.color;
  const value = preferences.colors?.[name];
  return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value) ? [[name, value]] : [];
}));
const soundOptions = {scan: preferences.sounds?.scan !== false, key: preferences.sounds?.key !== false};


function save() {
  try {
    localStorage.setItem('nylos-field-radio-v1', JSON.stringify({
      station: stations[index].id, volume, colors: customColors, sounds: soundOptions
    }));
  } catch {}
}

function icon(button, name) {
  button.querySelector('use').setAttribute('href', '#i-' + name);
}

function formatTime(value) {
  const seconds = Math.max(0, Math.floor(value || 0));
  return [Math.floor(seconds / 60), seconds % 60].map(part => String(part).padStart(2, '0')).join(':');
}

function setStatus(text) {
  byId('playback-status').textContent = text;
}

function setPlaying(value, message) {
  playing = value;
  const button = byId('play');
  icon(button, value ? 'pause' : 'play');
  button.setAttribute('aria-label', value ? '暂停' : '播放');
  button.querySelector('small').textContent = value ? 'PAUSE' : 'PLAY';
  setStatus(message || (value ? '正在播放' : '已暂停'));
}

// Six spot inks and a fixed stipple pattern give the orb a printed edge.
const orbInkPaths = (() => {
  const paths = Array.from({length: 6}, () => []);
  const dither = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (let y = 0; y < 64; y++) {
    for (let x = 0; x < 64; x++) {
      const dx = (x - 31.5) / 31.5;
      const dy = (y - 31.5) / 31.5;
      const radius = dx * dx + dy * dy;
      if (radius > 1) continue;
      const sweep = 2.7 * dx + 5.3 * dy + 1.15 * Math.sin(dx * 3.7 - dy * 2);
      const clouds = Math.sin(sweep) + .48 * Math.cos(13 * dy - 4 * dx) + .24 * Math.sin(21 * dx + 9 * dy);
      const speckle = (dither[(y % 4) * 4 + x % 4] - 7.5) / 17;
      const tone = 3.15 + clouds * 1.25 - .58 * dx - .39 * dy - radius * .74 + speckle;
      const ink = Math.min(5, Math.max(0, Math.floor(tone)));
      paths[ink].push('M' + x + ' ' + y + 'h1v1h-1z');
    }
  }
  return paths.map(path => path.join(''));
})();

function drawOrb(inks) {
  byId('orb-print').innerHTML = inks.map((ink, i) =>
    '<path fill="' + ink + '" d="' + orbInkPaths[i] + '"/>'
  ).join('');
}

const presets = stations.map((station, stationIndex) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'channel-stop';
  button.tabIndex = -1;
  button.innerHTML = '<svg viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30h100M10 23v7m10-7v7m10-7v7m10-7v7m10-20v20m10-7v7m10-7v7m10-7v7m10-7v7"/></svg>';
  const number = document.createElement('small');
  number.textContent = 'CH ' + String(stationIndex + 1).padStart(2, '0');
  const name = document.createElement('span');
  name.textContent = station.short;
  button.append(number, name);
  button.addEventListener('click', () => tuneTo(stationIndex));
  channelStrip.append(button);
  return button;
});

let dialValue = index * stepSize;
let alignedScroll = 0;
let settleTimer = 0;
let stripDrag = null;
let stripTouch = false;

function stopWidth() {
  return presets[0].getBoundingClientRect().width;
}

function setDialValue(value) {
  dialValue = value;
  knob.style.setProperty('--turn', (-105 + value / lastStation / stepSize * 210) + 'deg');
}

function updateDial(value) {
  setDialValue(value);
  alignedScroll = value / stepSize * stopWidth();
  channelStrip.scrollLeft = alignedScroll;
}

function settleStrip() {
  clearTimeout(settleTimer);
  const next = Math.max(0, Math.min(lastStation, Math.round(channelStrip.scrollLeft / stopWidth())));
  tuneTo(next);
}

function queueStripSettle() {
  clearTimeout(settleTimer);
  if (!stripDrag?.moved && !stripTouch) settleTimer = setTimeout(settleStrip, 140);
}

channelStrip.addEventListener('scroll', () => {
  const scroll = channelStrip.scrollLeft;
  if (Math.abs(scroll - alignedScroll) < 1 && !stripDrag?.moved && !stripTouch) return;
  setDialValue(Math.max(0, Math.min(lastStation * stepSize, scroll / stopWidth() * stepSize)));
  markTuning(true);
  playEffect('scan', dialValue);
  queueStripSettle();
}, {passive: true});
channelStrip.addEventListener('touchstart', () => {
  stripTouch = true;
  clearTimeout(settleTimer);
}, {passive: true});
for (const event of ['touchend', 'touchcancel']) {
  channelStrip.addEventListener(event, () => {
    stripTouch = false;
    if (radio.classList.contains('tuning')) queueStripSettle();
  }, {passive: true});
}

channelStrip.addEventListener('pointerdown', event => {
  if (event.pointerType === 'touch' || event.button !== 0) return;
  clearTimeout(settleTimer);
  stripDrag = {id: event.pointerId, start: event.clientX, scroll: channelStrip.scrollLeft, moved: false};
});
channelStrip.addEventListener('pointermove', event => {
  if (!stripDrag || stripDrag.id !== event.pointerId) return;
  const distance = stripDrag.start - event.clientX;
  if (!stripDrag.moved && Math.abs(distance) < 5) return;
  if (!stripDrag.moved) {
    stripDrag.moved = true;
    channelStrip.classList.add('dragging');
    channelStrip.setPointerCapture(event.pointerId);
  }
  channelStrip.scrollLeft = stripDrag.scroll + distance;
});
channelStrip.addEventListener('pointerleave', () => {
  if (stripDrag && !stripDrag.moved) stripDrag = null;
});
for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  channelStrip.addEventListener(event, input => {
    if (!stripDrag || stripDrag.id !== input.pointerId) return;
    const moved = stripDrag.moved;
    stripDrag = null;
    if (moved) {
      settleStrip();
      channelStrip.classList.remove('dragging');
    }
  });
}
channelStrip.addEventListener('keydown', event => {
  const offsets = {ArrowLeft: -1, ArrowRight: 1};
  if (!(event.key in offsets) && event.key !== 'Home' && event.key !== 'End') return;
  event.preventDefault();
  const next = event.key === 'Home' ? 0 : event.key === 'End' ? lastStation : index + offsets[event.key];
  tuneTo(Math.max(0, Math.min(lastStation, next)));
});
new ResizeObserver(() => {
  if (!stripDrag?.moved && !stripTouch && !radio.classList.contains('tuning')) updateDial(index * stepSize);
}).observe(channelStrip);

function updateProgress() {
  const station = stations[index];
  const fullDuration = Number.isFinite(current.duration) && current.duration > 0 ? current.duration : station.seconds;
  const duration = lockedStation() ? Math.min(fullDuration, previewSeconds) : fullDuration;
  byId('elapsed').textContent = formatTime(Math.min(current.currentTime, duration)) + ' / ' + formatTime(duration);
  const bars = byId('trace').children;
  const progress = current.currentTime / duration * bars.length;
  for (let i = 0; i < bars.length; i++) bars[i].classList.toggle('heard', i < progress);
}

function renderStation() {
  const station = stations[index];
  renderPalette();
  const credit = byId('recording-credit');
  credit.href = station.source;
  credit.textContent = '录音：' + station.author + ' · ' + station.license + ' · Freesound ↗';
  if (station.excerpt) credit.textContent += ' · ' + station.excerpt;
  byId('channel').textContent = 'CH ' + String(index + 1).padStart(2, '0') + ' / ' + String(stations.length).padStart(2, '0');
  byId('place-code').textContent = station.code;
  byId('station-name').textContent = station.name;
  byId('location').textContent = station.location;
  byId('time').textContent = station.time;
  byId('time').hidden = !station.time;
  radio.querySelector('.meta-dot').hidden = !station.time;
  const locked = lockedStation();
  byId('station-access-row').hidden = station.free;
  byId('station-access').textContent = station.free ? '' : locked ? '可试听 ' + previewSeconds + ' 秒' : '会员已解锁';
  byId('unlock').hidden = !locked;
  byId('description').textContent = station.description;
  channelStrip.setAttribute('aria-label', '频道带，当前第 ' + (index + 1) + ' 站 ' + station.name + '，可左右滑动或用方向键换台');
  presets.forEach((button, stationIndex) => {
    const entry = stations[stationIndex];
    const requiresUnlock = !entry.free && !demoUnlocked;
    button.setAttribute('aria-pressed', String(index === stationIndex));
    button.setAttribute('aria-label', entry.name + (requiresUnlock ? '，会员电台，可试听 ' + previewSeconds + ' 秒' : ''));
    button.classList.toggle('locked', requiresUnlock);
  });
  const amplitudes = (locked ? previewWaveforms[station.id] : waveforms[station.id]) || [];
  byId('trace').replaceChildren(...amplitudes.map(amplitude => {
    const bar = document.createElement('i');
    bar.style.setProperty('--amplitude', (4 + amplitude * 20) + 'px');
    return bar;
  }));
  drawOrb(station.inks);
  updateProgress();
}

let lastTuningHaptic = -Infinity;
function playEffect(kind, position) {
  if (soundOptions[kind === 'scan' ? 'scan' : 'key']) radioEffects.play(kind, position);
  if (kind === 'scan') {
    const now = performance.now();
    if ((!drag && !stripDrag) || now - lastTuningHaptic < 125) return;
    lastTuningHaptic = now;
  }
  window.NylosHaptics?.(kind === 'key' ? 'tap' : kind === 'scan' ? 'tune' : 'complete', 'radio');
}

function markTuning(value) {
  radio.classList.toggle('tuning', value);
  byId('dial-status').innerHTML = value ? '<i></i> 正在调频' : '<i></i> 信号锁定';
}

function fade(incoming, outgoing, duration, finish) {
  clearInterval(fadeId);
  const start = performance.now();
  const outgoingStart = outgoing ? outgoing.volume : 0;
  fadeId = setInterval(() => {
    const fraction = Math.min(1, (performance.now() - start) / duration);
    if (incoming) incoming.volume = volume * fraction;
    if (outgoing) outgoing.volume = outgoingStart * (1 - fraction);
    if (fraction === 1) {
      clearInterval(fadeId);
      fadeId = 0;
      if (outgoing) outgoing.pause();
      finish?.();
    }
  }, 16);
}

function pause(message) {
  ++operation;
  clearInterval(fadeId);
  fadeId = 0;
  players.forEach(player => { player.pause(); player.volume = volume; });
  setPlaying(false, message);
}

async function start() {
  const token = ++operation;
  const player = current;
  if (lockedStation() && player.currentTime >= previewSeconds) player.currentTime = 0;
  player.volume = volume;
  player.muted = muted;
  setPlaying(true, '正在接收录音…');
  try {
    await player.play();
    if (token === operation) setPlaying(true);
  } catch {
    if (token === operation) pause('未能播放，请重试');
  }
}

async function tuneTo(next) {
  clearTimeout(settleTimer);
  const wasTuning = radio.classList.contains('tuning');
  markTuning(false);
  updateDial(next * stepSize);
  if (next === index) {
    if (wasTuning) playEffect('lock');
    return;
  }
  if (!wasTuning) playEffect('scan', next * stepSize);
  playEffect('lock');
  const token = ++operation;
  clearInterval(fadeId);
  fadeId = 0;
  const outgoing = current;
  current = players.find(player => player !== outgoing);
  current.pause();
  index = next;
  loadStation(current);
  current.muted = muted;
  current.volume = playing ? 0 : volume;
  renderStation();
  save();
  if (!playing) {
    outgoing.pause();
    setStatus('已调准');
    return;
  }
  const incoming = current;
  setStatus('正在接收录音…');
  try {
    await incoming.play();
    if (token !== operation) return;
    fade(incoming, outgoing, reducedMotion.matches ? 160 : 680);
    setStatus('正在播放');
  } catch {
    if (token === operation) pause('未能接收，点播放重试');
  }
}

function tuneBy(direction) {
  const next = (index + direction + stations.length) % stations.length;
  tuneTo(next);
}

function changeVolume() {
  radioEffects.setLevel(muted ? 0 : volume);
  players.forEach(player => { player.muted = muted; });
  if (!fadeId) current.volume = volume;
  volumeInput.value = Math.round(volume * 100);
  const shown = muted ? 0 : volumeInput.value;
  byId('volume-track').style.setProperty('--vol', Number(shown) / 100);
  byId('volume-value').textContent = shown;
  const button = byId('mute');
  icon(button, muted || volume === 0 ? 'mute' : 'volume');
  button.setAttribute('aria-pressed', String(muted));
  button.setAttribute('aria-label', muted ? '取消静音' : '静音');
}

let drag = null;
knob.addEventListener('pointerdown', event => {
  if (event.button !== 0 || drag) return;
  drag = {x: event.clientX, id: event.pointerId, moved: false};
  knob.setPointerCapture(event.pointerId);
});
knob.addEventListener('pointermove', event => {
  if (!drag || drag.id !== event.pointerId) return;
  const distance = event.clientX - drag.x;
  if (Math.abs(distance) > 4) drag.moved = true;
  if (!drag.moved) return;
  channelStrip.classList.add('dragging');
  const value = Math.max(0, Math.min(lastStation * stepSize, index * stepSize + distance * 2.6));
  markTuning(true);
  updateDial(value);
  playEffect('scan', value);
});
knob.addEventListener('pointerup', event => {
  if (!drag || drag.id !== event.pointerId) return;
  if (drag.moved) tuneTo(Math.round(dialValue / stepSize));
  else tuneBy(1);
  channelStrip.classList.remove('dragging');
  drag = null;
});
knob.addEventListener('pointercancel', () => {
  drag = null;
  markTuning(false);
  updateDial(index * stepSize);
  channelStrip.classList.remove('dragging');
});
knob.addEventListener('click', event => { if (event.detail === 0) tuneBy(1); });
knob.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  tuneBy(event.key === 'ArrowLeft' ? -1 : 1);
});

byId('previous').onclick = () => tuneBy(-1);
byId('next').onclick = () => tuneBy(1);
byId('play').onclick = () => playing ? pause() : start();
byId('mute').onclick = () => { muted = !muted; changeVolume(); };
volumeInput.oninput = () => { volume = Number(volumeInput.value) / 100; muted = false; changeVolume(); save(); };

function timerLabel() {
  const button = byId('timer');
  button.classList.toggle('active', !!deadline);
  const minutes = Math.max(1, Math.ceil((deadline - Date.now()) / 60000));
  button.querySelector('span').textContent = deadline ? minutes + ' 分钟' : '定时';
  button.setAttribute('aria-label', deadline ? '定时剩余约 ' + minutes + ' 分钟' : '定时关闭');
}

let timerSelection = 0;
byId('timer').onclick = () => {
  document.querySelectorAll('[data-minutes]').forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.minutes) === timerSelection)));
  byId('timer-dialog').showModal();
};
document.querySelectorAll('[data-minutes]').forEach(button => {
  button.onclick = () => {
    const minutes = Number(button.dataset.minutes);
    timerSelection = minutes;
    deadline = minutes ? Date.now() + minutes * 60000 : 0;
    clearInterval(timerId);
    if (minutes) timerId = setInterval(() => {
      if (Date.now() >= deadline) {
        deadline = 0;
        timerSelection = 0;
        clearInterval(timerId);
        ++operation;
        players.filter(player => player !== current).forEach(player => player.pause());
        if (playing) {
          fade(null, current, 1900, () => pause('定时结束'));
        } else setStatus('定时结束');
      }
      timerLabel();
    }, 1000);
    timerLabel();
    byId('timer-dialog').close();
  };
});
function luminance(hex) {
  const channels = hex.slice(1).match(/../g).map(pair => parseInt(pair, 16) / 255)
    .map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
  return channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722;
}

function readableInk(background) {
  return luminance(background) > .179 ? '#090809' : '#fffdfb';
}

function readableSignal(signal, background) {
  const levels = [luminance(signal), luminance(background)].sort((a, b) => b - a);
  return (levels[0] + .05) / (levels[1] + .05) >= 4.5 ? signal : readableInk(background);
}

function renderPalette() {
  const colors = {...defaultColors, ...customColors};
  const tokens = {
    ...colors,
    'case-ink': readableInk(colors.case), 'screen-ink': readableInk(colors.screen),
    'key-ink': readableInk(colors.key), 'play-ink': readableInk(colors.accent),
    'case-signal': readableSignal(colors.accent, colors.case),
    'screen-signal': readableSignal(colors.accent, colors.screen)
  };
  for (const [name, color] of Object.entries(tokens)) radio.style.setProperty('--' + name, color);
  paletteInputs.forEach(input => {
    if (input.value !== colors[input.dataset.color]) input.value = colors[input.dataset.color];
  });
}

const paletteButton = byId('palette');
const palettePanel = byId('palette-panel');
function togglePalette(open) {
  palettePanel.hidden = !open;
  paletteButton.setAttribute('aria-expanded', String(open));
  (open ? byId('palette-close') : paletteButton).focus();
}

paletteButton.onclick = () => togglePalette(palettePanel.hidden);
byId('palette-close').onclick = () => togglePalette(false);
palettePanel.addEventListener('keydown', event => {
  if (event.key === 'Escape') togglePalette(false);
});
paletteInputs.forEach(input => {
  input.addEventListener('input', () => {
    customColors[input.dataset.color] = input.value;
    renderPalette();
    save();
  });
});
byId('palette-reset').onclick = () => {
  for (const name of Object.keys(customColors)) delete customColors[name];
  renderPalette();
  save();
};
for (const type of ['scan', 'key']) {
  const setting = byId(type + '-sound');
  setting.checked = soundOptions[type];
  setting.onchange = () => { soundOptions[type] = setting.checked; save(); };
}

document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (button && !button.closest('#channel-strip, #previous, #next, #knob')) playEffect('key');
}, true);

byId('unlock').onclick = () => byId('unlock-dialog').showModal();
byId('demo-unlock').onclick = () => {
  demoUnlocked = true;
  current.loop = true;
  renderStation();
  byId('unlock-dialog').close();
  if (!playing) setStatus('已解锁，点播放继续');
  byId('play').focus();
};

players.forEach(player => {
  player.addEventListener('loadedmetadata', () => { if (player === current) updateProgress(); });
  player.addEventListener('timeupdate', () => {
    if (player !== current) return;
    if (playing && lockedStation() && player.currentTime >= previewSeconds) {
      pause('试听结束');
      player.currentTime = previewSeconds;
    }
    updateProgress();
  });
});
function suspendRadio() {
  clearTimeout(settleTimer);
  pause();
  markTuning(false);
}
addEventListener('pagehide', suspendRadio);
if (parent !== window) {
  document.querySelector('.back').addEventListener('click', event => {
    event.preventDefault();
    suspendRadio();
    parent.postMessage({type:'nylos-route',route:'calm'}, '*');
  });
  addEventListener('message', event => {
    if (event.source === parent && event.data?.type === 'nylos-suspend') suspendRadio();
  });
}
loadStation(current);
updateDial(index * stepSize);
renderStation();
changeVolume();
