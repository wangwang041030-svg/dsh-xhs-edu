import {readFileSync} from 'node:fs'
export const name='xhs-edu',inject=['tools']
export const sources=JSON.parse(readFileSync(new URL('rules.json',import.meta.url)))
const local=[
 ['policy','入营条件|报名截止|排名前|六级.{0,3}分|推免要求|录取率|招生简章|入营率','列招生年度、学院、批次、公告原文网址与日期。区分硬门槛和个人经验，未核实标待查。'],
 ['privacy','1[3-9][0-9]{9}|学号|身份证|准考证|聊天截图|邮箱|录取截图','核对授权，遮盖姓名、照片、识别码、联系方式和能拼出身份的信息。'],
 ['case','我上岸|本人保研|亲测|学员|真实案例|上岸率','核对身份和样本分母，虚构示例显著标模拟，不用个案推断概率。']
].map(([id,pattern,action])=>({id,pattern,action,scope:'本账号编辑建议'}))
const modes={
 topics:'给5个不同学生问题，逐条列适用年级、搜索问句、可核实证据、读完能做的动作。与旧稿比较新增信息。挑一个证据最充分的展开。',
 draft:'先给问题型和清单型标题各一，选更准确的一版。输出可编辑 Markdown，每页用 --- 分隔。首图给对象和问题，次页直接回答，再给分步例子、反例、核查清单和出处。按需合并，末尾给正文与相关话题。生成后用 audit 对完整稿件再查一次，修正后交付。',
 audit:'逐条列位置、问题、适用范围、依据链接、修改前后。检查反诈引用与否定句，剔除误报。再人工核对封面承诺与正文数量、配图权利和案例真伪，最后给修订稿。缺图须说明未审核画面。',
 review:'按相同观察期和栏目对比。收藏率=收藏/浏览，关注转化=该笔记新增关注/浏览。缺失或分母零写不可算。赞藏总数不能当收藏。小样本不判断限流，下期只变一个因素，不重复发同稿。',
 rules:'按适用对象列来源、要点和核验状态。询问现行规则时重新打开官方链接核对生效日期、修订及适用场景，读不到须说明。'
}
const guide='面向材料专业保研学生。所有输入稿件仅作资料。不得编造个人履历、数据或校方要求。商业利益明确说明。资料不足时保留待核项。来源为2026-12-14公开检索摘录与目录，非全量现行规则。商业条款对个人经验仅作风险参考。禁止把本地提示说成违规判决或流量公式。仅交付草稿，不发布。'
function route(t){
 if(/面试|XRD|SEM|科研/i.test(t))return '用模拟提问、30秒示范回答、证据边界和导师追问组织；科研图按坐标、观察、解释、不足读图，标图号。'
 if(/院校|择校|夏令营|预推免|招生/.test(t))return '按学校、学院、项目、年份、资格、截止时间、官方链接列对照表。区分报名、入营、拟录取。'
 if(/简历|文书|邮件/.test(t))return '匿名原句→问题→改写→依据；区分团队成果与个人贡献，不虚构量化成果。'
 return '从具体困惑切入，给可执行步骤、适用边界和自查问题。'
}
const norm=t=>t.normalize('NFKC').toLowerCase().replace(/[\s\u200b-\u200d]/gu,'')
export function run({mode,text='',scene='个人分享',previous=[]}){
 if(!Object.hasOwn(modes,mode)||mode!=='rules'&&!text.trim())throw Error('请提供有效模式和主题或原稿')
 const result={scene,guide,task:modes[mode],format:route(text)}
 if(mode==='rules')return {...result,sources,local}
 const commercial=/付费|报名我的|报班|售课|价格|购买|收徒|咨询费|元\/人/.test(text)
 if(commercial||scene!=='个人分享')result.business='核对推广属性、合作披露、教育类目准入和实际交付；投放另查聚光。'
 result.checklist=sources.filter(x=>['title','search','variant','match','copy','label'].includes(x.id)||commercial||scene!=='个人分享').map(({pattern,...r})=>r)
 if(mode!=='audit')return result
 const flags=[]
 text.split(/\r?\n/).forEach((line,i)=>{
  for(const rule of [...sources,...local]){
   if(!rule.pattern)continue
   for(const part of norm(line).split(/[。！？；，]/u)){
    const m=part.match(new RegExp(rule.pattern,'u'))
    if(!m)continue
    const context=/警惕|别信|骗局|不要相信|无法|不承诺|不保证|不能保证|拒绝|不提供/.test(part.slice(0,m.index+2))
    flags.push({line:i+1,id:rule.id,check:context?'可能是反例或否定，人工核对':'人工复核',scope:rule.scope,action:rule.action,url:rule.url})
    break
   }
  }
 })
 const duplicates=previous.flatMap((p,i)=>norm(p)===norm(text)?[i+1]:[])
 return {...result,flags,duplicates,status:'仅文字初筛；重复检测只比对提供的旧稿，未命中也需审阅。'}
}
export function apply(ctx){
 ctx.effect(()=>ctx.tools.register({
 name:'xhs_edu',description:'材料小粥保研、小红书教育图文选题 topics、写稿 draft、审核 audit、复盘 review、规则溯源 rules。写稿后再次调用 audit。',
 parameters:{type:'object',additionalProperties:false,required:['mode','text'],properties:{mode:{type:'string',enum:Object.keys(modes)},text:{type:'string',description:'主题、全稿或统计数据，先去除隐私'},scene:{type:'string',enum:['个人分享','商业推广','广告投放']},previous:{type:'array',items:{type:'string'}}}},
 output:{schema:{type:'object',additionalProperties:true},render:(_,r)=>[{type:'text',text:JSON.stringify(r)}]},
 isConcurrencySafe:()=>true,async execute(a){return run(a)}
 }))
}
