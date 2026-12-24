// find call sequences that turn Plain Bob into the full 120 / 720
import {parse,apply} from './ring.mjs';
const fact=n=>n<2?1:n*fact(n-1);
function run(n,pn,calls,seq){const l=parse(pn);let r=[...Array(n).keys()];const s=new Set();
 for(const c of seq){const ch=l.slice();if(c!=='p')ch[ch.length-1]=calls[c];for(const x of ch){const k=r.join('');if(s.has(k))return null;s.add(k);r=apply(r,x)}}
 return {size:s.size,home:r.every((v,i)=>v===i)}}
function find(n,pn,calls,parts){const L=parse(pn).length,T=fact(n)/L,B=T/parts;
 const out=[];let nodes=0;const opts=['p',...Object.keys(calls)];
 (function d(seq,nc){if(out.length||nodes++>4e5)return;if(seq.length===B){const f=Array(parts).fill(seq).flat();const q=run(n,pn,calls,f);if(q&&q.home&&q.size===fact(n))out.push(seq.join(''));return}
  for(const o of opts){const s=[...seq,o];if(run(n,pn,calls,s))d(s)}})([]);
 return out[0]}
for(const p of [3,2,1])console.log('doubles',p,find(5,'5.1.5.1.5,125',{b:'145'},p));
for(const p of [6,5,4,3,2])console.log('minor',p,find(6,'X16X16X16,12',{b:'14',s:'1234'},p));
