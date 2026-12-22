import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
const html='dist/index.html'
const page=readFileSync(html,'utf8').replaceAll('"/_astro/','"./_astro/')
writeFileSync(html,page.replace(/<script type="module" src="\.\/(.*?\.js)"><\/script>/g,
 (_,src)=>'<script type="module">'+readFileSync('dist/'+src,'utf8')+'</script>'))
for(const name of readdirSync('dist/_astro').filter(f=>f.endsWith('.css'))){
 const path='dist/_astro/'+name
 writeFileSync(path,readFileSync(path,'utf8').replaceAll('url(/_astro/','url(./'))
}
