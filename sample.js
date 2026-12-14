import {request} from '../dsh-k-president/index.js'
import {readFileSync} from 'node:fs'
const question='请展示十四人圆桌原剧第一幕'
const {script,dossier}=request({mode:'debate',question})
const lines=script.split('\n').filter(l=>l.startsWith('**')).map(l=>l.replaceAll('**',''))
if(dossier.length!==14||!lines[6].includes('补签字'))throw Error('剧本有变')
const cards=JSON.parse(readFileSync(new URL('sample.json',import.meta.url)))
if(cards[1].a!==question||[3,4,5,6].some((n,i)=>lines[n]!==cards[2+Math.floor(i/2)][i%2?'b':'a']))throw Error('请重新核对台词')
console.log('14 份人物资料、指令和四段台词已核对')
