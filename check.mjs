import {chromium} from "playwright"
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'msedge'})
try{
for(const width of [1366,390]){
const p=await b.newPage({viewport:{width,height:900}})
p.on('pageerror',console.log)
await p.goto('http://localhost:4321/',{waitUntil:'networkidle'})
await p.screenshot({path:'preview'+width+'.png',fullPage:true})
assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
await p.locator('[data-cat="文本处理"]').click()
assert.equal(await p.locator('article:visible').count(),2)
await p.locator('.search').click()
await p.locator('#find input').fill('JSON')
await p.locator('#results button').first().click()
const [dl]=await Promise.all([p.waitForEvent('download'),p.locator('dialog[open] a').click()])
assert.equal(dl.suggestedFilename(),'pretty.py')
await p.keyboard.press('Escape')
await p.locator('#theme').click()
assert.equal(await p.locator('#theme svg:visible').count(),1)
await p.locator('#blog button').first().click()
assert(await p.locator('dialog[open] pre').isVisible())
console.log(width,'passed')
}
}finally{await b.close()}
