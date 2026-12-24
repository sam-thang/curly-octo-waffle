import {apply} from './ring.mjs';
// every palindromic 8-change lead with a plain-hunting treble whose 3-lead course is an extent
for(const a of['X','34'])for(const b of['X','12'])for(const h of['14','34'])for(const c of ['14'])for(const e of['14','12']){
 const l=[a,c,b,h,b,c,a,e];let r=[0,1,2,3];const s=new Set();let mx=0;const R=[r];
 for(let i=0;i<24;i++){s.add(r.join());r=apply(r,l[i%8]);R.push(r)}
 for(let k=0;k<4;k++){let c=0,p=-1;for(const x of R){const q=x.indexOf(k);c=q===p?c+1:1;p=q;mx=Math.max(mx,c)}}
 console.log(l.join('.'),s.size===24&&r.join()==='0,1,2,3'?'EXTENT':'-','maxblows',mx)}
