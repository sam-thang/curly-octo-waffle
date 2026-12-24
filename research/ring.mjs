// Change-ringing engine: place notation -> rows, truth checks.
export const SYM='1234567890ET';
export function parse(pn){ // "X14X14,12" : comma = palindromic halves
  const toks=s=>s.replace(/x|-/gi,'.X.').split('.').filter(Boolean);
  const unfold=a=>[...a,...a.slice(0,-1).reverse()];
  if(pn.includes(',')) return pn.split(',').flatMap(p=>unfold(toks(p)));
  return toks(pn);
}
export function apply(row,ch){
  const n=row.length,out=row.slice(),pl=ch==='X'?[]:[...ch].map(c=>SYM.indexOf(c));
  for(let i=0;i<n;){ if(pl.includes(i)){i++;continue}
    if(i+1>=n||pl.includes(i+1)) throw Error(`bad change ${ch} on ${n}`);
    [out[i],out[i+1]]=[out[i+1],out[i]]; i+=2 }
  return out;
}
export function course(n,pn,max=1e5){
  const ch=parse(pn),r0=[...Array(n).keys()];let r=r0,rows=[r0];
  do{ for(const c of ch){r=apply(r,c);rows.push(r)} }while(r.join()!==r0.join()&&rows.length<max);
  return rows;
}
