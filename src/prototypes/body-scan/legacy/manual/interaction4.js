
function practiceRecords() {
  const read = (key,fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  };
  const formatDay = new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'});
  const formatTime = new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  const parseTime = value => {
    if (typeof value !== 'string') return NaN;
    const parts = value.match(/^(\d{4})[/-](\d{1,2})[/-](\d{1,2})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);
    return parts ? Date.UTC(+parts[1],+parts[2]-1,+parts[3],+(parts[4]||0)-8,+(parts[5]||0),+(parts[6]||0)) : Date.parse(value);
  };
  const toolkit = read('nylos-glow-full-toolkit-v03',{});
  const list = Object.entries(toolkit.toolRecords || {}).flatMap(([name,entries]) =>
    entries.map(entry => ({name,time:entry.stamp || parseTime(entry.time),lines:(entry.values || []).filter(Boolean)})));
  for (const record of read('nylos-glow-full-nylos-body-v2',[])) {
    list.push({name:'正念身体扫描',time:parseTime(record.savedAt || record.date),record});
  }
  const validScore = score => ['energy','mood'].every(key =>
    Number.isInteger(score?.[key]) && score[key] >= 0 && score[key] <= 10);
  for (const [day,entry] of Object.entries(read('nylos-daily-checkins-v1',{}))) {
    if (!validScore(entry?.score)) continue;
    const time = parseTime(entry.savedAt);
    list.push({name:'每日 Check-in',day,time:Number.isFinite(time) ? time : parseTime(day),score:entry.score});
  }
  for (const entry of read('nylos-app-ratings-v1',[])) {
    if (!validScore(entry?.after)) continue;
    list.push({name:'离场记录',time:parseTime(entry.savedAt),score:entry.after});
  }
  const groups = new Map();
  list.sort((left,right)=>(right.time || 0)-(left.time || 0)).forEach(item => {
    const day = item.day || (Number.isFinite(item.time) ? formatDay.format(item.time) : '日期未知');
    if (!groups.has(day)) groups.set(day,[]);
    groups.get(day).push(item);
  });
  function recordDetail(item) {
    const record = item.record;
    if (item.score) {
      const date = Number.isFinite(item.time)
        ? (item.day || formatDay.format(item.time))+' · '+formatTime.format(item.time)
        : item.day || '日期未知';
      const scores = [['能量',item.score.energy],['心情',item.score.mood]].map(([label,value]) =>
        '<div><dt>'+label+'</dt><dd>'+esc(value)+' / 10</dd></div>').join('');
      page(item.name,date,'<dl class="practice-scores">'+scores+'</dl>',practiceRecords);
      return;
    }
    const scores = record?.before && record?.after
      ? '<dl class="practice-scores"><div><dt>能量</dt><dd>'+esc(record.before.energy)+' → '+esc(record.after.energy)+' / 10</dd></div><div><dt>心情</dt><dd>'+esc(record.before.mood)+' → '+esc(record.after.mood)+' / 10</dd></div></dl>' : '';
    if (record?.marks?.length && record.marks.every(m=>m.figure===3)) {
      const marks=record.marks;
      const first=marks.find(m=>Number.isFinite(m.x));
      const map=first?'<div class="history-figure"><canvas width="288" height="840"></canvas><div id="history-pins"></div></div>':'';
      page(item.name,record.date,scores+map+'<h2>身体记录详情 · 共'+marks.length+'处</h2>'+scanCards(marks,true),practiceRecords);
      const view=$('#view');
      scanFigure.fill(view,marks);
      function showMark(m) {
        if(!Number.isFinite(m.x))return;
        const target=view.querySelector('.history-figure canvas');
        scanFigure.ready.then(()=>scanFigure.draw(target,scanFigure.angleOf(m)));
        $('#history-pins').innerHTML=marks.map((a,i)=>Number.isFinite(a.x)&&scanFigure.angleOf(a)===scanFigure.angleOf(m)?
          '<i data-degree="'+esc(a.degree)+'" style="left:'+a.x*100+'%;top:'+a.y*100+'%"><span class="'+(a.x>.52?'label-left':'')+'">'+(i+1)+' · '+esc(a.words.join('、')||a.location)+'</span></i>':'').join('');
      }
      if(first)showMark(first);
      view.querySelectorAll('[data-edit]').forEach(card=>card.onclick=()=>{
        const m=marks[+card.dataset.edit];
        if(!Number.isFinite(m.x))return;
        showMark(m);
        view.querySelector('.history-figure').scrollIntoView({block:'center'});
      });
      return;
    }
    const body = record ? (record.marks || []).map(mark => {
      const photo = mark.figure === 2
        ? '/prototypes/body-scan/images/fig-Image' + (mark.side === 'back' ? '644' : '643') + '.png'
        : mark.side==='back' ? '/prototypes/body-scan/images/body-back.png' : '/prototypes/body-scan/images/body-front.png';
      const crop = Number.isFinite(mark.x) && Number.isFinite(mark.y)
        ? '<figure class="practice-crop"><img alt="标记部位局部" src="'+photo+'" style="'+(mark.figure === 2 ? 'width:130%;' : '')+'--crop-x:'+Math.max(0,Math.min(100,(mark.imageX ?? mark.x)*100))+'%;--crop-y:'+Math.max(0,Math.min(100,(mark.imageY ?? mark.y)*100))+'%"><i aria-hidden="true"></i></figure>' : '';
      return '<section class="practice-mark">'+crop+'<h3>'+esc([mark.location,mark.degree].filter(Boolean).join(" · "))+'</h3><p>'+esc([...(mark.words || []),mark.description].filter(Boolean).join(' · '))+'</p></section>';
    }).join('') : item.lines.map(line=>'<p class="practice-note">'+esc(line)+'</p>').join('');
    page(item.name,'',scores+body,practiceRecords);
  }
  function summary(item){
    const marks=item.record?.marks;
    if(!marks?.length || marks[0].figure!==3)return '';
    const first=marks[0];
    const crop=Number.isFinite(first.x)?'<span class="scan-crop"><canvas width="356" height="232" data-crop="0"></canvas></span>':'';
    return '<span class="practice-preview"><span>'+marks.length+' 处身体感受<br>'+esc([first.location,...first.words].join(' · '))+'</span>'+crop+'</span>';
  }
  const markup = [...groups].map(([day,items])=>'<section class="practice-day"><h2>'+esc(day)+'</h2>'+items.map(item=>
    '<button class="practice-row" type="button" data-practice-index="'+list.indexOf(item)+'"><span>'+esc(item.name)+'</span><small>'+ (Number.isFinite(item.time)?formatTime.format(item.time):'') +'　›</small>'+summary(item)+'</button>').join('')+'</section>').join('');
  page('我的记录','',markup || '<p class="short-note">还没有记录</p>',manual);

  document.querySelectorAll('[data-practice-index]').forEach(button=>{
    const item=list[+button.dataset.practiceIndex];
    if(item.record)scanFigure.fill(button,item.record.marks);
    button.onclick=()=>recordDetail(item);
  });
}
window.onNylosNavigate=(route)=>{if(route==='practice-records')practiceRecords();else if(route==='support')supportMethods();else if(route==='reference')referenceSettings();else if(route==='report')unavailable('成长报告','');else if(route==='coach')unavailable('真人教练支持','');else manual();NylosBridge.report('manual',false)};
window.onNylosNavigate('@@route@@'||'manual');
