import {copyFileSync,writeFileSync,readFileSync} from 'node:fs'
const dir='skills/xhs-edu/assets/'
for(const f of ['editor.html','PORTRAITS.md','rules.json','layout.js','wps.js'])copyFileSync(f,dir+f)
writeFileSync(dir+'example.json',JSON.stringify({cards:JSON.parse(readFileSync('sample.json','utf8'))},null,2))
