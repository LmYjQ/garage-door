import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage()
await page.addInitScript(()=>{
window.AudioContext=class extends AudioContext{constructor(){super();window.ctx=this}
createGain(){const g=super.createGain();window.out??=g;return g}}
})
await page.goto(new URL('index.html',import.meta.url).href)
for(const [action,on] of [['ArrowUp',true],['mute',false],['mute',true],['Space',false],['ArrowDown',true]]){
 if(action==='mute')await page.click('#sound')
 else await page.keyboard.press(action)
 await page.waitForFunction(on=>ctx.state==='running'&&(on?out.gain.value>.04:out.gain.value<.001),on,{timeout:15000})
 console.log(action,'passed')
}
}finally{await browser.close()}
