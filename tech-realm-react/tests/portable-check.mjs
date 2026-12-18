import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {PNG} from 'pngjs';
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
for(const [width,height] of [[1440,900],[768,1024],[390,844]]){
 const shots=[];
 for(const url of ['http://127.0.0.1:4173/',pathToFileURL('Tech-Realm.html').href]){
 const page=await browser.newPage({deviceScaleFactor:width>700?.46:.72,viewport:{width,height}});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('requestfailed',r=>errors.push(r.url().slice(0,70)));
 await page.addInitScript(()=>{for(const key of ['hardwareConcurrency','deviceMemory'])Object.defineProperty(navigator,key,{value:8,configurable:true})});
 await page.goto(url);
 await page.waitForSelector('#top.preparing,#top.cinematic');
 page.setDefaultTimeout(10000);
 await page.locator('h1').waitFor();
 await page.evaluate(()=>document.fonts.ready);
 await page.waitForSelector('.architecture canvas');
 await page.waitForTimeout(2450);
 const list=[];
 const distance=await page.evaluate(()=>document.querySelector('#top').offsetHeight-innerHeight);
 assert.ok(distance>height);
 for(const frac of width===1440?[0,.46,.59,.92]:[0,.54]){
 const y=Math.round(distance*frac);
 await page.evaluate(y=>window.scrollTo(0,y),y);
 await page.waitForTimeout(1200);
 let last=await page.screenshot();
 for(let attempt=0;attempt<12;attempt++){
 await page.waitForTimeout(220);
 const shot=await page.screenshot();
 if(shot.equals(last))break;
 last=shot;
 }
 if(url.startsWith('file:')){
 const b=(await page.screenshot({type:'jpeg',quality:77})).toString('base64');
 for(let i=0;i<b.length;i+=3500)console.log((url.startsWith('file:')?'SHOT':'WEB')+width+'x'+Math.round(frac*100)+':'+b.slice(i,i+3500))
 }
 list.push(PNG.sync.read(await page.screenshot()).data)
 }
 shots.push(list);
 await page.evaluate(()=>window.scrollTo(0,0));
 await page.waitForTimeout(1000);
 await page.locator('.views button').nth(1).click();
 await page.locator('.secondary').click();
 await page.locator('.path-grid button').nth(2).click();
 await page.locator('[data-mode="career"]').click();
 await page.locator('[data-career="data"]').click();
 await page.locator('[data-experience="pdl"]').click();
 await page.locator('#experience-link').click();
 await page.locator('#test-logic').click();
 await page.getByText('Compare 5. Largest number: 8.',{exact:true}).waitFor();
 console.log('CHECK',width,url.slice(0,15),errors);
 assert.deepEqual(errors,[]);
 await page.close();
 }
 shots[0].forEach((s,i)=>{
 const other=shots[1][i];
 let count=0;for(let j=0;j<s.length;j+=4)if(s.readUInt32LE(j)!==other.readUInt32LE(j))count++;
 console.log('PIXEL_DIFF',width,i,count,'of',s.length/4);
 let diff=0;for(let j=0;j<s.length;j++)diff+=Math.abs(s[j]-other[j]);
 console.log('RGB_ERROR',width,i,diff/s.length);
 assert.ok(diff/s.length<1);
 });
}
}finally{await browser.close()}
