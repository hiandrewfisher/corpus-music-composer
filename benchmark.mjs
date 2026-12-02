// Transferable measured benchmark dynamics; no stored audio or song timing.
const C=(x,a,b)=>Math.min(b,Math.max(a,x)),L=(a,b,t)=>a+(b-a)*t;
export function prepareBenchmark(meta,raw){
 if(meta.schema!=='benchmark-dynamics/1'||raw.length!==1024)throw Error('Invalid measured benchmark');
 const a=new DataView(raw.buffer,raw.byteOffset,raw.byteLength);
 return {...meta,coef:Array.from({length:4},(_,j)=>Array.from({length:128},(_,i)=>a.getInt16(2*(128*j+i),true)/16384))};
}
export function enabled(score){return score.genre==='Indie instrumental'||score.genre==='Acoustic folk'||score.genre==='Dream pop'}
export function noteProfile(model,pitch,duration,force){
 const x=[Math.log2(pitch/220),Math.log(Math.max(.035,duration)),model.mean[2]+model.std[2]*(force-.5)*2.4],z=x.map((v,i)=>C((v-model.mean[i])/model.std[i],-2.5,2.5));
 return Array.from({length:16},(_,j)=>Array.from({length:6},(_,t)=>{const u=t*7/5,i=Math.floor(u),k=Math.min(7,i+1),v=q=>Math.max(0,model.coef[0][q*16+j]+z.reduce((s,a,n)=>s+a*model.coef[n+1][q*16+j],0));return L(v(i),v(k),u-i)}));
}
// FFT band measurement and overlap-add filter. The target is an aggregate
// spectral distribution; not a time-aligned reference spectrogram.
const N=4096,H=1024,win=Float64Array.from({length:N},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/N));
const rev=Uint16Array.from({length:N},(_,i)=>{let x=i,r=0;for(let j=0;j<12;j++){r=r*2+(x&1);x>>=1}return r});
const cos=Float64Array.from({length:N/2},(_,i)=>Math.cos(2*Math.PI*i/N)),sin=Float64Array.from({length:N/2},(_,i)=>Math.sin(2*Math.PI*i/N));
function fft(r,i,inverse=false){for(let j=0;j<N;j++){let k=rev[j];if(k>j){[r[k],r[j]]=[r[j],r[k]];[i[k],i[j]]=[i[j],i[k]]}}for(let len=2;len<=N;len*=2){let h=len/2,step=N/len;for(let a=0;a<N;a+=len)for(let b=0;b<h;b++){let p=a+b,q=p+h,c=cos[b*step],s=sin[b*step]*(inverse?1:-1),x=r[q]*c-i[q]*s,y=r[q]*s+i[q]*c;r[q]=r[p]-x;i[q]=i[p]-y;r[p]+=x;i[p]+=y}}if(inverse)for(let j=0;j<N;j++){r[j]/=N;i[j]/=N}}
function transform(x,at,r,i){i.fill(0);for(let j=0;j<N;j++)r[j]=(x[at+j]||0)*win[j];fft(r,i)}
function map(edges,sr){return Uint8Array.from({length:N/2+1},(_,i)=>{let f=i*sr/N,j=0;while(j+1<edges.length-1&&f>=edges[j+1])j++;return j})}
function measure(l,r,sr,edges){const b=map(edges,sr),e=new Float64Array(edges.length-1),a=new Float64Array(N),i=new Float64Array(N);for(let t=-N/2;t<l.length;t+=H){i.fill(0);for(let j=0;j<N;j++)a[j]=((l[t+j]||0)+(r[t+j]||0))*.5*win[j];fft(a,i);for(let j=0;j<=N/2;j++)e[b[j]]+=a[j]*a[j]+i[j]*i[j]}const n=e.reduce((a,b)=>a+b,0)||1;return Array.from(e,x=>x/n)}
export function measureMix(l,r,sr,m){return measure(l,r,sr,m.edges)}
export function targetFor(score,k,b){if(enabled(score))return {...b,targetSource:'Brooklyn benchmark'};const edges=k.mix.bands.slice();edges[0]=0;edges[edges.length-1]=22051;const total=k.mix.power.reduce((a,x)=>a+Math.max(0,x),0)||1;return {edges,power:k.mix.power.map(x=>Math.max(0,x)/total),targetSource:'corpus family '+k.group}}
const loss=(a,b)=>a.reduce((s,x,i)=>s+Math.abs(x-b[i]),0)/2;
function apply(x,sr,edges,g){const r=new Float64Array(N),i=new Float64Array(N),o=new Float32Array(x.length),d=new Float32Array(x.length),centers=edges.slice(0,-1).map((x,j)=>Math.sqrt(Math.max(20,x)*edges[j+1])),q=Float64Array.from({length:N/2+1},(_,i)=>{const f=i*sr/N;let j=0;while(j<centers.length-2&&f>centers[j+1])j++;return Math.exp(L(Math.log(g[j]),Math.log(g[j+1]),C(Math.log(Math.max(f,20)/centers[j])/Math.log(centers[j+1]/centers[j]),0,1)))});for(let t=-N/2;t<x.length;t+=H){transform(x,t,r,i);for(let j=0;j<N;j++){let v=q[Math.min(j,N-j)];r[j]*=v;i[j]*=v}fft(r,i,true);for(let j=0;j<N;j++){let k=t+j;if(k>=0&&k<x.length){o[k]+=r[j]*win[j];d[k]+=win[j]*win[j]}}}for(let j=0;j<o.length;j++)o[j]/=Math.max(d[j],1e-9);return o}
export function calibrate(l,r,sr,m){const before=measure(l,r,sr,m.edges),initial=loss(before,m.power);let best={error:initial,gain:null,l,r};for(const strength of [.85,1.15]){let g=before.map((x,i)=>Math.exp(C(.5*Math.log((m.power[i]+.0003)/(x+.0003))*strength,-1.6,1.6)));let a=apply(l,sr,m.edges,g),b=apply(r,sr,m.edges,g),after=measure(a,b,sr,m.edges),error=loss(after,m.power);if(error<best.error-1e-5)best={error,gain:g,l:a,r:b,after}}if(best.gain){let old=0,now=0;for(let i=0;i<l.length;i++){old+=l[i]**2+r[i]**2;now+=best.l[i]**2+best.r[i]**2}const g=Math.sqrt(old/Math.max(now,1e-10));for(let i=0;i<l.length;i++){l[i]=best.l[i]*g;r[i]=best.r[i]*g}}return {before:initial,after:best.error,accepted:!!best.gain,gain:best.gain,observed:before,target:m.power,targetSource:m.targetSource,metric:'half-L1 distance between normalized mid-channel spectral band energy distributions; not reconstruction error'};}
