/* Zählt alle Inhalte: node tools/count_prompts.js – bricht ab, wenn ein Spiel unter 500 liegt. */
global.window=global;require('../lib/prompts.js');require('../lib/prompts-mehr.js');const P=window.PROMPTS;let bad=0;
const uniq=o=>new Set(Object.entries(o).filter(([k])=>k!=='cats').flatMap(([,v])=>v)).size;
for(const k of ['truth','dare','wwe','nhie','imposter','activity']){const n=uniq(P[k]);if(n<500)bad++;
  console.log(k.padEnd(9),n,Object.entries(P[k]).filter(([c])=>c!=='cats').map(([c,v])=>c+' '+v.length).join(', '))}
const e=new Set(P.estimate.map(x=>x[0])).size;if(e<500)bad++;console.log('estimate ',e);
console.log('strip    ',P.strip.levels.map(l=>l.n+' '+l.t.length).join(', '));
if(P.estimate.some(x=>x.length!==3||!Number.isFinite(x[1]))){bad++;console.log('FEHLER: Schätzfrage kaputt')}
process.exit(bad?1:0);
