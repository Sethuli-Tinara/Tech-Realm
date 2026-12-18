import fs from 'node:fs';
import {build} from 'vite';
import assert from 'node:assert/strict';
await build({build:{outDir:'portable',assetsInlineLimit:Infinity,cssCodeSplit:false, modulePreload:false,rolldownOptions:{output:{codeSplitting:false}}}});
import sharp from 'sharp';
const logo='portable/assets/partners/opti5.png';
const reduced=await sharp(logo).resize(1024,1024,{fit:'inside'}).png().toBuffer();
fs.writeFileSync(logo,reduced);
const read=p=>fs.readFileSync('portable/'+p,'utf8');
let html=read('index.html');
const mimes={jpg:'image/jpeg',png:'image/png',svg:'image/svg+xml',woff:'font/woff',woff2:'font/woff2'};
function embed(s){
 return s.replace(/\/assets\/[\w./-]+\.(?:png|jpg|svg|woff2?)/g,p=>{
 const mime=mimes[p.split('.').pop()];
 return 'data:'+mime+';base64,'+fs.readFileSync('portable'+p).toString('base64');
 });
}
const js=fs.readdirSync('portable/assets').filter(p=>p.endsWith('.js'));
assert.equal(js.length,1);
const code=embed(read('assets/'+js[0]));
const style=embed(read('assets/'+fs.readdirSync('portable/assets').find(p=>p.endsWith('.css'))));
html=embed(html.replace(/<script type="module"[^>]*><\/script>/g,'').replace(/<link rel="stylesheet"[^>]*>/g,''));
const local='<script>document.addEventListener("submit",event=>{event.preventDefault();event.stopImmediatePropagation();alert("Offline preview. No data was sent.")},true);</script>';
html=html.replace('</head>',()=>'<style>'+style+'</style></head>').replace('</body>',()=>local+'<script type="module">'+code.replace(/<\/script/gi,'<\\/script')+'</script></body>');
fs.writeFileSync('Tech-Realm.html',html);
console.log('PACKAGED',html.length);
