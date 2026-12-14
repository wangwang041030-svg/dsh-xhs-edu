import {request} from '../dsh-k-president/index.js'
import {writeFileSync} from 'node:fs'
const question='请展示十四人圆桌原剧第一幕'
const {script,dossier}=request({mode:'debate',question})
const lines=script.split('\n').filter(l=>l.startsWith('**')).map(l=>l.replaceAll('**',''))
if(dossier.length!==14||!lines[6].includes('补签字'))throw Error('剧本有变')
writeFileSync('sample.json',JSON.stringify([
['韩国总统圆桌','两年后的选票，\n能给政变补签字吗？','朴正熙  ×  尹潽善','十四位韩国总统同桌。\n一人谈选举，一人追问时间。'],
['本地插件调用','我给插件的指令','k_president   /   debate',question+'\n\n返回 14 份人物资料和内置剧本。下页摘录第一幕。'],
['第一幕   /   节选','今天的饭，\n还是明天的选票？',lines[3],lines[4]],
['第一幕   /   节选','选举能追认过去吗？',lines[5],lines[6]],
['留给第十五席','如果你是主持人，\n下一问留给谁？','问朴正熙   当时还有哪些选择？','问尹潽善   如果程序太慢，谁来承担等待的代价？']
].map(([tag,title,a,b])=>({tag,title,a,b,foot:'dsh-k-president   /   历史模拟 · 非本人原话'})),null,2))
