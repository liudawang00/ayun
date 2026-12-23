const input=document.querySelector('input'),note=document.querySelector('output'),printBtn=document.querySelector('button'),view=document.querySelector('main')
printBtn.onclick=()=>window.print()
input.onchange=async()=>{
 const file=input.files[0]
 if(!file)return
 input.value=''
 view.replaceChildren()
 printBtn.disabled=true
 input.disabled=true
 note.textContent='正在读取文档…'
 try{
  if(!/\.docx$/i.test(file.name)||file.size>20*1024**2)throw Error()
  const zip=await JSZip.loadAsync(file)
  if(!zip.file('word/document.xml')||Object.values(zip.files).reduce((s,f)=>s+(f._data?.uncompressedSize||0),0)>100*1024**2)throw Error()
  await docx.renderAsync(file,view,view,{renderAltChunks:false,useBase64URL:true,ignoreFonts:true})
  view.querySelectorAll('a').forEach(a=>a.removeAttribute('href'))
  await Promise.all(Array.from(view.querySelectorAll('img'),img=>img.decode().catch(()=>null)))
  if(!view.querySelector('section'))throw Error()
  document.title=file.name.slice(0,-5)
  note.textContent=file.name+' · 请确认下方预览，再打印保存。'
  printBtn.disabled=false
 }catch{
  view.replaceChildren()
  note.textContent='无法预览，请检查文件大小、加密状态和 DOCX 格式，或使用下载版。'
 }finally{input.disabled=false}
}
