importScripts('engine.js?v=2','recorded.js?v=2');
let grammar,bank,bankKey;
onmessage=async({data})=>{try{
 if(!grammar){const r=await fetch('grammar.json');if(!r.ok)throw Error('Grammar HTTP '+r.status);grammar=await r.json()}
 if(!data.bankFile)throw Error('Load your private recorded corpus bank before composing. There is no default instrument.');
 const key=data.bankFile.name+'|'+data.bankFile.size+'|'+data.bankFile.lastModified;
 if(!bank||key!==bankKey){postMessage({type:'loading'});const isGzip=data.bankFile.name.endsWith('.gz');if(isGzip&&typeof DecompressionStream==='undefined')throw Error('This browser cannot decompress .gz. Extract the JSON locally and select it instead.');const raw=isGzip?await new Response(data.bankFile.stream().pipeThrough(new DecompressionStream('gzip'))).text():await data.bankFile.text();bank=RecordedCorpus.prepare(JSON.parse(raw));bankKey=key;}
 postMessage({type:'bank',samples:bank.families.reduce((z,f)=>z+f.samples.length,0),families:bank.families.length,profiles:bank.production.profiles.length});
 const score=CorpusComposer.compose(grammar,{...data.options,modernGrammar:bank.production.modernGrammar});postMessage({type:'score',score});if(data.reject?.includes(score.fingerprint)){postMessage({type:'duplicate'});return}
 const a=RecordedCorpus.render(score,bank,44100),wav=CorpusComposer.wav(a.left,a.right,a.sampleRate);postMessage({type:'audio',wav,peak:a.peak,rms:a.rms,provenance:a.provenance,sideGains:a.sideGains},[wav]);
}catch(e){postMessage({type:'error',message:String(e.stack||e)})}};
