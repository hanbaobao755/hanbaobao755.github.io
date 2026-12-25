const $=s=>document.querySelector(s),deck=$('#deck'),grid=$('#grid'),hero=$('#hero'),wall=$('#wall'),info=$('#info'),dlg=$('dialog')
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const works=[
['ORBIT','蓝色轨道','#789cff','三道蓝色光线沿着同一条轨迹游走，交叠处浮现一圈明亮的波纹。'],
['NOVA','超新星','#b09aff','四束紫光在暗处汇聚，星芒从交点延伸至画面边缘。'],
['FOLD','折叠空间','#ffaa51','等距排列的橙色方框在透视中相互穿插，勾出一段折叠的走廊。'],
['PULSE','脉冲','#fa67ac','一束粉色光线起伏、分离，再收束为一条细线。'],
['SPECTRUM','光谱','#50fce1','青绿色的圆环依次错开，重叠出深浅不同的光弧。'],
['GRAVITY','引力','#ff8034','倾斜的光带绕过漆黑球体，勾出被遮住的轮廓。']]
let cur=0,detail=0,origin='',start=null,last=0
const mod=i=>(i+6)%6
const hint=$('#hero aside')
let quietUntil=0
function resetPeek(){
 deck.removeAttribute('data-peek')
 hint.textContent='点击上下卡片切换　·　点击中间查看作品'
}
function peek(i){
 const side=mod(i-cur)
 if(![1,5].includes(side)||dlg.open||start!==null||hero.hidden)return
 deck.dataset.peek=side===1?'below':'above'
 hint.textContent='点击切换至「'+works[i][1]+'」'
}
function show(i){
 resetPeek()
 quietUntil=deck.children[0].dataset.pos?performance.now()+650:0
 cur=mod(i)
 Array.from(deck.children).forEach((b,k)=>{
 let a=mod(k-cur+3)-3
 b.dataset.pos=a===0?'main':a===1?'below':a===-1?'above':'away'
 b.setAttribute('aria-label',(a===0?'查看作品 ':'切换至 ')+works[k][1])
 b.setAttribute('aria-hidden',Math.abs(a)>1)
 b.style.cssText='--d:'+a+';--z:'+(a?4:-3)+'deg;--o:'+(Math.abs(a)>1?0:1)+';--s:'+(a?.83:1)+';z-index:'+(5-Math.abs(a))+';pointer-events:'+(Math.abs(a)>1?'none':'auto')
 b.tabIndex=Math.abs(a)>1?-1:0
 })
 $('.right').innerHTML='<strong>0'+(cur+1)+'/06</strong>'+esc(works[cur][1]||works[cur][0])+'<p>'+esc(works[cur][1]?works[cur][0]:'')+'</p>'
}
function openArt(i){origin=location.hash||'#home';location.hash='art-'+i}
works.forEach(([name,cn,color],i)=>{
 let b=document.createElement('button')
 b.innerHTML='<img class="art" style="--edge:'+color+'" src="'+i+'.webp" draggable="false" alt="'+cn+' '+name+'">'
 b.onpointerenter=e=>{if(e.pointerType==='mouse'&&performance.now()>quietUntil)peek(i)}
 b.onpointermove=e=>{if(e.pointerType==='mouse'&&!deck.dataset.peek&&performance.now()>quietUntil)peek(i)}
 b.onpointerleave=()=>{if(deck.dataset.peek===b.dataset.pos)resetPeek()}
 b.onfocus=()=>{if(b.matches(':focus-visible'))peek(i)}
 b.onblur=resetPeek
 b.className='card';b.onclick=()=>{if(performance.now()-last<300)return;i===cur?openArt(i):show(i)};deck.append(b)
})

const groups=[['LIGHT','光影',[0,1]],['FORM','构成',[2]],['MOTION','动态',[3,4]],['SPACE','空间',[5]]]
const folders=groups.map(([en,cn,ids],k)=>{
 const front=document.createElement('button'), stack=document.createElement('div')
 front.className='folder f'+k
 front.innerHTML='<span>0'+(k+1)+' '+en+'</span><small>'+cn+'</small>'
 stack.className='pocket f'+k
 stack.id='pocket'+k
 front.setAttribute('aria-controls',stack.id)
 for(let j=0;j<2;j++){
  const slot=k*2+j,b=document.createElement('div')
  b.className='print'
  b.style.setProperty('--angle',j?'8deg':'-9deg')
  b.innerHTML='<button class="viewPrint"><strong>'+(j?'视频':'图文')+'</strong><span></span><div class="cover"></div><em>赵思涵</em></button>'
  b.firstElementChild.onclick=()=>location.hash='album-'+slot
  stack.append(b)
 }
 front.onpointerenter=e=>{if(e.pointerType==='mouse')selectFolder(k)}
 front.onclick=e=>selectFolder(e.pointerType==="touch"&&front.dataset.wasOpen==="true"?-1:k)
 front.onpointerdown=()=>front.dataset.wasOpen=front.getAttribute("aria-expanded")
 front.onfocus=()=>selectFolder(k)
 grid.append(front,stack)
 return {front,stack}
})
function selectFolder(index){
 folders.forEach(({front,stack},k)=>{
  front.setAttribute('aria-expanded',index===k)
  stack.inert=index!==k
  stack.classList.toggle('raised',index===k)
 })
}
grid.onclick=e=>{if(e.target===grid)selectFolder(-1)}
selectFolder(0)
function back(){if(origin)history.back();else location.replace('#works')}
function route(){
 resetPeek()
 let page=location.hash.slice(1)||'home'
 if(/^art-[0-5]$/.test(page)){
 detail=+page.at(-1);let [name,cn,color,desc]=works[detail]
 renderDetail(detail);dlg.style.setProperty('--edge',color)
 $('.caption').innerHTML=[cn,name].filter(Boolean).map(esc).join('　/　')+'<p>'+esc(desc)+'</p>'
 if(!dlg.open)dlg.showModal()
 return
 }
 origin='';dlg.close();dlg.querySelector('video')?.remove();dlg.querySelector('img').style.display=''
 const album=/^album-[0-7]$/.test(page)?Number(page.at(-1)):-1
 if(album>=0)page='works'
 if(page==='folders')page='works'
 if(!['works','about','contact'].includes(page))page='home'
 document.body.className=page;$('#collection').replaceChildren();$('#collection').hidden=album<0
 hero.hidden=page!=='home';wall.hidden=page!=='works';info.hidden=!hero.hidden||!wall.hidden
 document.querySelectorAll('nav a').forEach(a=>{
 let active=album>=0&&a.hash==='#works'||a.hash===(location.hash||'#home')||location.hash==='#folders'&&a.hash==='#works'
 a.classList.toggle('on',active)
 active?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')
 })
 if(!info.hidden) info.innerHTML=page==='about'?'<b class="infoTag">ABOUT　/　关于我</b><h2>formlab</h2><p>这是一组关于光的数字艺术实验。六件示例作品从圆环、线条和几何切面出发，探索光在黑色空间中的形态。</p><a href="#works">浏览全部作品</a>':'<b class="infoTag">CONTACT　/　联系我</b><h2>LET’S TALK</h2><p>作品集预览版 · 暂未公开联系方式</p><a href="#works">返回作品墙</a>'
 if(!info.hidden && window.applyInfo)window.applyInfo(page)
 if(album>=0){wall.hidden=true;selectFolder(Math.floor(album/2));renderAlbum(album)}
 if(!wall.hidden||!info.hidden||album>=0)scrollTo(0,0)
}
$('.close').onclick=back;dlg.oncancel=e=>{e.preventDefault();back()};dlg.onclick=e=>{if(e.target===dlg)back()}
$('.next').onclick=()=>location.replace('#art-'+mod(detail+1))
window.onhashchange=route;show(0)
let wheelTime=-1000
hero.onwheel=e=>{if(dlg.open||Math.abs(e.deltaY)<7||performance.now()-wheelTime<630)return;wheelTime=performance.now();show(cur+Math.sign(e.deltaY))}
deck.onpointerdown=e=>{start=e.clientY;e.target.setPointerCapture(e.pointerId)}
deck.onpointerup=e=>{if(start!=null&&Math.abs(start-e.clientY)>28){last=performance.now();show(cur+Math.sign(start-e.clientY))}start=null}
deck.onpointercancel=()=>start=null
window.onkeydown=e=>{if(!hero.hidden&&!dlg.open&&['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();show(cur+(e.key==='ArrowUp'?-1:1))}}
const cvs=$('canvas'),ctx=cvs.getContext('2d');cvs.width=1000;cvs.height=310
function wave(t){
 ctx.clearRect(0,0,1000,310);ctx.globalCompositeOperation='lighter'
 for(let j=0;j<3;j++){
 ctx.beginPath()
 for(let x=0;x<=1000;x+=4)ctx.lineTo(x,155+24*Math.sin(x*.011+t*.00074+j*1.8)+13*Math.sin(x*.017-t*.0008))
 const grad=ctx.createLinearGradient(0,0,1000,0)
 for(let k=0;k<=8;k++)grad.addColorStop(k/8,['#ff0079','#6c48ff','#ff1398','#315aff'][(k+j)%4])
 ctx.strokeStyle=grad
 for(let [width,blur,alpha] of [[78,27,.48],[25,12,.78],[7,5,.93]]){
 ctx.globalAlpha=alpha;ctx.filter='blur('+blur+'px)';ctx.lineWidth=width;ctx.stroke()
 }
 }
}
wave(0);if(!matchMedia('(prefers-reduced-motion: reduce)').matches)setInterval(()=>{if(!document.hidden&&!dlg.open&&wall.hidden)wave(performance.now())},60)



const pending=new Map()
const kind=n=>n%2?'视频':'图文'
function albumName(n,d){const k=n>>1;return (d['label'+k]||d['folder'+k]||'文件夹 '+(k+1))+' · '+kind(n)}
function node(tag,text,cls){
 const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e
}
function action(text,fn,cls='pill'){const b=node('button',text,cls);b.type='button';b.onclick=fn;return b}
function entries(n,data){
 const old=groups[n>>1][2].filter(i=>!data['omit'+i]&&Number(data['media'+i]?.type?.startsWith('video/')||false)===n%2)
 return [...(data['album'+n]||[]),...old.map(i=>({slot:i,title:data['cn'+i]||data['en'+i],desc:data['desc'+i],asset:data['media'+i]||{src:i+'.webp',type:'image/webp'}}))]
}
function previewAsset(item,full=false){
 const el=media(0,full,item.asset)
 if(el.tagName==='IMG'){el.alt=item.title;el.loading='lazy'}
 else if(!full)el.src=item.asset.src+'#t=0.1'
 return el
}
function updateCovers(){
 folders.forEach(({stack},k)=>Array.from(stack.children).forEach((b,j)=>{
  const n=k*2+j,items=entries(n,saved)
  b.querySelector('span').textContent=items.length+' 件'
  const cover=b.querySelector('.cover')
  cover.replaceChildren(items.length?previewAsset(items[0]):node('div',j?'▶':'＋','emptyIcon'))
  if(j&&items.length)cover.append(node('div','▶','playMark'))
 }))
}
function renderAlbum(n){
 const host=$('#collection')
 const backLink=node('a','全部作品');backLink.href='#works'
 const other=node('a',kind(n^1)+'合集');other.href='#album-'+(n^1)
 const bar=node('div',null,'albumBar')
 bar.append(backLink,other)
 host.append(bar,node('h2',albumName(n,saved)))
 const items=entries(n,saved),grid=node('div',null,'albumGrid')
 host.append(grid)
 if(!items.length){
  const empty=node('div',null,'emptyAlbum')
  empty.append(node('p','暂无'+kind(n)+'作品'))
  host.append(empty)
 }
 for(const item of items){
  const article=node('article'),el=previewAsset(item,true)
  if(el.tagName==='IMG'){
   const b=action('',()=>zoomImage(item),'zoom');b.append(el);article.append(b)
  }else{el.preload='metadata';article.append(el)}
  article.append(node('h3',item.title),node('p',item.desc))
  grid.append(article)
 }
}
function zoomImage(item){
 const light=node('dialog',null,'lightbox')
 const close=()=>light.close()
 light.append(previewAsset(item),action('×',close,'close'));document.body.append(light)
 light.onclose=()=>light.remove();light.onclick=close;light.showModal()
}
function resumePage(){
 info.replaceChildren()
 const intro=node('div',null,'bio'),body=node('div',null,'cv')
 intro.append(node('b','RESUME　 /　 个人简历','infoTag'),node('h2',saved.aboutTitle||saved.brand),node('h3',saved.role),node('p',saved.about))
 if(saved.resume){
  const a=node('a','下载简历 PDF');a.href=saved.resume.src;a.download=saved.resume.name;intro.append(a)
 }
 for(const [key,title] of pages[1].slice(4)){
  if(!saved[key]?.trim())continue
  body.append(node('h3',title),node('p',saved[key]))
 }
 if(!body.children.length){body.classList.add('emptyCV');
 }
 const a=node('a','浏览全部作品');a.href='#works';body.append(a)
 info.append(intro,body)
}

const saved={"brand": "赵思涵", "headline": "TIKTOK\n个人作品\n简历", "tag": "SELECTED　/　TIKTOK", "sub": "家纺 /　玩具 /　大型储能设备", "aboutTitle": "赵思涵", "about": "个人tk作品", "contactTitle": "LET’S TALK", "contact": "作品集预览版 · 暂未公开联系方式", "folder0": "home textiles", "label0": "家纺", "folder1": "TOY", "label1": "玩具", "folder2": "Large-scale energy storage equipment", "label2": "大型储能设备", "folder3": "AI", "label3": "AI制作", "en0": "linen", "cn0": "家纺——亚麻", "desc0": "前面使用ai火柴人动画，后面接实拍", "en1": "BAMBOO SHEETS", "cn1": "家纺-混竹", "desc1": "用pov形式文字痛点", "en2": "FOLD", "cn2": "折叠空间", "desc2": "等距排列的橙色方框在透视中相互穿插，勾出一段折叠的走廊。", "en3": "PULSE", "cn3": "脉冲", "desc3": "一束粉色光线起伏、分离，再收束为一条细线。", "en4": "SPECTRUM", "cn4": "光谱", "desc4": "青绿色的圆环依次错开，重叠出深浅不同的光弧。", "en5": "GRAVITY", "cn5": "引力", "desc5": "倾斜的光带绕过漆黑球体，勾出被遮住的轮廓。", "role": "", "experience": "", "projects": "", "education": "", "skills": "", "album0": [], "album1": [], "album2": [], "album3": [], "album4": [], "album5": [], "album6": [{"title": "01-breaking-news", "desc": "", "asset": {"src": "2.png", "type": "image/png"}}, {"title": "01-breaking-news", "desc": "", "asset": {"src": "3.png", "type": "image/png"}}], "album7": [{"title": "1120已发布", "desc": "复刻自营视频 ", "asset": {"src": "4.mp4", "type": "video/mp4"}}, {"title": "GEYOTO-pink-full-heygen-resync", "desc": "复刻达人口播 换脸换场景", "asset": {"src": "5.mp4", "type": "video/mp4"}}], "media0": {"src": "0.mp4", "type": "video/mp4"}, "media1": {"src": "1.mp4", "type": "video/mp4"}};
const pages=[[],[0,0,0,0,["experience","工作经历"],["projects","项目经历"],["education","教育背景"],["skills","专业技能"]]];
function media(i,full=false,src=saved['media'+i]){
 const video=src?.type?.startsWith('video/'),el=document.createElement(video?'video':'img')
 if(video){el.playsInline=true;el.controls=full;el.muted=!full;el.preload='metadata'}
 else el.alt=works[i][1]
 el.src=src?.src||i+'.webp'
 el.draggable=false
 return el
}
function renderDetail(i){
 dlg.querySelector('video')?.remove()
 const img=dlg.querySelector('img'),el=media(i,true)
 if(el.tagName==='VIDEO'){img.style.display='none';img.after(el)}
 else{img.style.display='';img.replaceWith(el)}
}
window.applyInfo=function(page){
 if(page==='about')return resumePage()
 $('#info h2').textContent=saved[page+'Title']
 $('#info p').textContent=saved[page]
}
function apply(){
 $('.logo').textContent=saved.brand;$('.left h1').textContent=saved.headline;$('.left b').textContent=saved.tag;$('.left p').textContent=saved.sub
 document.title=saved.brand+' · 作品集'
 folders.forEach(({front},i)=>{const cn=saved['label'+i].trim(),en=saved['folder'+i].trim()
  front.firstChild.textContent='0'+(i+1)+' '+(cn||en)
  front.lastChild.textContent=cn?en:''
  front.title=[cn,en].filter(Boolean).join(' / ')
  front.classList.toggle('long',(cn||en).length>6)})
 works.forEach((w,i)=>{
  w[0]=saved['en'+i];w[1]=saved['cn'+i];w[3]=saved['desc'+i]
  const card=deck.children[i]
  const artwork=media(i);artwork.className='art';artwork.style.setProperty('--edge',w[2]);card.firstChild.replaceWith(artwork)

 })
 updateCovers()
 show(cur);route()
}

apply()
