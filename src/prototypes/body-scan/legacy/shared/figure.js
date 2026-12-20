// 四个设计视角使用原图。中间角度按头、躯干、四肢的椭圆截面绕纵轴投影。
const scanFigure = (() => {
  const width = 288, height = 840;
  const names = ['正面','左侧','背面','右侧'];
  const sides = ['front','left','back','right'];
  const wrap = angle => (Math.round(angle) % 360 + 360) % 360;
  const face = angle => Math.round(wrap(angle)/90)%4;
  const angleOf = mark => mark.angle ?? Math.max(0,sides.indexOf(mark.side))*90;
  const canvas = () => Object.assign(document.createElement('canvas'),{width,height});
  const views = sides.map(canvas);
  const ready = Promise.all([643,642,644,642].map(async (id,i) => {
    const img = new Image();
    img.src = '/prototypes/body-scan/images/fig-Image'+id+'.png';
    await img.decode();
    const ctx = views[i].getContext('2d');
    ctx.scale(2,2);
    if (i===0) ctx.drawImage(img,-100,-19,344,452);
    if (i===2) ctx.drawImage(img,-94.5,-38,331,473);
    // 283:724、787 分别裁切 image 642 的两个侧面。
    if (i===1) ctx.drawImage(img,-317,-29,995,497);
    if (i===3) ctx.drawImage(img,-751,-29,995,497);
  }));
  const buffer = canvas();
  const ctx = buffer.getContext('2d');
  // 各高度的横向中心、半宽、前后中心、半深，单位为 420 高画布的逻辑像素。
  const trunk = [[0,0,2,0,2],[4,0,12,0,14],[15,0,19,0,23],[30,0,20,2,25],[42,0,17,3,20],[54,0,11,-3,12],[64,0,13,-4,14],[76,0,35,-5,19],[88,0,39,-4,23],[113,0,32,1,26],[146,0,26,0,21],[165,0,31,-1,23],[191,0,40,-3,27],[210,0,41,-4,26],[226,0,38,-3,21]];
  const arm = [[77,32,3,-4,4],[85,38,11,-5,12],[97,42,11,-6,12],[120,43,10,-7,11],[148,47,9,-5,9],[168,53,12,-2,11],[197,62,7,4,7],[214,63,6,7,7],[231,65,6,8,10],[241,65,5,9,8],[248,63,2,9,4]];
  const leg = [[194,20,16,-3,19],[210,20,21,-3,25],[225,20,20,-3,23],[255,19,17,0,20],[288,16,13,2,14],[302,16,12,0,13],[328,18,16,-4,16],[350,18,13,-5,14],[381,14,8,-6,9],[397,13,8,-6,9],[410,14,11,7,24],[418,14,10,8,27],[420,14,5,7,21]];
  function section(rows,y) {
    const i=rows.findIndex(r=>r[0]>y);
    if(i<1) return null;
    const a=rows[i-1],b=rows[i];
    return a.slice(1).map((v,j)=>v+(b[j+1]-v)*(y-a[0])/(b[0]-a[0]));
  }
  const slices=Array.from({length:height},(_,i)=>{
    const parts=[];
    for(const rows of [trunk,leg,arm]){
      const s=section(rows,i/2);
      if(!s)continue;
      parts.push(s);
      if(rows!==trunk)parts.push([-s[0],...s.slice(1)]);
    }
    return parts;
  });
  const rim=ctx.createLinearGradient(-1,0,1,0);
  for(const [p,c] of [[0,'#63808c'],[.06,'#26373f'],[.24,'#10171b'],[.5,'#070a0b'],[.76,'#10171b'],[.94,'#26373f'],[1,'#63808c']])rim.addColorStop(p,c);
  function view(angle) {
    const n=face(angle), distance=Math.abs(wrap(angle-n*90+180)-180);
    if(!distance)return views[n];
    const rad=angle*Math.PI/180, sin=Math.sin(rad), cos=Math.cos(rad);
    ctx.clearRect(0,0,width,height);
    slices.forEach((row,y)=>{
      const depth=p=>p[0]*sin+p[2]*cos;
      // 肩和髋处渐进衔接，避免截面在交界处突然断开。
      for(const [x,rx,z,rz] of row.sort((a,b)=>depth(a)-depth(b))){
        ctx.setTransform(2*Math.hypot(rx*cos,rz*sin),0,0,1,144+2*(x*cos-z*sin),y);
        ctx.globalAlpha=Math.max(0,Math.min(1,x===0?(226-y/2)/14:Math.abs(x)>=32?(y/2-77)/15:(y/2-194)/16));
        ctx.fillStyle=rim;
        ctx.fillRect(-1,0,2,1);
      }
    });
    ctx.resetTransform();
    ctx.globalAlpha=1;
    if(distance<13){
      ctx.globalAlpha=1-distance/13;
      ctx.drawImage(views[n],0,0);
      ctx.globalAlpha=1;
    }
    return buffer;
  }
  function draw(target,angle,mark){
    const dest=target.getContext('2d');
    dest.clearRect(0,0,target.width,target.height);
    const source=view(angle);
    if(mark) dest.drawImage(source,mark.x*width-89,mark.y*height-58,178,116,0,0,target.width,target.height);
    else dest.drawImage(source,0,0,target.width,target.height);
  }
  function fill(root,marks){
    ready.then(()=>root.querySelectorAll('canvas[data-crop]').forEach(target=>{
      const m=marks[+target.dataset.crop];
      if(m)draw(target,angleOf(m),m);
    })).catch(()=>{root.querySelectorAll('canvas').forEach(c=>c.hidden=true)});
  }
  return {ready,draw,fill,face,angleOf,wrap,sides,names};
})();
