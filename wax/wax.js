{ // Wax keeps a shoe: five evenings of a minuet, dug up latest first.
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const W=1000,H=1400,K=500,TAU=Math.PI*2;
const rng=s=>()=>(s=s*16807%2147483647)/2147483647;

/* ---------- the tune: sixteen bars, two voices, [length in beats, midi] ---------- */
const HIGH=[[1,71],[1,74],[1,79], [1.5,78],[.5,76],[1,74], [1,76],[.5,72],[.5,74],[1,76], [2,74],[1,71],
 [1,72],[.5,69],[.5,71],[1,72], [1,71],[1,67],[1,76], [.5,74],[.5,72],[1,71],[1,69], [3,69],
 [1,69],[1,74],[1,78], [1.5,79],[.5,78],[1,76], [1,75],[1,78],[1,71], [2,76],[1,71],
 [1,72],[1,76],[1,81], [.5,79],[.5,78],[1,76],[1,74], [.5,76],[.5,72],[1,71],[1,69], [3,67]];
const LOW=[[2,55],[1,59], [1,62],[1,60],[1,59], [2,60],[1,57], [1,59],[1,57],[1,55],
 [2,57],[1,54], [1,55],[1,59],[1,60], [1,62],[1,55],[1,61], [1,62],[1,57],[1,50],
 [1,50],[1,54],[1,62], [2,52],[1,60], [1,59],[1,57],[1,54], [1,52],[1,59],[1,55],
 [1,57],[1,60],[1,54], [1,55],[1,60],[1,59], [1,60],[1,62],[1,50], [1,55],[1,50],[1,43]];
const timed=(v,who)=>{let t=0;return v.map(([d,m])=>{const n={t,d,m,who};t+=d;return n})};
const A=timed(HIGH,0),B=timed(LOW,1);                     // A: narrow shoe, the melody.  B: broad shoe, the bass.
const unitOf=t=>Math.floor(t/6);                          // one minuet step-unit = two bars = six beats
const BEATS=[0,2,3,4];                                    // where the four steps fall

/* ---------- the figure ---------- */
const mixv=(a,b,t)=>a+(b-a)*t,sm=t=>t*t*(3-2*t);
function path(u,o={}){ // dancer A at step-unit u; B is the same point turned halfway round
  if(u<1)return[mixv(-.62,.62,u),-1.06];
  if(u<3){const s=(u-1)/2,b=(o.flip?-1:1)*.19*Math.sin(Math.PI*s);return[mixv(.62,-.62,s)+b*.86,mixv(-1.06,1.06,s)+b*.5]}
  if(u<4)return[mixv(-.62,.62,u-3),1.06];
  const s=(u-4)/4,a0=Math.atan2(1.06,.62);
  if(o.apart){const a=a0-s*TAU*.72,r=mixv(1.22,1,Math.min(1,s*4));return[r*.76*Math.cos(a),r*1.06*Math.sin(a)]}
  const a=(o.a0??a0)-s*TAU*1.7,r=o.a0!==undefined?mixv(.24,.4,Math.min(1,s*3)):s<.25?mixv(1.2,.52,sm(s*4)):mixv(.52,.3,(s-.25)/.75);return[r*Math.cos(a),r*Math.sin(a)]}
function track(who,o={}){const R=rng(who*97+(o.seed||5)),S=[],p=u=>{let q=path(u,{...o,flip:o.clash&&who===1});if(o.clash&&u>=2&&u<4){const w=(u-2)/2;q=[.05+.06*w,-(.17-.02*w)]}
    if(o.clash&&u>=4)q=path(u,{a0:-1.1});return who?[-q[0],-q[1]]:q};
  for(let i=0;i<32;i++){const un=i>>2,b=un*6+BEATS[i%4],u=b/6,c=p(u);
    if(o.clash&&un===3)continue;
    const n=p(Math.min(7.99,u+.06)),m=p(Math.max(0,u-.06));let h=Math.atan2(n[1]-m[1],n[0]-m[0]);const face=Math.atan2(-c[1],-c[0]);
    if(un===0||un===3||(o.clash&&un===2))h=face;else if(un>3&&!o.apart)h=h+.45*Math.atan2(Math.sin(face-h),Math.cos(face-h));
    const foot=i%2?1:-1,g=(who?.05:.042)*(o.close??1),j=o.jit||.006,sh=o.clash&&un===2?(i%4-1.5)*.05:0;
    S.push({who,i,b,x:W/2+K*(c[0]-Math.sin(h)*g*foot+(R()-.5)*j*2+sh),y:H/2+K*(c[1]+Math.cos(h)*g*foot+(R()-.5)*j*2),a:h+foot*.2+(R()-.5)*(o.jit?.35:.06),foot,z:who?1.08:.9})}
  return S}
/* ---------- the five layers, top first ---------- */
const at=(s,i)=>s.find(q=>q.i===i);
const solo=track(1),cA=track(0,{seed:8}),cB=track(1,{seed:9}),aA=track(0,{apart:1}),aB=track(1,{apart:1}),kA=track(0,{seed:3}),kB=track(1,{seed:4}),
 fA=track(0,{clash:1,jit:.012,seed:21}),fB=track(1,{clash:1,jit:.02,seed:22});
const sticks=cA.filter(s=>s.i%4===0).map(s=>({x:s.x+Math.sin(s.a)*-44,y:s.y+Math.cos(s.a)*44,b:s.b}));
const child=[];for(let i=0;i<32;i++){const un=i>>2,b=un*6+BEATS[i%4];if(un>5){const s=at(kB,i);child.push({who:2,i,b,x:s.x,y:s.y,a:s.a,foot:s.foot,z:.62});continue}
  const f=t=>[W/2+330*Math.sin(t*1.9+.4)+60*Math.sin(t*5),H/2+470*Math.sin(t*1.27+2.2)+50*Math.cos(t*4.3)],t=i*.155,p=f(t),q=f(t+.05),h=Math.atan2(q[1]-p[1],q[0]-p[0]),ft=i%2?1:-1;child.push({who:2,i,b,x:p[0]-Math.sin(h)*13*ft,y:p[1]+Math.cos(h)*13*ft,a:h,foot:ft,z:.62})}
const T0=n=>n.t,both=[...A,...B],un=n=>unitOf(n.t);
const LAYERS=[
 {bpm:90,wax:['#6b4a45','#5d3f3c'],print:'#2a1719',light:.95,steps:solo,notes:B,salt:1,
  text:'One set of prints. A broad shoe.\nIn the middle of the room it goes round and round at arm’s length, and there is nothing there.\nSalt in the wax at the centre. Nine drops.'},
 {bpm:80,wax:['#8a4f34','#7b442c'],print:'#38170f',light:.7,steps:[...cA,...cB],sticks,
  notes:[...A,...B.map(n=>({...n,t:n.t+(n.t%6===0?.16:.05)}))],
  text:'Two sets. The second shoe is narrow.\nEvery other bar there is a small round mark beside it: a stick.\nThe broad shoe comes down a little late each time, so as not to hurry it.'},
 {bpm:104,wax:['#4f5a4c','#444f43'],print:'#1a211b',light:.35,steps:[...aA,...aB],notes:both.filter(n=>un(n)<4||un(n)%2===n.who).map(n=>({...n,v:un(n)<4?1:.7})),
  text:'Two sets, both heavy on the heel.\nWhere they should take hands they keep the whole width of the room between them.\nNeither one leaves before the end.'},
 {bpm:116,wax:['#c48a3f','#b67d36'],print:'#5b3210',light:.2,steps:[...kA,...kB,...child],
  notes:[...both,...A.filter(n=>n.t%3===0).map(n=>({...n,m:n.m+12,who:2,t:n.t+.12,v:.5}))],
  text:'Two sets, and a very small one, barefoot, going wherever it likes.\nFor the last four bars it is standing on the broad shoes.'},
 {bpm:122,wax:['#e0bf8c','#d5b17c'],print:'#77502a',light:0,steps:[...fA,...fB],salt:1,skid:1,
  notes:[...both.filter(n=>un(n)<2),{t:12,d:1,m:72,who:0},{t:12.1,d:1,m:56,who:1},{t:12.7,d:.5,m:49,who:1},{t:21,d:1,m:71,who:0,v:.6},{t:22,d:1,m:72,who:0,v:.8},{t:23,d:1,m:72,who:0},{t:23.1,d:1,m:54,who:1,v:.7},...both.filter(n=>un(n)>3)],
  text:'The oldest wax, straight onto the wood.\nThe narrow shoe knows the dance. The broad one does not. At bar five it goes the wrong way, and there is a skid.\nThen both pairs of feet, toe to toe, not dancing.\nSalt in the wax at the centre. Nine drops.\nThen they start again.'}];
const DROPS=[[0,0],[17,-12],[-15,9],[6,22],[-22,-17],[30,14],[-7,-31],[21,37],[-34,24]];

/* ---------- painting ---------- */
const cv=(w=W,h=H)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function shoe(c,s,fill,grow=0){c.save();c.translate(s.x,s.y);c.rotate(s.a);c.scale(s.z,s.z*s.foot);c.fillStyle=fill;c.beginPath();const g=grow;
  if(s.who===2){c.ellipse(2,0,19+g,10+g,0,0,TAU);c.fill();for(let k=0;k<5;k++){c.beginPath();c.arc(27-Math.abs(k-1)*2.4,-9+k*4.6,(k?2.8:4)+g*.4,0,TAU);c.fill()}}
  else{const w=s.who?1:.76,t=s.who?36:42;c.moveTo(-6-g,-7*w-g);c.bezierCurveTo(6,-12*w-g,14,-17*w-g,t*.62,-15*w-g);c.bezierCurveTo(t+4+g,-12*w-g,t+6+g,3*w,t-6,9*w+g);c.bezierCurveTo(18,15*w+g,4,8*w+g,-6-g,7*w+g);c.closePath();c.fill();
    c.beginPath();if(s.who)c.roundRect(-33-g,-10-g,20+2*g,20+2*g,7);else c.roundRect(-30-g,-6-g,13+2*g,12+2*g,5);c.fill()}
  c.restore()}
function salt(c){DROPS.forEach(([x,y],i)=>{const X=W/2+x*1.5,Y=H/2+y*1.5,R=rng(i+3);c.fillStyle='#ffffff26';c.beginPath();c.ellipse(X,Y,8+R()*5,6+R()*3,R()*3,0,TAU);c.fill();c.fillStyle='#fff';for(let k=0;k<11;k++){const a=R()*TAU,r=2+R()*8;c.save();c.translate(X+Math.cos(a)*r,Y+Math.sin(a)*r);c.rotate(R()*2);c.globalAlpha=.65+R()*.35;const z=1.2+R()*2.4;c.fillRect(-z/2,-z/2,z,z);c.restore()}})}
function paint(L,k){const c=cv(),x=c.getContext('2d'),R=rng(k*31+11);x.fillStyle=L.wax[0];x.fillRect(0,0,W,H);
  // herringbone boards ghosting up through the wax, clearer the closer you are to the wood
  const bw=50,bl=200,vis=.1+.07*k;x.save();x.translate(W/2,H/2);x.rotate(Math.PI/4);
  const board=(X,Y,w,h)=>{x.fillStyle=R()<.5?L.wax[1]:'#fff';x.globalAlpha=x.fillStyle==='#ffffff'?R()*.09:.35+R()*.6;x.fillRect(X,Y,w,h);x.globalAlpha=vis;x.strokeStyle='#1d0f0a';x.lineWidth=1.6;x.strokeRect(X,Y,w,h);x.lineWidth=.8;x.globalAlpha=vis*.55;for(let g=0;g<3;g++){const o=R();x.beginPath();if(w>h){x.moveTo(X,Y+h*o);x.bezierCurveTo(X+w*.3,Y+h*o+4,X+w*.6,Y+h*o-4,X+w,Y+h*o)}else{x.moveTo(X+w*o,Y);x.bezierCurveTo(X+w*o+4,Y+h*.3,X+w*o-4,Y+h*.6,X+w*o,Y+h)}x.stroke()}};
  for(let i=-26;i<26;i++)for(let j=-6;j<6;j++){const X=i*bw+j*bl*2,Y=i*bw;board(X,Y,bl,bw);board(X+bl,Y-bl+bw,bw,bl)}
  x.restore();x.globalAlpha=1;
  for(let i=0;i<150;i++){const r=20+R()*90,X=R()*W,Y=R()*H,g=x.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,R()<.5?'#ffffff0b':'#0000000d');g.addColorStop(1,'#00000000');x.fillStyle=g;x.fillRect(X-r,Y-r,2*r,2*r)}
  if(L.skid){x.strokeStyle=L.print;x.lineCap='round';for(let i=0;i<9;i++){x.globalAlpha=.14;x.lineWidth=2+R()*4;x.beginPath();const o=i*4-18;x.moveTo(W/2+118+o*.5,H/2+150+o*-.4);x.quadraticCurveTo(W/2+62+o,H/2+126,W/2+6+o*.7,H/2+76+R()*22);x.stroke()}x.globalAlpha=1}
  for(const s of L.steps){x.globalAlpha=.5;shoe(x,{...s,x:s.x+2,y:s.y+2.5},'#fff3dd',.6);x.globalAlpha=s.who===2?.7:.78;shoe(x,s,L.print)}x.globalAlpha=1;
  for(const s of L.sticks||[]){x.fillStyle='#fff3dd88';x.beginPath();x.arc(s.x+2,s.y+2,9,0,TAU);x.fill();x.fillStyle=L.print;x.beginPath();x.arc(s.x,s.y,8.5,0,TAU);x.fill()}
  if(L.salt)salt(x);return c}
function dust(){const c=cv(),x=c.getContext('2d'),R=rng(5);x.fillStyle='#b9adb0';x.fillRect(0,0,W,H);
  for(let i=0;i<260;i++){const r=30+R()*150,X=R()*W,Y=R()*H,g=x.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,R()<.55?'#d8ced022':'#7c6d7322');g.addColorStop(1,'#00000000');x.fillStyle=g;x.fillRect(X-r,Y-r,2*r,2*r)}
  for(let i=0;i<5000;i++){x.fillStyle=R()<.5?'#e6dee066':'#6f606655';x.fillRect(R()*W,R()*H,1.5+R()*2,1.5+R()*2)}
  x.strokeStyle='#7c6d7377';x.lineWidth=1.4;for(let i=0;i<70;i++){const X=R()*W,Y=R()*H;x.beginPath();x.moveTo(X,Y);x.bezierCurveTo(X+R()*50-25,Y+R()*50-25,X+R()*50-25,Y+R()*50-25,X+R()*60-30,Y+R()*60-30);x.stroke()}return c}
const copy=c=>{const d=cv();d.getContext('2d').drawImage(c,0,0);return d};

/* ---------- sound: plucked strings ---------- */
let ac,out,live=[];const strings={};
function audio(){if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();out=ac.createGain();out.gain.value=.8;const rv=ac.createConvolver(),wet=ac.createGain(),n=ac.sampleRate*2.2|0,ir=ac.createBuffer(2,n,ac.sampleRate);
    for(let c=0;c<2;c++){const d=ir.getChannelData(c);let l=0;for(let i=0;i<n;i++){l+=((Math.random()*2-1)-l)*.35;d[i]=l*Math.exp(-i/(n*.2))*.16}}rv.buffer=ir;wet.gain.value=.6;out.connect(ac.destination);out.connect(rv);rv.connect(wet);wet.connect(ac.destination)}
  if(ac.state!=='running')ac.resume().catch(()=>{})}
function string(m,who){const key=m+'/'+who;if(strings[key])return strings[key];const sr=ac.sampleRate,f=440*2**((m-69)/12),len=sr*2.6|0,b=ac.createBuffer(1,len,sr),d=b.getChannelData(0),br=who===1?.32:.6;
  const sf=m>64?.08:.5,per=sr/f-sf,N=Math.floor(per),fr=per-N,ap=(1-fr)/(1+fr),l=new Float32Array(N);let lp=0,mean=0;for(let i=0;i<N;i++){lp+=((Math.random()*2-1)-lp)*br;l[i]=lp;mean+=lp/N}for(let i=0;i<N;i++)l[i]-=mean;
  const ex=l.slice(),pk=Math.floor(N*.18);for(let i=0;i<N;i++)l[i]=ex[i]-.8*ex[(i-pk+N)%N];
  const loss=.5**(1/(f*(who===1?.75:1.4)));let i=0,pv=0,x1=0,y1=0;for(let t=0;t<len;t++){const v=l[i],av=(v*(1-sf)+pv*sf)*loss;pv=v;const y=ap*av+x1-ap*y1;x1=av;y1=y;l[i]=y;d[t]=v;i=(i+1)%N}
  let mx=0;for(const v of d)mx=Math.max(mx,Math.abs(v));for(let t=0;t<len;t++)d[t]*=.42/mx*Math.min(1,t/20,(len-t)/(sr*.3));return strings[key]=b}
function pluck(m,who,t,v=1,d=9){const s=ac.createBufferSource(),g=ac.createGain();s.buffer=string(m,who);g.gain.setValueAtTime(v*(who===1?.95:.8),t);g.gain.setTargetAtTime(0,t+d,.12);s.connect(g);
  if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=[-.3,.3,0][who];g.connect(p);p.connect(out)}else g.connect(out);s.start(t);const o={s,g};live.push(o);s.onended=()=>{live=live.filter(q=>q!==o)}}
function noise(t,v,f,len){const n=ac.sampleRate*len|0,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/n)**2;const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();q.type='bandpass';q.frequency.value=f;q.Q.value=.8;g.gain.value=v;s.buffer=b;s.connect(q);q.connect(g);g.connect(out);s.start(t);const o={s,g};live.push(o);s.onended=()=>{live=live.filter(z=>z!==o)}}
const hush=()=>{for(const o of live){try{o.g.gain.cancelScheduledValues(0);o.g.gain.setTargetAtTime(0,ac.currentTime,.06);o.s.stop(ac.currentTime+.4)}catch{}}live=[]};

/* ---------- digging ---------- */
const pics=LAYERS.map(paint),DUST=dust();
let k=0,top=copy(DUST),tctx=top.getContext('2d'),topA=1,found=new Set(),open=false,show=null,chips=[],lightK=0,ending=0,runs=0,nextPluck=0,seenSalt=false;
const step2notes=(L,s)=>L.notes.filter(n=>{if(n.who!==s.who)return false;const nx=s.b+[2,1,1,2][s.i%4];return n.t>=s.b-.05&&n.t<nx-.05});
function brush(x,y,px,py){if(open||show)return;const d=Math.hypot(x-px,y-py),n=Math.max(1,Math.ceil(d/18));
  for(let q=1;q<=n;q++){const X=px+(x-px)*q/n,Y=py+(y-py)*q/n,bl=[];for(let i=0;i<5;i++)bl.push([X+(Math.random()-.5)*62,Y+(Math.random()-.5)*62,34+Math.random()*24]);
    tctx.globalCompositeOperation='source-atop';tctx.fillStyle='#1a0c1422';for(const[a,b,r]of bl){tctx.beginPath();tctx.arc(a,b,r+7,0,TAU);tctx.fill()}
    tctx.globalCompositeOperation='destination-out';tctx.fillStyle='#000';for(const[a,b,r]of bl){tctx.beginPath();tctx.arc(a,b,r,0,TAU);tctx.fill()}
    if(!calm)for(let i=0;i<2;i++)chips.push({x:X,y:Y,vx:(x-px)*.06+(Math.random()-.5)*7,vy:(y-py)*.06+(Math.random()-.5)*7,l:1,r:2+Math.random()*5,c:k?LAYERS[k-1].wax[i]:'#d8ced0'});
    const L=LAYERS[k];L.steps.forEach((s,i)=>{if(!found.has(i)&&Math.hypot(s.x-X,s.y-Y)<64){found.add(i);const t=Math.max(ac.currentTime,nextPluck);if(t<ac.currentTime+.5){nextPluck=t+.07;const ns=step2notes(L,s);ns.forEach((o,j)=>pluck(o.m,o.who,t+j*.16,.6,1))}s.glow=performance.now()}});
    if(L.salt&&!seenSalt&&Math.hypot(X-W/2,Y-H/2)<50){seenSalt=true;[91,98].forEach((m,j)=>pluck(m,2,ac.currentTime+.1+j*.3,.35))}}
  if(chips.length>140)chips.splice(0,chips.length-140);
  if(found.size>=LAYERS[k].steps.length*.84)uncover()}
function uncover(){if(open)return;open=true;$('note').textContent=LAYERS[k].text;setTimeout(()=>{if(open&&!show)play(k)},900);acts()}
function deeper(){stop();k++;top=copy(pics[k-1]);tctx=top.getContext('2d');topA=1;found=new Set();open=false;seenSalt=false;$('note').textContent=['','There is another layer under this one.','And another.','Still not wood.','One more. The wax is thin here.'][k];acts()}
function play(j,then){audio();stop();const L=LAYERS[j],sp=60/L.bpm,t0=ac.currentTime+.35;for(const n of L.notes)pluck(n.m,n.who,t0+n.t*sp,(n.v??1)*(.86+.14*(n.t%3===0)),n.d*sp*1.5);
  for(const s of L.sticks||[]){noise(t0+s.b*sp,1.3,240,.07)}if(L.skid)noise(t0+12.2*sp,.5,900,.35);show={L,t0,sp,then,end:t0+48*sp+(j?1.2:2.6)};acts()}
function stop(){if(ac)hush();show=null}
function rebury(){ // lay the evenings back down, first to last
  ending=1;open=true;k=4;topA=0;$('note').textContent='';acts();const go=()=>play(k,()=>{if(k===0){ending=2;top=copy(DUST);topA=0;$('note').textContent='';acts();return}k--;prev=pics[k+1];prevA=1;go()});go()}
let prev=null,prevA=0;
function restart(){ending=0;runs++;k=0;top=copy(DUST);tctx=top.getContext('2d');topA=1;found=new Set();open=false;seenSalt=false;$('coda').hidden=true;$('note').textContent='Brush the dust away.';acts()}
function acts(){const a=[];if(ending===1)a.push(['Skip',()=>{const t=show?.then;stop();t?.()}]);
  else if(ending===3)a.push(['Brush it off again',restart]);else if(ending===2);
  else if(!open)a.push(['Clear the rest',()=>{audio();uncover()}]);
  else{a.push(k<4?['Dig deeper',deeper,1]:['Wax it all over again',rebury,1]);a.push(show?['Stop',()=>{stop();acts()}]:['Hear it again',()=>play(k)])}
  const el=$('acts');el.textContent='';for(const[t,f,g]of a){const b=document.createElement('button');b.textContent=t;if(g)b.className='go';b.onclick=f;el.append(b)}}

/* ---------- drawing ---------- */
const fl=$('floor'),c=fl.getContext('2d');
const fit=()=>{const w=Math.round(fl.clientWidth*Math.min(2,devicePixelRatio||1));if(w&&fl.width!==w){fl.width=w;fl.height=Math.round(w*1.4)}};
const pool=cv(240,240);{const x=pool.getContext('2d'),g=x.createRadialGradient(120,120,0,120,120,120);g.addColorStop(0,'#fff0c8aa');g.addColorStop(.5,'#ffe2a844');g.addColorStop(1,'#ffe2a800');x.fillStyle=g;x.fillRect(0,0,240,240)}
function windows(v){ // tall windows on the left wall; the light swings and lengthens from evening to evening
  const slope=.15+v*.75,len=560+v*260,warm=v<.5?'255,226,160':'214,222,255';c.save();c.globalCompositeOperation='soft-light';for(const y of[90,560,1030]){const g=c.createLinearGradient(0,0,len,0);g.addColorStop(0,`rgba(${warm},.95)`);g.addColorStop(1,`rgba(${warm},0)`);c.fillStyle=g;for(let r=0;r<2;r++)for(let q=0;q<4;q++){const x0=q*len/4+6,x1=(q+1)*len/4-8,y0=y+r*128,y1=y0+116;c.beginPath();c.moveTo(x0,y0+x0*slope);c.lineTo(x1,y0+x1*slope);c.lineTo(x1,y1+x1*slope);c.lineTo(x0,y1+x0*slope);c.fill()}}c.restore()}
const where=(steps,who,b)=>{const s=steps.filter(q=>q.who===who);let i=0;while(i<s.length-1&&s[i+1].b<=b)i++;const p=s[i],n=s[i+1]||p,f=n===p?0:sm(Math.max(0,Math.min(1,(b-p.b)/(n.b-p.b))));return[mixv(p.x,n.x,f),mixv(p.y,n.y,f)]};
let last=performance.now();
function frame(now){const dt=Math.min(60,now-last);last=now;fit();c.setTransform(fl.width/W,0,0,fl.width/W,0,0);c.globalAlpha=1;c.drawImage(pics[k],0,0);
  if(prevA>0){prevA=Math.max(0,prevA-dt/2200);c.globalAlpha=sm(prevA);c.drawImage(prev,0,0);c.globalAlpha=1}
  if(show&&ac){const L=show.L,b=(ac.currentTime-show.t0)/show.sp;
    if(b>-.5&&b<49){const f=Math.min(1,(b+.5)*2,(49-b));for(const w of new Set(L.steps.map(s=>s.who))){const[x,y]=where(L.steps,w,b),r=w===2?120:200;c.globalAlpha=f*.9;c.drawImage(pool,x-r,y-r,2*r,2*r)}}
    for(const s of L.steps){const q=b-s.b;if(q>=0&&q<5){c.globalAlpha=(1-q/5)**1.5;shoe(c,s,'#fff4d6')}}
    for(const s of L.sticks||[]){const q=b-s.b;if(q>=0&&q<4){c.globalAlpha=1-q/4;c.fillStyle='#fff4d6';c.beginPath();c.arc(s.x,s.y,8.5,0,TAU);c.fill()}}c.globalAlpha=1;
    if(ac.currentTime>show.end){const t=show.then;show=null;t?t():acts()}}
  if(!show)for(const s of LAYERS[k].steps)if(s.glow){const q=(now-s.glow)/1100;if(q<1){c.globalAlpha=1-q;shoe(c,s,'#fff4d6')}else s.glow=0}c.globalAlpha=1;
  if(ending===2){topA=Math.min(1,topA+dt/6000);if(topA===1){ending=3;$('note').textContent='The floor is closed.';$('coda').hidden=false;acts()}}else if(open&&ending<2&&topA>0)topA=Math.max(0,topA-dt/900);
  if(topA>0){c.globalAlpha=topA;c.drawImage(top,0,0);c.globalAlpha=1}
  lightK+=(LAYERS[k].light-lightK)*Math.min(1,dt/1200);windows(lightK);
  const v=c.createRadialGradient(W/2,H/2,420,W/2,H/2,900);v.addColorStop(0,'#1a081600');v.addColorStop(1,'#1a081677');c.fillStyle=v;c.fillRect(0,0,W,H);
  for(const p of chips){p.x+=p.vx;p.y+=p.vy;p.vx*=.93;p.vy*=.93;p.l-=dt/700;if(p.l>0){c.globalAlpha=p.l;c.fillStyle=p.c;c.fillRect(p.x,p.y,p.r,p.r*.6)}}chips=chips.filter(p=>p.l>0);c.globalAlpha=1;requestAnimationFrame(frame)}
let ptr=null,lastN=0;const loc=e=>{const r=fl.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]};
fl.addEventListener('pointerdown',e=>{audio();fl.setPointerCapture(e.pointerId);ptr=loc(e);brush(...ptr,...ptr)});
fl.addEventListener('pointermove',e=>{if(!ptr)return;const q=loc(e);if(!open&&!show&&e.timeStamp-lastN>90&&Math.hypot(q[0]-ptr[0],q[1]-ptr[1])>12){lastN=e.timeStamp;noise(ac.currentTime,.12,k?1500:3400,.16)}brush(...q,...ptr);ptr=q});
for(const n of['pointerup','pointercancel'])fl.addEventListener(n,()=>{ptr=null;audio()});
acts();requestAnimationFrame(frame);
}
