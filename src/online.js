import {zipSync} from 'fflate'
const panel=document.querySelector('#online')
const get=s=>panel.querySelector(s)
const area=get('textarea'), pick=get('#pick'), folder=get('#folder'), run=get('#run')
const result=get('output'),save=get('#save'),notice=get('#notice')
const labels={inventory:'生成清单',pack:'生成 ZIP',digest:'计算校验值',pretty:'格式化',dedup:'开始去重',count:'统计字数'}
const samples={pretty:'{"name":"阿云","tools":["脚本","博客"]}',dedup:'苹果\n香蕉\n苹果\n\n橙子',count:'你好，阿云！Hello world.'}
let mode,files=[],url,revision=0
function reset(){
 revision++
 if(url)URL.revokeObjectURL(url)
 save.hidden=true
 save.removeAttribute('href')
 result.textContent=''
 run.disabled=false
}
function clear(){
 reset()
 area.value=pick.value=folder.value=notice.textContent=''
 files=[]
}
panel.onclose=clear
document.querySelectorAll('[data-run]').forEach(btn=>btn.onclick=()=>{
 document.querySelector('dialog[open]')?.close()
 clear()
 mode=btn.dataset.run
 const text=Object.hasOwn(samples,mode)
 get('h2').textContent=btn.dataset.title
 get('#info').textContent=text?'粘贴内容或试用示例，数据只在你的浏览器中处理。':(mode==='digest'?'选择一个文件，最大 100 MB。':mode==='pack'?'选择文件或文件夹，合计最多 50 MB，不含空目录。':'选择文件或文件夹，导出相对路径和字节数。')+' 文件不会上传。'
 area.hidden=get('#sample').hidden=!text
 get('#select').hidden=text
 get('#dirlabel').hidden=mode==='digest'||!('webkitdirectory' in folder)
 pick.multiple=mode!=='digest'
 run.textContent=labels[mode]
 panel.showModal()
 if(text)area.focus()
})
area.oninput=reset
get('#sample').onclick=()=>{reset();area.value=samples[mode];area.focus()}
for(const el of [pick,folder]) el.onchange=()=>{
 reset()
 files=Array.from(el.files)
 notice.textContent=files.length===1?files[0].name:'已选 '+files.length+' 个文件'
 el.value=''
}
function finish(value,name,preview){
 result.textContent=preview??(value.length>3000?value.slice(0,3000)+'…（完整结果请下载）':value)
 url=URL.createObjectURL(new Blob([value],{type:'application/octet-stream'}))
 save.href=url
 save.download=name
 save.hidden=false
}
run.onclick=async()=>{
 reset()
 const id=revision,s=area.value
 try{
 if(!area.hidden&&!s.trim())throw Error('请先输入内容，或点击「填入示例」。')
 if(mode==='pretty'){
 // Only whitespace is changed so that large numbers and duplicate keys survive.
 JSON.parse(s)
 let depth=0,prev='',out=''
 for(const token of s.match(/"(?:\\.|[^"\\])*"|[^\s]/gu)){
   if(token==='}'||token===']'){
     depth--
     if(prev!=='{'&&prev!=='[')out+='\n'+'  '.repeat(depth)
   }else if(prev==='{'||prev==='['||prev===',')out+='\n'+'  '.repeat(depth)
   out+=token===':'?': ':token
   if(token==='{'||token==='[')depth++
   if(depth>256||out.length>5000000)throw Error('嵌套层数过多或输出太大，请下载脚本处理。')
   prev=token
 }
 return finish(out,'pretty.json')
 }
 if(mode==='dedup')return finish([...new Set(s.split(/\r\n?|\n/).filter(l=>l.trim()))].join('\n'),'unique.txt')
 if(mode==='count')return finish('汉字 '+(s.match(/[一-鿿]/g)||[]).length+'   英文单词 '+(s.match(/[A-Za-z]+/g)||[]).length+'   非空白字符 '+Array.from(s.replace(/\s/g,'')).length,'count.txt')
 if(!files.length)throw Error('请先选择文件或文件夹。')
 const path=f=>f.webkitRelativePath||f.name
 if(mode==='inventory'){
 const csv=['相对路径,字节',...files.map(f=>'"'+path(f).replace(/^[=+@\-\t\r]/,"'$&").replaceAll('"','""')+'",'+f.size)].join('\r\n')
 return finish('\uFEFF'+csv,'inventory.csv')
 }
 if(files.reduce((n,f)=>n+f.size,0)>(mode==='pack'?50:100)*1024**2||files.length>5000)throw Error('文件过大或数量超过 5000，请分批处理或下载 Python 脚本。')
 run.disabled=true
 result.textContent='处理中…'
 if(mode==='digest'){
 const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',await files[0].arrayBuffer()))
 if(id===revision)finish(Array.from(hash,x=>x.toString(16).padStart(2,'0')).join(''),'sha256.txt')
 }else{
 const entries=Object.create(null)
 for(const f of files){
 const key=path(f)
 if(key in entries||key.includes('\\')||key.split('/').includes('..'))throw Error('请检查文件名或重复路径。')
 entries[key]=new Uint8Array(await f.arrayBuffer())
 if(id!==revision)return
 }
 const zip=zipSync(entries,{level:3})
 finish(zip,'archive.zip','已打包 '+files.length+' 个文件，共 '+zip.length.toLocaleString()+' 字节。')
 }
 }catch(e){if(id===revision)result.textContent=e instanceof SyntaxError?'JSON 格式有误，请检查引号和逗号。':e.message}
 finally{if(id===revision)run.disabled=false}
}
