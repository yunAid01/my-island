// Exact distance, in cells, from every cell of a square grid to the nearest
// marked one (Felzenszwalb and Huttenlocher's two sweeps of lower envelopes).
export function distanceField(marked:Uint8Array,n:number){
 const far=1e9,out=new Float32Array(n*n),line=new Float64Array(n),hull=new Int32Array(n),cut=new Float64Array(n+1)
 for(let i=0;i<out.length;i++)out[i]=marked[i]?0:far
 function sweep(from:number,step:number){
  for(let i=0;i<n;i++)line[i]=out[from+i*step]!
  let k=0;hull[0]=0;cut[0]=-Infinity;cut[1]=Infinity
  for(let q=1;q<n;q++){
   let s=0
   for(;;){const p=hull[k]!;s=(line[q]!+q*q-line[p]!-p*p)/(2*(q-p));if(s>cut[k]!)break;k--}
   k++;hull[k]=q;cut[k]=s;cut[k+1]=Infinity
  }
  k=0
  for(let q=0;q<n;q++){while(cut[k+1]!<q)k++;const p=hull[k]!;out[from+q*step]=(q-p)**2+line[p]!}
 }
 for(let i=0;i<n;i++)sweep(i,n)
 for(let j=0;j<n;j++)sweep(j*n,1)
 for(let i=0;i<out.length;i++)out[i]=Math.sqrt(out[i]!)
 return out
}
