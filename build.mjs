import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const path=f=>new URL(f,import.meta.url);
const read=f=>readFileSync(path(f),'utf8');
const hash=(s,encoding='base64')=>createHash('sha256').update(s).digest(encoding);
const lib=read('vendor/three.cjs');
if(hash(lib,'hex')!=='2980c5831824f46d79a39a93feb70dd851538ce5b5480a6463883b319022c51f')throw Error('Unexpected Three.js digest');
const code=['/*',read('vendor/Three-LICENSE.txt'),'*/','const THREE={};(function(exports){',lib,'})(THREE);',
"const $=id=>document.querySelector(id);",
"if(!$('#city').getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'})){$('#error').hidden=false;throw Error('WebGL 2 is unavailable')}",
...['parcels.js','sim.js','operations.js','service-ui.js','events.js','desk.js','inbox.js','news.js','art.js','districts.js','residents.js','world.js','expansion.js','tutorial.js','overlays.js','goals.js','saves.js','game.js'].map(read)].join('\n');
const style=read('style.css');
const policy="default-src 'none'; base-uri 'none'; form-action 'none'; connect-src 'none'; img-src data:; script-src 'sha256-"+hash(code)+"'; style-src 'sha256-"+hash(style)+"'";
if(/<\/script/i.test(code))throw Error('Unexpected script tag');
new Function(code);
const iconData=(file,type)=>'data:image/'+type+';base64,'+readFileSync(path(file)).toString('base64');
const html=read('shell.html')
 .replace('favicon.png',()=>iconData('favicon.png','png'))
 .replace('favicon.svg',()=>iconData('favicon.svg','svg+xml'))
 .replace('POLICY',()=>policy).replace('STYLE',()=>style).replace('PROGRAM',()=>code);
writeFileSync(path('Too-Big-to-Cool.html'),html);
mkdirSync(path('docs'),{recursive:true});
writeFileSync(path('docs/index.html'),html);
writeFileSync(path('docs/.nojekyll'),'');
console.log('Offline and GitHub Pages builds ready',hash(html,'hex'));
