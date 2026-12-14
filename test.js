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
