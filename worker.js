importScripts('engine.js');
let grammar;
onmessage=async({data})=>{try{if(!grammar){const r=await fetch('grammar.json');if(!r.ok)throw Error('Grammar HTTP '+r.status);grammar=await r.json()}const score=CorpusComposer.compose(grammar,data.options);postMessage({type:'score',score});if(data.reject?.includes(score.fingerprint)){postMessage({type:'duplicate'});return}const a=CorpusComposer.render(score,44100);const wav=CorpusComposer.wav(a.left,a.right,a.sampleRate);postMessage({type:'audio',wav,peak:a.peak,rms:a.rms},[wav])}catch(e){postMessage({type:'error',message:String(e.stack||e)})}};
