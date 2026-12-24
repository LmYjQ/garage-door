import {chromium} from 'playwright-core'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:1200,height:780}})
p.on('pageerror',console.error)
await p.goto(new URL('index.html',import.meta.url).href)
await p.locator('input').evaluate(e=>{e.value=1000;e.dispatchEvent(new Event('input'))})
for(let v of ['home','car','back']){
 await p.click('[data-view='+v+']');await p.mouse.move(0,0);await p.waitForTimeout(1100);await p.screenshot({path:'/private/tmp/car-'+v+'.png'})
}
}finally{await b.close()}
