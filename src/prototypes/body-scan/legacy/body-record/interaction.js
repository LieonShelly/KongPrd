
const $=s=>document.querySelector(s), esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fromPractice = parent !== window;
let bodySide = 'front';
let marks=[fresh()],current=0,expanded=true;function fresh(){return {location:'',description:'',words:[],x:null,y:null}}let allWords=['疼','胀','紧','酸','麻','沉','热','凉','刺','跳动','暖','松','轻','没有明显感觉','说不清','暂时不想描述'];let areaList=['头部','胸部','上腹部','下腹部','左肩','右肩','全身','说不清位置'];
function locate(x,y){let side=bodySide==='back'?(x<.5?'左':'右'):(x<.5?'右':'左');if(y<.18)return '头部';if(y<.22)return '颈部';if(y<.28)return x<.24||x>.76?side+'肩':bodySide==='back'?'上背部':'胸部';if(y<.39)return x<.17||x>.83?side+'上臂':bodySide==='back'?'上背部':'胸部';if(y<.47)return x<.15||x>.85?side+'前臂':bodySide==='back'?'中背部':'上腹部';if(y<.56)return x<.14||x>.86?side+'手部':bodySide==='back'?'下背部':'下腹部';if(y<.62&&bodySide==='back'&&x>.2&&x<.8)return '臀部';if(y<.68)return x<.14||x>.86?side+'手部':side+'大腿';if(y<.74)return side+'膝部';if(y<.87)return side+'小腿';return side+'足部'}
function valid(x,y){if(y<.065||y>.92)return false;let w=y<.19?.18:y<.23?.12:y<.35?.37:y<.58?.48:y<.68?.35:.29;return Math.abs(x-.5)<w}
function render(){let m=marks[current];$('#location').value=m.location;$('#description').value=m.description;$('#tabs').innerHTML=marks.map((a,i)=>`<button class="chip ${i===current?'active':''}" data-index="${i}">${i+1} · ${esc(a.location||'待定位')}</button>`).join('');$('#tabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{current=+b.dataset.index;flipBody(marks[current].side||bodySide)});$('#pins').innerHTML=marks.map((a,i)=>a.x===null||(a.side||'front')!==bodySide?'':`<div class="pin ${i===current?'selected':''} ${a.x>.54?'label-left':''}" style="left:${a.x*100}%;top:${a.y*100}%"><span>${i+1} · ${esc(a.location||'待确认')}${a.words.length?' · '+esc(a.words[0]):''}</span></div>`).join('');const wordButton=w=>`<button class="chip ${m.words.includes(w)?'active':''}" aria-pressed="${m.words.includes(w)}">${w}</button>`;$('#words').innerHTML='<div class="word-grid">'+allWords.slice(0,13).map(wordButton).join('')+'</div><div class="word-other">'+allWords.slice(13).map(wordButton).join('')+'</div>';$('#words').querySelectorAll('button').forEach(b=>b.onclick=()=>{$('#status').textContent='';let w=b.textContent;const special=['没有明显感觉','说不清','暂时不想描述'];m.words=m.words.includes(w)?m.words.filter(a=>a!==w):special.includes(w)?[w]:[...m.words.filter(a=>!special.includes(a)),w];render()});$('#remove').hidden=false;$('#more').textContent=expanded?'收起':'展开更多';updateCamera()}
$('#areas').innerHTML=areaList.map(a=>`<button class="chip">${a}</button>`).join('');$('#areas').querySelectorAll('button').forEach(b=>b.onclick=()=>{let m=marks[current];m.location=b.textContent;$('#status').textContent='';render()});
$('#location').oninput=e=>{marks[current].location=e.target.value;$('#status').textContent='';let p=$('#pins .selected span');if(p)p.textContent=(current+1)+' · '+e.target.value;updateCamera()};$('#location').onchange=render;$('#description').oninput=e=>{marks[current].description=e.target.value;$('#status').textContent='';updateCamera()};$('#more').onclick=()=>{expanded=!expanded;render()};
const figureHit = $('#hit');
let press = null;
let pendingTap;
const guide = $('#mark-guide');
function nextGuide() {
  if (guide.dataset.step === 'locate') {guide.close();return;}
  guide.dataset.step = 'locate';
  $('#mark-guide-copy').textContent = '点击身体不舒服的部位';
  $('#mark-guide-next').textContent = '开始定位';
}
$('#mark-guide-next').onclick = nextGuide;
guide.addEventListener('close',() => figureHit.focus({preventScroll:true}));
// Inline instructions replace repeated modal.
const editor = $('#record-editor');
const mapStatus = $('#map-status');
const shell = $('.shell');

function showEditor(open) {
  const wasOpen = !editor.hidden;
  const body = $('.body');
  const animate = open && !wasOpen && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const previous = animate ? body.getBoundingClientRect() : null;
  body.getAnimations().forEach(animation => animation.cancel());
  editor.hidden = !open;
  if (open && !wasOpen) {
    editor.scrollTop = 0;
    $('#overview').focus({preventScroll:true});
  }
  if (!open && wasOpen) figureHit.focus({preventScroll:true});
  updateCamera();
  if (previous && shell.classList.contains('has-focus')) {
    const next = body.getBoundingClientRect();
    if (!next.width || !previous.width) return;
    const cssScale = next.width / body.offsetWidth;
    const end = getComputedStyle(body).transform;
    const dx = (previous.left + previous.width / 2 - next.left - next.width / 2) / cssScale;
    const dy = (previous.top + previous.height / 2 - next.top - next.height / 2) / cssScale;
    body.animate([{transform:`translate(${dx}px,${dy}px) ${end} scale(${previous.width/next.width})`},
      {transform:end}],{duration:440,easing:'cubic-bezier(.2,.75,.22,1)'});
  }
}

function hasContent(m){return Boolean(m.location.trim()||m.description.trim()||m.words.length)}
function validEntry(m){return Boolean(m.location.trim()&&(m.description.trim()||m.words.length))}
function newMark(){const empty=marks.findIndex(m=>!hasContent(m));current=empty<0?marks.push(fresh())-1:empty;}
function updateCamera() {
  const mark = marks[current];
  const focused = !editor.hidden && mark.x !== null && (mark.side || 'front') === bodySide;
  const scale = 2.15;
  if (focused) {
    shell.style.setProperty('--focus-x',mark.x * 100 + '%');
    shell.style.setProperty('--focus-y',mark.y * 100 + '%');
  }
  shell.classList.toggle('has-focus', focused);
  shell.classList.toggle('is-editing', !editor.hidden);
  shell.classList.toggle('direct-edit', !editor.hidden && !focused);
  if (focused && !press?.moved) {
    shell.style.setProperty('--pan-x', ((.5 - mark.x) * scale * 100) + '%');
    shell.style.setProperty('--pan-y', ((.5 - mark.y) * scale * 100) + '%');
  }
  const hasEntry = marks.some(hasContent), count=marks.filter(validEntry).length;
  $('#add').hidden = !hasEntry || !editor.hidden;
  $('#review').hidden = !editor.hidden;$('#confirm-mark').hidden=editor.hidden;
  $('#review').textContent=count?'查看并保存本次记录（'+count+'处）':hasEntry?'查看待补充感受':'暂不记录，结束练习';
  $('#write').hidden = !editor.hidden;
  $('#mark-summary').hidden=!editor.hidden;
  $('#mark-summary').innerHTML=marks.map((m,i)=>hasContent(m)?`<button class="entry mark-summary" data-i="${i}">${i+1} · ${esc(m.location||'待定位')} ${esc(m.words.join(' · ')||m.description||'待补充')}　›</button>`:'').join('');
  $('#mark-summary').querySelectorAll('button').forEach(b=>b.onclick=()=>{current=+b.dataset.i;flipBody(marks[current].side||bodySide);showEditor(true)});
  $('#side-controls').hidden=!editor.hidden;

}

$('#write').onclick = () => {
  newMark();render();showEditor(true);
  $('#location').focus();
};
$('#overview').onclick = () => showEditor(false);
$('#confirm-mark').onclick=()=>{if(!validEntry(marks[current])){$('#status').textContent='请填写部位，并选择感受词或补充描述';$('#status').scrollIntoView({block:'nearest'});return}showEditor(false);render()};
$('#front').onclick=()=>flipBody('front');$('#back').onclick=()=>flipBody('back');
$('#flip-body').onclick = () => flipBody(bodySide === 'front' ? 'back' : 'front');

function flipBody(next) {
  if (pendingTap) clearTimeout(pendingTap.timer);
  pendingTap = null;
  press = null;
  bodySide = next;
  const back = bodySide === 'back';
  $('#body-front-image').hidden = back;
  $('#body-back-image').hidden = !back;
  $('#front').classList.toggle('active',!back);$('#back').classList.toggle('active',back);$('#front').setAttribute('aria-pressed',String(!back));$('#back').setAttribute('aria-pressed',String(back));
  mapStatus.textContent = '';
  figureHit.setAttribute('aria-label', (back ? '背面' : '正面') + '身体，点击定位，或按 B 切换视图');
  const sameSide = marks.findIndex(mark => mark.x !== null && (mark.side || 'front') === bodySide);
  if (sameSide >= 0 && marks[current].x !== null && (marks[current].side || 'front') !== bodySide) current = sameSide;
  render();
}

function placePoint(x, y, feedback = true) {
  if (!valid(x,y)) {
    const feedbackTarget = editor.hidden ? mapStatus : $('#status');
    feedbackTarget.textContent = '请点人体轮廓附近，或直接输入部位名称';
    return;
  }
  if (feedback) newMark();
  Object.assign(marks[current], {x, y, side:bodySide, location:locate(x,y)});
  $('#status').textContent = '';
  render();
  if (feedback) {
    mapStatus.textContent = '';
    showEditor(true);
    window.NylosHaptics('mark', 'body-record');
    /* A soft haptic is enough for a location mark. */
  }
}

function pointerLocation(event) {
  const box = figureHit.getBoundingClientRect();
  return [(event.clientX-box.left)/box.width, (event.clientY-box.top)/box.height];
}

figureHit.onpointerdown = event => {
  window.top.NylosCue?.unlock();
  if (press || event.button !== 0) return;
  const [x,y] = pointerLocation(event);
  const box = figureHit.getBoundingClientRect();
  const near = marks.findIndex(mark => mark.x !== null && (mark.side || 'front') === bodySide &&
    Math.hypot((mark.x-x)*box.width,(mark.y-y)*box.height)<24);
  press = {id:event.pointerId, x:event.clientX, y:event.clientY, near, moved:false};
  figureHit.setPointerCapture?.(event.pointerId);
};
figureHit.onpointermove = event => {
  if (press?.id !== event.pointerId || press.near < 0) return;
  if (!press.moved && Math.hypot(event.clientX-press.x,event.clientY-press.y)<5) return;
  press.moved = true;
  current = press.near;
  placePoint(...pointerLocation(event), false);
};
figureHit.onpointerup = event => {
  if (press?.id !== event.pointerId) return;
  const ended = press;
  press = null;
  if (ended.moved) {updateCamera();return;}
  if (Math.hypot(event.clientX-ended.x,event.clientY-ended.y)>12) return;
  if(ended.near>=0){current=ended.near;render();showEditor(true);window.NylosHaptics('mark','body-record');}else placePoint(...pointerLocation(event));
};
figureHit.onpointercancel = figureHit.onlostpointercapture = event => {
  if (press?.id === event.pointerId) {
    press = null;
    updateCamera();
  }
};
figureHit.onkeydown = event => {
  if (event.key.toLowerCase() === 'b' && !event.repeat) {
    event.preventDefault();
    flipBody(bodySide === 'front' ? 'back' : 'front');
    return;
  }
  if (event.key !== 'Enter' && event.key !== ' ') return;
  event.preventDefault();
  placePoint(.5,.43);
};
$('#record-back').onclick = () => {
  if(!editor.hidden){showEditor(false);return;}
  if (parent !== window) {if(!marks.some(hasContent)){parent.postMessage('nylos-body-back','*');return}$('#modalContent').innerHTML='<h2>离开身体记录？</h2><p>本次记录尚未保存。</p><button class="primary" id="stay-record">继续记录</button><button class="secondary" id="review-exit">查看并保存记录</button><button class="secondary" id="discard-exit">不保存，结束练习</button>';$('#stay-record').onclick=()=>$('#modal').close();$('#review-exit').onclick=()=>{$('#modal').close();showEditor(false);$('#review').click()};$('#discard-exit').onclick=()=>{$('#modal').close();parent.postMessage({type:'nylos-body-discard',hasAwareness:marks.some(validEntry)},'*')};$('#modal').showModal();} 
  else history.back();
};
$('#add').onclick=()=>{const empty=marks.findIndex(mark=>!mark.location.trim()&&!mark.description.trim()&&!mark.words.length);current=empty<0?marks.push(fresh())-1:empty;render();$('#status').textContent='';showEditor(false);mapStatus.textContent='正在添加第'+(current+1)+'处感受';figureHit.focus({preventScroll:true})};$('#remove').onclick=()=>{marks.splice(current,1);if(!marks.length)marks=[fresh()];current=Math.max(0,current-1);showEditor(false);render()};
function entries(items){return items.map((m,i)=>{const photo=m.side==='back'?'/prototypes/body-scan/images/body-back.png':'/prototypes/body-scan/images/body-front.png';const crop=Number.isFinite(m.x)&&Number.isFinite(m.y)?`<figure class="confirm-crop" aria-hidden="true"><img alt="" src="${photo}" style="--crop-x:${Math.max(0,Math.min(100,m.x*100))}%;--crop-y:${Math.max(0,Math.min(100,m.y*100))}%"><i></i></figure>`:'';return `<div class="entry" data-edit="${i}" role="button" tabindex="0">${crop}<strong>${i+1} · ${esc(m.location)}</strong>${m.words.length?`<p>${m.words.map(esc).join(' · ')}</p>`:''}${m.description?`<p>${esc(m.description)}</p>`:''}</div>`}).join('')}
function notify(t){$('#toast').textContent=t;$('#toast').hidden=false;setTimeout(()=>$('#toast').hidden=true,2600)}
$('#review').onclick=()=>{const items=marks.filter(mark=>mark.location.trim()||mark.description.trim()||mark.words.length);if(!items.length){parent.postMessage('nylos-body-empty','*');return}let bad=marks.findIndex(m=>items.includes(m)&&!validEntry(m));if(bad>=0){const complete=items.filter(validEntry).length;$('#modalContent').innerHTML='<h2>还有待补充的感受</h2><p>可以继续补充，也可以移除未完成的标记。</p><button class="primary" id="edit-incomplete">继续补充</button>'+(complete?'<button class="secondary" id="keep-valid">仅保留已完成的 '+complete+' 处，继续预览</button>':'')+'<button class="secondary" id="quit-incomplete">不保存，结束练习</button>';$('#edit-incomplete').onclick=()=>{$('#modal').close();current=bad;flipBody(marks[current].side||bodySide);showEditor(true)};$('#keep-valid')?.addEventListener('click',()=>{$('#modal').close();marks=marks.filter(validEntry);current=0;flipBody(marks[0].side||bodySide);showEditor(false);$('#review').click()});$('#quit-incomplete').onclick=()=>{$('#modal').close();parent.postMessage({type:'nylos-body-discard',hasAwareness:marks.some(hasContent)},'*')};$('#modal').showModal();return}$('#modalContent').innerHTML='<div class="preview-heading"><h2>本次身体记录</h2><p>点击任意一处，可以继续修改。</p></div><div class="preview-items">'+entries(items)+'</div><div class="preview-actions"><p class="hint">保存后可在「我的手册 · 我的记录」查看。</p><button class="primary" id="save">保存本次记录</button><button class="secondary" id="discard-record">不保存，结束练习</button><p class="hint" id="saveStatus" aria-live="polite"></p></div>';$('#modalContent').querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{current=marks.indexOf(items[+b.dataset.edit]);$('#modal').close();flipBody(marks[current].side||bodySide);showEditor(true)});$('#modalContent').querySelectorAll('[data-edit]').forEach(b=>b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();b.click()}});$('#discard-record').onclick=()=>{$('#modal').close();parent.postMessage({type:'nylos-body-discard',hasAwareness:marks.some(validEntry)},'*')};$('#save').onclick=()=>{try{let history=JSON.parse(localStorage.getItem('nylos-glow-full-nylos-body-v2')||'[]');const savedAt = new Date();
const savedRecord = {
  date: savedAt.toLocaleString('zh-CN', {timeZone:'Asia/Shanghai'}),
  savedAt: savedAt.toISOString(),
  marks: items
};
history.unshift(savedRecord);localStorage.setItem('nylos-glow-full-nylos-body-v2',JSON.stringify(history));$('#modal').close();notify('已保存这次身体记录');if(fromPractice)parent.postMessage({type:'nylos-body-draft', record:savedRecord},'*')}catch(e){$('#saveStatus').textContent='浏览器未允许保存，请保留当前页面并重试'}};$('#modal').showModal()};
$('#history').onclick=()=>{let h=[];try{h=JSON.parse(localStorage.getItem('nylos-glow-full-nylos-body-v2')||'[]')}catch(e){}$('#modalContent').innerHTML='<h2>已保存的身体记录</h2>'+(h.length?h.map(r=>'<p>'+esc(r.date)+'</p>'+entries(r.marks)).join('<div class="divider"></div>'):'<p class="empty">还没有保存记录完成描述后，确认即可保存</p>');$('#modal').showModal()};$('#close').onclick=()=>$('#modal').close();render();
