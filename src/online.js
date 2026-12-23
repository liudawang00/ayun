import {zipSync} from 'fflate'
const panel=document.querySelector('#online')
const get=s=>panel.querySelector(s)
const area=get('textarea'), pick=get('#pick'), folder=get('#folder'), run=get('#run')
const result=get('output'),save=get('#save'),notice=get('#notice')
const labels={inventory:'生成清单',pack:'生成 ZIP',digest:'计算校验值',pretty:'格式化',dedup:'开始去重',count:'统计字数'}
const samples={pretty:'{"name":"阿云","tools":["脚本","博客"]}',dedup:'苹果\n香蕉\n苹果\n\n橙子',count:'你好，阿云！Hello world.'}
Object.assign(labels,{studio:'生成分镜 TXT',srt:'生成字幕'})
samples.studio='开场|分享文件|如何在手机与电脑之间互传文件？\n准备|连接网络|先把两台设备连到同一个局域网。\n操作|选择设备|选择一份测试文件，确认接收设备后发送。'
samples.srt='欢迎来到阿云工具库。\n粘贴一段旁白，选好语速，就可以生成字幕了。'
const repo=get('#repo input'),speed=get('#speed select')
let mode,files=[],url,revision=0
speed.onchange=reset
repo.oninput=()=>{notice.textContent='';reset()}
get('#draft').onclick=async()=>{
 reset()
 const id=revision
 const match=repo.value.trim().match(/^https:\/\/github\.com\/([\w-]+\/[\w.-]+)\/?$/i)
 if(!match){notice.textContent='请填写完整的 GitHub 公开仓库网址。';return}
 if(area.value.trim()&&!confirm('用项目草稿替换当前分镜？'))return
 notice.textContent='正在读取公开项目…'
 try{
  const res=await fetch('https://api.github.com/repos/'+match[1],{credentials:'omit',signal:AbortSignal.timeout(10000)})
  if(!res.ok)throw Error()
  const data=await res.json()
  if(revision!==id)return
  const desc=(data.description||'请填写项目简介').replace(/[|\r\n{}\\]/g,' ')
  area.value='开源工具|'+data.name+'|今天来看看 '+data.name+'。\n项目简介|核心用途|'+desc+'\n上手体验|操作步骤|请根据实测填写步骤。\n使用前|查看许可|项目许可为 '+(data.license?.spdx_id||'未知')+'。'
  notice.textContent='已生成，请核对简介并补充实测步骤。'
 }catch{if(revision===id)notice.textContent='读取失败，请检查网址或手工填写分镜。'}
}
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
 if(mode==='word'){location.href='./word/index.html';return}
 repo.value=''
 get('#repo').hidden=mode!=='studio'
 get('#speed').hidden=mode!=='srt'
 const text=Object.hasOwn(samples,mode)
 get('h2').textContent=btn.dataset.title
 get('#info').textContent=text?'粘贴内容或试用示例，数据只在你的浏览器中处理。':(mode==='digest'?'选择一个文件，最大 100 MB。':mode==='pack'?'选择文件或文件夹，合计最多 50 MB，不含空目录。':'选择文件或文件夹，导出相对路径和字节数。')+' 文件不会上传。'
 if(mode==='studio')get('#info').textContent='每行填写「章节|标题|旁白」，导出 TXT 后在下载版中打开并合成视频。可选用 GitHub 公开接口生成草稿，仅发送仓库名。'
 if(mode==='srt')get('#info').textContent='粘贴纯旁白或工作台分镜。时间按字数估算，导入剪辑软件后请对照音频微调。'
 area.hidden=get('#sample').hidden=!text
 get('#select').hidden=text
 get('#dirlabel').hidden=mode==='digest'||!('webkitdirectory' in folder)
 pick.multiple=mode!=='digest'
 run.textContent=labels[mode]
 panel.showModal()
 if(text)area.focus()
})
area.oninput=()=>{notice.textContent='';reset()}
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
 if(mode==='studio'){
  const lines=s.split(/\r?\n/).filter(l=>l.trim())
  const rows=lines.map(l=>l.split('|').map(v=>v.trim()))
  const bad=rows.findIndex(r=>r.length!==3||r.some(v=>!v||/[{}\\]|请根据|请填写/.test(v)))
  if(bad>=0)throw Error('请检查第 '+(bad+1)+' 镜，填齐章节、标题和旁白，去掉占位提示、反斜杠和花括号。')
  return finish(rows.map(r=>r.join('|')).join('\n'),'script.txt',rows.map((r,i)=>'第 '+(i+1)+' 镜 · '+r[0]+' / '+r[1]+'\n'+r[2]).join('\n\n').slice(0,3000))
 }
 if(mode==='srt'){
  const stamp=ms=>[Math.floor(ms/3600000),Math.floor(ms/60000)%60,Math.floor(ms/1000)%60].map(n=>String(n).padStart(2,'0')).join(':')+','+String(ms%1000).padStart(3,'0')
  let t=0,n=0,out=''
  for(const line of s.split(/\r?\n/)){
   const parts=line.split('|'),text=(parts.length===3?parts[2]:line).trim()
   for(const chunk of text.match(/.{1,16}?[，。？！：；]|.{1,16}/gu)||[]){
    const end=t+Math.max(800,Math.round([...chunk].length*1000/Number(speed.value)))
    out+=++n+'\n'+stamp(t)+' --> '+stamp(end)+'\n'+chunk+'\n\n'
    t=end+160
   }
  }
  if(!n)throw Error('未找到旁白。')
  return finish('\uFEFF'+out,'subtitles.srt')
 }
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
