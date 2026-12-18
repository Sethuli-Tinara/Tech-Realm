import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {PNG} from 'pngjs';
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
for(const [width,height] of [[1440,900],[768,1024],[390,844]]){
 const shots=[];
 for(const url of ['http://127.0.0.1:4173/',pathToFileURL('Tech-Realm.html').href]){
 const page=await browser.newPage({viewport:{width,height}});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('requestfailed',r=>errors.push(r.url().slice(0,70)));
 await page.addInitScript(()=>{for(const key of ['hardwareConcurrency','deviceMemory'])Object.defineProperty(navigator,key,{value:8,configurable:true})});
 await page.goto(url);
 page.setDefaultTimeout(10000);
 await page.locator('h1').waitFor();
 await page.evaluate(()=>document.fonts.ready);
 if(width===1440)await page.waitForSelector('.architecture canvas');
 await page.waitForTimeout(2300);
 const list=[];
 for(const y of width===1440?[0,350,615]:[0]){
 await page.evaluate(y=>window.scrollTo(0,y),y);
 await page.waitForTimeout(650);
 list.push(PNG.sync.read(await page.screenshot()).data)
 }
 shots.push(list);
 await page.evaluate(()=>window.scrollTo(0,0));
 await page.waitForTimeout(600);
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
 assert.ok(count<.002*s.length/4);
 });
}
}finally{await browser.close()}
