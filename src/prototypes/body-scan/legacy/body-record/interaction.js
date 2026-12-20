
const $=s=>document.querySelector(s), esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fromPractice = parent !== window;
let bodySide = 'front';
let marks=[fresh()],current=0,expanded=true;function fresh(){return {figure:3,degree:'',location:'',description:'',words:[],x:null,y:null}}let allWords=['疼','胀','紧','酸','麻','沉','热','凉','刺','跳动','暖','松','轻','没有明显感觉','说不清','暂时不想描述'];let areaList=['头部','胸部','上腹部','下腹部','左肩','右肩','全身','说不清位置'];
function locate(x,y) {
  const back = bodySide === 'back';
  const lateral = bodySide==='left'||bodySide==='right';
  const side = lateral ? (bodySide==='left'?'左':'右') : (back ? x < .5 : x > .5) ? '左' : '右';
  if(lateral && y>=.17 && y<.59){
    const across=bodySide==='left'?x:1-x;
    if(y<.24)return side+'肩';
    if(Math.abs(across-(.66-y*.42))<.085)return side+(y<.37?'上臂':y<.5?'前臂':'手部');
    if(across>.54)return y<.4?'上背部':y<.51?'下背部':'臀部';
    return y<.37?'胸部':y<.46?'上腹部':y<.52?'下腹部':side+'大腿';
  }
  const offset = Math.abs(x-.5);
  if (y < .13) return '头部';
  if (y < .17) return '颈部';
  if (y < .23 && offset > .17) return side+'肩';
  if (y < .37) return offset > .225 ? side+'上臂' : back ? '上背部' : '胸部';
  if (y < .59 && offset > .295) return side+(y < .5 ? '前臂' : '手部');
  if (y < .45) return back ? '中背部' : '上腹部';
  if (y < .52) return back ? '下背部' : '下腹部';
  if (y < .61 && back) return '臀部';
  return side+(y < .68 ? '大腿' : y < .75 ? '膝部' : y < .9 ? '小腿' : '足部');
}

function valid(x,y){
  if(!loaded||x<0||x>1||y<0||y>1)return false;
  const pixels=model.getContext('2d').getImageData(Math.round(x*288)-4,Math.round(y*840)-4,9,9).data;
  for(let i=3;i<pixels.length;i+=4)if(pixels[i]>30)return true;
  return false;
}
const degreeDialog = $('#degree');
const degrees = ['轻度','中度','重度'];
const scale = $('#degree-scale');
scale.innerHTML = degrees.map(label =>
  `<button type="button" aria-label="${label}">${'<i></i>'.repeat(8)}</button>`
).join('');

function paintDegree(value) {
  const level = degrees.indexOf(value);
  degreeDialog.dataset.degree = value;
  $('#degree-label').textContent = value;
  $('#degree-clear').textContent = value ? '清除' : '跳过';
  scale.querySelectorAll('button').forEach((button,index) =>
    button.setAttribute('aria-pressed', String(index === level)));
  scale.querySelectorAll('i').forEach((tick,index) =>
    tick.classList.toggle('lit',index < ([6,12,24][level] || 0)));
  const pin = $('#pins .selected');
  if (pin) pin.dataset.degree = value;
}

let advanceTimer;
function chooseDegree() {
  const mark = marks[current];
  paintDegree(mark.degree);
  shell.classList.toggle('zoom',mark.x !== null && angle===0 && mark.y > .18 && mark.y < .56);
  shell.style.setProperty("--zoom-y", Math.min(-30, 39 - mark.y * 212) + "%");
  shell.classList.add('choosing');
  degreeDialog.classList.toggle('upper', mark.y >= .56);
  degreeDialog.showModal();
}
function finishDegree(value) {
  clearTimeout(advanceTimer);
  marks[current].degree = value;
  degreeDialog.close();
  shell.classList.remove('choosing','zoom');
  render();
  showEditor(true);
}
scale.querySelectorAll('button').forEach((button,index) => {
  button.onclick = () => {
    clearTimeout(advanceTimer);
    paintDegree(degrees[index]);
    advanceTimer = setTimeout(() => finishDegree(degrees[index]), 650);
  };
});
$('#change-degree').onclick = chooseDegree;
$('#degree-clear').onclick = () => finishDegree('');
degreeDialog.oncancel = () => {
  clearTimeout(advanceTimer);
  shell.classList.remove('choosing','zoom');
  paintDegree(marks[current].degree);
};

function renderPins(){
  $('#pins').innerHTML=marks.map((mark,index)=>{
    if(!visibleAt(mark))return '';
    const label=[mark.location||'待确认',...mark.words].join(' · ');
    return `<div data-degree="${esc(mark.degree)}" class="pin ${index===current?'selected':''} ${mark.x>.5?'label-left':''}"
      style="left:${mark.x*100}%;top:${mark.y*100}%"><span>${index+1} · ${esc(label)}</span></div>`;
  }).join('');
}

function render(){let m=marks[current];
$('#change-degree').textContent = '感受程度 · ' + (m.degree || '选填') + '  ›';
$('#location').value=m.location;$('#description').value=m.description;$('#tabs').innerHTML=marks.map((a,i)=>`<button class="chip ${i===current?'active':''}" data-index="${i}">${i+1} · ${esc(a.location||'待定位')}</button>`).join('');$('#tabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{current=+b.dataset.index;flipBody(marks[current].side||bodySide)});renderPins();
const wordButton=w=>`<button class="chip ${m.words.includes(w)?'active':''}" aria-pressed="${m.words.includes(w)}">${w}</button>`;$('#words').innerHTML='<div class="word-grid">'+allWords.slice(0,13).map(wordButton).join('')+'</div><div class="word-other">'+allWords.slice(13).map(wordButton).join('')+'</div>';$('#words').querySelectorAll('button').forEach(b=>b.onclick=()=>{$('#status').textContent='';let w=b.textContent;const special=['没有明显感觉','说不清','暂时不想描述'];m.words=m.words.includes(w)?m.words.filter(a=>a!==w):special.includes(w)?[w]:[...m.words.filter(a=>!special.includes(a)),w];render()});$('#remove').hidden=false;$('#more').textContent=expanded?'收起':'展开更多';updateCamera()}
$('#areas').innerHTML=areaList.map(a=>`<button class="chip">${a}</button>`).join('');$('#areas').querySelectorAll('button').forEach(b=>b.onclick=()=>{let m=marks[current];m.location=b.textContent;$('#status').textContent='';render()});
$('#location').oninput=e=>{marks[current].location=e.target.value;$('#status').textContent='';let p=$('#pins .selected span');if(p)p.textContent=(current+1)+' · '+e.target.value;updateCamera()};$('#description').oninput=e=>{marks[current].description=e.target.value;$('#status').textContent='';updateCamera()};$('#more').onclick=()=>{expanded=!expanded;render()};
const figureHit = $('#hit');
let press = null;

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
  if (open) shell.classList.remove('previewing');
  mapStatus.textContent='';
  $('#status').textContent='';
  const wasOpen = !editor.hidden;
  editor.hidden = !open;
  if (open && !wasOpen) {
    $('.panel').scrollTop = 0;
    $('#overview').focus({preventScroll:true});
  }
  if (!open && wasOpen) figureHit.focus({preventScroll:true});
  updateCamera();
}

function hasContent(m){return Boolean(m.x!==null||m.degree||m.location.trim()||m.description.trim()||m.words.length)}
function validEntry(m){return Boolean(m.location.trim()&&(m.description.trim()||m.words.length))}
function newMark(){const empty=marks.findIndex(m=>!hasContent(m));current=empty<0?marks.push(fresh())-1:empty;}
function updateCamera() {
  const mark = marks[current];
  const focused = !editor.hidden && visibleAt(mark);

  if (focused) {
    shell.style.setProperty('--focus-x',mark.x * 100 + '%');
    shell.style.setProperty('--focus-y',mark.y * 100 + '%');
  }
  shell.classList.toggle('has-focus', focused);
  shell.classList.toggle('is-editing', !editor.hidden);
  shell.classList.toggle('direct-edit', !editor.hidden && !focused);
  const hasEntry = marks.some(hasContent), count=marks.filter(validEntry).length;
  shell.classList.toggle('populated', hasEntry);
  $('#add').hidden = !hasEntry || !editor.hidden;
  $('#review').hidden = !editor.hidden;$('#confirm-mark').hidden=editor.hidden;
  $('#review').textContent=count?'预览本次记录（'+count+'处）':hasEntry?'查看待补充感受':'暂不记录，结束练习';
  $('#write').hidden = !editor.hidden;
  $('#mark-summary').hidden=!editor.hidden;
  $('#mark-summary').innerHTML=marks.map((m,i)=>hasContent(m)?`<button class="entry mark-summary" data-i="${i}">${i+1} · ${esc(m.location||'待定位')} ${esc(m.degree)} ${esc(m.words.join(' · ')||m.description||'待补充')}　›</button>`:'').join('');
  $('#mark-summary').querySelectorAll('button').forEach(b=>b.onclick=()=>{current=+b.dataset.i;flipBody(marks[current].side||bodySide);showEditor(true)});


}

$('#write').onclick = () => {
  newMark();render();showEditor(true);
  $('#location').focus();
};
$('#overview').onclick = () => showEditor(false);
$('#confirm-mark').onclick=()=>{if(!validEntry(marks[current])){$('#status').textContent='请填写部位，并选择感受词或补充描述';$('#status').scrollIntoView({block:'nearest'});return}showEditor(false);render();openPreview()};
function placePoint(x, y, feedback = true) {
  if (!valid(x,y)) {
    const feedbackTarget = editor.hidden ? mapStatus : $('#status');
    feedbackTarget.textContent = '请点人体轮廓附近，或直接输入部位名称';
    return;
  }
  if (feedback) {shell.classList.remove("previewing");newMark();}
  Object.assign(marks[current], {x, y, angle, side:bodySide, location:locate(x,y)});
  $('#status').textContent = '';
  render();
  if (feedback) {
    mapStatus.textContent = '';
    chooseDegree();
    window.NylosHaptics('mark', 'body-record');
    /* A soft haptic is enough for a location mark. */
  }
}

function pointerLocation(event) {
  const box = figureHit.getBoundingClientRect();
  return [(event.clientX-box.left)/box.width, (event.clientY-box.top)/box.height];
}

figureHit.onpointerdown = event => {
  if (!editor.hidden) return;
  window.top.NylosCue?.unlock();
  if (press || event.button !== 0) return;
  const [x,y] = pointerLocation(event);
  const box = figureHit.getBoundingClientRect();
  // 触控区域重叠时优先选择距离最近的标记。
  let near=-1, distance=24;
  marks.forEach((mark,index)=>{
    if(!visibleAt(mark))return;
    const delta=Math.hypot((mark.x-x)*box.width,(mark.y-y)*box.height);
    if(delta<distance){near=index;distance=delta;}
  });
  press = {id:event.pointerId, x:event.clientX, y:event.clientY, near, angle, moved:false};
  figureHit.setPointerCapture?.(event.pointerId);
};
figureHit.onpointermove = event => {
  if (press?.id !== event.pointerId) return;
  if (press.near < 0) {turn(press,event.clientX);return;}
  if (!press.moved && Math.hypot(event.clientX-press.x,event.clientY-press.y)<5) return;
  press.moved = true;
  current = press.near;
  placePoint(...pointerLocation(event), false);
};
figureHit.onpointerup = event => {
  if (press?.id !== event.pointerId) return;
  const ended = press;
  press = null;
  if (ended.rotating) {finishTurn();return;}
  if (ended.moved) {updateCamera();if(shell.classList.contains('previewing'))openPreview();return;}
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
    rotateTo(angle+90);
    return;
  }
  if (event.key !== 'Enter' && event.key !== ' ') return;
  event.preventDefault();
  placePoint(.5,.43);
};
$('#record-back').onclick = () => {
  if(shell.classList.contains('previewing')){shell.classList.remove('previewing');return}
  if(!editor.hidden){showEditor(false);return;}
  if (parent !== window) {if(!marks.some(hasContent)){parent.postMessage('nylos-body-back','*');return}$('#modalContent').innerHTML='<h2>离开身体记录？</h2><p>本次记录尚未保存。</p><button class="primary" id="stay-record">继续记录</button><button class="secondary" id="review-exit">查看并保存记录</button><button class="secondary" id="discard-exit">不保存，结束练习</button>';$('#stay-record').onclick=()=>$('#modal').close();$('#review-exit').onclick=()=>{$('#modal').close();showEditor(false);$('#review').click()};$('#discard-exit').onclick=()=>{$('#modal').close();parent.postMessage({type:'nylos-body-discard',hasAwareness:marks.some(validEntry)},'*')};$('#modal').showModal();} 
  else history.back();
};
$('#add').onclick=()=>{const empty=marks.findIndex(mark=>!hasContent(mark));current=empty<0?marks.push(fresh())-1:empty;render();$('#status').textContent='';showEditor(false);mapStatus.textContent='正在添加第'+(current+1)+'处感受';figureHit.focus({preventScroll:true})};$('#remove').onclick=()=>{marks.splice(current,1);if(!marks.length)marks=[fresh()];current=Math.max(0,current-1);showEditor(false);render()};
function entries(items){return scanCards(items,true)}
function openPreview(){
  if(!marks.some(hasContent))return;
  shell.classList.add('previewing');
  $('#preview-root').querySelector('.preview-list')?.scrollTo(0,0);
  document.dispatchEvent(new CustomEvent('scan-preview',{detail:{
    items:marks.flatMap((m,i)=>hasContent(m)?[{...m,index:i,valid:validEntry(m)}]:[]),
    crop(target,i){const m=marks[i];if(m)scanFigure.draw(target,scanFigure.angleOf(m),m)},
    leave(){shell.classList.remove('previewing')},
    edit(i){current=i;flipBody(marks[i].side);showEditor(true)},
    review(){$('#review').click()}
  }}));
}
function notify(t){$('#toast').textContent=t;$('#toast').hidden=false;setTimeout(()=>$('#toast').hidden=true,2600)}
$('#modal').onclose=()=>{if(!$('#modal').open)$('#modal').classList.remove('save-sheet')};
$('#review').onclick=()=>{
if(!shell.classList.contains('previewing') && marks.some(validEntry)){openPreview();return}
const items=marks.filter(hasContent);
if(!items.length){parent.postMessage('nylos-body-empty','*');return}
const bad=marks.findIndex(m=>hasContent(m)&&!validEntry(m));
const modal=$('#modal');
modal.classList.remove('save-sheet');
if(bad>=0){
  const complete=items.filter(validEntry).length;
  $('#modalContent').innerHTML='<h2>还有待补充的感受</h2><p>可以继续补充，也可以移除未完成的标记。</p><button class="primary" id="edit-incomplete">继续补充</button>'+
    (complete?'<button class="secondary" id="keep-valid">仅保留已完成的 '+complete+' 处，继续预览</button>':'')+
    '<button class="secondary" id="quit-incomplete">不保存，结束练习</button>';
  $('#edit-incomplete').onclick=()=>{
    modal.close();
    current=bad;
    flipBody(marks[current].side);
    showEditor(true);
  };
  $('#keep-valid')?.addEventListener('click',()=>{
    modal.close();
    marks=marks.filter(validEntry);
    current=0;
    flipBody(marks[0].side);
    showEditor(false);
    openPreview();
  });
  $('#quit-incomplete').onclick=()=>{modal.close();parent.postMessage({type:'nylos-body-discard',hasAwareness:complete>0},'*')};
  modal.showModal();
  return;
}
modal.classList.add('save-sheet');
$('#modalContent').innerHTML='<div class="preview-heading"><h2>本次身体记录</h2><p>点击任意一处，可以继续修改。</p></div><div class="preview-items">'+entries(items)+'</div><div class="preview-actions"><p class="hint">保存后可在「我的手册 · 我的记录」查看。</p><button class="primary" id="save">保存本次记录</button><button class="secondary" id="discard-record">不保存，结束练习</button><p class="hint" id="saveStatus" aria-live="polite"></p></div>';scanFigure.fill($('#modalContent'),items);
$('#modalContent').querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{current=marks.indexOf(items[+b.dataset.edit]);$('#modal').close();flipBody(marks[current].side||bodySide);showEditor(true)});$('#discard-record').onclick=()=>{$('#modal').close();parent.postMessage({type:'nylos-body-discard',hasAwareness:marks.some(validEntry)},'*')};$('#save').onclick=()=>{if($('#save').disabled)return;$('#save').disabled=true;try{let history=JSON.parse(localStorage.getItem('nylos-glow-full-nylos-body-v2')||'[]');const savedAt = new Date();
const savedRecord = {
  date: savedAt.toLocaleString('zh-CN', {timeZone:'Asia/Shanghai'}),
  savedAt: savedAt.toISOString(),
  marks: items
};
history.unshift(savedRecord);localStorage.setItem('nylos-glow-full-nylos-body-v2',JSON.stringify(history));$('#modal').close();notify('已保存这次身体记录');if(fromPractice)parent.postMessage({type:'nylos-body-draft', record:savedRecord},'*')}catch(e){$('#save').disabled=false;$('#saveStatus').textContent='浏览器未允许保存，请保留当前页面并重试'}};$('#modal').showModal()};
$('#history').onclick=()=>{let h=[];try{h=JSON.parse(localStorage.getItem('nylos-glow-full-nylos-body-v2')||'[]')}catch(e){}$('#modalContent').innerHTML='<h2>已保存的身体记录</h2>'+(h.length?h.map(r=>'<p>'+esc(r.date)+'</p>'+entries(r.marks)).join('<div class="divider"></div>'):'<p class="empty">还没有保存记录完成描述后，确认即可保存</p>');$('#modal').showModal()};$('#close').onclick=()=>$('#modal').close();
