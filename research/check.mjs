import {course,parse,apply} from './ring.mjs';
const M={ 'Plain Bob Minimus':[4,'X14X14,12'],'Plain Bob Doubles':[5,'5.1.5.1.5,125'],'Grandsire Doubles':[5,'3.1.5.1.5.1.5.1.5.1'],
'Stedman Doubles':[5,'3.1.5.3.1.3.1.3.5.1.3.1'],'Plain Bob Minor':[6,'X16X16X16,12'],'Kent TB Minor':[6,'34X34.16X12X16X12X16,16'],
'Cambridge S Minor':[6,'X36X14X12X36X14X56,12'],'Grandsire Triples':[7,'3.1.7.1.7.1.7.1.7.1.7.1.7.1'],'Plain Bob Major':[8,'X18X18X18X18,12'],'Cambridge S Major':[8,'X38X14X1258X36X14X58X16X78,12']};
for(const[k,[n,p]]of Object.entries(M)){const r=course(n,p),b=r.slice(0,-1);
 let st=0;for(let b1=0;b1<n;b1++){let c=0,pr=-1;for(const x of r){const q=x.indexOf(b1);c=q===pr?c+1:1;pr=q;st=Math.max(st,c)}}
 console.log(k,'changes',b.length,'true',new Set(b.map(String)).size===b.length,'leadlen',parse(p).length,'maxblows',st)}
// all Hamiltonian cycles through 24 rows of four bells, using every legal change
const P=[],ix={};(function g(a,rest){if(!rest.length){ix[a.join('')]=P.length;P.push(a)}rest.forEach((x,i)=>g([...a,x],rest.filter((_,j)=>j!==i)))})([],[0,1,2,3]);
const C=['X','14','12','34'],nb=P.map(r=>C.map(c=>ix[apply(r,c).join('')]));
let total=0,noX=0,two=0;const seen=new Uint8Array(24),path=[0],chs=[];seen[0]=1;const keep=[];
const okTwo=()=>{ // cyclic: no bell strikes >2 consecutive blows in one place
 for(let i=0;i<24;i++){const a=P[path[i]],b=P[path[(i+1)%24]],c=P[path[(i+2)%24]];for(let k=0;k<4;k++)if(a[k]===b[k]&&b[k]===c[k])return false}return true};
(function dfs(v){if(path.length===24){const j=nb[v].indexOf(0);if(j<0)return;total++;chs.push(j);if(!chs.includes(0))noX++;if(okTwo()){two++;keep.push(chs.map(i=>C[i]).join('.'))}chs.pop();return}
 for(let j=0;j<4;j++){const w=nb[v][j];if(!seen[w]){seen[w]=1;path.push(w);chs.push(j);dfs(w);chs.pop();path.pop();seen[w]=0}}})(0);
console.log({total,noX,two});
// how many have treble plain hunting? 
const leads=new Set();
for(const s of keep){const c=s.split('.');let r=[0,1,2,3],t=[0];for(const x of c){r=apply(r,x);t.push(r.indexOf(0))}
 if(t.slice(0,24).join('')==='012332100123321001233210'){const L=[0,1,2].map(i=>c.slice(i*8,i*8+8).join('.'));if(L[0]===L[1]&&L[1]===L[2]){const h=c.slice(0,7);leads.add(L[0]+(h.join()===h.slice().reverse().join()?' palin':' ASYM'))}}}
console.log(leads.size,[...leads].sort().join('\n'));
