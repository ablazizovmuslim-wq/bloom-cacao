// collects every sentence Shirin can say (with every flavour) -> /tmp/v/lines.json
const fs=require('fs'),L=require('/home/claude/bloom-cacao/site/js/logic.js');const s=fs.readFileSync('/home/claude/bloom-cacao/site/js/girl.js','utf8');
const X=eval('('+s.slice(s.indexOf('var X = ')+8,s.indexOf('  var T = function')).trim().replace(/;$/,'')+')');
const src=fs.readFileSync('/home/claude/bloom-cacao/site/js/logic.js','utf8');const i=src.indexOf('flavors: [');const FL=new Function('L','return '+src.slice(i+9,src.indexOf(']',src.indexOf("moviy",i))+1))((uz,ru,en)=>({uz,ru,en}));
const H=s=>{let x=2166136261;for(let i=0;i<s.length;i++){x^=s.charCodeAt(i);x=Math.imul(x,16777619)}return (x>>>0).toString(36)};
const BTN=/^(v_on|v_off|b_(box|gift|look|put|other|auto|cart|rib|again|yes|idea|mine|timer|open|hide)|t_\w+|name)$/;const out=[];
['uz','ru'].forEach((lg,k)=>{const nm=FL.map(f=>(f.name[lg]||f.name.uz).toLowerCase());
 for(const key in X){if(BTN.test(key))continue;const t=X[key][k];if(key==='size'){for(const n of [6,9,12])nm.forEach(f=>out.push([lg,key,t.replace('{0}',n).replace('{1}',f)]))}else if(t.includes('{0}'))nm.forEach(f=>out.push([lg,key,t.replace('{0}',f)]));else out.push([lg,key,t]);}});
const W={uz:{w_a:'Assalomu alaykum!',w_b:'Qatlam-qatlam mehr',w_c:'Hammasi siz uchun',w_d:'Xush kelibsiz!',w_e:'Yana xush kelibsiz!'},ru:{w_a:'Мы рады вас видеть!',w_b:'Слой за слоем нежность',w_c:'И всё это для вас',w_d:'Добро пожаловать!',w_e:'С возвращением!'}};
for(const lg in W)for(const k in W[lg])out.push([lg,k,W[lg][k]]);
out.forEach(o=>o.push(/^w_/.test(o[1])?o[1]:H(o[2])));fs.writeFileSync('/tmp/v/lines.json',JSON.stringify(out));console.log(out.length,FL.map(f=>f.id+':'+f.name.uz+'/'+f.name.ru).join(', '));
