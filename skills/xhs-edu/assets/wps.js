// Browser-native, uncompressed ZIP. No remote assets or account required.
function pack(files){
 const enc=new TextEncoder(),parts=[],dir=[]
 function bytes(...fields){return Uint8Array.from(fields.flatMap(([n,len])=>Array.from({length:len},(_,i)=>n>>>(8*i)&255)))}
 const table=Array.from({length:256},(_,x)=>{for(let j=0;j<8;j++)x=x&1?(x>>>1)^0xedb88320:x>>>1;return x})
 let offset=0,count=0
 for(const [path,value] of Object.entries(files)){
  const name=enc.encode(path),data=typeof value==='string'?enc.encode(value):value
  let crc=-1;for(const v of data)crc=table[(crc^v)&255]^(crc>>>8)
  const info=bytes([20,2],[0,4],[0,2],[33,2],[~crc,4],[data.length,4],[data.length,4],[name.length,2],[0,2])
  parts.push(bytes([0x04034b50,4]),info,name,data)
  dir.push(bytes([0x02014b50,4],[20,2]),info,new Uint8Array(10),bytes([offset,4]),name)
  offset+=30+name.length+data.length;count++
 }
 return new Blob([...parts,...dir,bytes([0x06054b50,4],[0,4],[count,2],[count,2],[dir.reduce((n,b)=>n+b.length,0),4],[offset,4],[0,2])],{type:'application/vnd.openxmlformats-officedocument.presentationml.presentation'})
}
function presentation(pages){
 const base='http://schemas.openxmlformats.org/',o=base+'officeDocument/2006/relationships',ns='xmlns:p="'+base+'presentationml/2006/main" xmlns:a="'+base+'drawingml/2006/main" xmlns:r="'+o+'"'
 const files={},types=[],emu=x=>Math.round(x*6350),color=x=>'<a:solidFill><a:srgbClr val="'+x.slice(1)+'"/></a:solidFill>'
 const esc=t=>t.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 function put(path,kind,xml){files[path]=xml;types.push('<Override PartName="/'+path+'" ContentType="application/vnd.openxmlformats-officedocument.presentationml.'+kind+'+xml"/>')}
 function rel(path,items){files[path]='<Relationships xmlns="'+base+'package/2006/relationships">'+items.map(([k,t],j)=>'<Relationship Id="rId'+(j+1)+'" Type="'+o+'/'+k+'" Target="'+t+'"/>').join('')+'</Relationships>'}
 const tree=body=>'<p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>'+body+'</p:spTree>'
 rel('_rels/.rels',[['officeDocument','ppt/presentation.xml']])
 rel('ppt/_rels/presentation.xml.rels',[['slideMaster','slideMasters/slideMaster1.xml'],...pages.map((_,i)=>['slide','slides/slide'+(i+1)+'.xml'])])
 put('ppt/presentation.xml','presentation.main','<p:presentation '+ns+'><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>'+pages.map((_,j)=>'<p:sldId id="'+(256+j)+'" r:id="rId'+(j+2)+'"/>').join('')+'</p:sldIdLst><p:sldSz cx="6858000" cy="9144000" type="custom"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>')
 rel('ppt/slideMasters/_rels/slideMaster1.xml.rels',[['slideLayout','../slideLayouts/slideLayout1.xml'],['theme','../theme/theme1.xml']])
 rel('ppt/slideLayouts/_rels/slideLayout1.xml.rels',[['slideMaster','../slideMasters/slideMaster1.xml']])
 put('ppt/slideMasters/slideMaster1.xml','slideMaster','<p:sldMaster '+ns+'><p:cSld>'+tree('')+'</p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst></p:sldMaster>')
 put('ppt/slideLayouts/slideLayout1.xml','slideLayout','<p:sldLayout '+ns+' type="blank" preserve="1"><p:cSld name="空白">'+tree('')+'</p:cSld></p:sldLayout>')
 const ph='<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>'
 files['ppt/theme/theme1.xml']='<a:theme '+ns+' name="Studio"><a:themeElements><a:clrScheme name="Ink">'+['dk1','lt1','dk2','lt2','accent1','accent2','accent3','accent4','accent5','accent6','hlink','folHlink'].map((n,i)=>'<a:'+n+'><a:srgbClr val="'+['191919','FFFFFF','262C33','EEEEEE','C33224','205446','FFDD44','0077AA','AA9966','706399','0044BB','772277'][i]+'"/></a:'+n+'>').join('')+'</a:clrScheme><a:fontScheme name="CN">'+['major','minor'].map(n=>'<a:'+n+'Font><a:latin typeface="Arial"/><a:ea typeface="微软雅黑"/><a:cs typeface="Arial"/></a:'+n+'Font>').join('')+'</a:fontScheme><a:fmtScheme name="Basic"><a:fillStyleLst>'+ph.repeat(3)+'</a:fillStyleLst><a:lnStyleLst>'+('<a:ln w="12700">'+ph+'</a:ln>').repeat(3)+'</a:lnStyleLst><a:effectStyleLst>'+'<a:effectStyle><a:effectLst/></a:effectStyle>'.repeat(3)+'</a:effectStyleLst><a:bgFillStyleLst>'+ph.repeat(3)+'</a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>'
 types.push('<Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>')
 pages.forEach(({bg,items},idx)=>{
  const n=idx+1,links=[['slideLayout','../slideLayouts/slideLayout1.xml']]
  const body=items.map(({x,y,w,h,fill,kind,lines,size,bold,src},j)=>{
   const id='<p:cNvPr id="'+(j+2)+'" name="'+kind+' '+(j+1)+'"/>'
   const pos='<a:xfrm><a:off x="'+emu(x)+'" y="'+emu(y)+'"/><a:ext cx="'+emu(w)+'" cy="'+emu(h)+'"/></a:xfrm><a:prstGeom prst="'+(kind==='圈注'?'ellipse':kind==='箭头'?'rightArrow':'rect')+'"><a:avLst/></a:prstGeom>'
   if(src){
    const face=kind.startsWith('肖像·')
    const file=face?'face'+n+'-'+j+'.png':'shot'+n+'.jpg'
    files['ppt/media/'+file]=Uint8Array.from(atob(src.split(',')[1]),s=>s.charCodeAt(0))
    links.push(['image','../media/'+file])
    return '<p:pic><p:nvPicPr>'+id+'<p:cNvPicPr/><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="rId'+links.length+'"/>'+(face?'<a:srcRect t="3000" b="34755"/>':'')+'<a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr>'+pos+'</p:spPr></p:pic>'
   }
   const paint=kind==='圈注'?'<a:noFill/><a:ln w="38100">'+color(fill)+'</a:ln>':(lines?'<a:noFill/>':color(fill))+'<a:ln><a:noFill/></a:ln>'
   const text=lines?'<p:txBody><a:bodyPr wrap="none" lIns="0" tIns="0" rIns="0" bIns="0" anchor="t"><a:noAutofit/></a:bodyPr><a:lstStyle/>'+lines.map(l=>'<a:p><a:pPr><a:lnSpc><a:spcPts val="'+Math.round(size*66)+'"/></a:lnSpc></a:pPr><a:r><a:rPr lang="zh-CN" sz="'+Math.round(size*50)+'" b="'+(bold?1:0)+'">'+color(fill)+'<a:latin typeface="Arial"/><a:ea typeface="微软雅黑"/></a:rPr><a:t>'+esc(l)+'</a:t></a:r></a:p>').join('')+'</p:txBody>':''
   return '<p:sp><p:nvSpPr>'+id+'<p:cNvSpPr'+(lines?' txBox="1"':'')+'/><p:nvPr/></p:nvSpPr><p:spPr>'+pos+paint+'</p:spPr>'+text+'</p:sp>'
  }).join('')
  put('ppt/slides/slide'+n+'.xml','slide','<p:sld '+ns+'><p:cSld><p:bg><p:bgPr>'+color(bg)+'</p:bgPr></p:bg>'+tree(body)+'</p:cSld></p:sld>')
  rel('ppt/slides/_rels/slide'+n+'.xml.rels',links)
 })
 files['[Content_Types].xml']='<Types xmlns="'+base+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpg" ContentType="image/jpeg"/>'+types.join('')+'</Types>'
 return pack(files)
}
