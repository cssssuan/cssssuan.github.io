'use strict'
const one=(s,root=document)=>root.querySelector(s)
const all=(s,root=document)=>Array.from(root.querySelectorAll(s))
if(location.protocol==='file:')document.documentElement.classList.add('local')
const lang=new URLSearchParams(location.search).get('lang')
const select=one('select')
if(lang==='en'||lang==='fr'){
 document.documentElement.lang=select.value=lang
 for(const node of all('[data-en]'))node.textContent=node.dataset[lang]
 for(const a of all('[data-route]')){
  const u=new URL(a.href);u.searchParams.set('lang',lang);a.href=u.href
 }
}
select.onchange=()=>{
 const u=new URL(location.href);u.searchParams.set('lang',select.value)
 const current=one('nav [aria-current]');if(current)u.hash=current.hash
 location.assign(u)
}
const labels={ko:['이전 사진','다음 사진','확대 또는 축소'],en:['Previous image','Next image','Zoom in or out'],fr:['Image précédente','Image suivante','Agrandir ou réduire']}
const words=labels[document.documentElement.lang]||labels.ko
for(const [i,selector] of ['.back,.prev','.forward,.next','.zoom'].entries())
 for(const button of all(selector))button.setAttribute('aria-label',words[i])
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const motion=()=>reduced.matches?'instant':'smooth'
const nav=all('nav a'),meter=one('#meter')
let pending=false,active
function update(){
 pending=false
 meter.style.transform='scaleX('+Math.min(1,Math.max(0,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)))+')'
 const link=nav.filter(a=>one(a.hash).getBoundingClientRect().top<=Math.max(122,innerHeight*.44)).pop()
 if(link===active)return
 active?.removeAttribute('aria-current');active=link
 if(link){
  link.setAttribute('aria-current','location')
  const menu=link.parentElement
  if(link.offsetLeft<menu.scrollLeft||link.offsetLeft+link.offsetWidth>menu.scrollLeft+menu.clientWidth)
   menu.scrollTo({left:link.offsetLeft+(link.offsetWidth-menu.clientWidth)/2,behavior:motion()})
 }
}
function schedule(){if(!pending){pending=true;requestAnimationFrame(update)}}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);update()
if('IntersectionObserver' in window&&!reduced.matches){
 const io=new IntersectionObserver(items=>items.forEach(({target,isIntersecting})=>{
  if(!isIntersecting)return
  io.unobserve(target)
  if(!reduced.matches)target.animate?.([{opacity:.4,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:480,easing:'ease-out'})
 }),{threshold:.08})
 all('section .copy').forEach(el=>io.observe(el))
}
const dialog=one('dialog'),canvas=one('.canvas'),image=one('img',canvas),zoom=one('.zoom')
const slides=all('.slide')
let focusSlide,pan,region=null
function magnify(on,fx=.5,fy=.5){
 canvas.classList.toggle('large',on);zoom.textContent=on?'−':'＋'
 // The object-fit padding belongs to the viewport, not to the photo.
 if(image.style){
  image.style.width=''
  image.style.margin=''
  if(on&&region){
   const width=Math.min(canvas.clientWidth*.94/region.width,canvas.clientHeight*.94*.674/region.width)
   image.style.width=width+'px'
   image.style.margin=(canvas.clientHeight/2)+'px '+(canvas.clientWidth/2)+'px'
   canvas.scrollLeft=width*region.x
   canvas.scrollTop=width*1131/1600*region.y
   return
  }
 }
 canvas.scrollLeft=on?canvas.scrollWidth*fx-canvas.clientWidth/2:0
 canvas.scrollTop=on?canvas.scrollHeight*fy-canvas.clientHeight/2:0
}
function openSheet(button){
 focusSlide=button
 image.src=one('img',button).src
 image.alt=one('.label',button).textContent
 one('output',dialog).textContent=(slides.indexOf(button)+1)+' / '+slides.length
 if(!dialog.open)dialog.showModal()
 const closeup=button.classList.contains('detail')
 const style=one('img',button).style.transform
 const xy=style.match(/[\d.]+/g)||['50','50']
 region=closeup?{x:+xy[0]/100,y:+xy[1]/100,width:100/parseFloat(one('img',button).style.width||'400')}:null
 const position=()=>{if(focusSlide===button)magnify(closeup,closeup?+xy[0]/100:.5,closeup?+xy[1]/100:.5)}
 image.onload=position
 if(image.complete)position()
 if(!reduced.matches)image.animate?.([{opacity:.55,transform:'scale(.97)'},{opacity:1,transform:'none'}],{duration:240})
}
function change(step){
 const next=slides[(slides.indexOf(focusSlide)+step+slides.length)%slides.length]
 openSheet(next)
}
one('.prev').onclick=()=>change(-1)
one('.next').onclick=()=>change(1)
one('.close').onclick=()=>dialog.close()
addEventListener('resize',()=>{
 if(dialog.open&&region&&canvas.classList.contains('large'))magnify(true)
})
zoom.onclick=()=>magnify(!canvas.classList.contains('large'))
dialog.onkeydown=e=>{
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();change(e.key==='ArrowRight'?1:-1)}
}
canvas.onpointerdown=e=>{
 if(e.button!==0||!e.isPrimary)return
 pan={x:e.clientX,y:e.clientY,left:canvas.scrollLeft,top:canvas.scrollTop,large:canvas.classList.contains('large')}
 if(e.pointerType==='mouse')canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove=e=>{
 if(!pan||!pan.large||e.pointerType!=='mouse')return
 canvas.scrollLeft=pan.left+pan.x-e.clientX;canvas.scrollTop=pan.top+pan.y-e.clientY
}
canvas.onpointercancel=()=>pan=null
canvas.onpointerup=e=>{
 if(!pan)return
 const dx=e.clientX-pan.x,dy=e.clientY-pan.y,large=pan.large
 pan=null
 if(!large&&Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy))change(dx<0?1:-1)
 else if(Math.hypot(dx,dy)<6){
  const b=image.getBoundingClientRect()
  const scale=Math.min(b.width/1600,b.height/1131)
  magnify(!large,.5+(e.clientX-b.left-b.width/2)/(1600*scale),.5+(e.clientY-b.top-b.height/2)/(1131*scale))
 }
}
for(const folio of all('.folio')){
 const track=one('.track',folio),buttons=all('.slide',track),output=one('output',folio)
 let index=0,drag,suppress=false
 function label(){
  output.textContent=(buttons.length>1?(index+1)+' / '+buttons.length+'　':'')+one('.label',buttons[index]).textContent
 }
 function go(n,instant=false){
  index=(n+buttons.length)%buttons.length
  track.scrollTo({left:track.clientWidth*index,behavior:instant?'instant':motion()});label()
 }
 label()
 buttons.forEach((button,k)=>{
  button.onclick=()=>{if(!suppress)openSheet(button)}
  button.onfocus=()=>{if(!drag&&index!==k)go(k,true)}
 })
 if(buttons.length<2)continue
 one('.back',folio).onclick=()=>go(index-1)
 one('.forward',folio).onclick=()=>go(index+1)
 track.onkeydown=e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();go(index+(e.key==='ArrowRight'?1:-1));buttons[index].focus({preventScroll:true})
  }
 }
 track.onscroll=()=>{if(!drag){index=Math.max(0,Math.min(buttons.length-1,Math.round(track.scrollLeft/Math.max(1,track.clientWidth))));label()}}
 track.onpointerdown=e=>{
  if(e.pointerType!=='mouse'||e.button!==0)return
  drag={x:e.clientX,left:track.scrollLeft,start:index};suppress=false
 }
 track.onpointermove=e=>{
  if(!drag||e.pointerType!=='mouse'||!e.buttons)return
  const dx=e.clientX-drag.x
  if(Math.abs(dx)>6&&!suppress){
   suppress=true;track.setPointerCapture(e.pointerId);track.classList.add('dragging')
  }
  if(suppress)track.scrollLeft=drag.left-dx
 }
 function finish(e){
  if(!drag)return
  const {x,start}=drag;drag=null;track.classList.remove('dragging')
  if(!suppress)return
  const dx=e.clientX-x
  go(Math.abs(dx)>36?start+(dx<0?1:-1):start)
  setTimeout(()=>suppress=false,0)
 }
 track.onpointerup=track.onpointercancel=finish
 track.onpointerleave=e=>{if(!suppress)drag=null}
 addEventListener('resize',()=>go(index,true))
}
