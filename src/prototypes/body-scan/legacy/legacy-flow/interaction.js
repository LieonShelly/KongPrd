
(()=>{
  const app=document.getElementById('app'),top=document.getElementById('top'),screen=document.getElementById('screen');
  let nickname='你';
  const HISTORY_KEY='nylos-glow-full-niros-conversation-history-v1';
  const state={view:'home',source:'home',method:'basic',round:0,mode:'first',emotion:'',reflection:'',inhaleTimer:0,exhaleTimer:0,holding:false,orbSession:'orb',bodyRounds:0,bodyView:'front',areas:[],bodyMarks:[],activeBodyMark:null,bodyCleanup:null,sensation:'',talk:[],task:[],taskTurns:0,taskStarted:false,talkId:'',taskId:'',recordId:''};
  let phaseTimer=0;
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const readHistory=()=>{try{const data=JSON.parse(localStorage.getItem(HISTORY_KEY)||'[]');return Array.isArray(data)?data:[]}catch{return[]}};
  const writeHistory=items=>localStorage.setItem(HISTORY_KEY,JSON.stringify(items));
  const dateLabel=stamp=>{const d=new Date(stamp),today=new Date(),same=d.toDateString()===today.toDateString();return same?`今天 ${d.toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false})}`:d.toLocaleDateString('zh-CN',{month:'long',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false})};
  function saveConversation(mode){const items=mode==='talk'?state.talk:state.task;if(!items.length)return;const id=mode==='talk'?state.talkId:state.taskId,now=new Date().toISOString(),history=readHistory(),first=items.find(x=>x.kind==='user'),index=history.findIndex(x=>x.id===id),record={id:id||`${mode}-${Date.now()}-${Math.random().toString(36).slice(2,7)}`,mode,title:mode==='talk'?'聊聊自己':'帮我应对一件事',preview:first?.text||'这次对话',updatedAt:now,messages:items.map(x=>({...x}))};if(mode==='talk')state.talkId=record.id;else state.taskId=record.id;if(index>=0){record.createdAt=history[index].createdAt||now;history[index]=record}else{record.createdAt=now;history.push(record)}writeHistory(history)}
  const button=(label,fn,cls='plain')=>`<button class="${cls}" data-act="${fn}">${label}</button>`;
  function header(title='',back='home',right=''){top.innerHTML=`<button data-act="${back}"><svg class="ui-sign ui-sign-back" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg> 返回</button><h2>${title}</h2><span class="right">${right}</span>`}
  function page(name,html,{title='',back='home',home=false}={}){if(state.bodyCleanup){state.bodyCleanup();state.bodyCleanup=null}cancelBreath();state.view=name;app.classList.toggle('home',home);app.classList.toggle('orb-mode',['orb','methods','science','emotion','accept','release','reflect','routes'].includes(name));app.classList.toggle('immersive',['orb','methods','science','emotion','accept','release','reflect','routes','talkEntry','talkChat','taskEntry','taskChat','recordDetail'].includes(name));header(title,back);screen.className='screen';screen.innerHTML=html;app.querySelectorAll('.bottom-nav button').forEach(b=>b.classList.toggle('active',b.dataset.nav===(name==='companion'?'companion':'home')));window.scrollTo({top:0,behavior:'instant'});bind();NylosBridge.report('home',app.classList.contains('immersive'),name==='orb'?'tunnel':name==='calm'?'dynamic':['methods','science'].includes(name)?'pure-black':'static')}
  function home(){page('home',`<h1 class="hero">现在的你，<br>更需要什么呢？</h1><div class="home-list"><button data-act="talkEntry"><span><small>01</small>&emsp;聊聊自己</span><i><svg class="ui-sign ui-sign-external" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 18L18 6M8 6h10v10"/></svg></i></button><button data-act="calm"><span><small>02</small>&emsp;先缓缓</span><i><svg class="ui-sign ui-sign-external" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 18L18 6M8 6h10v10"/></svg></i></button><button data-act="taskEntry"><span><small>03</small>&emsp;帮我应对一件事</span><i><svg class="ui-sign ui-sign-external" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 18L18 6M8 6h10v10"/></svg></i></button></div>`,{home:true});top.innerHTML='<span></span><h2></h2><span></span>'}
  function sound(){page('sound',`<h1>现在想听什么？</h1><div class="tool-list"><button class="tool" data-act="soundWait"><b>远岸海浪</b></button><button class="tool" data-act="soundWait"><b>林间细雨</b></button><button class="tool" data-act="soundWait"><b>森林溪流</b></button></div><p class="smallnote">音频待植入，先预览选择方式</p>`,{title:'听一会儿声音',back:'calm'})}
  function soundWait(){page('soundWait',`<div style="margin:auto 0;text-align:center"><h1>听一会儿声音</h1><p class="smallnote">新的自然声音频待确认后接入。</p>${button('先到这里','routes','primary')}</div>`,{title:'听一会儿声音',back:'sound'})}
  const methods = {
    basic: {name:'短周期节律呼吸', inhale:3, exhale:4, label:'短周期', description:'用较短的节拍，慢慢吸气，再放缓吐气。'},
    slow: {name:'长周期节律呼吸', inhale:4, exhale:5, label:'长周期', description:'把吸气和吐气各延长一秒，跟着更慢的节拍。'},
    box: {name:'方框呼吸', inhale:4, exhale:4, hold:4, label:'方框', description:'四个阶段等长，跟着同一节拍。'}
  };
  const methodKey = 'nylos-glow-breath-method';
  try {
    const saved = localStorage.getItem(methodKey);
    if (Object.hasOwn(methods, saved)) {
      state.method = saved;
    }
  } catch {}
  const breathIdle = '长按住光球，吐气时松手';
  let breathRunning = false;
  let breathInput = null;
  let releasePhase = null;

  function calm() {
    page('calm', `<h1 class="calm-title">此刻的${esc(nickname)}想怎么缓一缓？</h1>
      <div class="tool-list">
        <button class="tool" data-act="orb"><svg class="calm-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><ellipse cx="12" cy="12" rx="4" ry="8"/><path d="M4 12h16"/></svg><b>光球呼吸</b><small>一个人紧张焦虑？来跟着节奏呼吸一会儿</small></button>
        <button class="tool" data-act="bodyIntro"><svg class="calm-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="4" r="2"/><path d="M5 9h14m-7 0v6m0 0-4 6m4-6 4 6"/></svg><b>正念身体扫描</b><small>把注意力重新带回身体，觉察属于自己的感受</small></button>
        <button class="tool" data-act="sound"><svg class="calm-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="12" rx="3"/><path d="m6 8 12-5m-5 10h4m-4 3h4"/><circle cx="8" cy="14" r="2"/></svg><b>自然声音电台</b><small>如果你想去别处待一会儿…</small></button>
      </div>`);
    top.querySelector('h2').remove();
  }

  function breathPhases(method) {
    const inhale = {id:'inhale', text:'慢慢吸气', seconds:method.inhale, cue:'吸'};
    const exhale = {id:'exhale', text:'慢慢呼气', seconds:method.exhale, cue:'呼'};
    return method.hold ? [
      inhale,
      {id:'hold-in', text:'继续长按，屏气', seconds:method.hold, cue:'停'},
      exhale,
      {id:'hold-out', text:'呼气后，屏气', seconds:method.hold, cue:'停'}
    ] : [inhale, exhale];
  }

  function renderBreathPicker(selected) {
    const choices = Object.entries(methods);
    return `<div class="breath-picker">
      ${choices.map(([key, method]) => `<input class="breath-method-input" type="radio" name="breath-method" id="breath-${key}" value="${key}" aria-label="${method.name}" ${key===selected?'checked':''}>`).join('')}
      <div class="breath-summary">${choices.map(([key, method]) => `
        <div data-method-panel="${key}"><h1>${method.name}</h1><p>${method.description}</p></div>`).join('')}</div>
      <div class="breath-preview orb-space" aria-hidden="true"><div class="breath-preview-motion"><div class="orb"></div></div></div>
      <div class="breath-rhythm" aria-label="呼吸节拍">${choices.map(([key, method]) => `
        <p data-method-panel="${key}">${breathPhases(method).map(phase=>`${phase.cue} ${phase.seconds} 秒`).join(' · ')}</p>`).join('')}</div>
      <div class="breath-selector" role="group" aria-label="选择呼吸方式">${choices.map(([key, method]) => `<label for="breath-${key}">${method.label}</label>`).join('')}</div>
      <button class="breath-start" type="button" data-act="beginPractice">开始练习</button>
      <button class="breath-science-link" type="button" data-act="science">了解呼吸练习的科学依据 <span aria-hidden="true"><svg class="ui-sign ui-sign-external" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 18L18 6M8 6h10v10"/></svg></span></button>
    </div>`;
  }

  function methodsView() {
    page('methods', renderBreathPicker(state.method), {title:'光球呼吸',back:'calm'});
    screen.querySelectorAll('.breath-method-input').forEach(choice => choice.onchange = () => {
      state.method = choice.value;
      try { localStorage.setItem(methodKey, state.method); } catch {}
      window.NylosHaptics('tap', 'breath-method');
    });
  }

  function science() {
    page('science', `<article class="breath-evidence">
      <h1>关于慢呼吸和方框呼吸的研究发现</h1>
      <p>你知道人一生要呼吸多少次吗？</p>
      <p>按每分钟 16 次、活到 80 岁粗算，大约是 6.7 亿次。</p>
      <p>但有时候，我们会忘记自己每时每刻都在呼吸，<br><em lang="en">so....just don’t forget to breathe.</em></p>
      <section>
        <p>研究发现，<strong>规律练习慢呼吸，有助于减轻焦虑感。方框呼吸则有助于缓解当下的紧张感。</strong></p>
        <ul class="breath-reading">
          <li><a href="https://pubmed.ncbi.nlm.nih.gov/36871835/" target="_blank" rel="noopener noreferrer">慢呼吸与焦虑 · Birdee 等，2023</a></li>
          <li><a href="https://pubmed.ncbi.nlm.nih.gov/36630953/" target="_blank" rel="noopener noreferrer">方框呼吸等练习 · Balban 等，2023</a></li>
        </ul>
      </section>
    </article>`, {title:'',back:'methods'});
  }

  function orb(session='orb') {
    state.orbSession = session;
    state.round = 0;
    state.mode = 'first';
    orbView();
  }

  function orbView() {
    const method = methods[state.method];
    page('orb', `<div class="guide"><h1 id="guide" aria-live="polite">${breathIdle}</h1><div class="count" id="count" aria-hidden="true"></div></div>
      <div class="orb-space"><span class="halo"></span><button type="button" class="orb rest" id="orbButton" aria-label="${breathIdle}"></button></div>
      <button class="quiet" data-act="${state.orbSession==='body'?'bodyMap':'reflect'}">先到这里</button>`, {
        title:state.orbSession==='body'?'正念身体扫描':'', back:state.orbSession==='body'?'calm':'methods'
      });
    if (state.orbSession === 'orb') {
      top.querySelector('.right').innerHTML = `<button data-act="methods" aria-label="更换呼吸方式，当前${method.name}">${method.name} <svg class="ui-sign ui-sign-down" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>`;
      bind();
    }
    const target = document.getElementById('orbButton');
    target.oncontextmenu = event => event.preventDefault();
    target.onpointerdown = event => {
      if (event.button !== 0 || !startBreath(event.pointerId)) return;
      target.setPointerCapture?.(event.pointerId);
    };
    target.onpointerup = event => endBreathPress(event.pointerId);
    target.onpointercancel = target.onlostpointercapture = event => {
      if (breathInput === event.pointerId) cancelBreath();
    };
    target.onkeydown = event => {
      if (![' ','Enter'].includes(event.key)) return;
      event.preventDefault();
      if (!event.repeat) startBreath(event.key);
    };
    target.onkeyup = event => {
      if (![' ','Enter'].includes(event.key)) return;
      event.preventDefault();
      endBreathPress(event.key);
    };
    target.onblur = () => { if (breathInput !== null) cancelBreath(); };
  }

  function endBreathPress(input) {
    if (input !== breathInput) return;
    breathInput = null;
    window.NylosHaptics('release', 'breath');
    if (releasePhase) {
      const resume = releasePhase;
      releasePhase = null;
      resume();
    } else {
      cancelBreath('准备好了，再长按光球');
    }
  }

  function cancelBreath(message=breathIdle) {
    clearTimeout(phaseTimer);
    phaseTimer = 0;
    breathRunning = false;
    breathInput = null;
    releasePhase = null;
    const orbButton = document.getElementById('orbButton');
    if (!orbButton) return;
    orbButton.classList.remove('timed','full');
    orbButton.classList.add('rest');
    orbButton.style.removeProperty('--breath-time');
    delete orbButton.dataset.phase;
    document.getElementById('count').textContent = '';
    document.getElementById('guide').textContent = typeof message === 'string' ? message : breathIdle;
  }

  function startBreath(input) {
    if (breathRunning || phaseTimer) return false;
    breathRunning = true;
    breathInput = input;
    const phases = breathPhases(methods[state.method]);
    const orbButton = document.getElementById('orbButton');
    const count = document.getElementById('count');
    const guide = document.getElementById('guide');
    let phaseIndex = 0;
    let endsAt = performance.now();
    orbButton.classList.remove('rest');
    orbButton.classList.add('timed');

    function enterPhase() {
      const phase = phases[phaseIndex];
      if (phase.id === 'exhale' && breathInput !== null) {
        guide.textContent = '松手，慢慢吐气';
        count.textContent = '';
        orbButton.dataset.phase = 'release';
        releasePhase = () => { clearTimeout(phaseTimer); endsAt = performance.now(); enterPhase(); };
        phaseTimer = setTimeout(() => cancelBreath('准备好了，再长按光球'), 3000);
        return;
      }
      endsAt += phase.seconds * 1000;
      orbButton.style.setProperty('--breath-time', `${phase.seconds}s`);
      orbButton.dataset.phase = phase.id;
      orbButton.classList.toggle('full', phase.id === 'inhale' || phase.id === 'hold-in');
      guide.textContent = phase.id.startsWith('hold') ? `${phase.text} ${phase.seconds} 秒` : phase.text;
      tick();
    }

    function tick() {
      const remaining = endsAt - performance.now();
      if (remaining <= 0) {
        phaseIndex++;
        if (phaseIndex < phases.length) enterPhase();
        else finishBreath();
        return;
      }
      const seconds = Math.ceil(remaining / 1000);
      count.textContent = seconds;
      phaseTimer = setTimeout(tick, remaining - (seconds - 1) * 1000);
    }

    window.NylosHaptics('press', 'breath');
    enterPhase();
    return true;
  }

  function finishBreath() {
    cancelBreath();
    state.round++;
    window.NylosHaptics('complete', 'breath');
    if (state.round < (state.orbSession === 'body' ? 2 : 3) || state.mode === 'free') return;
    const next = state.orbSession === 'body' ? bodyMap : state.mode === 'second' ? releaseView : emotionView;
    phaseTimer = setTimeout(next, 700);
  }
  function emotionView(){page('emotion',`<div class="linen" style="margin:auto 0"><h1>${esc(nickname)}，<br>刚才感觉到了什么？</h1><div class="choices">${['紧张','委屈','难过','疲惫','平静','放松','安心','说不上来'].map(x=>`<button data-emotion="${x}">${x}</button>`).join('')}</div>${button('继续','accept','primary')}</div>`,{title:'光球呼吸',back:'orbView'});document.querySelectorAll('[data-emotion]').forEach(b=>b.onclick=()=>{state.emotion=b.dataset.emotion;document.querySelectorAll('[data-emotion]').forEach(x=>x.classList.toggle('selected',x===b))})}
  function accept(){if(!state.emotion)return;const pos=['平静','放松','安心'].includes(state.emotion),unknown=state.emotion==='说不上来';page('accept',`<div style="margin:auto 0;text-align:center"><h1>${pos?'让这份舒服多待一会儿。':unknown?'说不上来也没关系，我们先不用给它取名字。':'我愿意允许这份感受先在这里。'}</h1>${!pos&&!unknown?'<p>它是此刻的感受，不是全部的我。</p>':''}${button('带着它，继续呼吸','secondBreath','primary')}</div>`,{title:'光球呼吸',back:'emotionView'})}
  function secondBreath(){state.mode='second';state.round=0;orbView()}
  function releaseView(){const pos=['平静','放松','安心'].includes(state.emotion);page('release',`<div style="margin:auto 0;text-align:center"><h1>${pos?'愿意让这份舒适多停留一会儿吗？':'你愿意让这份感受松开一点吗？'}</h1><p class="smallnote">按自己的节奏，想继续几次都可以。</p>${button(pos?'继续感受':'试着松开一点','freeBreath','primary')}${button('先和它待一会儿','freeBreath','secondary')}${button('现在就结束','reflect','secondary')}</div>`,{title:'光球呼吸',back:'orbView'})}
  function freeBreath(){state.mode='free';state.round=0;orbView()}
  function reflect(){page('reflect',`<div style="margin:auto 0"><h1 style="text-align:center">现在感觉怎么样？</h1><div class="choices">${['松了一点','差不多','感觉更明显','说不上来'].map(x=>`<button data-feeling="${x}">${x}</button>`).join('')}</div>${button('继续','routes','primary')}</div>`,{title:'光球呼吸',back:'orbView'});document.querySelectorAll('[data-feeling]').forEach(b=>b.onclick=()=>{state.reflection=b.dataset.feeling;document.querySelectorAll('[data-feeling]').forEach(x=>x.classList.toggle('selected',x===b))})}
  function routes(){parent.postMessage({type:'nylos-completed'},'*');page('routes',`<div style="margin:auto 0"><h1 style="text-align:center">现在想怎么继续？</h1>${button('聊聊刚才的感受','talkEntry','plain')}${button('去面对一件事','taskEntry','plain')}${button('今天先到这里','home','secondary')}</div>`,{title:'先缓缓',back:'calm'})}
  function bodyIntro(){parent.postMessage('open-body-practice','*')}
  function bodyBreath(){state.method='basic';orb('body')}
  function bodyMap(){
page('bodyMap',`<h1>刚才哪里感觉最明显？</h1><p class="smallnote">点击人体标记具体位置，拖动标记可以微调。最多 3 处。</p><div class="body-map free-body-map" id="freeBodyMap" tabindex="0" role="group" aria-label="自由标记人体位置。按回车在身体中央添加标记，选中标记后可用方向键微调。"><div class="body-figure" role="img" aria-label="微微发光的原版正面人体"></div><div class="body-pins" id="bodyPins"></div></div><p class="smallnote" id="areaLabel" aria-live="polite">正在加载人体…</p><div class="body-mark-actions" id="bodyMarkActions"></div>${button('继续','bodyFeel','primary')}${button('跳过并返回','calm','secondary')}`,{title:'先看看身体',back:'calm'});
const map=document.getElementById('freeBodyMap'),pins=document.getElementById('bodyPins'),status=document.getElementById('areaLabel'),actions=document.getElementById('bodyMarkActions');
const img=new Image(),mask=document.createElement('canvas'),ctx=mask.getContext('2d',{willReadFrequently:true});let pixels=null,gesture=null,drag=null;
const source=getComputedStyle(map.querySelector('.body-figure')).backgroundImage.match(/^url\(["']?(.*?)["']?\)$/)?.[1];
function bounds(){const r=map.getBoundingClientRect(),iw=img.naturalWidth||512,ih=img.naturalHeight||1536,scale=Math.min(r.width/iw,r.height/ih);return{r,w:iw*scale,h:ih*scale,left:(r.width-iw*scale)/2,top:(r.height-ih*scale)/2}}
function local(e){const b=bounds();return{x:(e.clientX-b.r.left-b.left)/b.w,y:(e.clientY-b.r.top-b.top)/b.h}}
function onBody(p){if(!pixels||p.x<0||p.x>1||p.y<0||p.y>1)return false;const x=Math.min(mask.width-1,Math.floor(p.x*mask.width)),y=Math.min(mask.height-1,Math.floor(p.y*mask.height)),i=(y*mask.width+x)*4;return pixels[i+3]>20&&Math.max(pixels[i],pixels[i+1],pixels[i+2])>58}
function sync(){state.areas=state.bodyMarks.map((_,i)=>'位置 '+(i+1));status.textContent=state.bodyMarks.length?`已标记 ${state.bodyMarks.length} 处，拖动标记可微调。`:'点击人体上你感觉最明显的具体位置。'}
function positionPins(){const b=bounds();pins.querySelectorAll('[data-mark-id]').forEach(el=>{const m=state.bodyMarks.find(m=>m.id===el.dataset.markId);if(m){el.style.left=(b.left+m.x*b.w)+'px';el.style.top=(b.top+m.y*b.h)+'px';el.classList.toggle('selected',m.id===state.activeBodyMark)}})}
function remove(id){if(drag?.id===id)drag=null;state.bodyMarks=state.bodyMarks.filter(m=>m.id!==id);if(state.activeBodyMark===id)state.activeBodyMark=state.bodyMarks.at(-1)?.id||null;render();map.focus()}
function render(){pins.innerHTML=state.bodyMarks.map((m,i)=>`<button class="body-pin" data-mark-id="${m.id}" aria-label="标记 ${i+1}，可拖动或用方向键微调，按删除键移除" type="button"><span>${i+1}</span></button>`).join('');actions.innerHTML=state.bodyMarks.map((m,i)=>`<button class="mark-remove" data-remove-mark="${m.id}" aria-label="移除标记 ${i+1}">位置 ${i+1} ×</button>`).join('');actions.querySelectorAll('[data-remove-mark]').forEach(b=>b.onclick=()=>remove(b.dataset.removeMark));pins.querySelectorAll('[data-mark-id]').forEach(el=>{
el.onpointerdown=e=>{if(e.pointerType==='mouse'&&e.button!==0)return;e.preventDefault();e.stopPropagation();state.activeBodyMark=el.dataset.markId;const m=state.bodyMarks.find(m=>m.id===state.activeBodyMark);drag={id:m.id,pointerId:e.pointerId,origin:{x:m.x,y:m.y},start:local(e)};el.setPointerCapture(e.pointerId);el.focus({preventScroll:true});positionPins()};
el.onpointermove=e=>{if(!drag||drag.id!==el.dataset.markId||drag.pointerId!==e.pointerId)return;e.preventDefault();const q=local(e),p={x:drag.origin.x+q.x-drag.start.x,y:drag.origin.y+q.y-drag.start.y};if(onBody(p)){Object.assign(state.bodyMarks.find(m=>m.id===drag.id),p);positionPins()}};
el.onpointerup=e=>{if(!drag||drag.pointerId!==e.pointerId)return;drag=null;if(el.hasPointerCapture(e.pointerId))el.releasePointerCapture(e.pointerId);sync()};
el.onpointercancel=()=>{if(drag){Object.assign(state.bodyMarks.find(m=>m.id===drag.id),drag.origin);drag=null;positionPins();sync()}};
el.onfocus=()=>{state.activeBodyMark=el.dataset.markId;positionPins()};
el.onkeydown=e=>{if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();remove(el.dataset.markId);return}if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();const b=bounds(),m=state.bodyMarks.find(m=>m.id===el.dataset.markId),step=e.shiftKey?5:1,p={x:m.x+((e.key==='ArrowRight'?step:e.key==='ArrowLeft'?-step:0)/b.w),y:m.y+((e.key==='ArrowDown'?step:e.key==='ArrowUp'?-step:0)/b.h)};if(onBody(p)){Object.assign(m,p);positionPins()}};
});positionPins();sync()}
function add(p){if(!pixels){status.textContent='人体还在加载，请稍后再试。';return}if(!onBody(p)){status.textContent='请点在人体轮廓内，标记不会吸附到其他位置。';return}if(state.bodyMarks.length>=3){status.textContent='最多标记3处，可以先移除一处再添加。';return}const m={id:'b'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),x:p.x,y:p.y,view:'front'};state.bodyMarks.push(m);state.activeBodyMark=m.id;render()}
map.onpointerdown=e=>{if(e.target.closest('[data-mark-id]')||e.pointerType==='mouse'&&e.button!==0)return;gesture={id:e.pointerId,x:e.clientX,y:e.clientY}};
map.onpointerup=e=>{if(!gesture||gesture.id!==e.pointerId)return;const g=gesture;gesture=null;if(Math.hypot(e.clientX-g.x,e.clientY-g.y)<=8)add(local(e))};
map.onpointercancel=()=>{gesture=null};
map.onkeydown=e=>{if(e.target!==map||!['Enter',' '].includes(e.key))return;e.preventDefault();add({x:.5,y:.45});const active=pins.querySelector(`[data-mark-id="${state.activeBodyMark}"]`);active?.focus()};
img.onload=()=>{mask.width=img.naturalWidth;mask.height=img.naturalHeight;ctx.drawImage(img,0,0);pixels=ctx.getImageData(0,0,mask.width,mask.height).data;render()};
img.onerror=()=>{status.textContent='人体加载失败，请返回后重试。'};if(source)img.src=source;else img.onerror();
const observer=new ResizeObserver(positionPins);observer.observe(map);state.bodyCleanup=()=>{observer.disconnect();img.onload=null;img.onerror=null};render();if(!pixels)status.textContent='正在加载人体…';
}
  function bodyFeel(){page('bodyFeel',`<div style="margin:auto 0"><h1>现在的身体，是什么感觉？</h1><div class="choices">${['紧','沉','酸','麻','暖','轻','说不上来'].map(x=>`<button data-sense="${x}">${x}</button>`).join('')}</div>${button('完成觉察','bodyDone','primary')}${button('跳过','bodyDone','secondary')}</div>`,{title:'先看看身体',back:'bodyMap'});document.querySelectorAll('[data-sense]').forEach(b=>b.onclick=()=>{state.sensation=b.dataset.sense;document.querySelectorAll('[data-sense]').forEach(x=>x.classList.toggle('selected',x===b))})}
  function bodyDone(){page('bodyDone',`<div style="margin:auto 0"><h1>刚才你觉察到</h1><div class="scan-summary">${esc(state.bodyMarks.length?'已标记 '+state.bodyMarks.length+' 处具体位置':'还没有标记位置')}${state.sensation?' · '+esc(state.sensation):''}</div><p class="smallnote">带回对话与长期保存，需要分别征得你的同意。</p>${button('回到先缓缓','calm','primary')}${button('聊聊刚才的感受','talkEntry','secondary')}${button('今天先到这里','home','secondary')}</div>`,{title:'先看看身体',back:'calm'})}
  function talkEntry(){state.talk=[];state.talkId='';page('talkEntry',`<div class="linen"><h1>${esc(nickname)}，今天发生了什么？</h1><form id="talkEntryForm"><textarea placeholder="从你最想说的地方开始" aria-label="你想说的话"></textarea><button class="send" type="submit">发送</button></form></div>`,{title:'聊聊自己'});screen.classList.add('entry');document.getElementById('talkEntryForm').onsubmit=e=>{e.preventDefault();const t=e.target.querySelector('textarea').value.trim();if(!t)return;state.talk.push({kind:'user',text:t});state.talk.push({kind:'ai',text:'我在听。你愿意再说说，这件事对你来说最在意的是什么吗？'});saveConversation('talk');talkChat()}}
  function taskEntry(){state.task=[];state.taskId='';page('taskEntry',`<div class="linen"><h1>现在最想让我陪你处理哪件事？</h1><form id="taskEntryForm"><textarea placeholder="想到什么就说什么，不用先整理好。" aria-label="说说这件事"></textarea><button class="send" type="submit">发送</button></form></div>`,{title:'帮我应对一件事'});screen.classList.add('entry');document.getElementById('taskEntryForm').onsubmit=e=>{e.preventDefault();const t=e.target.querySelector('textarea').value.trim();if(!t)return;state.taskTurns=0;state.task=[{kind:'user',text:t},{kind:'ai',text:'这件事你已经开始了吗？现在是什么情况？'}];saveConversation('task');taskChat()}}
  function chatHtml(items){return `<div class="chat" id="chatLog">${items.map(m=>`<div class="bubble ${m.kind==='user'?'user':''}">${esc(m.text)}</div>`).join('')}</div><div class="chatbar"><form id="chatForm"><textarea rows="1" placeholder="继续说说……" aria-label="继续说说"></textarea><button type="submit" aria-label="发送"><svg class="ui-sign ui-sign-up" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5m-6 6 6-6 6 6"/></svg></button></form></div>`}
  function talkChat(){page('talkChat',chatHtml(state.talk),{title:'聊聊自己',back:'home'});chatForm('talk')}
  function taskChat(){page('taskChat',chatHtml(state.task),{title:'帮我应对一件事',back:'home'});chatForm('task')}
  function chatForm(mode){document.getElementById('chatForm').onsubmit=e=>{e.preventDefault();const t=e.target.querySelector('textarea').value.trim();if(!t)return;const arr=mode==='talk'?state.talk:state.task;arr.push({kind:'user',text:t});if(mode==='talk'){arr.push({kind:'ai',text:'我先确认一下：你说的重点是这件事带给你的感受，对吗？如果我理解偏了，你可以直接改。'});saveConversation(mode);talkChat()}else{const asks=['想到这件事，最拦住你的是什么？','接下来还差什么？如果只差一个动作，也可以告诉我。','你希望这件事先推进到哪里？','这里面有没有哪一小部分，是你几乎不用想就可以先开始的？','如果现在去做这一步，可能会有什么东西拦住你？'];const text=/焦虑|害怕|委屈|不敢|难过|心烦/.test(t)?'这件事好像也牵动了你的感受。想先聊聊这些感受，还是继续说这件事？':asks[Math.min(state.taskTurns++,asks.length-1)];arr.push({kind:'ai',text});saveConversation(mode);taskChat()}}}
  function companion(){const history=readHistory().sort((a,b)=>new Date(b.updatedAt)-new Date(a.updatedAt));const content=history.length?`<h1>你的对话记录</h1><div class="history-list">${history.map(r=>`<button class="history-card" data-record="${esc(r.id)}"><small>${esc(r.title||'对话')}</small><strong>${esc(r.preview||'这次对话')}</strong><time>${dateLabel(r.updatedAt)} · ${(r.messages||[]).length} 条消息</time><i><svg class="ui-sign ui-sign-next" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></i></button>`).join('')}</div><p class="privacy-note">记录只保存在当前浏览器中。</p>`:`<div class="empty-history"><div><div class="mark">∞</div><h2>还没有对话记录</h2><p>当你开始一次对话，<br>我们会在这里为你保存。</p>${button('开始聊聊','talkEntry','primary')}</div></div>`;page('companion',content,{title:'我的陪伴',back:'home'});screen.querySelectorAll('[data-record]').forEach(b=>b.onclick=()=>recordDetail(b.dataset.record))}
  function recordDetail(id){const record=readHistory().find(r=>r.id===id);if(!record){companion();return}state.recordId=id;page('recordDetail',`<div class="record-meta"><span>${esc(record.title||'对话记录')}</span><time>${dateLabel(record.updatedAt)}</time></div><div class="record-actions"><button data-continue="${esc(id)}">继续对话</button><button class="danger" data-delete="${esc(id)}">删除记录</button></div><div class="chat record-chat">${(record.messages||[]).map(m=>`<div class="bubble ${m.kind==='user'?'user':''}">${esc(m.text)}</div>`).join('')}</div>`,{title:'对话记录',back:'companion'});screen.querySelector('[data-continue]').onclick=()=>continueRecord(record);screen.querySelector('[data-delete]').onclick=()=>deleteRecord(id)}
  function continueRecord(record){const messages=(record.messages||[]).map(m=>({kind:m.kind==='user'?'user':'ai',text:String(m.text||'')}));if(record.mode==='task'){state.task=messages;state.taskId=record.id;state.taskTurns=Math.max(0,Math.floor(messages.length/2)-1);taskChat()}else{state.talk=messages;state.talkId=record.id;talkChat()}}
  function deleteRecord(id){if(!confirm('确定删除这条对话记录吗？删除后无法恢复。'))return;writeHistory(readHistory().filter(r=>r.id!==id));if(state.talkId===id)state.talkId='';if(state.taskId===id)state.taskId='';companion()}
  const actions={home,companion,calm,sound,soundWait,orb:()=>orb('orb'),orbView,methods:methodsView,science,beginPractice:()=>orb(),emotionView,accept,secondBreath,releaseView,freeBreath,reflect,routes,bodyIntro,bodyBreath,bodyMap,bodyFeel,bodyDone,talkEntry,talkChat,taskEntry,taskChat};
  window.onNylosNavigate=(route,payload={})=>{
    if(typeof payload.nickname==='string')nickname=payload.nickname.trim()||'你';
    if(route==='breath')methodsView();
    else if(route==='practice')orb();
    else if(route==='breath-science')science();
    else calm();
  };
  window.onNylosSuspend=cancelBreath;
  function bind(){screen.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>actions[b.dataset.act]?.());top.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>actions[b.dataset.act]?.());if(state.view==='companion')screen.querySelector('.history-intro')?.remove();if(['talkEntry','taskEntry'].includes(state.view))installExpandedEditor()}
  function installExpandedEditor(){const form=screen.querySelector('form'),input=form.querySelector('textarea');const expand=document.createElement('button');expand.type='button';expand.className='expand-note';expand.textContent='⤢ 展开';expand.setAttribute('aria-label','展开完整书写');form.append(expand);expand.onclick=()=>{const dialog=document.createElement('dialog');dialog.className='note-editor';dialog.innerHTML=`<form method="dialog" class="note-sheet"><header><button value="done" aria-label="收起并保留文字">↙ 收起</button><span>完整书写</span><button type="button" class="note-send">发送 <svg class="ui-sign ui-sign-up" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5m-6 6 6-6 6 6"/></svg></button></header><textarea aria-label="完整书写" placeholder="${esc(input.placeholder)}"></textarea></form>`;app.append(dialog);const full=dialog.querySelector('textarea');full.value=input.value;full.oninput=()=>{input.value=full.value};dialog.onclose=()=>{input.value=full.value;dialog.remove();input.focus()};dialog.querySelector('.note-send').onclick=()=>{if(!full.value.trim()){full.focus();return}input.value=full.value;dialog.close();form.requestSubmit()};dialog.showModal();full.focus()}}
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&state.view==='orb')cancelBreath()});
  app.querySelector('[data-nav="home"]').addEventListener('click',home);
  app.querySelector('[data-nav="companion"]').addEventListener('click',companion);
  app.querySelector('[data-nav="manual"]').setAttribute('aria-disabled','true');
})();
