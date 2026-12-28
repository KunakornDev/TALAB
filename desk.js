/* ของบนโต๊ะที่แตะแล้วลอยขึ้นมาก่อนเข้าเว็บ (รวมราว 3 วินาที)
   - รูบิค: ลอยขึ้น หมุนๆ บิด 3 ที แล้วเปิดลิงก์
   - เครื่องเล่นแผ่นเสียง: ลอยขึ้น โยกเบาๆ มีโน้ตออกมา แล้วเปิดลิงก์
   - ตู้ปลา: ปลาว่ายเบาๆ ตลอด แตะแล้วตู้เด้งขึ้นมา แล้วเปิดลิงก์
   - กล่องฝึกผ่าตัดส่องกล้อง (LAPCRAFT): เด้งขึ้นมาพร้อมโน้ตบุ๊กที่ต่อกล้อง แขนเย็บแผล 2 วินาที แล้วเปิดลิงก์
   ลิงก์อยู่ที่ href ใน index.html / แตะซ้ำ = ข้ามไปที่เว็บเลย */
(function(){
'use strict';
var room=document.querySelector('.room-in');
if(!room||!window.requestAnimationFrame)return;
var END=2800,LIFT=650; // มิลลิวินาที: เวลาทั้งหมด, เวลาลอยขึ้น
// มุมกล้องและตำแหน่งในภาพโต๊ะ (มือถือ m, จอกว้าง w)
var VIEW={"m":{"W":1200,"f":1550.0,"cx":600.0,"cy":380.0,"R":[0.85717,-0.51504,0.0,-0.17576,-0.29252,-0.93997,0.48412,0.80571,-0.34126],"X":[0.439,0.15827,1.55432]},"w":{"W":2400,"f":2733.3,"cx":1200.0,"cy":492.0,"R":[0.85717,-0.51504,0.0,-0.16109,-0.2681,-0.94983,0.4892,0.81416,-0.31277],"X":[0.369,0.14643,1.95067]}},LP={"m":{"src":"desk-player.webp?v=2","W":1200,"box":[56.0,471.7,276.95,133.42],"label":[179.96,522.79,26.97,0,-6.87,11.54]},"w":{"src":"desk-wide-player.webp?v=2","W":2400,"box":[341.5,608.36,385.28,177.14],"label":[512.1,675.37,37.84,0,-9.05,14.25]}};
var SCRAMBLE="RDLBLUFLBU",P=.024,REST=24*Math.PI/180;
var COL={U:[247,249,253],D:[255,210,63],F:[31,154,72],B:[30,95,208],R:[216,32,58],L:[255,138,31]};
var N={U:[0,0,1],D:[0,0,-1],F:[0,-1,0],B:[0,1,0],R:[1,0,0],L:[-1,0,0]};
function cross(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]}
function spin(v,n,t){var c=Math.cos(t),s=Math.sin(t),k=cross(n,v),d=dot(n,v)*(1-c);return[v[0]*c+k[0]*s+n[0]*d,v[1]*c+k[1]*s+n[1]*d,v[2]*c+k[2]*s+n[2]*d]}
function mv(m,v){return[m[0]*v[0]+m[1]*v[1]+m[2]*v[2],m[3]*v[0]+m[4]*v[1]+m[5]*v[2],m[6]*v[0]+m[7]*v[1]+m[8]*v[2]]}
function mm(a,b){var r=[],i,j;for(i=0;i<3;i++)for(j=0;j<3;j++)r.push(a[i*3]*b[j]+a[i*3+1]*b[3+j]+a[i*3+2]*b[6+j]);return r}
function rz(t){var c=Math.cos(t),s=Math.sin(t);return[c,-s,0,s,c,0,0,0,1]}
function rx(t){var c=Math.cos(t),s=Math.sin(t);return[1,0,0,0,c,-s,0,s,c]}
var clamp=function(x){return x<0?0:x>1?1:x},io=function(x){x=clamp(x);return x<.5?4*x*x*x:1-Math.pow(2-2*x,3)/2},flick=function(x){x=clamp(x);var c=1.15;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};

/* ---- ตัวลูกบาศก์: 26 ชิ้น แต่ละชิ้นจำสีของตัวเอง ---- */
function solved(){var a=[],x,y,z,f;for(x=-1;x<2;x++)for(y=-1;y<2;y++)for(z=-1;z<2;z++){if(!x&&!y&&!z)continue;var c={p:[x,y,z],s:[]};for(f in N)if(dot(N[f],c.p)===1)c.s.push({n:N[f],c:COL[f]});a.push(c)}return a}
function turn(a,f,dir){var n=N[f],r=function(v){return spin(v,n,dir*Math.PI/2).map(Math.round)};a.forEach(function(c){if(dot(c.p,n)===1){c.p=r(c.p);c.s.forEach(function(s){s.n=r(s.n)})}})}
function scrambled(){var a=solved();SCRAMBLE.split('').forEach(function(f){turn(a,f,-1)});return a}

var AX=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
function quad(n,h,r,seg){ // สี่เหลี่ยมมุมมนบนหน้า n
  var u=Math.abs(n[2])>.5?[1,0,0]:[0,0,1],v=cross(n,u),o=[],i,k,q=[[1,1,0],[-1,1,90],[-1,-1,180],[1,-1,270]];
  for(i=0;i<4;i++)for(k=0;k<=seg;k++){var t=(q[i][2]+90*k/seg)*Math.PI/180,a=q[i][0]*(h-r)+r*Math.cos(t),b=q[i][1]*(h-r)+r*Math.sin(t);o.push([u[0]*a+v[0]*b,u[1]*a+v[1]*b,u[2]*a+v[2]*b])}return o}
var BODY={},TILE={};AX.forEach(function(n){BODY[n]=quad(n,.39,.02,1);TILE[n]=quad(n,.400,.105,5)});
var LIGHT=[-.33,-.76,-.56];
function tone(c,k){return'rgb('+c.map(function(v){return Math.round(Math.min(255,v*k))}).join()+')'}
function draw(g,cubies,face,ang,cam){
  var R=cam.R,X=cam.X,axis=face?N[face]:[0,0,1],E=[0,1,2].map(function(j){return-(R[j]*X[0]+R[3+j]*X[1]+R[6+j]*X[2])/P}),ea=dot(E,axis);
  function proj(q){var v=mv(R,[q[0]*P,q[1]*P,q[2]*P]),z=X[2]+v[2];return[cam.px+cam.f*(X[0]+v[0])/z,cam.py+cam.f*(X[1]+v[1])/z]}
  function path(pts,o,n,l,sp){g.beginPath();pts.forEach(function(p,i){var q=[o[0]+n[0]*l+p[0],o[1]+n[1]*l+p[1],o[2]+n[2]*l+p[2]];q=proj(sp?spin(q,axis,ang):q);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])});g.closePath()}
  var edge=cam.f*P/X[2],list=cubies.map(function(c){var l=dot(c.p,axis),t=l===1&&ang!==0,p=t?spin(c.p,axis,ang):c.p,d=[E[0]-p[0],E[1]-p[1],E[2]-p[2]];return{c:c,t:t,k:Math.abs(l-ea),d:dot(d,d)}});
  list.sort(function(a,b){return Math.abs(a.k-b.k)>.01?b.k-a.k:b.d-a.d}); // ชั้นไกลก่อน แล้วชิ้นไกลก่อน
  g.lineJoin='round';
  list.forEach(function(o){var c=o.c,vis=AX.filter(function(n){var m=o.t?spin(n,axis,ang):n,q=o.t?spin(c.p,axis,ang):c.p;return dot([E[0]-q[0]-m[0]*.5,E[1]-q[1]-m[1]*.5,E[2]-q[2]-m[2]*.5],m)>0});
    vis.forEach(function(n){g.fillStyle=g.strokeStyle='#141b2c';g.lineWidth=edge*.24;path(BODY[n],c.p,n,.4,o.t);g.fill();g.stroke()});
    vis.forEach(function(n){var s=c.s.filter(function(s){return dot(s.n,n)===1})[0];if(!s)return;var v=mv(R,o.t?spin(n,axis,ang):n),l=clamp(dot(v,LIGHT)),k=.80+.24*clamp((l-.12)/.5);
      path(TILE[n],c.p,n,.503,o.t);g.fillStyle=tone(s.c,k);g.fill();
      if(edge>26){g.save();g.clip();g.globalAlpha=.16*clamp((edge-26)/14);g.fillStyle='#fff';var a=proj(o.t?spin([c.p[0]+n[0]*.5,c.p[1]+n[1]*.5,c.p[2]+n[2]*.5],axis,ang):[c.p[0]+n[0]*.5,c.p[1]+n[1]*.5,c.p[2]+n[2]*.5]);g.beginPath();g.moveTo(a[0]-edge,a[1]-edge);g.lineTo(a[0]+edge*.55,a[1]-edge);g.lineTo(a[0]-edge*.45,a[1]+edge);g.lineTo(a[0]-edge,a[1]+edge);g.fill();g.restore()}
    })})}


/* ---- เวทีกลาง: พื้นขาวค่อยๆ ขึ้น ของลอยมากลางจอ แล้วไปที่ลิงก์ ---- */
var busy=null,wide=function(){return matchMedia('(min-width:700px)').matches?'w':'m'};
function reset(){if(!busy)return;cancelAnimationFrame(busy.id);clearTimeout(busy.t);busy.el.remove();room.classList.remove(busy.cls);busy=null}
function go(){if(!busy||busy.gone)return;busy.gone=true;busy.t=setTimeout(reset,7000);location.href=busy.href}
function play(link,cls,make){
  var r=room.getBoundingClientRect(),vw=document.documentElement.clientWidth,vh=innerHeight,dpr=Math.min(2,devicePixelRatio||1),el=document.createElement('canvas'),g=el.getContext('2d'),t0=0;
  var act=make({r:r,vw:vw,vh:vh,z:wide(),cx:vw/2,cy:vh*.45});
  if(!g||!act){location.href=link.href;return}
  el.className='lift-stage';el.width=vw*dpr;el.height=vh*dpr;el.style.width=vw+'px';el.style.height=vh+'px';el.setAttribute('aria-hidden','true');el.addEventListener('click',go);
  busy={el:el,cls:cls,href:link.href,gone:false};
  function frame(now){
    if(!busy)return;t0=t0||now;var t=now-t0,e=io(t/LIFT),end=act.end||END,fin=clamp((t-end+480)/440);
    g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,vw,vh);
    g.fillStyle='rgba(255,255,255,'+(.86*e+.14*fin)+')';g.fillRect(0,0,vw,vh);
    act(g,t,e);
    if(t>=end)go();
    busy.id=requestAnimationFrame(frame);
  }
  document.body.appendChild(el);room.classList.add(cls);busy.id=requestAnimationFrame(frame);
}
function shadow(g,x,y,w,a){g.save();g.translate(x,y);g.scale(1,.2);var q=g.createRadialGradient(0,0,0,0,0,w);q.addColorStop(0,'rgba(22,35,63,'+.2*a+')');q.addColorStop(1,'rgba(22,35,63,0)');g.fillStyle=q;g.beginPath();g.arc(0,0,w,0,7);g.fill();g.restore()}

/* ---- รูบิค ---- */
function cubeAct(o){
  var V=VIEW[o.z],s=o.r.width/V.W,f=V.f*s,p0=[o.r.left+V.cx*s,o.r.top+V.cy*s],size=Math.min(o.vw*.40,o.vh*.32,270),z1=3*P*f/size,cub=scrambled(),done=0;
  var TURNS=[['U',1],['R',-1],['F',1]],START=540,STEP=440;
  return function(g,t,e){
    var m=(t-START)/STEP,face=null,ang=0;
    while(done<TURNS.length&&m>=done+1){turn(cub,TURNS[done][0],TURNS[done][1]);done++}
    if(done<TURNS.length){var q=m<done?0:flick((m-done)/.82);face=TURNS[done][0];ang=done?TURNS[done][1]*Math.PI/2*q:REST+(Math.PI/2-REST)*q}
    var yaw=(.24-Math.PI/2)*e-.75*Math.max(0,t-LIFT*.6)/1000,bob=Math.sin(t/300)*size*.022*e;
    var cam={R:mm(rx(.24*e),mm(V.R,rz(yaw))),X:[V.X[0]*(1-e),V.X[1]*(1-e)-.05*Math.sin(Math.PI*clamp(t/LIFT))*(1-e),V.X[2]+(z1-V.X[2])*e],f:f,px:p0[0]+(o.cx-p0[0])*e,py:p0[1]+(o.cy-p0[1])*e+bob};
    if(e>.3)shadow(g,cam.px,cam.py-bob+size*1.02,size*.85,(e-.3)/.7);
    draw(g,cub,face,ang,cam);
  }}

/* ---- เครื่องเล่นแผ่นเสียง ---- */
var pic={};
function sprite(z){if(!pic[z]){pic[z]=new Image();pic[z].src=LP[z].src}return pic[z]}
var INK=['#c4203a','#1e4fa3','#f0b51a','#1f8a3b'];
function note(g,x,y,k,rot,c,a){
  g.save();g.translate(x,y);g.rotate(rot);g.scale(k,k);g.translate(-12,-12);g.globalAlpha=a;g.strokeStyle=g.fillStyle=c;g.lineWidth=2.6;g.lineJoin='round';
  g.beginPath();g.moveTo(9,18.5);g.lineTo(9,5.2);g.lineTo(20,3);g.lineTo(20,15.5);g.stroke();
  [[6.2,18.7],[17.2,16]].forEach(function(p){g.save();g.translate(p[0],p[1]);g.rotate(-.31);g.scale(1,.78);g.beginPath();g.arc(0,0,3.7,0,7);g.fill();g.restore()});g.restore()}
function lpAct(o){
  var L=LP[o.z],im=sprite(o.z);if(!im.complete||!im.naturalWidth)return null;
  var s=o.r.width/L.W,b=L.box,c0=[b[0]+b[2]/2,b[1]+b[3]/2],p0=[o.r.left+c0[0]*s,o.r.top+c0[1]*s],w=Math.min(o.vw*.80,o.vh*.62,500),k1=w/b[2],q=L.label,cy=o.cy+w*.10;
  return function(g,t,e){
    var on=clamp((t-LIFT*.8)/300),beat=(t-LIFT)/1000*Math.PI*2*1.15,k=(s+(k1-s)*e)*(1+.012*Math.sin(beat*2)*on),x=p0[0]+(o.cx-p0[0])*e,y=p0[1]+(cy-p0[1])*e-Math.sin(Math.PI*clamp(t/LIFT))*30*(1-e)-Math.abs(Math.sin(beat))*w*.022*on;
    if(e>.3)shadow(g,o.cx+(x-o.cx),cy+w*.33,w*.52,(e-.3)/.7);
    g.save();g.translate(x,y);g.rotate(.034*Math.sin(beat)*on);g.scale(k,k);g.translate(-c0[0],-c0[1]);
    g.imageSmoothingQuality='high';g.drawImage(im,b[0],b[1],b[2],b[3]);
    g.transform(q[2],q[3],q[4],q[5],q[0],q[1]);g.save();g.rotate(Math.max(0,t-LIFT*.4)/1800*Math.PI*2); // แผ่นหมุน 33 รอบต่อนาที
    g.fillStyle='#ffd23f';g.beginPath();g.arc(0,0,1.02,0,7);g.fill();g.fillStyle='#1e4fa3';g.beginPath();g.arc(0,0,1.02,Math.PI,2*Math.PI);g.fill();g.fillStyle='#fff6df';g.beginPath();g.arc(0,0,.42,0,7);g.fill();g.restore();
    g.fillStyle='#8fa3c2';g.beginPath();g.arc(0,0,.11,0,7);g.fill();g.restore();
    for(var i=0;i<12;i++){var a=(t-LIFT*.75-i*230)/1500;if(a<=0||a>=1)continue;var side=i%2?1:-1,sp=.12+.09*((i*7)%4);
      note(g,o.cx+w*(-.06+side*sp*(.35+a))+Math.sin(a*6+i)*w*.025,y-w*.10-a*w*.52,w/24*(.075+.05*a)*(1+.25*((i*5)%3)/2),.22*Math.sin(a*5+i*2),INK[i%4],Math.min(1,a*7)*clamp((1-a)*3))}
  }}

/* ---- ตู้ปลา ---- */
var TANK={"m":{"src":"desk-tank.webp?v=2","W":1200,"H":768,"box":[48,118,323,362],"crop":[0.07527,0.03359,0.90108,0.93474]},"w":{"src":"desk-wide-tank.webp?v=2","W":2400,"H":977,"box":[323,110,461,520],"crop":[0.07634,0.03527,0.89892,0.93518]}};
var fishPic=new Image();fishPic.src='desk-fish.webp?v=1';
// แถวในภาพ (0 การ์ตูน, 1 แกรมมา, 2 ไฟร์ฟิช), ขนาด, ที่อยู่ x y, ว่ายไปมา x y (สัดส่วนของตู้), ความเร็ว, จังหวะเริ่ม
var FISH=[[1,0.173,0.459,0.4,0.048,0.008,0.5,2.2],[0,0.158,0.665,0.359,0.058,0.012,0.42,0.6],[2,0.178,0.545,0.768,0.034,0.008,0.33,4.0],[0,0.206,0.68,0.533,0.058,0.01,0.55,5.2]];
function swim(g,x,y,w,h,t){ // x y w h = กรอบตู้, t = วินาที
  if(!fishPic.naturalWidth)return;g.imageSmoothingQuality='high';
  FISH.forEach(function(f){
    var a=t*f[6]+f[7],s=f[1]*w/160,d=Math.max(-1,Math.min(1,Math.cos(a)*2.4)),k=Math.floor((t*1.15+f[7])*8)%8;
    if(Math.abs(d)<.16)d=d<0?-.16:.16;                                  // ตอนกลับตัว
    g.save();g.translate(x+w*(f[2]+f[4]*Math.sin(a)),y+h*(f[3]+f[5]*Math.sin(t*.9+f[7]*3)));g.scale(-d*s,s);
    g.drawImage(fishPic,k*200,f[0]*140,200,140,-114,-70,200,140);g.restore()})}
(function(){ // ปลาในตู้บนโต๊ะ: วาดเฉพาะตอนที่เห็นอยู่บนจอ
  var c=room.querySelector('.fish'),g=c&&c.getContext('2d'),seen=false,id=0,last=0;if(!g)return;
  var still=matchMedia('(prefers-reduced-motion:reduce)');
  function paint(){var r=c.getBoundingClientRect(),q=Math.min(3,devicePixelRatio||1),w=Math.round(r.width*q),h=Math.round(r.height*q);if(!w)return;
    if(c.width!==w||c.height!==h){c.width=w;c.height=h}g.clearRect(0,0,w,h);swim(g,0,0,w,h,still.matches?1:performance.now()/1000)}
  function loop(now){id=0;if(!seen)return;if(now-last>30&&!busy){last=now;paint()}if(!still.matches)id=requestAnimationFrame(loop)}
  function wake(){if(seen&&!id)id=requestAnimationFrame(loop)}
  if(window.IntersectionObserver)new IntersectionObserver(function(e){seen=e[e.length-1].isIntersecting;wake()}).observe(c);else{seen=true;wake()}
  fishPic.addEventListener('load',function(){last=0;paint();wake()});addEventListener('resize',function(){last=0;paint();wake()})
})();
var tankPic={};
function tankSprite(z){if(!tankPic[z]){tankPic[z]=new Image();tankPic[z].src=TANK[z].src}return tankPic[z]}
function tankAct(o){
  var T=TANK[o.z],im=tankSprite(o.z);if(!im.complete||!im.naturalWidth)return null;
  var s=o.r.width/T.W,b=T.box,q=T.crop,w0=b[2]*s,h0=b[3]*s,x0=o.r.left+b[0]*s+w0/2,y0=o.r.top+b[1]*s+h0/2,w1=Math.min(o.vw*.86,o.vh*.56,460),y1=o.cy+w1*.02;
  return function(g,t,e){
    var u=(t-LIFT*.55)/1000,hop=u>0?Math.exp(-u*4.2)*Math.sin(u*11):0,w=(w0+(w1-w0)*e)*(1+.10*hop),h=w*h0/w0,on=clamp((t-LIFT)/400);
    var x=x0+(o.cx-x0)*e,y=y0+(y1-y0)*e-Math.sin(Math.PI*clamp(t/LIFT))*34*(1-e)-w1*.05*hop+Math.sin(t/420)*w1*.010*on;
    if(e>.3)shadow(g,o.cx+w1*.02,y1+w1*.64,w1*.52*(1-.10*hop),(e-.3)/.7);
    g.save();g.translate(x,y+h*.45);g.rotate(.03*hop);g.scale(1-.05*hop,1+.05*hop);g.translate(-w/2,-h*.95);
    g.imageSmoothingQuality='high';g.drawImage(im,q[0]*w,q[1]*h,q[2]*w,q[3]*h);swim(g,0,0,w,h,performance.now()/1000);g.restore();
  }}

/* ---- กล่องฝึกผ่าตัดส่องกล้อง ----
   ภาพ 3 ชั้น: ชุดกล่อง+โน้ตบุ๊ก (ไม่มีเครื่องมือ), ภาพจากกล้องในกล่อง, แขนเครื่องมือ
   สองชั้นหลังเป็นแผ่นรวม 48 ภาพ เรียง 6 ช่องต่อแถว จังหวะตรงกันทุกภาพ */
var LAP=/*LAP*/{"view":"desk-lap-view.webp?v=1","cell":[420,256],"m":{"src":"desk-lap.webp?v=1","hsrc":"desk-lap-hands.webp?v=1","W":1200,"box":[501.0,85.5,357.0,539.0],"hands":[438.0,331.0,406.5,237.0],"cell":[699,408],"scr":[[543.13,101.52],[787.72,99.31],[787.29,248.47],[545.54,251.81]]},"w":{"src":"desk-wide-lap.webp?v=1","hsrc":"desk-wide-lap-hands.webp?v=1","W":2400,"box":[960.71,63.57,520.71,745.71],"hands":[871.43,421.43,568.57,327.14],"cell":[685,394],"scr":[[1031.78,86.94],[1383.85,83.77],[1385.05,298.09],[1035.5,302.6]]}}/*END*/;
var SEW=2000,lapPic={};
function lapSprite(z){
  if(!lapPic[z])lapPic[z]=[LAP[z].src,LAP[z].hsrc,LAP.view].map(function(u){var i=new Image();i.src=u;if(i.decode)i.decode().catch(function(){});return i});
  return lapPic[z]}
function lapAct(o){
  var L=LAP[o.z],im=lapSprite(o.z);if(!im.every(function(i){return i.complete&&i.naturalWidth}))return null;
  var s=o.r.width/L.W,b=L.box,h=L.hands,c=L.cell,q=L.scr,V=LAP.cell,x0=Math.min(b[0],h[0]),x1=Math.max(b[0]+b[2],h[0]+h[2]),c0=[(x0+x1)/2,b[1]+b[3]/2],p0=[o.r.left+c0[0]*s,o.r.top+c0[1]*s],k1=Math.min(o.vw*.94/(x1-x0),o.vh*.74/b[3],560/b[2]),w=k1*b[2],H=k1*b[3],cy=o.vh*.47;
  function act(g,t,e){
    var u=(t-LIFT*.55)/1000,hop=u>0?Math.exp(-u*5)*Math.sin(u*11):0,k=(s+(k1-s)*e)*(1+.07*hop),x=p0[0]+(o.cx-p0[0])*e,y=p0[1]+(cy-p0[1])*e-Math.sin(Math.PI*clamp(t/LIFT))*34*(1-e)-H*.03*hop;
    var n=Math.min(47,Math.floor(clamp((t-LIFT)/SEW)*48)),i=n%6,j=(n-i)/6;
    if(e>.3)shadow(g,o.cx,cy+H*.49,w*.56*(1-.08*hop),(e-.3)/.7);
    g.save();g.translate(x,y);g.scale(k,k);g.translate(-c0[0],-c0[1]);g.imageSmoothingQuality='high';
    g.drawImage(im[0],b[0],b[1],b[2],b[3]);
    g.save();g.beginPath();q.forEach(function(p,m){m?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])});g.closePath();g.clip(); // ภาพบนจอโน้ตบุ๊ก
    g.transform((q[1][0]-q[0][0]+q[2][0]-q[3][0])/2/V[0],(q[1][1]-q[0][1]+q[2][1]-q[3][1])/2/V[0],(q[3][0]-q[0][0]+q[2][0]-q[1][0])/2/V[1],(q[3][1]-q[0][1]+q[2][1]-q[1][1])/2/V[1],(q[0][0]*3+q[1][0]+q[3][0]-q[2][0])/4,(q[0][1]*3+q[1][1]+q[3][1]-q[2][1])/4);
    g.drawImage(im[2],i*V[0]+.5,j*V[1]+.5,V[0]-1,V[1]-1,-1.5,-1.5,V[0]+3,V[1]+3);g.restore();
    g.drawImage(im[1],i*c[0],j*c[1],c[0],c[1],h[0],h[1],h[2],h[3]);g.restore();
  }
  act.end=LIFT+SEW+400;return act}

[['.s-lap','lift-lap',lapAct],['.s-tank','lift-tank',tankAct],['.s-cube','lift-cube',cubeAct],['.s-lp','lift-lp',lpAct]].forEach(function(d){
  var link=document.querySelector(d[0]);if(!link)return;
  link.addEventListener('click',function(e){
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
    e.preventDefault();busy?go():play(link,d[1],d[2]);
  })});
addEventListener('load',function(){sprite(wide());tankSprite(wide());lapSprite(wide())});addEventListener('resize',function(){sprite(wide());tankSprite(wide());lapSprite(wide())});
addEventListener('pageshow',function(e){if(e.persisted)reset()});                                    // กด Back กลับมา ของวางอยู่ที่เดิม
document.addEventListener('visibilitychange',function(){if(!document.hidden&&busy&&busy.gone)reset()}); // กลับมาจากแอป Spotify
addEventListener('keydown',function(e){if(e.key==='Escape'&&busy&&!busy.gone)reset()});
})();
