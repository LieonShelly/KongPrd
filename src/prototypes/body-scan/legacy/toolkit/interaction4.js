const TOOLKIT_KEY='nylos-glow-full-toolkit-v03';
let emotionCountdown={minutes:20,due:0};
try{const stored=JSON.parse(localStorage.getItem(TOOLKIT_KEY))||{};reminder=stored.reminder||reminder;entries=stored.entries||entries;toolRecords=stored.toolRecords||toolRecords;gratitude=stored.gratitude||gratitude;emotionCountdown=stored.emotionCountdown||emotionCountdown;}catch{}
function persistToolkit(){try{localStorage.setItem(TOOLKIT_KEY,JSON.stringify({reminder,entries,toolRecords,gratitude,emotionCountdown}))}catch{}}
const originalNotify=notify;notify=function(text){persistToolkit();originalNotify(text.replace(/已留在本次预览中；关闭或刷新不保留|已留在本次预览中；刷新不保留/,'已保存在当前浏览器').replace('已添加到本次预览，刷新后不保留','已添加到当前浏览器'))};
$('#reminder-state').textContent=reminder.enabled?'每天 '+reminder.time+'　›':'未开启　›';
function restoreCollections(){$('#saved-items').innerHTML=entries.map((e,i)=>'<button class="card" data-entry="'+i+'"><strong>'+esc(e.title)+'</strong><small>'+esc(e.kind+(e.file?' · '+e.file:''))+'</small></button>').join('');document.querySelectorAll('[data-entry]').forEach(b=>b.onclick=()=>{const e=entries[+b.dataset.entry];detail(e.title,'<p class="short-note">'+esc(e.kind)+'</p><p style="white-space:pre-wrap">'+esc(e.body)+'</p>'+(e.file?'<p class="short-note">附件名称：'+esc(e.file)+'（未上传）</p>':''))});}
restoreCollections();
const historyButton=document.createElement('button');historyButton.className='rowlink';historyButton.id='all-practice-records';historyButton.innerHTML='<span>我的练习与记录</span><span><svg class="ui-sign ui-sign-next" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></span>';$('#home').prepend(historyButton);
function allPracticeRecords(){let bodies=[];try{bodies=JSON.parse(localStorage.getItem('nylos-glow-full-nylos-body-v2'))||[]}catch{};const items=Object.entries(toolRecords).flatMap(([kind,list])=>list.map(r=>({kind,time:r.time,values:r.values})));detail('我的练习与记录',items.map(r=>'<section class="card"><strong>'+esc(r.kind)+'</strong><small>'+esc(r.time)+'</small><p style="white-space:pre-wrap">'+esc(r.values.filter(Boolean).join('\n'))+'</p></section>').join('')+bodies.map(r=>'<section class="card"><strong>身体觉察</strong><small>'+esc(r.date)+'</small>'+r.marks.map(m=>'<p>'+esc(m.location)+' · '+esc([m.description,...m.words].filter(Boolean).join(' · '))+'</p>').join('')+'</section>').join('')||'<p class="empty">还没有保存的记录，需要时再写一点。</p>')}
historyButton.onclick=allPracticeRecords;
const expressionPacks = [
  {
    title:'不知道怎么拒绝别人',
    examples:['这次我帮不了，你得另找人。','今晚我想留点时间给自己，这次就不去了。'],
    prompts:['这次我没办法＿＿。','如果可以，我能＿＿。（选填）'],
    draft:([a,b])=>a ? '这次我没办法'+a+'。'+(b?'如果可以，我能'+b+'。':'') : ''
  },
  {
    title:'不知道怎么表达不满',
    examples:['说好今天给我答复，我等了一天没收到消息。下次如果要推迟，请提前告诉我。','刚才我的话还没说完，我想先把它说完。'],
    prompts:['刚才＿＿的时候','我觉得＿＿','下次我希望＿＿'],
    draft:([a,b,c])=>a&&b&&c ? '刚才'+a+'的时候，我觉得'+b+'。下次我希望'+c+'。' : ''
  },
  {
    title:'不知道怎么说自己被冒犯了',
    examples:['刚才那个玩笑让我不舒服。请别再拿这件事开玩笑。','这个问题我不想回答，我们换个话题吧。'],
    prompts:['你刚才＿＿','请＿＿'],
    draft:([a,b])=>a&&b ? '你刚才'+a+'，我觉得不舒服。请'+b+'。' : ''
  },
  {
    title:'不知道怎么开口求助',
    examples:['这件事我一个人有点理不清，你能听我说十分钟吗？','我卡在开头了，你能陪我把第一步定下来吗？'],
    prompts:['我现在卡在＿＿','你能帮我＿＿吗？'],
    draft:([a,b])=>a&&b ? '我现在卡在'+a+'。你能帮我'+b+'吗？' : ''
  }
];

const actionQuestions = [
  ['今天，我原本想做什么？',''],
  ['实际上，我做到了哪一步？','如果没开始，也可以直接写。'],
  ['做之前和之后，我感觉怎么样？','可以写身体或心情，也可以打个 0–10 分。'],
  ['什么帮我开始了？什么让我卡住了？','']
];
const weekQuestions = [
  ['哪一次做完后，我的状态变化最明显？',''],
  ['什么最常让我的安排往后退？',''],
  ['哪一步做起来比我想的容易？',''],
  ['下周如果只保留一个改变，我想留下哪个？','']
];
const defaultGratitudeReminder = '留一点时间给自己，记下今天的感受';
const expressionIntro = '有些话不知道怎么开口，先在这里酝酿一句';

function showExpressionPacks() {
  detail('情境表达句式包', '<p class="short-note">'+expressionIntro+'</p>'+
    expressionPacks.map((item,index)=>`<button class="card" data-expression-pack="${index}"><strong>${esc(item.title)}</strong></button>`).join(''));
  $('#detail').querySelectorAll('[data-expression-pack]').forEach(button => {
    button.onclick = () => showExpressionPack(expressionPacks[Number(button.dataset.expressionPack)]);
  });
}

function showExpressionPack(item) {
  const draftKey = '自由书写 · '+item.title;
  detail(item.title,`<section class="phrase-examples"><h3>你可以这样说</h3>${item.examples.map(example=>`<p>「${esc(example)}」</p>`).join('')}</section>
    <form id="phrase-form">
      ${item.prompts.map(prompt=>`<label>${esc(prompt)}<input class="field" type="text" maxlength="160" ${prompt.includes('选填')?'':'required'}></label>`).join('')}
      <button class="primary">生成我的一句话</button>
    </form>
    <div id="phrase-result" hidden><label>我的一句话<textarea class="field" id="phrase-output"></textarea></label>
    <button class="secondary" id="copy-phrase">复制这句话</button></div>
    <section class="phrase-free"><label for="phrase-free">也可以用自己的话写</label>
    <textarea class="field" id="phrase-free" placeholder="写下你想说的话">${esc(formDrafts[draftKey]||'')}</textarea>
    <button class="secondary" id="copy-free-phrase">复制这段话</button></section>`);
  $('#back').onclick = showExpressionPacks;
  const result = $('#phrase-result'), output = $('#phrase-output');
  $('#phrase-form').onsubmit = event => {
    event.preventDefault();
    const pieces = Array.from(event.currentTarget.querySelectorAll('input'), input => input.value.trim().replace(/[，。！？,.!?]+$/u,''));
    const sentence = item.draft(pieces);
    if (!sentence) return notify('先填好必填的部分');
    output.value = sentence;
    result.hidden = false;
    output.focus();
  };
  const free = $('#phrase-free');
  free.oninput = () => { formDrafts[draftKey] = free.value; };
  $('#copy-phrase').onclick = () => copyPhrase(output);
  $('#copy-free-phrase').onclick = () => copyPhrase(free);
}

async function copyPhrase(field) {
  if (!field.value.trim()) return;
  try {
    await navigator.clipboard.writeText(field.value);
  } catch {
    field.focus();
    field.select();
    if (!document.execCommand?.('copy')) return notify('文字已选中，可以手动复制');
  }
  notify('已复制文字');
}

function showActionRecord(weekly=false) {
  const name = weekly ? '回看这一周' : '行动力记录';
  const questions = weekly ? weekQuestions : actionQuestions;
  const values = formDrafts[name] || [];
  const past = (toolRecords['行动力记录'] || []).slice().reverse().filter(record=>record.stamp && Date.now()-record.stamp<7*86400000);
  detail(name, (weekly ?
    `<details class="action-week-history"><summary>最近 7 天的行动记录</summary>${past.length ? past.map(record =>
      `<section class="card"><small>${esc(record.time)}</small><p>${esc(record.values.filter(Boolean).join('\n'))}</p></section>`).join('') :
      '<p class="short-note">最近 7 天还没有保存的行动记录</p>'}</details>` :
    '<p class="short-note">今天如果只记一件事，你想记哪件？</p><button class="rowlink" id="action-week"><span>回看这一周</span><span><svg class="ui-sign ui-sign-next" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></span></button>')+
    `<form id="action-form">${questions.map(([label,hint],index)=>`<label>${esc(label)}${hint?`<small>${esc(hint)}</small>`:''}
      <textarea class="field" data-action-field="${index}">${esc(values[index]||'')}</textarea></label>`).join('')}
      <button class="primary">保存记录</button></form>`);
  if (weekly) $('#back').onclick = () => showActionRecord();
  else $('#action-week').onclick = () => showActionRecord(true);
  const form = $('#action-form');
  const inputs = [...form.querySelectorAll('textarea')];
  inputs.forEach((input,index)=>input.oninput=()=>{(formDrafts[name]??=[])[index]=input.value});
  form.onsubmit = event => {
    event.preventDefault();
    const answers = inputs.map((input,index) => input.value.trim() ? questions[index][0]+' '+input.value.trim() : '');
    if (!answers.some(Boolean)) return notify('写下一项再保存，也可以先返回');
    (toolRecords[name]??=[]).push({stamp:Date.now(),time:new Date().toLocaleString('zh-CN'),values:answers});
    delete formDrafts[name];
    inputs.forEach(input=>input.value='');
    notify('记录已保存');
  };
}

function postPracticeReminder(kind, settings) {
  if (parent !== window) parent.postMessage({type:'nylos-practice-reminder',kind,settings},'*');
}

function setEmotionCountdownStatus() {
  const status = $('#emotion-countdown-status');
  if (!status) return;
  const left = Math.ceil((emotionCountdown.due-Date.now())/1000);
  status.textContent = !emotionCountdown.due ? '' : left<=0 ? '时间到了，可以回来记下刚才的感受' :
    '剩余 '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
  $('#cancel-emotion-countdown').hidden = left<=0 || !emotionCountdown.due;
}

function addEmotionCountdown() {
  const block = document.createElement('section');
  block.className = 'practice-countdown';
  block.innerHTML = `<form id="emotion-countdown-form"><label for="emotion-minutes">提醒我回来记录（分钟）</label>
    <div class="practice-countdown-actions"><input class="field" id="emotion-minutes" type="number" min="1" max="1440" step="1" required value="${emotionCountdown.minutes}">
    <button class="secondary">开始倒计时</button></div></form>
    <p id="emotion-countdown-status" class="short-note"></p>
    <button class="rowlink" id="cancel-emotion-countdown" hidden>取消倒计时</button>`;
  $('#tool-history').after(block);
  $('#emotion-countdown-form').onsubmit = event => {
    event.preventDefault();
    const minutes = Number($('#emotion-minutes').value);
    if (!Number.isInteger(minutes) || minutes<1 || minutes>1440) return;
    emotionCountdown = {minutes,due:Date.now()+minutes*60000};
    persistToolkit();
    postPracticeReminder('emotion',emotionCountdown);
    setEmotionCountdownStatus();
  };
  $('#cancel-emotion-countdown').onclick = () => {
    emotionCountdown.due=0;
    persistToolkit();
    postPracticeReminder('emotion',emotionCountdown);
    setEmotionCountdownStatus();
  };
  setEmotionCountdownStatus();
}

$('#reminder').onclick = () => {
  showSheet(`<h2>每日记录提醒</h2><p class="short-note">每天一次，可随时关闭</p>
    <p class="short-note">默认提醒内容：“${defaultGratitudeReminder}”</p>
    <label class="line"><span>每日提醒</span><input id="enabled" type="checkbox" ${reminder.enabled?'checked':''}></label>
    <label class="line"><span>提醒时间</span><input class="field" id="time" type="time" value="${esc(reminder.time||'21:30')}" ${reminder.enabled?'':'disabled'}></label>
    <label>自定义提醒内容<textarea class="field" id="reminder-message" maxlength="160" placeholder="留空时使用默认内容">${esc(reminder.message||'')}</textarea></label>
    <button class="primary" id="save-reminder">保存设置</button><button class="secondary" id="close">取消</button>`);
  $('#enabled').onchange = event => { $('#time').disabled = !event.target.checked; };
  $('#save-reminder').onclick = () => {
    if ($('#enabled').checked && !$('#time').value) return notify('请选择提醒时间');
    reminder = {enabled:$('#enabled').checked,time:$('#time').value||'21:30',message:$('#reminder-message').value.trim()};
    $('#reminder-state').textContent = reminder.enabled?'每天 '+reminder.time+'　›':'未开启　›';
    postPracticeReminder('gratitude',reminder);
    $('#sheet').close();
    notify('提醒设置已保存');
  };
};

const openOriginalTool = openTool;
openTool = function(name) {
  openOriginalTool(name);
  if (name === '情绪觉察记录') addEmotionCountdown();
};

$('#expression-packs').onclick = showExpressionPacks;
$('#action-record').onclick = () => showActionRecord();
$('#scan-from-records').onclick = () => NylosBridge.route('body');
setInterval(setEmotionCountdownStatus,1000);
postPracticeReminder('gratitude',reminder);
postPracticeReminder('emotion',emotionCountdown);
window.onNylosNavigate=route=>{if(route==='records')allPracticeRecords();else if(route==='expression-packs')showExpressionPacks();else if(route==='action-record')showActionRecord();else if(route==='gratitude')$('#gratitude').click();else if(['sentence','emotion','joy','night'].includes(route))openTool({sentence:'一句话表达练习',emotion:'情绪觉察记录',joy:'愉悦小事记录',night:'每日睡前30秒检查'}[route]);else{$('#home').hidden=false;$('#detail').hidden=true;window.scrollTo(0,0)}NylosBridge.report('toolkit',false)};
document.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>NylosBridge.route({'此刻':'home','我的对话':'history','我的手册':'manual','工具包':'toolkit'}[b.dataset.nav]));
window.onNylosNavigate('@@route@@'||'toolkit');
