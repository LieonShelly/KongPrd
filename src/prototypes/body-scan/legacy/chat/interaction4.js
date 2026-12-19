const voiceWave = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6.3 10.5a2.6 2.6 0 0 1 0 3m4.2-5.3a6.5 6.5 0 0 1 0 7.6m4.4-10a10.5 10.5 0 0 1 0 12.4"/></svg>';
let cancelChatVoice;

function mountChatVoice(form) {
 const message = form.querySelector('#message');
 const send = form.querySelector('.send');
 send.insertAdjacentHTML('beforebegin', `<button class="voice-trigger" type="button" aria-label="长按说话" aria-pressed="false">${voiceWave}</button>`);
 const composer = form.parentElement;
 composer.insertAdjacentHTML('afterend', `<div class="voice-overlay" hidden>
  <div class="voice-panel" role="status">
   <div class="voice-orb">${voiceWave}</div>
   <time class="voice-time" aria-hidden="true">0:00</time>
   <div class="voice-level" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
   <p class="voice-hint"></p>
   <p class="voice-note"></p>
  </div>
 </div>`);
 const trigger = form.querySelector('.voice-trigger');
 const overlay = composer.nextElementSibling;
 const time = overlay.querySelector('.voice-time');
 const hint = overlay.querySelector('.voice-hint');
 const note = overlay.querySelector('.voice-note');
 const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
 const canRecognize = window.isSecureContext && parent.location.protocol === 'https:' && Boolean(Recognition);
 let session;
 let press;

 function haptic(kind) {
  window.NylosHaptics(kind, 'chat-voice');
 }

 function finish(active, state, feedback = '') {
  if (session !== active) return;
  session = undefined;
  clearInterval(active.clock);
  clearTimeout(active.timeout);
  if (active.recognition && !active.ended) active.recognition.abort();
  overlay.hidden = true;
  overlay.dataset.state = 'idle';
  trigger.setAttribute('aria-pressed', 'false');
  if (state === 'complete') {
   trigger.dataset.complete = '';
   setTimeout(() => delete trigger.dataset.complete, 420);
   haptic('complete');
  }
  if (feedback) toast(feedback);
 }

 function finalize(active) {
  const transcript = active.transcript.trim();
  if (!transcript) {
   finish(active, 'idle', '没有听清，长按再试一次');
   return;
  }
  const separator = message.value && !/\s$/.test(message.value) ? ' ' : '';
  message.value += separator + transcript;
  message.dispatchEvent(new Event('input', {bubbles:true}));
  finish(active, 'complete', '语音已转成文字，可以编辑后发送');
 }

 function begin() {
  const active = {transcript:'', ended:false, released:false};
  session = active;
  overlay.hidden = false;
  overlay.dataset.state = 'listening';
  trigger.setAttribute('aria-pressed', 'true');
  hint.textContent = '松手结束 · 上滑取消';
  note.textContent = canRecognize
   ? '浏览器将识别语音，文字会填入输入框'
   : '语音交互演示 · 可以用系统键盘听写输入';
  time.textContent = '0:00';
  const start = performance.now();
  active.clock = setInterval(() => {
   const elapsed = Math.floor((performance.now() - start) / 1000);
   time.textContent = `${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, '0')}`;
   if (elapsed >= 60) release();
  }, 150);
  haptic('press');
  if (!canRecognize) return;

  try {
   const recognition = new Recognition();
   active.recognition = recognition;
   recognition.lang = 'zh-CN';
   recognition.continuous = true;
   recognition.onresult = event => {
    if (session !== active) return;
    active.transcript = Array.from(event.results)
     .filter(result => result.isFinal)
     .map(result => result[0].transcript).join('');
   };
   recognition.onend = () => {
    active.ended = true;
    if (session === active && active.released) finalize(active);
   };
   recognition.onerror = event => {
    if (event.error === 'no-speech') return;
    finish(active, 'idle', '暂时无法使用语音识别，可以用系统键盘听写');
   };
   recognition.start();
  } catch {
   finish(active, 'idle', '暂时无法使用语音识别，可以用系统键盘听写');
  }
 }

 function release() {
  const active = session;
  const cancelled = press?.cancelled;
  clearTimeout(press?.delay);
  press = undefined;
  if (!active || active.released) return;
  if (cancelled) {
   finish(active, 'idle', '已取消');
   return;
  }
  if (!canRecognize) {
   finish(active, 'complete', '说话演示已结束');
   return;
  }
  if (active.ended) {
   finalize(active);
   return;
  }
  active.released = true;
  clearInterval(active.clock);
  overlay.dataset.state = 'processing';
  hint.textContent = '正在转成文字…';
  active.timeout = setTimeout(() => finalize(active), 3500);
  try { active.recognition.stop(); } catch { finalize(active); }
 }

 function arm(input) {
  if (press || session) return;
  press = input;
  press.delay = setTimeout(begin, 260);
 }

 function cancel() {
  clearTimeout(press?.delay);
  press = undefined;
  if (session) finish(session, 'idle');
 }

 trigger.addEventListener('contextmenu', event => event.preventDefault());
 trigger.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0 || press || session) return;
  event.preventDefault();
  trigger.setPointerCapture(event.pointerId);
  message.blur();
  arm({pointerId:event.pointerId, startY:event.clientY});
 });
 trigger.addEventListener('pointermove', event => {
  if (press?.pointerId !== event.pointerId) return;
  press.cancelled = press.startY - event.clientY >= 55;
  if (!session) return;
  overlay.dataset.state = press.cancelled ? 'cancel' : 'listening';
  hint.textContent = press.cancelled ? '松手取消' : '松手结束 · 上滑取消';
 });
 trigger.addEventListener('pointerup', event => {
  if (press?.pointerId !== event.pointerId) return;
  if (!session) toast('长按声波键说话');
  release();
 });
 for (const type of ['pointercancel', 'lostpointercapture']) {
  trigger.addEventListener(type, event => {
   if (press?.pointerId === event.pointerId) cancel();
  });
 }
 trigger.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
   cancel();
   return;
  }
  if (![' ', 'Enter'].includes(event.key)) return;
  event.preventDefault();
  if (!event.repeat) arm({key:event.key});
 });
 trigger.addEventListener('keyup', event => {
  if (press?.key !== event.key) return;
  event.preventDefault();
  release();
 });
 trigger.addEventListener('blur', () => {
  if (press?.key) cancel();
 });
 trigger.addEventListener('click', event => {
  if (event.detail !== 0 || press) return;
  if (session) release();
  else begin();
 });
 cancelChatVoice = cancel;
}

window.onNylosSuspend = () => cancelChatVoice?.();
window.addEventListener('pagehide', () => cancelChatVoice?.());
document.addEventListener('visibilitychange', () => {
 if (document.hidden) cancelChatVoice?.();
});

let chatResume=null;
let chatNickname='你';
try { chatNickname=JSON.parse(localStorage.getItem('nylos-glow-profile'))?.nickname?.trim() || '你'; } catch {}

function chatPrompt(mode) {
 return mode==='task' ? `现在${chatNickname}想处理什么事情？` : `今天${chatNickname}想聊点什么？`;
}
const openChatDialog = modal;
modal = function(title, body, tone = 'silver') {
 const sheet = document.querySelector('#sheet');
 sheet.dataset.dialogTone = tone;
 openChatDialog(title, body);
};
function quickChatMenu(id){
 const r=records.find(x=>x.id===id);if(!r)return;
 let prefs=[0,0,0,0];try{prefs=JSON.parse(localStorage.getItem('nylos-glow-full-nylos-preference-demo-v1'))?.prefs||prefs}catch{}
 const dims=[['温和共情','清晰直接'],['先回应感受','先梳理问题'],['简短一点','充分展开'],['一次一步','先看全局']];
 modal('对话菜单','<h3>对话风格</h3><div class="quick-grid">'+[0,1,2,3].map(i=>'<button class="chip" data-quick-pref="'+i+'">'+dims[i][prefs[i]]+'</button>').join('')+'</div><h3>快捷菜单</h3><button class="quick-item" id="quick-body">做个身体扫描 <span><svg class="ui-sign ui-sign-next" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></span></button><button class="quick-item" id="quick-switch">'+(r.mode==='task'?'聊聊自己':'帮我应对一件事')+' <span><svg class="ui-sign ui-sign-next" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></span></button><button class="quick-item" id="quick-new">换个话题 <span><svg class="ui-sign ui-sign-next" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></span></button><button class="quick-item" id="quick-end">这次先聊到这里 <span><svg class="ui-sign ui-sign-next" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></span></button>','conversation');
 document.querySelectorAll('[data-quick-pref]').forEach(b=>b.onclick=()=>{const i=+b.dataset.quickPref;prefs[i]=1-prefs[i];b.textContent=dims[i][prefs[i]];try{const old=JSON.parse(localStorage.getItem('nylos-glow-full-nylos-preference-demo-v1'))||{};old.prefs=prefs;localStorage.setItem('nylos-glow-full-nylos-preference-demo-v1',JSON.stringify(old))}catch{};toast('交流偏好已保存到本地演示')});
 $('#quick-body').onclick=()=>{chatResume=id;save();$('#sheet').close();NylosBridge.route('body',{fromChat:true,chatId:id,draft:$('#message')?.value||''})};
 $('#quick-switch').onclick=()=>{const mode=r.mode==='task'?'self':'task';$('#sheet').close();startNewChat(mode)};
 $('#quick-new').onclick=()=>{$('#sheet').close();startNewChat(r.mode)};
 $('#quick-end').onclick=()=>{save();$('#sheet').close();renderList();NylosBridge.report('history',false)};
}
function startNewChat(mode){const id='new-'+Date.now()+'-'+Math.random().toString(36).slice(2,6);records.unshift({id,title:'新对话',mode,updated:Date.now(),messages:[]});openChat(id);NylosBridge.report('history',true);}
let activeMessageCopy;
document.addEventListener('pointerdown', event => {
 if (!activeMessageCopy?.contains(event.target)) closeMessageCopy();
}, true);
document.addEventListener('keydown', event => {
 if (event.key === 'Escape') closeMessageCopy();
});

function closeMessageCopy() {
 if (activeMessageCopy) activeMessageCopy.hidden = true;
 activeMessageCopy = undefined;
}

function mountMessageCopy(log) {
 log.querySelectorAll('.bubble').forEach(bubble => {
  const text = document.createElement('div');
  text.className = 'message-text';
  text.append(...bubble.childNodes);
  bubble.append(text);
  const copy = document.createElement('button');
  copy.type = 'button';
  copy.className = 'message-copy';
  copy.setAttribute('aria-label', '复制这条消息');
  copy.textContent = '复制';
  copy.hidden = true;
  bubble.tabIndex = 0;
  bubble.setAttribute('aria-keyshortcuts', 'Shift+F10');
  let press;
  function cancelPress() {
   clearTimeout(press?.timer);
   press = undefined;
  }
  function openCopyMenu() {
   if (activeMessageCopy === copy) return;
   closeMessageCopy();
   activeMessageCopy = copy;
   copy.hidden = false;
   window.NylosHaptics('tap', 'chat-copy');
  }
  bubble.addEventListener('pointerdown', event => {
   if (event.button !== 0 || !event.isPrimary || event.target === copy ||
       bubble.hasAttribute('data-manual-copy')) return;
   cancelPress();
   press = {id:event.pointerId, x:event.clientX, y:event.clientY, timer:setTimeout(openCopyMenu, 450)};
  });
  bubble.addEventListener('pointermove', event => {
   if (press?.id === event.pointerId &&
       Math.hypot(event.clientX - press.x, event.clientY - press.y) > 10) cancelPress();
  });
  for (const type of ['pointerup', 'pointercancel', 'pointerleave']) {
   bubble.addEventListener(type, cancelPress);
  }
  bubble.addEventListener('contextmenu', event => {
   if (bubble.hasAttribute('data-manual-copy')) return;
   event.preventDefault();
   cancelPress();
   openCopyMenu();
  });
  bubble.addEventListener('keydown', event => {
   if (event.target !== bubble || !(event.key === 'ContextMenu' || event.key === 'F10' && event.shiftKey)) return;
   event.preventDefault();
   openCopyMenu();
   copy.focus();
  });
  copy.onclick = async () => {
   closeMessageCopy();
   const content = text.textContent;
   try {
    await navigator.clipboard.writeText(content);
    toast('已复制');
    return;
   } catch {}

   const field = document.createElement('textarea');
   field.className = 'chat-copy-buffer';
   field.readOnly = true;
   field.value = content;
   document.body.append(field);
   let copied = false;
   try {
    field.focus({preventScroll:true});
    field.select();
    field.setSelectionRange(0, field.value.length);
    copied = document.execCommand('copy');
   } catch {} finally {
    field.remove();
   }
   if (copied) {
    toast('已复制');
    return;
   }
   if (text.isConnected) {
    bubble.dataset.manualCopy = '';
    const range = document.createRange();
    range.selectNodeContents(text);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    toast('请长按消息，用系统菜单复制');
   }
  };
  bubble.append(copy);
 });
}
const pendingReplies = new Set();
function queueDemoReply(record) {
 pendingReplies.add(record.id);
 setTimeout(() => {
  pendingReplies.delete(record.id);
  if (!records.includes(record)) return;
  record.messages.push({id:'a'+Date.now(),role:'ai',text:'这条消息已加入演示对话。真实 App 会结合前文和你的交流偏好继续回应。'});
  save();
  if (current === record.id) {
   const draft = $('#message')?.value;
   openChat(record.id);
   if (draft) $('#message').value = draft;
  }
 }, 1100);
}
const oldOpenChat=openChat;
openChat=function(...args){
 cancelChatVoice?.();
 closeMessageCopy();
 oldOpenChat(...args);
 const form=document.querySelector('#chat:not([hidden]) #form');
 if(form) {
  mountChatVoice(form);
  const log = document.querySelector('.chat-log');
  mountMessageCopy(log);
  if (pendingReplies.has(args[0])) {
   log.querySelector('.note').insertAdjacentHTML('beforebegin',
    '<div class="bubble reply-wait" role="status"><i></i>正在回复…</div>');
   form.querySelector('.send').disabled = true;
  }
 }
 chatResume=args[0];
 NylosBridge.report('history',true);
};
const oldRenderList=renderList;
renderList=function(){
 cancelChatVoice?.();
 closeMessageCopy();
 oldRenderList();
 NylosBridge.report('history',false);
};
window.onNylosNavigate=(route,payload={})=>{
 if(typeof payload.nickname==='string') chatNickname=payload.nickname.trim() || '你';
 if(payload.chatId && records.some(record=>record.id===payload.chatId)){
  openChat(payload.chatId);
  if(payload.draft) $('#message').value=payload.draft;
  chatResume=null;
 }else if(route==='talk'||route==='task'){
  const mode=route==='task'?'task':'self';
  if(!payload.newConversation&&current&&records.find(r=>r.id===current)?.mode===mode) openChat(current);
  else startNewChat(mode);
  if(payload.draft && !$('#message').value) $('#message').value=payload.draft;
 }else if(payload.resetSearch){
  chatResume=null;
  query='';
  filter='all';
  renderList();
 }else if(chatResume){
  openChat(chatResume);
  chatResume=null;
 }else renderList();
 const body=payload.bodyRecord;
 if(body && Array.isArray(body.marks) && body.marks.length && $('#message')){
  const lines=body.marks.map(m=>[m.location,[...(m.words||[]),m.description].filter(Boolean).join('、')].filter(Boolean).join('：')).filter(Boolean);
  if(lines.length){const field=$('#message');field.value=[field.value,'刚才的身体感受：\n'+lines.join('\n')].filter(Boolean).join('\n\n');field.dispatchEvent(new Event('input',{bubbles:true}));toast('已带入输入框，可编辑后发送');}
 }
};
document.querySelector('#home').onclick=()=>NylosBridge.route('home');document.querySelector('#me').onclick=()=>NylosBridge.route('manual');
window.onNylosNavigate('@@route@@'||'history');
