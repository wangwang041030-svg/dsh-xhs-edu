import {readFileSync,writeFileSync} from 'node:fs'
import vm from 'node:vm'
const [input,output]=process.argv.slice(2)
if(!input||!output?.endsWith('.pptx'))throw Error('node export.mjs draft.json output.pptx')
const {cards}=JSON.parse(readFileSync(input,'utf8'))
if(!Array.isArray(cards)||!cards.length||cards.length>30)throw Error('需要 1 至 30 页')
const scope={Blob,TextEncoder,atob}
for(const f of ['wps','layout'])vm.runInNewContext(readFileSync(new URL('./assets/'+f+'.js',import.meta.url),'utf8'),scope)
const pages=cards.map((c,i)=>{
 if(c?.shot||!['tag','title','a','b','foot'].every(k=>typeof c?.[k]==='string'&&c[k].length<=1200))throw Error('请检查第 '+(i+1)+' 页，含图请用编辑器')
 const p=scope.layout({tag:c.tag,title:c.title,a:c.a,b:c.b,foot:c.foot,style:c.style},['#fffdf7','#252726','#a03523'],(t,z)=>t.length*z)
 if(p.bad)throw Error('第 '+(i+1)+' 页溢出，请拆页')
 return p
})
writeFileSync(output,new Uint8Array(await scope.presentation(pages).arrayBuffer()),{flag:'wx'})
