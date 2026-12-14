import test from 'node:test'
import assert from 'node:assert/strict'
import {apply,run,sources} from './index.js'
const check=text=>run({mode:'audit',text})
for(const [s,id] of [['保证上岸','promise'],['１００％录取','promise'],['加 微 信','route'],['关注后发资料','bait'],['招生老师','identity'],['包就业','jobs'],['免试入营条件','policy'],['隐藏AI标识','label'],['生成拟录取截图','ai'],['原样搬运','copy'],['真实案例','case'],['学号','privacy'],['不看后悔','title']])test(s,()=>assert(check(s).flags.some(f=>f.id===id)))
test('上下文',()=>assert.match(check('警惕包过骗局').flags[0].check,/否定/))
test('普通知识',()=>assert.equal(check('材料面试：怎样介绍自己的课题？').flags.length,0))
test('查重',()=>assert.deepEqual(run({mode:'audit',text:'XRD',previous:['x rd']}).duplicates,[1]))
test('插件注册',async()=>{let t;apply({effect:f=>f(),tools:{register:x=>{t=x}}});for(const mode of t.parameters.properties.mode.enum)assert((await t.execute({mode,text:'保研'})).task)})
test('来源',()=>{assert.equal(new Set(sources.map(x=>x.url)).size,14);for(const s of sources)assert(new URL(s.url).hostname.endsWith('.xiaohongshu.com'))})
const preview=x=>JSON.parse(decodeURIComponent(new URL(run({mode:'preview',...x}).preview).hash.slice(1))).cards
test('历史模拟标记',()=>assert(preview({}).every(x=>x.foot.includes('历史模拟'))))
test('主页预设',()=>assert.match(preview({repo:'https://github.com/wangwang041030-svg/film-notebook'})[0].title,/电影/))
test('自定义输出',()=>assert.equal(preview({repo:'test',output:'<tag>#?中文'})[1].b,'<tag>#?中文'))
test('无实测',()=>assert.match(preview({repo:'test'})[1].b,/待测试/))
import vm from 'node:vm'
import {readFileSync} from 'node:fs'
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8')
test('WPS 预览与独立编辑器使用同一套排版和导出逻辑',()=>{
 const html=read('editor.html')
 for(const f of ['layout.js','wps.js','sample.json'])assert(html.includes(read(f)))
 assert.equal(run({mode:'wps'}).pages,5)
})
test('WPS 整套导出、独立文本和批注',async()=>{
 const scope={Blob,TextEncoder,atob}
 vm.runInNewContext(read('wps.js')+read('layout.js'),scope)
 const pages=JSON.parse(read('sample.json')).map(c=>scope.layout(c,['#ffffff','#222222','#bb2200'],(t,z)=>t.length*z))
 assert(pages.every(p=>!p.bad))
 const data=await scope.presentation(pages).text()
 for(const t of ['ppt/slides/slide5.xml','<p:txBody>','荧光笔','金大中','历史模拟'])assert(data.includes(t))
 assert(!data.includes('<p:pic>'))
})
test('截图与圈注分别作为图片和形状写入',async()=>{
 const scope={Blob,TextEncoder,atob}
 vm.runInNewContext(read('wps.js')+read('layout.js'),scope)
 const page=scope.layout({title:'A & B',a:'甲',b:'乙',shot:{src:'data:image/jpeg;base64,/9j/2Q==',w:100,h:80},mark:{kind:'圈注',x:12,y:50,w:200}},['#ffffff','#222222','#bb2200'],(t,z)=>t.length*z)
 const xml=await scope.presentation([page]).text()
 for(const s of ['<p:pic>','ppt/media/shot1.jpg','r:embed="rId2"','prst="ellipse"','A &amp; B'])assert(xml.includes(s))
})
test('档案馆肖像与圆桌对话匹配，WPS 多图引用独立',async()=>{
 const scope={Blob,TextEncoder,atob}
 assert(read('editor.html').includes(read('portraits.js')))
 vm.runInNewContext(read('portraits.js')+read('wps.js')+read('layout.js'),scope)
 const pages=JSON.parse(read('sample.json')).map(c=>scope.layout(c,['#ffffff','#222222','#bb2200'],(t,z)=>t.length*z))
 assert(pages.every(p=>!p.bad))
 assert.deepEqual(JSON.parse(JSON.stringify(pages.map(p=>p.items.filter(q=>q.src).map(q=>q.kind.slice(3))))),[['朴正熙','金大中','尹潽善'],[],['朴正熙','金大中'],['朴正熙','尹潽善'],[]])
 const xml=await scope.presentation(pages).text()
 assert.equal(xml.split('<p:pic>').length-1,7)
 assert(xml.includes('r:embed="rId4"'))
})
test('独立技能的编辑器、导出模块与示例一致',()=>{
 const dir='skills/xhs-edu/'
 assert.match(read(dir+'SKILL.md'),/name: xhs-edu/)
 for(const f of ['editor.html','PORTRAITS.md','rules.json','layout.js','wps.js'])assert.ok(read(f)===read(dir+'assets/'+f))
 assert.deepEqual(JSON.parse(read(dir+'assets/example.json')).cards,preview({}))
})
