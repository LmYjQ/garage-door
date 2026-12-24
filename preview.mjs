import {chromium} from 'playwright-core'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage({viewport:{width:1360,height:870}})
page.on('pageerror',e=>console.log(e));page.on('console',m=>console.log(m.text().slice(0,500)))
await page.goto(new URL('index.html',import.meta.url).href)
async function snap(name){await page.waitForTimeout(350);await page.screenshot({path:'/private/tmp/garage-'+name+'.png'})}
await snap('home')
if(!await page.isHidden('#loading'))throw Error('load failed')
await page.keyboard.press('x');await snap('xray')
for(let i=0;i<6;i++){
 await page.locator('.label').nth(i).click();await page.waitForTimeout(760);await snap('detail'+i)
 await page.click('#return');await page.waitForTimeout(800)
}
await page.keyboard.press('x')
await page.locator('input').evaluate(e=>{e.value=525;e.dispatchEvent(new Event('input'))})
await snap('half')
await page.click('[data-view=back]');await page.waitForTimeout(850);await snap('back')
await page.click('#light');await page.click('[data-view=home]');await page.waitForTimeout(850);await snap('night')
await page.click('#light');await page.setViewportSize({width:390,height:844});await snap('mobile')
await page.setViewportSize({width:1440,height:800})
await page.locator('input').evaluate(e=>{e.value=1000;e.dispatchEvent(new Event('input'))})
for(let v of ['home','front','top']){
 await page.click('[data-view='+v+']');await page.waitForTimeout(800);await snap(v+'Open')
}
}finally{await browser.close()}
