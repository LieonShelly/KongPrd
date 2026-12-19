
(() => {
  if (!fullFeatureDemo) return;
  const key = 'nylos-app-session-v1';
  const journalKey = 'nylos-app-ratings-v1';
  const read = (name,fallback) => {
    try {return JSON.parse(localStorage.getItem(name)) ?? fallback;} catch {return fallback;}
  };
  const dailyKey = 'nylos-daily-checkins-v1';
  const today = () => new Intl.DateTimeFormat('sv-SE',{
    timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'
  }).format(new Date());
  const dailyForm = document.getElementById('daily-checkin-form');
  const dailyStatus = document.getElementById('daily-checkin-status');
  let session = read(key,null);
  const persist = () => {try {localStorage.setItem(key,JSON.stringify(session));} catch {}};
  const fresh = before => ({day:today(),before,completed:false,route:'home'});
  const leave = document.createElement('button');
  leave.className='session-exit';
  leave.textContent='结束本次使用';
  leave.hidden=current!=='home';
  stage.append(leave);
  const dialog=document.createElement('dialog');
  dialog.id='session-rating';
  dialog.setAttribute('aria-labelledby','session-title');
  dialog.classList.add('is-resume');
  dialog.innerHTML='<form><h2 id="session-title">继续上次的进度？</h2><div class="session-actions"><button type="submit">继续</button><button type="button">重新开始</button></div></form>';
  stage.append(dialog);
  const form=dialog.querySelector('form');
  const alternate=form.querySelector('button[type="button"]');
  const exitForm=document.getElementById('exit-checkin-form');
  const exitStatus=document.getElementById('exit-checkin-status');
  let previousRoute='home';
  function refreshRange(range) {
    range.previousElementSibling.querySelector('output span').textContent=range.value;
    range.style.setProperty('--fill',range.valueAsNumber*10+'%');
  }
  function resetRating(ratingForm,status) {
    ratingForm.reset();
    ratingForm.querySelectorAll('input').forEach(refreshRange);
    status.hidden=true;
  }
  for (const ratingForm of [dailyForm,exitForm]) {
    ratingForm.oninput=event=>{if(event.target.type==='range')refreshRange(event.target);};
  }
  function offer(next) {
    if(next==='out'){
      if(!session)return;
      window.suspendFeatures?.();
      resetRating(exitForm,exitStatus);
      show('checkout');
    } else if(!dialog.open) dialog.showModal();
  }
  function end(after) {
    if (session?.before || after) {
      try {
        const history=read(journalKey,[]);
        localStorage.setItem(journalKey,JSON.stringify([{before:session?.before,after,completed:session?.completed,savedAt:new Date().toISOString()},...history]));
      } catch {if(after){exitStatus.textContent='暂时无法保存，请重试';exitStatus.hidden=false;return;}}
    }
    session=null;persist();
    dialog.close();
    routeApp('home');
  }
  let replayCheckin = false;
  function enter() {
    const daily = read(dailyKey,{})[today()];
    if (daily && !replayCheckin) {session=fresh(daily.score);persist();if(introSeen)finishOpening();else startOpening();return;}
    window.suspendFeatures?.();
    resetRating(dailyForm,dailyStatus);
    if (replayCheckin && daily?.score) {
      for (const name of ['energy','mood']) {
        dailyForm.elements[name].value=daily.score[name];
        refreshRange(dailyForm.elements[name]);
      }
    }
    show('checkin');
  }
  dailyForm.onsubmit=event=>{
    event.preventDefault();
    const score={energy:dailyForm.elements.energy.valueAsNumber,mood:dailyForm.elements.mood.valueAsNumber};
    const log=read(dailyKey,{});
    log[today()]={score,savedAt:new Date().toISOString()};
    try {localStorage.setItem(dailyKey,JSON.stringify(log));}
    catch {dailyStatus.textContent='暂时无法保存，请重试';dailyStatus.hidden=false;return;}
    const showPrompt=!introSeen || replayCheckin;
    replayCheckin=false;
    session=fresh(score);persist();
    if(showPrompt)startOpening();
    else finishOpening();
  };
  exitForm.onsubmit=event=>{
    event.preventDefault();
    if(session) end({energy:exitForm.elements.energy.valueAsNumber,mood:exitForm.elements.mood.valueAsNumber});
  };
  document.getElementById('exit-skip').onclick=()=>end(null);
  form.onsubmit=event=>{event.preventDefault();dialog.close();routeApp(previousRoute);};
  alternate.onclick=()=>{session=null;persist();dialog.close();enter();};
  dialog.oncancel=event=>event.preventDefault();
  window.NylosSession={
    enter,
    replayCheckin(){replayCheckin=true;},
    isReplaying(){return replayCheckin;},
    checkpoint(route){if(session){session.route=route;persist();}},
    complete(){if(session){session.completed=true;persist();}},
    checkout(){if(!session){session=fresh(null);session.completed=true;persist();}offer('out');}
  };
  leave.onclick=()=>{
    if(session) offer('out');
  };
  new MutationObserver(()=>{leave.hidden=current!=='home';}).observe(document.querySelector('.home'),{attributes:true,attributeFilter:['class']});
  window.addEventListener('storage',event=>{
    // Body completion is signaled independently of storage.
    if(event.key==='nylos-glow-full-toolkit-v03') {
      const count=value=>Object.values(JSON.parse(value||'{}').toolRecords||{}).reduce((sum,list)=>sum+list.length,0);
      try {if(count(event.newValue)>count(event.oldValue)) window.NylosSession.complete();}catch{}
    }
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){persist();return;}
    if(bodyScanReview)return;
    if(current==='checkout')return;
    if (!dialog.open && user.nickname && !['login','profile','checkin'].includes(current) && !read(dailyKey,{})[today()]) {
      enter();
      return;
    }
    if(!dialog.open && session){
      if(session.completed) offer('out');
      else if(session.route!=='home'){previousRoute=session.route;offer('resume');}
    }
  });
  if (bodyScanReview) return;
  if (!user.nickname) return;
  if (!read(dailyKey,{})[today()]) enter();
  else if(session?.completed) offer('out');
  else if(session){previousRoute=session.route || 'home';offer('resume');}
  else enter();
})();
