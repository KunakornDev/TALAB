/* รูบิคบนโต๊ะ: แตะแล้วลอยขึ้นมา บิดทีละชั้นจนเรียงครบสี แล้วเปิดเว็บ Rubik
   แตะซ้ำระหว่างหมุน = ข้ามไปที่เว็บเลย */
(function(){
'use strict';
var link=document.querySelector('.s-cube'),room=document.querySelector('.room-in'),under=document.querySelector('.under-cube');
if(!link||!room||!window.requestAnimationFrame)return;
// มุมกล้องของภาพโต๊ะ (มือถือ m, จอกว้าง w) เพื่อให้ลูกที่หมุนได้ทับลูกในภาพพอดี
var VIEW={"m":{"W":1200,"f":1550.0,"cx":600.0,"cy":380.0,"R":[0.85717,-0.51504,0.0,-0.17576,-0.29252,-0.93997,0.48412,0.80571,-0.34126],"X":[0.476,0.14202,1.51118]},"w":{"W":2400,"f":2733.3,"cx":1200.0,"cy":492.0,"R":[0.85717,-0.51504,0.0,-0.16109,-0.2681,-0.94983,0.4892,0.81416,-0.31277],"X":[0.406,0.12888,1.90804]}};
var SCRAMBLE="RDLBLUFLBU",P=.019,REST=24*Math.PI/180;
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

/* ---- จังหวะทั้งหมด (มิลลิวินาที) ---- */
var LIFT=620,STEP=190,START=330,HOLD=640,busy=null;
var SOLVE=SCRAMBLE.split('').reverse(),END=START+STEP*SOLVE.length+HOLD;
function reset(){if(!busy)return;cancelAnimationFrame(busy.id);clearTimeout(busy.t);busy.el.remove();under.classList.remove('on');busy=null}
function go(){if(busy&&busy.gone)return;if(busy){busy.gone=true;busy.t=setTimeout(reset,7000)}location.href=link.href}
function play(){
  var wide=matchMedia('(min-width:700px)').matches,V=VIEW[wide?'w':'m'],r=room.getBoundingClientRect(),s=r.width/V.W,vw=document.documentElement.clientWidth,vh=innerHeight,dpr=Math.min(2,devicePixelRatio||1);
  var el=document.createElement('canvas'),g=el.getContext('2d');if(!g)return go();
  el.className='cube-stage';el.width=vw*dpr;el.height=vh*dpr;el.style.width=vw+'px';el.style.height=vh+'px';el.setAttribute('aria-hidden','true');el.addEventListener('click',go);
  var f=V.f*s,p0=[r.left+V.cx*s,r.top+V.cy*s],p1=[vw/2,vh*.45],size=Math.min(vw*.40,vh*.32,270),z1=3*P*f/size,cub=scrambled(),done=0,t0=0;
  busy={el:el,gone:false};
  function frame(now){
    if(!busy)return;if(!t0)t0=now;var t=now-t0,e=io(t/LIFT),i,face=null,ang=0;
    var m=(t-START)/STEP;
    while(done<SOLVE.length&&m>=done+1){turn(cub,SOLVE[done],1);done++}
    if(done<SOLVE.length){face=SOLVE[done];var q=m<done?0:flick((m-done)/.92);ang=done===0?REST+(Math.PI/2-REST)*q:Math.PI/2*q}
    var fin=clamp((t-START-STEP*SOLVE.length)/HOLD),yaw=(.24-Math.PI/2)*e+.20*e*Math.sin((t-LIFT)/430)*(1-fin)-Math.PI/2*io(fin),pop=1+.09*Math.sin(Math.PI*clamp(fin*1.6));
    var cam={R:mm(rx(.24*e),mm(V.R,rz(yaw))),X:[V.X[0]*(1-e),V.X[1]*(1-e)-.05*Math.sin(Math.PI*clamp(t/LIFT))*(1-e),(V.X[2]+(z1-V.X[2])*e)/pop],f:f,px:p0[0]+(p1[0]-p0[0])*e,py:p0[1]+(p1[1]-p0[1])*e};
    g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,vw,vh);
    g.fillStyle='rgba(255,255,255,'+(.86*e+.14*clamp(fin*1.8-.8))+')';g.fillRect(0,0,vw,vh);
    if(e>.3){var a=(e-.3)/.7;g.save();g.translate(cam.px,cam.py+size*1.02);g.scale(1,.2);var gr=g.createRadialGradient(0,0,0,0,0,size*.85);gr.addColorStop(0,'rgba(22,35,63,'+.20*a+')');gr.addColorStop(1,'rgba(22,35,63,0)');g.fillStyle=gr;g.beginPath();g.arc(0,0,size*.85,0,7);g.fill();g.restore()}
    draw(g,cub,face,ang,cam);
    if(t<END)busy.id=requestAnimationFrame(frame);else go();
  }
  document.body.appendChild(el);under.classList.add('on');var pre=document.createElement('link');pre.rel='prefetch';pre.href=link.href;document.head.appendChild(pre);busy.id=requestAnimationFrame(frame);
}
link.addEventListener('click',function(e){
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  e.preventDefault();busy?go():play();
});
addEventListener('pageshow',function(e){if(e.persisted)reset()}); // กด Back กลับมา รูบิควางอยู่ที่เดิม
addEventListener('keydown',function(e){if(e.key==='Escape'&&busy&&!busy.gone)reset()});
})();
