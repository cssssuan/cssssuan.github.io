const projects=[
['March of Warriors','졸업 컬렉션',[27,28,29,30,32,33,34,36,37,38,40,41,42,25,26],204,-7,-10],
['Rococo','패션 아트',[4],330,-82,-34],
['Draping','입체 재단',[6,7],320,-110,-55],
['Construction','의복 제작',[8,9],310,-105,-53],
['Line drawings','패션 도식화',[11,12],158,-28,-21],
['Identity','브랜딩과 웹 디자인',[14,16,18,19,21],210,-1,-28]]
const get=id=>document.getElementById(id),viewer=get('viewer'),photo=id=>'images/suan'+id+'.jpg'
const looks=[
[27,29,278,-87,-8,'#47698a','Steel blue','철릭의 허리선에서 출발해 푸른 원단 위로 긴 레이스를 겹쳤습니다.'],
[32,33,262,-27,-11,'#426961','Pale jade','얇은 겉감 너머로 안쪽 실루엣이 드러납니다. 옷과 모자의 넓은 선을 나란히 놓았습니다.'],
[36,37,263,-26,-10,'#535965','Graphite','허리에서 갈라지는 겹과 짧은 상의를 조합해 철릭의 비례를 바꿨습니다.'],
[40,41,263,-26,-10,'#242328','Ink black','쇄자갑의 고리를 와이어 니팅으로 풀어냈습니다. 검은 원단 위로 금속의 결이 보입니다.']]
const reduce=matchMedia('(prefers-reduced-motion: reduce)'), track=get('runway'),frame=get('portrait'),fabric=get('fabric')
let index=-1,queued=false
looks.forEach(([id,d,w,x,y],i)=>{
 let img=i?new Image():frame.firstElementChild
 img.style.cssText='--w:'+w+'%;--x:'+x+'%;--y:'+y+'%'
 if(i){img.alt='March of Warriors 착장 '+(i+1);img.src=photo(id);frame.append(img)}
 const btn=document.createElement('button');btn.textContent='0'+(i+1);btn.setAttribute('aria-label',(i+1)+'번 착장');btn.onclick=()=>go(i);get('steps').append(btn)
})
function display(i){
 if(index===i)return
 index=i
 let [id,d,w,x,y,color,name,note]=looks[i]
 document.documentElement.style.setProperty('--accent',color)
 get('tone').textContent=name.toUpperCase();get('caption').textContent=note
 fabric.innerHTML='<img alt="'+name+' 소재 확대" src="'+photo(d)+'">'
 ;[...get('steps').children].forEach((b,k)=>b.setAttribute('aria-current',String(k===i)))
 if(!reduce.matches&&fabric.animate)fabric.animate([{opacity:.2,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:360})
}
function paint(p){
 let i=Math.round(p);display(i)
 ;[...frame.children].forEach((el,k)=>{
 if(!k)return
 let fraction=Math.min(1,Math.max(0,(p-k+.76)/.52))
 el.style.clipPath='inset('+(100-100*fraction)+'% 0 0)'
 })
}
function measure(){
 queued=false
 const box=track.getBoundingClientRect(),stage=track.firstElementChild
 const range=box.height-stage.offsetHeight
 if(reduce.matches||range<1)paint(Math.max(0,index))
 else paint(3*Math.max(0,Math.min(1,(get('progress').parentNode.offsetHeight-box.top)/range)))
 get('progress').style.transform='scaleX('+Math.max(0,Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)))+')'
}
function go(i){
 i=(i+4)%4
 if(reduce.matches){paint(i);return}
 scrollTo({top:track.offsetTop-get('progress').parentNode.offsetHeight+(track.offsetHeight-track.firstElementChild.offsetHeight)*i/3,behavior:'smooth'})
}
get('prev').onclick=()=>go(index-1);get('next').onclick=()=>go(index+1)
frame.onclick=()=>show(0,projects[0][2].indexOf(looks[index][0]))
fabric.onclick=()=>show(0,projects[0][2].indexOf(looks[index][1]))
function schedule(){if(!queued){queued=true;requestAnimationFrame(measure)}}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);reduce.addEventListener('change',schedule);measure()
projects.forEach(([name,ko,ids,w,x,y],i)=>get('gallery').insertAdjacentHTML('beforeend',`<button onclick="show(${i})"><span class=crop style="--w:${w}%;--x:${x}%;--y:${y}%"><img loading="lazy" alt="" src="${photo(ids[0])}"></span><small>0${i+1} / ${ko}　↗</small><h3>${name}</h3></button>`))
let group,pos
function show(i,start=0){group=projects[i];pos=start;move(0);viewer.showModal()}
function move(n){let a=group[2];pos=(pos+n+a.length)%a.length;get('slide').src=photo(a[pos]);get('slide').alt=group[1]+' '+(pos+1);get('title').textContent=group[0];get('count').textContent=(pos+1)+' / '+a.length;viewer.querySelectorAll('.bar:last-child button').forEach(b=>b.hidden=a.length===1)}
viewer.onkeydown=e=>{if(e.key==='ArrowLeft')move(-1);if(e.key==='ArrowRight')move(1)}
let startX=0
viewer.ontouchstart=e=>startX=e.touches[0].clientX
viewer.ontouchend=e=>{let dx=e.changedTouches[0].clientX-startX;if(Math.abs(dx)>65)move(dx<0?1:-1)}
viewer.onclick=e=>{if(e.target===viewer){const r=viewer.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)viewer.close()}}
if('IntersectionObserver' in window&&!reduce.matches){
 const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('waiting');io.unobserve(e.target)}}),{threshold:.06})
 document.querySelectorAll('#gallery button,.metric').forEach(el=>{el.classList.add('waiting');io.observe(el)})
}
const switches=document.querySelectorAll('.periods button'),bars=document.querySelector('.chart')
function compare(mode){
 switches.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===mode)))
 const rates=mode?[null,74,25.2]:[0,74,117.9]
 rates.forEach((value,i)=>{
 let bar=bars.children[i]||bars.appendChild(document.createElement('div'))
 bar.style.height=(value||0)/1.25+'%'
 bar.innerHTML='<span>'+(value===null?'자료 없음':value===0?'기준':'+'+value.toFixed(1)+'%')+'</span><em>'+(i+3)+'월</em>'
 })
}
switches.forEach((b,i)=>b.onclick=()=>compare(i));compare(0)

get('prizes').innerHTML=["2022 GTQ 포토샵 1급","2021 제2회 한국섬유패션디자인 콘테스트 패션 부문 특선","2021 제2회 한국섬유패션디자인 콘테스트 텍스타일 부문 특선","2019 제5회 서울국제일러스트레이션 공모전 특선 〈개화기〉","2018 제4회 서울국제일러스트레이션 공모전 입선","2017 제15회 서울미술대상전 입선"].map(s=>'<div class=row><span>'+s.slice(0,4)+'</span><div>'+s.slice(5)+'</div></div>').join('')