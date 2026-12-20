let angle = 0;
let loaded = false;
const model = $('#turn-model');
const dial = $('#flip-body');
const visibleAt = mark => mark.x !== null && Math.abs(scanFigure.wrap(scanFigure.angleOf(mark)-angle+180)-180) <= 8;
const directions=['正面','左前侧','左侧','左后侧','背面','右后侧','右侧','右前侧'];
let pendingFrame=0;
let nextAngle=0;
function rotateTo(value) {
  cancelAnimationFrame(pendingFrame);
  pendingFrame=0;
  angle = scanFigure.wrap(value);
  const face = scanFigure.face(angle);
  bodySide = scanFigure.sides[face];
  if(loaded) scanFigure.draw(model,angle);
  const text = directions[Math.round(angle/45)%8]+' · '+angle+'°';
  $('#direction').textContent=text;
  dial.setAttribute('aria-label','旋转身体，当前'+text+'，左右滑动或轻点转向');
  figureHit.setAttribute('aria-label',text+'，轻点标记或左右滑动旋转');
  renderPins();
}
function flipBody(side) {
  press=null;
  mapStatus.textContent='';
  const mark=marks[current];
  rotateTo(mark.x===null ? angle : mark.side===side ? scanFigure.angleOf(mark) : scanFigure.sides.indexOf(side)*90);
  render();
}
render();
scanFigure.ready.then(()=>{
  loaded=true;
  rotateTo(angle);
  mapStatus.textContent='';
}).catch(()=>{mapStatus.textContent='人体图加载失败，可直接填写部位和感受'});
function turn(start,x) {
  const delta=x-start.x;
  if(Math.abs(delta)<5 && !start.rotating)return;
  start.rotating=true;
  const raw=scanFigure.wrap(start.angle-delta*1.1);
  const nearest=Math.round(raw/90)*90;
  nextAngle=Math.abs(raw-nearest)<6?nearest:raw;
  if(!pendingFrame)pendingFrame=requestAnimationFrame(finishTurn);
}
function finishTurn(){
  if(pendingFrame)rotateTo(nextAngle);
}
let drag;
dial.onpointerdown=e=>{
  if(e.button!==0)return;
  drag={x:e.clientX,angle,id:e.pointerId};
  dial.setPointerCapture(e.pointerId);
};
dial.onpointermove=e=>{if(drag?.id===e.pointerId)turn(drag,e.clientX)};
dial.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return;
  if(drag.rotating)finishTurn();
  else rotateTo((Math.floor(angle/90)+1)*90);
  drag=null;
};
dial.onpointercancel=()=>{drag=null};
dial.onclick=e=>{if(!e.detail)rotateTo((Math.floor(angle/90)+1)*90)};
dial.onkeydown=e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();
    rotateTo(angle+(e.key==='ArrowLeft'? -15:15));
  }
};
