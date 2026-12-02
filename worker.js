import './engine.js';
import * as K from './music-knowledge/compact.mjs';
import * as V9 from './music-knowledge/production-v9.mjs';
import * as P from './physical.mjs';
let assets;
async function load(){if(!assets)assets=Promise.all(['grammar.json','music-knowledge/model.json','modal-bank.json','acoustic-bank.json'].map(async path=>{const r=await fetch(path);if(!r.ok)throw Error(path+' HTTP '+r.status);return r.json()})).then(([grammar,model,modal,detail])=>({grammar,model,bank:P.prepare(modal,detail)})).catch(e=>{assets=null;throw e});return assets}
onmessage=async({data})=>{try{postMessage({type:'loading'});const {grammar,model,bank}=await load(),options=data.options;postMessage({type:'bank',profiles:model.count,observations:Object.values(bank.meta.counts).reduce((a,b)=>a+b,0),mechanisms:Object.keys(bank.models).length});const k=P.knowledge(model,options);const score=self.CorpusComposer.compose(grammar,{...options,knowledge:k,knowledgeOps:{pitchCost:K.pitchCost,chordWeight:V9.chordWeight,phraseCells:K.phraseCells}});postMessage({type:'score',score});if(data.reject?.includes(score.fingerprint)){postMessage({type:'duplicate'});return}const a=P.render(score,k,bank,44100),wav=self.CorpusComposer.wav(a.left,a.right,a.sampleRate);postMessage({type:'audio',wav,peak:a.peak,rms:a.rms,provenance:a.provenance},[wav]);}catch(e){postMessage({type:'error',message:String(e.stack||e)})}};
