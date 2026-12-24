{ // Every order once. Change-ringing engine, bell synth, tower, blue line, permutohedron.
const $=i=>document.getElementById(i), calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const SYM='1234567890ET', fmt=n=>n.toLocaleString('en-GB');

/* ---------- methods ---------- */
// Place notation: X swaps every pair; digits name the places that stay put. "a,b" unfolds each half symmetrically.
const toks=s=>s.replace(/X/g,'.X.').split('.').filter(Boolean);
const parse=pn=>pn.includes(',')?pn.split(',').flatMap(p=>{const a=toks(p);return[...a,...a.slice(0,-1).reverse()]}):toks(pn);
const step=(row,ch)=>{const o=row.slice(),st=ch==='X'?[]:[...ch].map(c=>SYM.indexOf(c));
  for(let i=0;i<o.length;){if(st.includes(i)){i++;continue}[o[i],o[i+1]]=[o[i+1],o[i]];i+=2}return o};
const fact=n=>n<2?1:n*fact(n-1), rep=(s,k)=>Array(k).fill(s).join('');
const ELEVEN=[['St Nicholas Bob','34.14.X.34,12'],['Reverse St Nicholas Bob','X14.12.34,12'],['Plain Bob','X14X14,12'],['Reverse Bob','X14X34,14'],['Double Bob','X14X34,12'],
 ['Double Canterbury Place','34.14.12.34,12'],['Canterbury family','X14.12.34,14'],['Canterbury family, mirrored','34.14X14,12'],['Court family','X14.12.14,14'],['Court family, mirrored','34.14X14,14'],['Double Court Place','34.14.12.14,14']];
const METHODS=[
 {name:'St Nicholas Bob Minimus',n:4,pn:'34.14.X.34,12',about:'Four bells, all 24 orders, under a minute.'},
 {name:'Plain Bob Doubles',n:5,pn:'5.1.5.1.5,125',ext:rep('pppb',3),calls:{b:'145'},about:'Five bells changing while the tenor keeps time at the end of each row.'},
 {name:'Grandsire Doubles',n:5,pn:'3.1.5.1.5.1.5.1.5.1',about:'Devised around 1650 and still among the first methods most ringers learn.'},
 {name:'Stedman Doubles',n:5,pn:'3.1.5.3.1.3.1.3.5.1.3.1',about:'Named for Fabian Stedman, whose Campanalogia of 1677 laid the subject out. The front three bells work in little sets of six.'},
 {name:'Plain Bob Minor',n:6,pn:'X16X16X16,12',ext:rep('ppppbppsbb',6),calls:{b:'14',s:'1234'},about:'The classic on six. The treble weaves straight out and back; everyone else dodges when it leads.'},
 {name:'Kent Treble Bob Minor',n:6,pn:'34X34.16X12X16X12X16,16',about:'The treble takes a step back for every two forward.'},
 {name:'Cambridge Surprise Minor',n:6,pn:'X36X14X12X36X14X56,12',about:'A favourite of experienced bands. The line looks tangled and never repeats a row.'},
 {name:'Plain Bob Major',n:8,pn:'X18X18X18X18,12',about:'The method of the 1963 Loughborough extent. This is one plain course, 112 of its 40,320 changes.'},
 {name:'Cambridge Surprise Major',n:8,pn:'X38X14X1258X36X14X58X16X78,12',about:'224 changes on eight bells. Try to keep hold of one bell by ear.'}];
function build(m,full){ // rows of the piece, rounds to rounds
  const L=parse(m.pn);let r=[...Array(m.n).keys()];const home=r.join(),rows=[r],calls={},ends=new Set();
  const seq=full?[...m.ext]:null;let k=0;
  do{const ch=L.slice(),c=seq?seq[k]:'p';if(c!=='p'){ch[ch.length-1]=m.calls[c];calls[rows.length+L.length-3]=c==='b'?'Bob!':'Single!'}
    for(const x of ch)rows.push(r=step(r,x));ends.add(rows.length-1);k++}while(seq?k<seq.length:r.join()!==home);
  const body=rows.slice(1),truth=new Set(body.map(String)).size===body.length&&r.join()===home;
  if(!truth)console.error('False:',m.name);
  return{name:m.name,n:m.n,rows,calls,ends,truth}}
function stage(p){ // add opening and closing rounds, plus a covering tenor on odd numbers
  const cover=p.n%2,N=p.n+cover,wide=r=>cover?[...r,p.n]:r,R=wide([...Array(p.n).keys()]);
  const rows=[R,R,R,...p.rows.map(wide),R,R],pos=rows.map(r=>{const q=[];r.forEach((b,i)=>q[b]=i);return q});
  const calls={2:'Go, '+p.name+'!'};for(const k in p.calls)calls[+k+3]=p.calls[k];calls[p.rows.length+1]="That's all!";
  return{...p,N,rows,pos,calls,ends:new Set([...p.ends].map(e=>e+3)),changes:p.rows.length-1}}

/* ---------- bells ---------- */
let ac,out,bufs={},live=[];
const PART=[[.5,.34,5],[1,.5,2.4],[1.003,.18,2],[1.19,.42,1.9],[1.5,.18,1.1],[2,.6,1.3],[2.006,.2,1.1],[2.52,.13,.6],[3,.32,.6],[4.17,.2,.34],[5.43,.11,.2],[6.8,.06,.12]];
function bellBuf(f){const sr=ac.sampleRate,len=sr*4.5|0,b=ac.createBuffer(1,len,sr),d=b.getChannelData(0),sc=Math.sqrt(294/f);
  for(const[ra,a,tau]of PART){const w=2*Math.PI*f*ra/sr,r=Math.exp(-1/(tau*sc*sr)),c=2*r*Math.cos(w),r2=r*r;let y1=0,y2=-a*Math.sin(w)/r;
    for(let i=0;i<len;i++){d[i]+=y1;const y=c*y1-r2*y2;y2=y1;y1=y}}
  for(let i=0;i<sr*.012;i++)d[i]+=(Math.random()*2-1)*.35*Math.exp(-i/(sr*.003));
  let m=0;for(const v of d)m=Math.max(m,Math.abs(v));for(let i=0;i<len;i++)d[i]*=.6/m*Math.min(1,(len-i)/(sr*.4));return b}
function audio(){if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});
    out=ac.createGain();out.gain.value=.55;const co=ac.createDynamicsCompressor(),rv=ac.createConvolver(),wet=ac.createGain();wet.gain.value=.22;
    const n=ac.sampleRate*1.8|0,ir=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/(n*.18))*.14}
    rv.buffer=ir;out.connect(co);out.connect(rv);rv.connect(wet);wet.connect(co);co.connect(ac.destination)}
  if(ac.state!=='running')ac.resume().catch(()=>{})}
const SCALE=[0,2,4,5,7,9,11,12];
const freq=(b,N)=>(N>6?277:311)*2**(SCALE[N-1-b]/12);
function strike(b,t){const f=freq(b,P.N),k=f.toFixed(1),s=ac.createBufferSource(),g=ac.createGain();s.buffer=bufs[k]??=bellBuf(f);
  let tail=s;if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=P.N>1?(b/(P.N-1)-.5)*.9:0;s.connect(p);tail=p}
  tail.connect(g);g.connect(out);s.start(t);const o={s,g,t};live.push(o);s.onended=()=>{live=live.filter(x=>x!==o)}}

/* ---------- playing ---------- */
let P,playing=false,t0=0,gap=.27,ev=0,bell=2,mine=false,hits=[],fromWalk=false,lastU=-9;
const unit=(i,p)=>i*P.N+p+(i>>1);            // open handstroke leads: one beat's rest after every two rows
const clock=()=>ac?ac.currentTime:0;
const heard=()=>clock()-(ac?.outputLatency||ac?.baseLatency||0);
const U=()=>playing?(heard()-t0)/gap:lastU;
const rowAt=u=>Math.max(0,Math.min(P.rows.length-1,Math.floor(u/(P.N+.5))));
function load(p,walk=false){if(playing)stand();P=stage(p);fromWalk=walk;hits=[];lastU=-9;if(bell>=P.n)bell=P.n-1;drawBells();$('about').textContent=walk?'Your walk from the solid below, four bells, 24 changes.':METHODS[+$('method').value].about;tell();sizeTower()}
function start(){audio();for(let b=0;b<P.N;b++){const f=freq(b,P.N),k=f.toFixed(1);bufs[k]??=bellBuf(f)}
  hits=[];ev=0;t0=clock()+2.6;playing=true;said='';label();pump();tell()}
function stand(done){lastU=done?unit(P.rows.length,0):-9;playing=false;for(const o of live)if(o.t>clock())try{o.s.stop()}catch{}else o.g.gain.setTargetAtTime(0,clock(),.5);label();$('call').textContent=done?'Stand.':'';tell(done)}
function label(){$('ring').textContent=$('ring2').textContent=playing?'Stand':'Ring';$('ringw').textContent=playing&&fromWalk?'Stand':'Ring this walk';$('pull').hidden=!mine}
function pump(){if(!playing)return;const ahead=document.hidden?1.6:.2,T=P.rows.length*P.N;
  while(ev<T){const i=ev/P.N|0,p=ev%P.N,t=t0+unit(i,p)*gap;if(t>clock()+ahead)break;const b=P.rows[i][p];if(!(mine&&b===bell)&&t>clock()-.05)strike(b,Math.max(t,clock()));ev++}
  if(ev>=T&&heard()>t0+unit(P.rows.length,0)*gap+.8)stand(true)}
setInterval(pump,40);
let said='';
function callouts(u){const s=u*gap;let c=said;if(s<-1.7)c='Look to!';else if(s<-.6)c="Treble's going…";else if(s<0)c="She's gone.";
  else{const i=rowAt(u);if(P.calls[i])c=P.calls[i];else if(i<2)c='';else if(P.calls[i-2]===undefined&&P.calls[i-1]===undefined&&i>3)c=fmt(Math.min(P.changes,i-3))+' of '+fmt(P.changes)}
  if(c!==said){said=c;$('call').textContent=c}}
function pull(){if(!playing||!mine){return}
  const now=heard(),u=(now-t0)/gap,g=rowAt(u);let best=null;
  for(let i=Math.max(0,g-1);i<=Math.min(P.rows.length-1,g+1);i++){if(hits[i]!==undefined)continue;const e=now-(t0+unit(i,P.pos[i][bell])*gap);if(best===null||Math.abs(e)<Math.abs(best.e))best={i,e}}
  strike(bell,clock());if(best&&Math.abs(best.e)<P.N*gap*.5){hits[best.i]=best.e;const ms=Math.round(best.e*1000);
    $('say').textContent=Math.abs(ms)<=30?'Right in its place.':`${Math.abs(ms)} ms ${ms<0?'early':'late'}.`}
  else $('say').textContent='That one was nowhere near a blow of yours.'}
function tell(done){const s=$('say');if(done&&mine){const h=hits.filter(x=>x!==undefined),n=P.rows.length;
    if(!h.length)s.textContent='No blows rung. Tap Pull, tap the rows, or press the space bar.';
    else{const avg=h.reduce((a,x)=>a+Math.abs(x),0)/h.length*1000;s.textContent=`You rang ${h.length} of ${n} blows, on average ${Math.round(avg)} ms from the perfect moment. ${h.filter(x=>Math.abs(x)<=gap/4).length} were within a quarter of a beat.`}}
  else if(mine)s.textContent=playing?'':`Bell ${bell+1} will stay silent unless you ring it. Press Ring, then tap Pull (or the space bar) each time the blue line is reached.`;
  else s.textContent=`${P.name}: ${fmt(P.changes)} changes, ${P.truth?'no order repeated':'with a repeated order'}, about ${dur((P.changes)*(P.N+.5)*gap)}. ${playing?'':'If it is silent, check the mute switch on your phone.'}`}
function dur(s){const y=31557600,f=(v,w)=>{const q=v<10&&w!=='second'&&w!=='minute'?Math.round(v*10)/10:Math.round(v);return`${q} ${w}${q===1?'':'s'}`};return s<90?f(s,'second'):s<5400?f(s/60,'minute'):s<172800?f(s/3600,'hour'):s<y?f(s/86400,'day'):f(s/y,'year')}

/* ---------- motion of one bell ---------- */
const ease=x=>x<=0?0:x>=1?1:x*x*x*(x*(6*x-15)+10);
function swing(b,u){ // returns {a: wheel angle, s: sally height 0..1, lit}
  const D=(P.N-1)*.95,AT=.55;let a=-1,s=0,lit=0;const g=rowAt(u);
  for(let i=Math.max(0,g-2);i<=Math.min(P.rows.length-1,g+2);i++){const h=unit(i,P.pos[i][b]),x=(u-h)/D+AT,hand=i%2===0;if(x<=0)break;
    const e=ease(x);a=hand?-1+2*e:1-2*e;
    if(hand)s=ease((x-.12)/.8)-(x<.34?.22*Math.sin(Math.PI*x/.34):0);else s=1-ease(x/.85);
    if(u>=h)lit=Math.max(0,1-(u-h)/2.6)}
  return{a:a*Math.PI*.965,s,lit}}

/* ---------- tower ---------- */
const tw=$('tower'),tx=tw.getContext('2d');let G={},bg;const flakes=Array.from({length:90},()=>[Math.random(),Math.random(),.6+Math.random()*1.5,Math.random()*6]);
const fit=(c,w,h)=>{const d=Math.min(2,devicePixelRatio||1);c.width=Math.round(w*d);c.height=Math.round(h*d);c.getContext('2d').setTransform(d,0,0,d,0,0);return d};
function sizeTower(){const w=$('top').clientWidth,wide=w>=900,yT=wide?66:$('words').offsetHeight+44,H=wide?Math.max(600,Math.min(720,innerHeight*.86)):yT+400;tw.style.height=H+'px';const d=fit(tw,w,H);
  const TW=wide?Math.min(w*.5,660):Math.min(w-28,620),cx=wide?w*.68:w/2,x0=cx-TW/2,ground=H-30,yF=yT+(ground-yT)*.54,wall=wide?18:11,col=(TW-2*wall-8)/P.N;
  G={w,H,yT,TW,cx,x0,ground,yF,wall,col,L:Math.min(col*.8,(yF-yT)*.4,74)};
  bg=document.createElement('canvas');bg.width=tw.width;bg.height=tw.height;const c=bg.getContext('2d');c.setTransform(d,0,0,d,0,0);
  const sky=c.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#14264a');sky.addColorStop(1,'#3f6399');c.fillStyle=sky;c.fillRect(0,0,w,H);
  const rnd=(s=>()=>(s=s*16807%2147483647)/2147483647)(77);
  c.fillStyle='#fff';for(let i=0;i<70;i++){c.globalAlpha=.2+rnd()*.5;c.beginPath();c.arc(rnd()*w,rnd()*H*.6,.5+rnd()*.9,0,7);c.fill()}c.globalAlpha=1;
  const hill=(y,a,f,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(0,H);for(let x=0;x<=w;x+=8)c.lineTo(x,y+Math.sin(x*f+a)*16+Math.sin(x*f*2.3+a*3)*7);c.lineTo(w,H);c.fill()};
  hill(ground-86,1,.006,'#5f82b4');hill(ground-44,4,.008,'#9ab4d8');
  const tree=(x,y,s)=>{c.fillStyle='#1d3a5c';for(let k=0;k<3;k++){c.beginPath();c.moveTo(x,y-s*(1.9-k*.42));c.quadraticCurveTo(x+s*.18,y-s*(1.2-k*.4),x+s*(.32+k*.13),y-s*(.98-k*.4));c.lineTo(x-s*(.32+k*.13),y-s*(.98-k*.4));c.quadraticCurveTo(x-s*.18,y-s*(1.2-k*.4),x,y-s*(1.9-k*.42));c.fill()}c.fillStyle='#3a2a33';c.fillRect(x-s*.06,y-s*.2,s*.12,s*.22)};
  const house=(x,y,s)=>{c.fillStyle='#4a5674';c.fillRect(x,y-s*.6,s*1.3,s*.6);c.fillStyle='#39445f';c.fillRect(x+s*.9,y-s*.6,s*.4,s*.6);c.fillStyle='#fff';c.beginPath();c.moveTo(x-s*.12,y-s*.58);c.lineTo(x+s*.2,y-s*1.05);c.lineTo(x+s*1.1,y-s*1.05);c.lineTo(x+s*1.42,y-s*.58);c.fill();c.fillStyle='#4a5674';c.fillRect(x+s*.85,y-s*1.25,s*.16,s*.3);c.fillStyle='#ffd98a';c.fillRect(x+s*.2,y-s*.42,s*.18,s*.2);c.fillRect(x+s*.56,y-s*.42,s*.18,s*.2)};
  if(wide){house(w*.05,ground-26,54);house(w*.14,ground-14,66);house(w*.27,ground-24,50);for(const[x,s]of[[.02,44],[.12,34],[.235,52],[.35,40],[.39,56],[.965,60],[.99,42]])tree(w*x,ground-8,s)}
  hill(ground-2,2,.011,'#fbfcff');
  // tower shell
  const sh=c.createLinearGradient(x0,0,x0+TW,0);sh.addColorStop(0,'#8c93a8');sh.addColorStop(1,'#5b6480');
  const st=yT-20,m=wide?30:20;c.fillStyle=sh;c.fillRect(x0,yT-6,TW,ground-yT+18);for(let x=x0-4;x<x0+TW;x+=m*1.62)c.fillRect(x,st,Math.min(m,x0+TW+4-x),18);
  c.fillStyle='#fff';for(let x=x0-4;x<x0+TW;x+=m*1.62){c.beginPath();c.roundRect(x-1,st-6,Math.min(m,x0+TW+4-x)+2,8,4);c.fill()}
  c.fillStyle='#ffffff30';for(let y=yT+4,k=0;y<ground;y+=17,k++)for(const x of[x0+(k%2?1:3),x0+TW-wall+(k%2?1:3)])c.fillRect(x,y,wall-5,1.3);
  // belfry
  const ix=x0+wall,iw=TW-2*wall,be=c.createLinearGradient(0,yT,0,yF);be.addColorStop(0,'#0f1c38');be.addColorStop(1,'#243a63');c.fillStyle=be;c.fillRect(ix,yT+4,iw,yF-yT-4);
  c.fillStyle='#3d5a8c';for(const f of[.2,.5,.8]){const aw=iw*.16,x=ix+iw*f,y=yT+(yF-yT)*.2,h=(yF-yT)*.62;c.beginPath();c.moveTo(x-aw/2,y+h);c.lineTo(x-aw/2,y+aw*.6);c.quadraticCurveTo(x-aw/2,y+aw*.1,x,y-aw*.25);c.quadraticCurveTo(x+aw/2,y+aw*.1,x+aw/2,y+aw*.6);c.lineTo(x+aw/2,y+h);c.fill()}
  c.fillStyle='#7a5236';c.fillRect(ix,G.py=yT+(yF-yT)*.5,iw,7);c.fillStyle='#573621';c.fillRect(ix,G.py+7,iw,3);
  // ringing room
  const r=c.createLinearGradient(0,yF,0,ground);r.addColorStop(0,'#8c1620');r.addColorStop(1,'#bb2630');c.fillStyle=r;c.fillRect(ix,yF,iw,ground-yF);
  c.fillStyle='#5a2b1c';c.fillRect(ix,ground-46,iw,40);c.fillStyle='#74402a';for(let x=ix;x<ix+iw-4;x+=22)c.fillRect(x+2,ground-41,Math.min(17,ix+iw-x-4),30);
  c.fillStyle='#40210f';c.fillRect(ix,yF-4,iw,11);c.fillStyle='#8a5c3b';c.fillRect(ix,yF-4,iw,3);c.fillStyle='#c98d5a';c.fillRect(ix,ground-6,iw,8)}
function bellShape(c,L){c.beginPath();c.moveTo(-L*.2,L*.1);c.quadraticCurveTo(-L*.3,L*.12,-L*.31,L*.3);c.quadraticCurveTo(-L*.33,L*.7,-L*.53,L*.96);c.quadraticCurveTo(0,L*1.06,L*.53,L*.96);c.quadraticCurveTo(L*.33,L*.7,L*.31,L*.3);c.quadraticCurveTo(L*.3,L*.12,L*.2,L*.1);c.closePath()}
function drawTower(u,now){const c=tx,{w,H,x0,wall,col,yF,ground,py}=G;c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(bg,0,0);c.restore();
  c.fillStyle='#fff';for(const f of flakes){const t=calm?0:now/1000,y=((f[1]+t*.018*f[2])%1)*(H-24),x=((f[0]+Math.sin(t*.3+f[3])*.012)%1)*w;if(x>x0-4&&x<x0+G.TW+4&&y>G.yT-26)continue;c.globalAlpha=.85;c.beginPath();c.arc(x,y,f[2],0,7);c.fill()}c.globalAlpha=1;
  for(let b=0;b<P.N;b++){const x=x0+wall+4+col*(b+.5),L=G.L*(.74+.26*b/(P.N-1)),q=swing(b,calm&&playing?-9:u),me=b===bell,lit=calm?0:q.lit;
    const span=ground-yF,sl=span*.27,sy=yF+span*.42-q.s*span*.36,rx=x;c.strokeStyle='#f3ead9';c.lineWidth=2.2;c.beginPath();c.moveTo(rx,py+3+L*.62);c.lineTo(rx,yF+span*.8-q.s*span*.12);c.stroke();
    c.strokeStyle='#c9a27a';c.lineWidth=2;c.beginPath();c.arc(x,py+3,L*.62,0,7);c.stroke();c.lineWidth=1.2;c.beginPath();for(let k=0;k<4;k++){const a=q.a+k*Math.PI/4;c.moveTo(x-Math.cos(a)*L*.62,py+3-Math.sin(a)*L*.62);c.lineTo(x+Math.cos(a)*L*.62,py+3+Math.sin(a)*L*.62)}c.stroke();
    c.save();c.translate(x,py+3);c.rotate(q.a);const ca=Math.max(-.42,Math.min(.42,Math.sin(q.a)*.5));c.strokeStyle='#2a2f3d';c.lineWidth=Math.max(2,L*.06);c.beginPath();c.moveTo(0,L*.3);c.lineTo(ca*L*.6,L*.95);c.stroke();c.beginPath();c.arc(ca*L*.6,L*.99,L*.09,0,7);c.fillStyle='#2a2f3d';c.fill();
    bellShape(c,L);const g=c.createLinearGradient(-L*.5,0,L*.5,0);g.addColorStop(0,'#f0c98a');g.addColorStop(.45,'#c58a45');g.addColorStop(1,'#7c4a22');c.fillStyle=g;c.fill();if(lit){c.fillStyle=`rgba(255,247,220,${lit*.75})`;c.fill()}
    c.strokeStyle='#7c4a22';c.lineWidth=1;c.beginPath();c.moveTo(-L*.42,L*.84);c.quadraticCurveTo(0,L*.92,L*.42,L*.84);c.stroke();c.fillStyle='#4a2d1a';c.fillRect(-L*.26,-L*.08,L*.52,L*.2);c.restore();
    // rope and sally
    
    c.beginPath();c.arc(rx+4,yF+span*.8-q.s*span*.12,4,Math.PI*.9,Math.PI*2.6);c.stroke();
    const sw=Math.min(11,col*.26);c.save();c.beginPath();c.rect(rx-sw,yF+7,sw*2,span);c.clip();c.beginPath();c.roundRect(rx-sw/2,sy,sw,sl,sw/2);c.clip();
    c.fillStyle='#fff';c.fillRect(rx-sw,sy,sw*2,sl);c.fillStyle=me?'#1747d1':'#d8727a';for(let k=-1;k<8;k++){const y=sy+k*sl/5;c.beginPath();c.moveTo(rx-sw,y+sl*.12);c.lineTo(rx+sw,y);c.lineTo(rx+sw,y+sl*.1);c.lineTo(rx-sw,y+sl*.22);c.fill()}
    c.fillStyle='#00000026';c.fillRect(rx+sw*.18,sy,sw,sl);c.restore();
    if(me){c.fillStyle='#fff';c.beginPath();c.arc(x,ground-26,13,0,7);c.fill()}c.fillStyle=me?'#1747d1':'#fff';c.font='700 17px "Alegreya Sans",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(SYM[b],x,ground-25)}}
tw.addEventListener('pointerdown',e=>{const r=tw.getBoundingClientRect(),b=Math.floor((e.clientX-r.left-G.x0-G.wall-4)/G.col);if(e.clientY-r.top<G.yT||b<0||b>=P.n)return;if(mine&&playing&&b===bell)pull();else pick(b)});

/* ---------- the blue line ---------- */
const br=$('braid'),bx=br.getContext('2d');let B={w:0,h:0};
function sizeBraid(){B={w:br.clientWidth,h:br.clientHeight};fit(br,B.w,B.h)}
function drawBraid(u){const c=bx,{w,h}=B,rh=30,N=P.N,cw=Math.min(66,(w-90)/N),x0=w/2-cw*(N-1)/2,X=p=>x0+p*cw;
  let cur=u<0?0:u/(N+.5);cur=Math.min(cur,P.rows.length-1);const oy=h*.42-Math.max(cur,h*.42/rh-1)*rh,Y=i=>oy+i*rh,a=Math.max(0,Math.floor(-oy/rh)-1),z=Math.min(P.rows.length-1,Math.ceil((h-oy)/rh)+1);
  c.clearRect(0,0,w,h);const now=rowAt(u);if(u>=0&&u<unit(P.rows.length,0)){c.fillStyle='#e6edff';c.fillRect(0,Y(now)-rh/2,w,rh)}
  c.strokeStyle='#c3cde2';c.lineWidth=1;for(let i=a;i<=z;i++)if(P.ends.has(i)){c.beginPath();c.moveTo(X(-.6),Y(i)+rh/2);c.lineTo(X(N-.4),Y(i)+rh/2);c.stroke()}
  const line=(b,col,lw)=>{c.strokeStyle=col;c.lineWidth=lw;c.lineJoin='round';c.lineCap='round';c.beginPath();for(let i=a;i<=z;i++)c[i===a?'moveTo':'lineTo'](X(P.pos[i][b]),Y(i));c.stroke()};
  line(0,'#c4222e',2);line(bell,'#1747d1',5);
  c.textAlign='center';c.textBaseline='middle';
  for(let i=a;i<=z;i++)for(let p=0;p<N;p++){const b=P.rows[i][p],done=u>=unit(i,p),just=done&&u-unit(i,p)<1,hl=b===bell;
    c.fillStyle=hl?'#1747d1':just?'#16203a':'#fff';c.beginPath();c.arc(X(p),Y(i),hl||just?12:9,0,7);c.fill();if(hl&&just){c.strokeStyle='#7fb2ff';c.lineWidth=4;c.stroke()}
    c.fillStyle=hl||just?'#fff':b===0?'#c4222e':done||u<0?'#16203a':'#6b7690';c.font=(done?'700':'500')+' 17px "Alegreya Sans",sans-serif';c.fillText(SYM[b],X(p),Y(i)+1)}
  if(mine)for(let i=a;i<=z;i++)if(hits[i]!==undefined){c.fillStyle=Math.abs(hits[i])<=gap/4?'#0b8a4b':'#d86a00';c.beginPath();c.arc(X(P.pos[i][bell])+hits[i]/gap*cw,Y(i)+13,4.5,0,7);c.fill()}
  c.fillStyle='#6b7690';c.font='500 14px "Alegreya Sans",sans-serif';c.textAlign='left';for(let i=a;i<=z;i++)if(i>3&&i<=P.changes+3&&(i-3)%(P.changes>200?10:6)===0)c.fillText(i-3,8,Y(i)+1)}
br.addEventListener('pointerdown',()=>{if(mine)pull()});

/* ---------- the solid ---------- */
const CH=['X','14','12','34'],CW=['both pairs swap','middle pair swaps','last pair swaps','first pair swaps'];
const V=[],ix={};{const g=(a,r)=>{if(!r.length){ix[a.join('')]=V.length;V.push(a)}r.forEach((x,i)=>g([...a,x],r.filter((_,j)=>j!==i)))};g([],[0,1,2,3])}
const NB=V.map(r=>CH.map(c=>ix[step(r,c).join('')]));
const XYZ=V.map(r=>{const q=[0,1,2,3].map(b=>r.indexOf(b)-1.5);return[(q[0]-q[1])/2**.5,(q[0]+q[1]-2*q[2])/6**.5,(q[0]+q[1]+q[2]-3*q[3])/12**.5]});
let ALL=[],walk='',spin=.5,tilt=-.45,drag=null,used=0;
function count(){const seen=new Uint8Array(24),o=[];seen[0]=1;const d=(v,s)=>{if(s.length===23){const j=NB[v].indexOf(0);if(j>=0)o.push(s+j);return}for(let j=0;j<4;j++){const w=NB[v][j];if(!seen[w]){seen[w]=1;d(w,s+j);seen[w]=0}}};d(0,'');return o}
const trail=s=>{const t=[0];for(const c of s)t.push(NB[t[t.length-1]][+c]);return t};
function setWalk(s){if(playing&&fromWalk)stand();walk=s;const t=trail(s),v=t[t.length-1],done=s.length===24,ways=ALL.filter(a=>a.startsWith(s));
  $('left').textContent=done?`Home. All 24 orders, once each: walk ${fmt(ALL.indexOf(s)+1)} of ${fmt(ALL.length)}.`:ways.length?`${s.length+1} of 24 orders rung. ${fmt(ways.length)} ${ways.length===1?'way':'ways'} still ${ways.length===1?'leads':'lead'} home.`:'No way home from here. Undo a change or two.';
  $('chg').innerHTML=CH.map((c,j)=>{const w=NB[v][j],ok=!done&&(!t.includes(w)||(w===0&&s.length===23));return`<button data-j="${j}" ${ok?'':'disabled'}><b>${V[w].map(b=>SYM[b]).join('')}</b>${CW[j]}</button>`}).join('');
  $('ringw').disabled=!done;$('undo').disabled=!s;$('hint').disabled=done||!ways.length;$('named').value=String(ELEVEN.findIndex(m=>code(m[1])===s))}
const code=pn=>rep(parse(pn).map(c=>CH.indexOf(c)).join(''),3);
function walkPiece(s){const t=trail(s),k=ELEVEN.findIndex(m=>code(m[1])===s);return{name:k>=0?ELEVEN[k][0]+(/family/.test(ELEVEN[k][0])?'':' Minimus'):'Walk '+fmt(ALL.indexOf(s)+1),n:4,rows:t.map(v=>V[v]),calls:{},ends:new Set([8,16,24]),truth:new Set(t).size===24&&t.length===25}}
$('chg').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled)setWalk(walk+b.dataset.j)};
$('undo').onclick=()=>setWalk(walk.slice(0,-1));$('fresh').onclick=()=>setWalk('');
$('draw').onclick=()=>setWalk(ALL[Math.random()*ALL.length|0]);
$('hint').onclick=()=>{const w=ALL.filter(a=>a.startsWith(walk));if(w.length)setWalk(w[Math.random()*w.length|0])};
$('named').onchange=e=>{if(+e.target.value>=0)setWalk(code(ELEVEN[+e.target.value][1]))};
$('ringw').onclick=()=>{if(playing&&fromWalk)return stand();load(walkPiece(walk),true);$('method').value='';fullUI();start()};
const sp=$('shape'),sx=sp.getContext('2d');let S={w:0,h:0};
const sizeShape=()=>{S={w:sp.clientWidth,h:sp.clientHeight};fit(sp,S.w,S.h)};
function drawShape(u){const c=sx,{w,h}=S,k=Math.min(w*.166,h*.196),cs=Math.cos(spin),sn=Math.sin(spin),ct=Math.cos(tilt),st=Math.sin(tilt);
  const Q=XYZ.map(([x,y,z])=>{const X=x*cs+y*sn,Y=-x*sn+y*cs,Y2=z*ct-Y*st,Z=z*st+Y*ct,f=7/(7-Z);return[w/2+X*k*f,h/2-Y2*k*f,Z]}),fade=z=>.3+.7*(z+2.3)/4.6;
  c.clearRect(0,0,w,h);const seg=(a,b,col,lw,al,part=1)=>{c.globalAlpha=al;c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.moveTo(Q[a][0],Q[a][1]);c.lineTo(Q[a][0]+(Q[b][0]-Q[a][0])*part,Q[a][1]+(Q[b][1]-Q[a][1])*part);c.stroke()};
  c.lineCap='round';for(let v=0;v<24;v++)for(let j=0;j<4;j++){const o=NB[v][j];if(o>v){c.setLineDash(j?[]:[2,6]);seg(v,o,'#8fb2e6',1.4,.75*fade((Q[v][2]+Q[o][2])/2))}}c.setLineDash([]);
  const t=trail(walk);let head=t.length-1;if(playing&&fromWalk){head=Math.max(0,Math.min(24,(u/(P.N+.5))-3))}
  const order=[];for(let i=0;i<t.length-1;i++)order.push(i);order.sort((a,b)=>Q[t[a]][2]+Q[t[a+1]][2]-Q[t[b]][2]-Q[t[b+1]][2]);
  for(const i of order){const al=fade((Q[t[i]][2]+Q[t[i+1]][2])/2);if(playing&&fromWalk)seg(t[i],t[i+1],'#fff',2,al*.35);if(i<head)seg(t[i],t[i+1],playing&&fromWalk?'#ff6b76':'#fff',5,al,Math.min(1,head-i))}
  const here=t[Math.min(t.length-1,Math.floor(head+.001))],vis=new Set(t.slice(0,Math.floor(head)+1)),R=Math.max(19,Math.min(25,w*.052));c.textAlign='center';c.textBaseline='middle';
  for(const v of[...Array(24).keys()].sort((a,b)=>Q[a][2]-Q[b][2])){const[x,y,z]=Q[v],on=vis.has(v),cur=v===here;c.globalAlpha=1;c.fillStyle=cur?'#d5303d':on?mix(z):'#1d3564';c.strokeStyle=v===0?'#fff':on?'#14264a':'#8fb2e6';c.lineWidth=v===0?3:1.3;const r=R*(.78+.22*fade(z))*(cur?1.18:1);
    c.beginPath();c.roundRect(x-r,y-r*.6,2*r,r*1.2,r*.6);c.fill();c.stroke();c.fillStyle=cur||!on?'#fff':'#14264a';c.font=`700 ${r*.8}px "Alegreya Sans",sans-serif`;c.fillText(V[v].map(b=>SYM[b]).join(''),x,y+1)}c.globalAlpha=1}
const mix=z=>{const f=(z+2.3)/4.6,m=(a,b)=>Math.round(a+(b-a)*f);return`rgb(${m(120,255)},${m(150,255)},${m(196,255)})`};
sp.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY];sp.setPointerCapture(e.pointerId)});
sp.addEventListener('pointermove',e=>{if(!drag)return;spin-=(e.clientX-drag[0])*.009;if(e.pointerType==='mouse')tilt=Math.max(-1.5,Math.min(1.5,tilt+(e.clientY-drag[1])*.009));drag=[e.clientX,e.clientY];used=performance.now()});
for(const k of['pointerup','pointercancel'])sp.addEventListener(k,()=>drag=null);

/* ---------- controls ---------- */
const KEY='every-order-once',save=()=>{try{localStorage.setItem(KEY,JSON.stringify({m:$('method').value,bell,gap,mine,full:$('full').checked}))}catch{}};
function drawBells(){$('bells').innerHTML=Array.from({length:P.n},(_,b)=>`<button data-b="${b}" aria-pressed="${b===bell}" aria-label="Bell ${b+1}">${SYM[b]}</button>`).join('')}
function pick(b){if(b!==bell){bell=b;hits=[]}drawBells();tell();save()}
function fullUI(){const m=METHODS[$('method').value===''?-1:+$('method').value];$('fullw').hidden=!m?.ext;if(m?.ext)$('fullt').textContent=`Ring the full extent, all ${fact(m.n)} orders`;else $('full').checked=false}
function choose(){fullUI();const m=METHODS[+$('method').value];load(build(m,$('full').checked&&m.ext));save()}
function pace(v){const u=U();gap=v;if(playing)t0=heard()-u*gap;$('gapt').textContent=`${(1/gap).toFixed(1)} bells a second`}
$('method').innerHTML=METHODS.map((m,i)=>`<option value="${i}">${m.name}, ${m.n} bells</option>`).join('');
$('named').innerHTML='<option value="-1">Choose a method</option>'+ELEVEN.map((m,i)=>`<option value="${i}">${m[0]}</option>`).join('');
$('method').onchange=choose;$('full').onchange=choose;
$('bells').onclick=e=>{const b=e.target.closest('button');if(b)pick(+b.dataset.b)};
$('gap').oninput=e=>{pace((690-e.target.value)/1000);tell();save()};
$('mine').onchange=e=>{mine=e.target.checked;hits=[];label();tell();save()};
$('ring').onclick=$('ring2').onclick=()=>playing?stand():start();
$('pull').addEventListener('pointerdown',e=>{e.preventDefault();pull()});
$('pull').addEventListener('click',e=>{if(e.detail===0)pull()});
addEventListener('keydown',e=>{if(e.code==='Space'&&mine&&playing&&!e.repeat){e.preventDefault();pull()}});
addEventListener('keyup',e=>{if(e.code==='Space'&&mine&&playing)e.preventDefault()});
let q={};try{q=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
if(METHODS[+q.m]&&q.m!=='')$('method').value=q.m;if(q.bell>=0&&q.bell<8)bell=q.bell|0;mine=!!q.mine;$('mine').checked=mine;$('full').checked=!!q.full;
pace(q.gap>=.17&&q.gap<=.52?q.gap:.27);$('gap').value=690-gap*1000;
$('bars').innerHTML=[4,5,6,7,8,10,12].map(n=>{const s=fact(n)*2;return`<dt>${n} bells</dt><dd class="${n===8?'big':''}"><b>${fmt(fact(n))}</b> orders, ${dur(s)}<i style="width:${(Math.log10(s)/Math.log10(fact(12)*2)*100).toFixed(1)}%"></i></dd>`}).join('');
choose();label();ALL=count();setWalk(code(ELEVEN[0][1]));
const paint=()=>{const u=U(),n=performance.now();drawTower(u,n);drawBraid(u);drawShape(u)},size=()=>{sizeTower();sizeBraid();sizeShape();paint()};size();
let oldW=innerWidth;const ro=new ResizeObserver(()=>{if(innerWidth!==oldW){oldW=innerWidth;size()}});ro.observe(document.body);document.fonts?.ready.then(size);
const seen={};const io=new IntersectionObserver(es=>es.forEach(e=>seen[e.target.id]=e.isIntersecting),{rootMargin:'300px'});[tw,br,sp].forEach(c=>io.observe(c));
let last=0;function frame(now){const u=U(),dt=Math.min(50,now-last);last=now;if(playing)callouts(u);if(seen.tower!==false)drawTower(u,now);if(seen.braid!==false)drawBraid(u);
  if(seen.shape!==false){if(!drag&&!calm&&now-used>2500)spin+=dt*.00018;drawShape(u)}requestAnimationFrame(frame)}
requestAnimationFrame(frame);
}
