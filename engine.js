/* Corpus Composer v3 — symbolic composition only, physical renderer in physical.mjs */
const CorpusComposer=(function createEngine(){
const C=(x,a,b)=>Math.max(a,Math.min(b,x)),M=(x,n)=>((x%n)+n)%n,L=(a,b,t)=>a+(b-a)*t,H=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
function rng(s){let a=H("a|"+s),b=H("b|"+s),c=H("c|"+s),d=H("d|"+s);const next=()=>{a|=0;b|=0;c|=0;d|=0;let t=(a+b|0)+d|0;d=d+1|0;a=b^b>>>9;b=c+(c<<3)|0;c=c<<21|c>>>11;c=c+t|0;return(t>>>0)/4294967296};for(let i=0;i<16;i++)next();return next}
const pick=(r,a)=>a[Math.floor(r()*a.length)],uniform=(r,a,b)=>L(a,b,r()),weighted=(r,a,w)=>{let x=r()*w.reduce((s,v)=>s+v,0);for(let i=0;i<a.length;i++){x-=w[i];if(x<=0)return a[i]}return a.at(-1)},hz=p=>440*2**((p-69)/12);
// tempo range, minor probability, density, room send, decay, lead, support, groove
const styles={
"Intimate piano":[60,86,.50,.20,.16,1.7,"piano","piano","none"],
"Modern classical":[68,98,.46,.31,.19,2,"piano","bow","none"],
"Ambient cinematic":[54,80,.66,.17,.24,3,"bow","air","none"],
"Hopeful cinematic":[78,108,.20,.35,.20,2.2,"piano","bow","soft"],
"Minimalist":[76,116,.35,.42,.14,1.5,"piano","pluck","none"],
"Acoustic folk":[82,118,.23,.43,.10,1.1,"pluck","bow","folk"],
"Indie instrumental":[91,126,.36,.47,.10,1.1,"pluck","piano","indie"],
"Dream pop":[80,115,.47,.35,.23,2.5,"pluck","air","indie"],
"Warm jazz":[78,116,.28,.47,.10,1.2,"piano","pluck","jazz"],
"Bossa nova":[100,136,.24,.51,.08,.9,"pluck","piano","bossa"],
"Neo-soul":[72,104,.48,.45,.09,1.2,"piano","air","soul"],
"Lo-fi":[67,91,.49,.38,.11,1.4,"piano","pluck","soul"],
"Downtempo":[70,104,.53,.33,.17,2.1,"air","pluck","soul"],
"Organic electronic":[91,123,.48,.43,.14,1.6,"pluck","air","indie"],
"Ambient electronic":[62,96,.58,.22,.25,3,"air","bow","none"],
"Uplifting corporate":[100,128,.12,.43,.10,1,"pluck","piano","indie"],
"Funk groove":[98,129,.34,.57,.06,.8,"pluck","piano","funk"],
"Documentary tension":[66,102,.80,.30,.15,1.8,"bow","pluck","soft"]
};
const names=["C","C♯","D","E♭","E","F","F♯","G","A♭","A","B♭","B"],patterns=[[0,1.5,2.5],[.5,2,3],[0,2,3.5],[0,1,2.5],[0,.75,2.5],[.5,1.5,3],[0,1.5,3.25],[0,2.5],[1,2.5],[0,3]];
function blendModern(base,profiles,mode,bpm,density){
 const valid=(profiles||[]).filter(p=>!p.error&&p.notes>0&&Number.isFinite(p.tempo));if(!valid.length)return base;
 const weights=valid.map(p=>Math.max(.025,Math.exp(-Math.abs(p.tempo-bpm)/32)*(p.mode===mode?1:.28)*Math.max(.25,p.keyConfidence||.25)*Math.exp(-Math.abs(p.density-(1.5+5*density))/5)));
 const out={...base,modernSources:valid.length};for(const table of ["interval","pairs","chords","degree"]){
  const sums={};for(let i=0;i<valid.length;i++){const source=valid[i][table]||{};for(const [k,v] of Object.entries(source))sums[k]=(sums[k]||0)+weights[i]*v}
  const prefix=k=>table==="interval"?"":k.split(",").slice(0,-1).join(",");
  const oldTotals={},newTotals={};for(const [k,v] of Object.entries(base[table]||{}))oldTotals[prefix(k)]=(oldTotals[prefix(k)]||0)+v;for(const [k,v] of Object.entries(sums))newTotals[prefix(k)]=(newTotals[prefix(k)]||0)+v;
  const merged={};for(const k of new Set([...Object.keys(base[table]||{}),...Object.keys(sums)])){const q=prefix(k),old=base[table]?.[k]||0,modern=sums[k]||0,n=newTotals[q]||0,weight=(table==="chords"?.40:.27)*n/(n+4);merged[k]=old*(1-weight)+(n?modern/n*weight*Math.max(oldTotals[q]||0,20):0)}out[table]=merged;
 }return out;
}
function compose(G,opt={}){
 if(!G?.byMode||!G.scores)throw Error("Missing historical grammar");
 const genre=opt.genre||"Intimate piano",s=styles[genre];if(!s)throw Error("Unknown genre");
 const [lo,hi,minorChance,density0,wet,decay,lead,support,groove]=s,K=opt.knowledge,ops=opt.knowledgeOps,density=K?.joint?.writing?C(.35*density0+.65*K.joint.writing.activity,.15,.65):density0;
 const seed=String(opt.seed??"1"),r=rng(seed+"|"+genre),seconds=C(Number(opt.seconds)||30,6,180),intensity=C(Number(opt.intensity??.65),.1,1),minor=r()<(K?C(.50*minorChance+.50*(1-K.majorProbability),.05,.95):minorChance),mode=minor?"min":"maj",scale=minor?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11],root=pick(r,[0,2,3,4,5,7,9,10,11]),targetBpm=K?C(.60*K.tempo+.40*uniform(r,lo,hi),lo,hi):uniform(r,lo,hi),bars=Math.max(2,Math.round((seconds-.35)*targetBpm/240)),beat=(seconds-.35)/(bars*4),bar=4*beat,bpm=Math.round(600/beat)/10,notes=[],chords=[],motifs=[];
 const g=blendModern(G.byMode[mode],opt.modernGrammar,mode,targetBpm,density);
 const degree=d=>scale[M(d,7)]+12*Math.floor(d/7),pc=d=>M(degree(d),12),isJazz=/jazz|soul|Bossa|Lo-fi/.test(genre);
 const add=(role,t,d,p,v,art="normal",lane="backing")=>{t=Math.max(0,t);if(t>=seconds-.03||d<=.025)return;notes.push({role,t:+t.toFixed(5),d:+Math.min(d,seconds-t).toFixed(5),p,v:+C(v,.03,1).toFixed(4),art,lane})};
 let bp=null;
 for(let k=0;k<40;k++){
  let path=[pick(r,[0,0,0,5,3])],quality=0;
  for(let b=1;b<bars;b++){let prev=path.at(-1),a=minor?[0,2,3,4,5,6]:[0,1,2,3,4,5],d=b===bars-1?0:b===bars-2&&bars>3?pick(r,[3,4,4,5]):b>=4&&b%8<3&&r()<.62?path[b%4]:weighted(r,a,a.map(d=>(1+(g.chords[pc(prev)+","+pc(d)]||0)**.38)*(ops?.chordWeight?ops.chordWeight(pc(prev),pc(d)-pc(prev)):1)*(d===prev?.42:1)*(d===4&&b%4!==3?.7:1)*(d===0&&b%4===3?1.6:1)));path.push(d);quality+=Math.log1p(g.chords[pc(prev)+","+pc(d)]||0)*.07-(d===prev?.4:0)}
  quality+=Math.min(4,new Set(path).size)*.6-Math.max(0,new Set(path).size-5)*.7+r()*.8;if(!bp||quality>bp.quality)bp={path,quality};
 }
 let prev=[48+root,55+root,60+root,64+root];
 for(let b=0;b<bars;b++){
  let d=bp.path[b],classes=[0,2,4,6].map(k=>M(root+degree(d+k),12)),best=null;
  for(let inv=0;inv<4;inv++)for(let low=45;low<=59;low++){let p=low+M(classes[inv]-low,12);if(p>60)continue;let v=[p];for(let j=1;j<4;j++){let z=v.at(-1)+1;v.push(z+M(classes[(inv+j)%4]-z,12))}if(v[3]>75)continue;let cost=v.reduce((a,x,j)=>a+Math.abs(x-prev[j]),0)+Math.abs(v[0]-53)*.3;for(let j=1;j<4;j++){let diff=v[j]-v[j-1];if(diff<2&&v[j]<59)cost+=8;if(diff>9)cost+=2}if(!best||cost<best.cost)best={v,cost}}
  prev=best?.v||prev;chords.push({bar:b,degree:d,tones:prev,bass:(K?.mix?.power?.[0]>.25?24:36)+M(root+degree(d)-36,12),classes});
 }
 const pool=density<.29?patterns.slice(7):patterns.slice(0,8),learned=()=>{const a=ops?.phraseCells?.(K,{hold:K?.joint?.performance?.hold??.82},4,r,'statement');return a?.length>=2?a.map(x=>x[0]):pick(r,pool)},rhA=learned(),rhB=learned(),rhC=learned(),rhD=learned();
 function search(start,reference,variant,preceding){
  let best=null,end=Math.min(bars,start+2);
  for(let trial=0;trial<48;trial++){
   let seq=[],last=preceding??reference?.[0]?.p??(65+root%5),delta=0,score=0;
   for(let b=start;b<end;b++){
    let times=b===bars-1?[0,2]:variant===2?(b%2?rhD:rhC):(b%2?rhB:rhA);
    for(let j=0;j<times.length;j++){
     let q=times[j],ch=chords[b],strong=j===0||Number.isInteger(q),ending=j===times.length-1&&b===end-1,a=[];
     for(let p=60;p<=79;p++)if(scale.includes(M(p-root,12))&&(ch.classes.includes(M(p,12))||(!strong&&!ending)))a.push(p);
     if(b===bars-1)a=a.filter(p=>(ending?[0,minor?3:4]:[0,minor?3:4,7]).includes(M(p-root,12)));
     let target=reference?.[seq.length%reference.length]?.p;if(target!==undefined&&variant)target+=seq.length<2?2:-1;
     let p=weighted(r,a,a.map(p=>{let d=p-last;return Math.exp(-.23*Math.abs(d)-Math.max(0,Math.abs(d)-5)*.55-(d===0?.5:0)-Math.abs(p-69)*.04)*(1+(g.interval[d]||0)**.28)*(1+(g.pairs[delta+","+d]||0)**.24)*(1+(g.degree[pc(ch.degree)+","+(strong?1:0)+","+M(p-root-pc(ch.degree),12)]||0)**.18)*(target===undefined?1:Math.exp(-Math.abs(p-target)*(variant?.44:.82)))*Math.exp(-1.4*(ops?.pitchCost?ops.pitchCost(K,p,last,delta,b*4+q,root,{pcs:ch.classes},(times[j+1]??4)-q):0))}));
     let d=p-last;score+=(seq.length&&Math.abs(delta)>5&&Math.sign(d)===Math.sign(delta)?-.65:0)+(ending&&Math.abs(d)<=2?.45:0)+Math.log1p(g.pairs[delta+","+d]||0)*.1-Math.max(0,Math.abs(d)-5)*.8+(ch.classes.includes(M(p,12))?.6:0);if(seq.length>=2&&seq.at(-1).p===p&&seq.at(-2).p===p)score-=2;
     let duration=((times[j+1]??4)-q)*C((K?.joint?.performance?.hold??.84)*uniform(r,.88,1.12),.58,.98);seq.push({b,q,p,duration});last=p;delta=d;
    }
   }
   let range=Math.max(...seq.map(x=>x.p))-Math.min(...seq.map(x=>x.p)),peakAt=seq.findIndex(x=>x.p===Math.max(...seq.map(y=>y.p)))/Math.max(1,seq.length-1);score+=.65*(1-Math.abs(peakAt-.62));if(reference&&seq.length>2){let n=Math.min(seq.length,reference.length)-1,match=0;for(let i=0;i<n;i++){let a=seq[i+1].p-seq[i].p,b=reference[i+1].p-reference[i].p;match+=Math.sign(a)===Math.sign(b)?1:0}score+=1.5*match/Math.max(1,n)}score+=Math.min(7,range)*.32-Math.max(0,range-12)*.8+new Set(seq.map(x=>x.p)).size*.16+r()*.9;if(reference)score+=seq.reduce((z,n,j)=>z+Math.max(0,3-Math.abs(n.p-reference[j%reference.length].p)),0)*.1;
   if(!best||score>best.score)best={seq,score};
  }
  return best.seq;
 }
 let theme=null,preceding=null;for(let b=0;b<bars;b+=2){let k=Math.floor(b/2)%4,seq=search(b,k===2?null:theme,k===2?2:k===1?1:0,preceding);if(!theme)theme=seq;preceding=seq.at(-1).p;motifs.push({bar:b,type:["statement","answer","contrast","return"][k],notes:seq})}
 const time=(q,role)=>q*beat+(q%1===.5&&isJazz?.035*beat:0)+uniform(r,-(K?C((K.joint?.targets?.grid??18)/2200,.004,.018):.009),(K?C((K.joint?.targets?.grid??18)/2200,.004,.018):.009))+(role==="snare"?.011:0);
 for(let b=0;b<bars;b++){
  let t=b*bar,ch=chords[b],last=b===bars-1,arc=K?.temporal?.arc,arcIndex=1+5*b/Math.max(1,bars-1),arcDb=arc?.length>=7?C(arc[Math.min(6,Math.round(arcIndex))]-arc.slice(1,7).reduce((x,y)=>x+y,0)/6,-3,3):0,v=(.78+.16*Math.sin(Math.PI*(b+.5)/bars))*(.65+.35*intensity)*10**(arcDb*.12/20);
  add(groove==="none"&&lead==="piano"?"piano":"bass",t,beat*(last?3.4:3.7),ch.bass,v*.7,"legato");
  if(!last&&groove!=="none"&&groove!=="soft")add("bass",t+time(2.5,"bass"),beat*.8,ch.bass+(r()<.3?7:0),v*.39);
  ch.tones.slice(0,3).forEach((p,j)=>add(support,t+j*.018,beat*3.5,p,v*(.46-j*.04),"legato"));
  if(!last&&density>.30){let order=pick(r,[[0,2,1,2],[0,1,2,1],[1,0,2,1]]),native=ops?.nativeCells?.(K,seed,'pulse',Math.floor(b/2)*2,4),rh=groove==='bossa'?[.5,1.5,2.75,3.5]:native?.length>=3?native.filter(x=>x.t<=3.75).sort((a,b)=>b.accent-a.accent).slice(0,4).sort((a,b)=>a.t-b.t).map(x=>x.t):[0,.75,2,2.75];rh.forEach((q,j)=>add(lead,t+time(q,lead),beat*uniform(r,.48,.92),ch.tones[order[j%4]]+(lead==="pluck"?12:0),v*uniform(r,.20,.34),"soft"))}
  if(groove!=="none"){let kicks=groove==="soft"?[0]:groove==="bossa"?[0,1.5,2.5]:groove==="funk"?[0,1.5,2,3.5]:[0,2,2.75];kicks.forEach(q=>{if(!last||q===0)add("kick",t+time(q,"kick"),.22,36,v*(q===0?.72:.45))});if(!last&&groove!=="soft"){(groove==="bossa"?[1.5,3]:[1,3]).forEach(q=>add("snare",t+time(q,"snare"),.13,52,v*.42));for(let j=0;j<8;j++)if(j%2===0||r()<density+.2)add("hat",t+time(j/2,"hat"),.07,83,v*(j%2?.23:.37))}}
 }
 for(const m of motifs)for(let j=0;j<m.notes.length;j++){let {b,q,p,duration}=m.notes[j],ch=chords[b],t=b*bar+time(q,lead),v=(.72+.15*Math.sin(Math.PI*(b+1)/bars))*(.7+.3*intensity)*uniform(r,.84,1.06);
  add(lead,t,duration*beat,p,v,j===0?"accent":"normal","melody");
  let lower=ch.tones.filter(x=>x<=p-3&&M(p-x,12)!==0).sort((a,b)=>b-a).slice(0,2);
  if(lower.length<2){let pc=ch.classes.find(x=>x!==M(p,12)&&!lower.some(n=>M(n,12)===x));if(pc!==undefined)lower.push(48+M(pc-48,12))}
  lower.forEach((n,i)=>{if(!notes.some(e=>e.role===support&&e.p===n&&e.t<=t+.04&&e.t+e.d>=t+duration*beat*.70))add(support,t+.011*(i+1),duration*beat*1.05,n,v*(.26-i*.04),"legato","harmony")});
 }
 notes.sort((a,b)=>a.t-b.t||a.p-b.p||a.role.localeCompare(b.role));
 // Merge overlapping identical-role, identical-pitch gestures rather than retriggering a second copy.
 const lastNote=new Map(),combined=[];for(const n of notes){const key=n.role+"|"+n.p,p=lastNote.get(key);if(p&&n.t<p.t+p.d-.022&&!["kick","snare","hat"].includes(n.role)){if(n.lane==="melody"){p.d=Math.max(0,n.t-p.t-.008)}else if(p.lane==="melody"){continue}else{p.d=Math.min(seconds-p.t,Math.max(p.d,n.t+n.d-p.t));p.v=Math.max(p.v,n.v);if(n.lane==="harmony")p.lane="harmony";continue}}combined.push(n);lastNote.set(key,n)}notes.splice(0,notes.length,...combined.filter(n=>n.d>.025));
 const signature=JSON.stringify([bp.path,motifs.map(m=>m.notes.map(n=>[n.b,n.q,n.p-root,Math.round(n.duration*8)])),bpm,lead,support,groove]);
 return {seed,genre,seconds,bpm,beat,mode,leadRole:lead,supportRole:support,key:names[root]+(minor?" minor":" major"),root,chords,motifs,notes,fingerprint:H(signature).toString(16).padStart(8,"0")+H([...signature].reverse().join("")).toString(16).padStart(8,"0"),production:{wet,decay:C(decay*Math.sqrt(100/bpm),.6,3.8),width:.65+wet*.9,density},grammarScores:G.scores,modernGrammarSources:opt.modernGrammar?.length?33:0,recordingProfileCount:K?67:0,corpusFamily:K?.group??null};
}
function wav(left,right,sr){const n=left.length,b=new ArrayBuffer(44+n*4),v=new DataView(b),str=(i,s)=>{for(let j=0;j<s.length;j++)v.setUint8(i+j,s.charCodeAt(j))};str(0,"RIFF");v.setUint32(4,36+n*4,true);str(8,"WAVE");str(12,"fmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);v.setUint32(24,sr,true);v.setUint32(28,sr*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);str(36,"data");v.setUint32(40,n*4,true);for(let i=0;i<n;i++){v.setInt16(44+i*4,Math.round(C(left[i],-1,1)*32767),true);v.setInt16(46+i*4,Math.round(C(right[i],-1,1)*32767),true)}return b}
function verify(G){let ids=new Set(),count=0;for(const genre of Object.keys(styles))for(let k=0;k<12;k++){const opt={genre,seed:"test-"+k,seconds:[6,25,60][k%3]},x=compose(G,opt),y=compose(G,opt);if(JSON.stringify(x)!==JSON.stringify(y)||ids.has(x.fingerprint)||!x.notes.length||x.chords.at(-1).degree!==0||x.notes.some(e=>e.t<0||e.t>=x.seconds||e.d<=0||!Number.isFinite(e.v)||e.p<21||e.p>108))throw Error("Composition failed "+genre+" "+k);ids.add(x.fingerprint);count++;}return {count,unique:ids.size,scope:"Determinism, note bounds, tonal ending and distinct composition fingerprints. No aesthetic certification."}}

return {genres:Object.keys(styles),compose,wav,verify};
})();
if(typeof module!=='undefined')module.exports=CorpusComposer;
if(typeof self!=='undefined')self.CorpusComposer=CorpusComposer;
