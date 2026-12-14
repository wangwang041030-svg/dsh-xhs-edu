function layout(c,palette,measure){
 const [bg,ink,accent]=palette,items=[],s=Math.min(120,Math.max(70,Number(c.scale)||100))/100
 const photos=typeof portraits==='undefined'?{}:portraits
 function face(name,x,y,w){
  if(!Object.hasOwn(photos,name))return false
  items.push({kind:'肖像·'+name,x,y,w,h:w*1.25,src:photos[name]})
  return true
 }
 let bad=!c.title.trim()
 function block(kind,t,y,max,sz,bold=false,fill=ink,x=72,w=936){
  if(!t)return 0
  let lines=[]
  for(sz=Math.round(sz);;sz-=2){
   lines=[]
   for(const p of t.split('\n')){
    let l=''
    for(const ch of p){
     if(measure(l+ch,sz,bold)>w-22){lines.push(l);l=''}
     l+=ch
    }
    lines.push(l)
   }
   if(lines.length*sz*1.32<=max||sz<=30)break
  }
  const h=lines.length*sz*1.32
  if(h>max)bad=true
  items.push({kind,x,y,w,h,lines,size:sz,bold,fill})
  return h
 }
 block('栏目',c.tag,62,90,34,true,accent)
 const cover=c.style==='cover',chat=c.style==='chat'
 let y=cover&&!c.shot?214:160
 y+=block('标题',c.title,y,c.shot?220:365,(cover?100:76)*s,true)+55
 if(c.shot){
  const k=Math.min(936/c.shot.w,510/c.shot.h),w=c.shot.w*k,h=c.shot.h*k
  items.push({kind:'截图',src:c.shot.src,x:(1080-w)/2,y,w,h});y+=h+38
 }
 if(cover&&!c.shot&&/韩国总统圆桌/.test(c.tag)&&photos['朴正熙']){
  const names=['朴正熙','金大中','尹潽善']
  names.forEach((name,k)=>{
   const x=103+k*310
   face(name,x,y,248)
   block('姓名',name,y+317,52,34,true,ink,x+70,160)
  })
  y+=401
 }
 const paras=[c.a,c.b].filter(Boolean)
 for(let [idx,t] of paras.entries()){
  const speaker=chat&&t.match(/^([^　\n ：:]{1,10})[　：: ]+(.+)$/s)
  const photo=speaker&&face(speaker[1],72,y,136)
  if(speaker){y+=block('发言人',speaker[1],y,65,38,true,accent,photo?242:72,photo?766:936)+12;t=speaker[2]}
  const space=(1288-y-(paras.length-idx-1)*(chat?147:60))/(paras.length-idx)
  y+=block('正文',t,y,space,(photo?54:chat?60:53)*s,false,ink,photo?242:chat?98:72,photo?766:chat?900:936)+(chat?70:60)
 }
 block('说明',c.foot,1323,100,32,false,accent)
 if(c.mark){
  const {kind,x,y,w}=c.mark
  const h=kind==='荧光笔'?29:kind==='圈注'?105:60
  const shape={kind,x:Math.min(x,1070-w),y:Math.min(y,1430-h),w,h,fill:kind==='荧光笔'?(bg==='#13253b'?'#6b5723':'#ffe774'):'#dc382c'}
  if(kind==='荧光笔')items.splice(items.findIndex(v=>v.src)+1,0,shape)
  else items.push(shape)
 }
 return {items,bg,bad}
}
