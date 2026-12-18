const {chromium}=require('playwright');
const axe=require('axe-core');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:"chrome",args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 for (const [width,height] of [[1440,900],[1024,768],[768,1024],[390,844],[320,640]]){
 const page=await browser.newPage({deviceScaleFactor:width>750?.52:.8,viewport:{width,height},reducedMotion:width===320?'reduce':'no-preference',hasTouch:width<1100});
 try{
 const capture=async(name)=>{
 const s=(await page.screenshot({type:'jpeg',quality:60})).toString('base64');
 for(let i=0;i<s.length;i+=3500)console.log('IMAGE'+width+name+':'+s.slice(i,i+3500));
 };
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/api/**',route=>route.abort());
 if(width===1440)await page.addInitScript(()=>{for(const key of ['hardwareConcurrency','deviceMemory']) Object.defineProperty(navigator,key,{value:8,configurable:true})});
 await page.goto('http://127.0.0.1:4173/');
 await page.waitForSelector('#headline',{timeout:8000});
 await page.evaluate(()=>document.fonts.ready);
 await page.waitForTimeout(1600);
 const layout=await page.evaluate(()=>{
 const box=s=>document.querySelector(s).getBoundingClientRect();
 const paths=[...document.querySelectorAll('a[href^="#"]')].filter(a=>!document.getElementById(a.hash.slice(1)));
 return {overflow:document.body.scrollWidth-innerWidth,links:paths.length,headerGap:box('h1').top-box('header').bottom,gateGap:box('.architecture').top+box('.architecture').height*.606-box('.actions').bottom,webgl:!!document.querySelector('.architecture canvas'),load:Math.round(performance.getEntriesByType('navigation')[0].loadEventEnd)};
 });
 console.log('LAYOUT',width,JSON.stringify(layout));
 await page.screenshot({path:'hero-'+width+'.jpg',type:'jpeg',quality:85});
 await capture("hero");
 await page.addScriptTag({content:axe.source});
 const violations=await page.evaluate(async()=> (await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>[v.id,v.nodes.slice(0,4).map(n=>n.target)]));
 console.log('ACCESS',width,JSON.stringify(violations));
 page.setDefaultTimeout(4000);
 if(width<1061){await page.locator('.menu').click();await page.keyboard.press('Escape');assert.equal(await page.locator('.menu').getAttribute('aria-expanded'),'false')}
 await page.locator('.views button').nth(1).click();
 if(width===1440){await page.evaluate(()=>window.scrollTo(0,350));await page.waitForTimeout(600);await capture("gate");await page.evaluate(()=>window.scrollTo(0,615));await page.waitForTimeout(500);await capture("close");await page.keyboard.press("Home");await page.waitForTimeout(500)}
 await page.locator('.secondary').click();
 await page.waitForURL('**/#how-it-works');
 await page.locator('.path-grid button').nth(2).click();
 assert.equal(await page.locator('#interest-title').innerText(),'Cyber security');
 await page.locator('[data-mode="career"]').click();
 await page.locator('[data-career="data"]').click();
 if(width===390||width===1440){await page.locator('#career-details').evaluate(el=>el.scrollIntoView({block:'center'}));await page.waitForTimeout(850);await capture("guide")}
 await page.locator('[data-experience="pdl"]').click();
 await page.locator('#experience-link').click();
 await page.locator('#test-logic').click();
 await page.getByText('Compare 5. Largest number: 8.',{exact:true}).waitFor();
 await page.locator('#theme-toggle').click();await page.waitForTimeout(400);
 await page.locator('.privacy-link').click();
 await page.locator('dialog[open]').waitFor();
 await page.keyboard.press('Escape');
 console.log('INTERACTIONS',width,JSON.stringify(errors));
 assert.equal(layout.overflow,0);assert.equal(layout.links,0);assert.ok(layout.headerGap>0);assert.deepEqual(errors,[]);assert.deepEqual(violations,[]);assert.equal(layout.webgl,width===1440);
 }catch(e){console.log('CHECK_ERROR',width,e.message);process.exitCode=1}
 await page.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})