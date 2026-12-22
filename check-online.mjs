import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {unzipSync} from 'fflate'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'msedge'})
try{
for(const url of ['http://localhost:4321/',pathToFileURL('dist/index.html').href]){
const p=await browser.newPage({viewport:{width:url.startsWith('file')?390:1280,height:850}})
p.setDefaultTimeout(3500)
p.on('pageerror',console.error)
await p.goto(url)
assert.equal(await p.locator('.brand').innerText(),'阿云')
for(const [key,expect] of Object.entries({pretty:'"阿云"',dedup:'苹果\n香蕉\n橙子',count:'英文单词 2',inventory:'"a.txt",3',digest:'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',pack:'已打包'})){
 await p.locator('article [data-run="'+key+'"]').click()
 if(await p.locator('#sample').isVisible())await p.locator('#sample').click()
 else await p.locator('#pick').setInputFiles({name:'a.txt',mimeType:'text/plain',buffer:Buffer.from('abc')})
 await p.locator('#run').click()
 await p.locator('#save').waitFor()
 assert((await p.locator('output').textContent()).includes(expect))
 const [dl]=await Promise.all([p.waitForEvent('download'),p.locator('#save').click()])
 const bytes=readFileSync(await dl.path())
 if(key==='pack')assert.equal(Buffer.from(unzipSync(bytes)['a.txt']).toString(),'abc')
 else assert(bytes.toString().includes(expect))
 await p.locator('#online .close').click()
 console.log(url.slice(0,4),key,'ok')
}
}
}finally{await browser.close()}
