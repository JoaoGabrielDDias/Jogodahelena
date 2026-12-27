(()=>{
const worlds=[
['Aventura','🚀',1,'#81f6ff','#0971ce'],
['Cuidados','🫧',0,'#ffaadd','#ba3c85'],
['Descobertas','🔍',2,'#ffdf7a','#db6322'],
['Imaginação','🎨',5,'#bba1ff','#6239b4']]
const games=[
['Voar','🪽',2],['Correr','👟',4],['Bolhas','🫧',0],['Cadê ele?','🌳',5],
['Banho','🛁',0],['Lanchinho','🍓',2],['Escovar','🪥',1],['Boa noite','🌙',0],
['Memória','🃏',5],['Sombras','👤',2],['Contar','🍎',3],['Formas','🔺',0],
['Desenhar','🖍️',1],['Jardim','🌻',2],['Montar','🧩',4],['Cores','🌈',3]]
const A=$('area'),P=$('park'),D=$('stepDots')
let worldId=0,id=-1,busy=false,goal=0,done=0,instruction='',attempt=0
const timers=new Set()
function later(ms,fn){const key=setTimeout(()=>{timers.delete(key);fn()},ms);timers.add(key)}
function clear(){timers.forEach(clearTimeout);timers.clear();busy=false;A.replaceChildren();D.textContent='';silence()}
function add(parent,tag,cls='',txt=''){const el=document.createElement(tag);el.className=cls;el.textContent=txt;parent.append(el);return el}
function btn(parent,label,icon,fn,cls='pick'){const el=add(parent,'button',cls,icon);el.setAttribute('aria-label',label);el.onclick=()=>{if(!busy)fn(el)};return el}
function art(parent,i=chosen,cls='art'){let el=add(parent,'img',cls);el.src=sprites[i].src;el.alt=names[i];el.draggable=false;return el}
function grid(n,cls=''){let el=add(A,'div','choices '+cls);el.style.setProperty('--cols',n);return el}
function scene(i=chosen){const el=add(A,'div','scene');art(el,i);return el}
function speak(msg,voice=msg){$('story').textContent=msg;instruction=voice;say(voice)}
function sound(){try{ac??=new AudioContext();ac.resume()}catch{}}
function tap(){tone(730);attempt=0}
function progress(){D.textContent='★'.repeat(done)+'☆'.repeat(goal-done)}
function help(correct,hint='Tente aqui, Helena!'){attempt++;correct?.classList.add('tip');say(hint)}
function collect(i){save.games??={};save.games[i]=(save.games[i]||0)+1;let mark=games[i][1];if(!save.seen.includes(mark))save.seen.push(mark);persist()}
window.collectGame=collect
function won(){
clear();collect(id);tone(950);speak('Muito bem, Helena!','Muito bem, Helena! Uma figurinha para o seu álbum!')
const pic=scene();add(pic,'div','prop pop',games[id][1]);add(A,'div','message','⭐  ⭐  ⭐')
btn(A,'De novo','↻ De novo',()=>start(id),'win');btn(A,'Mais brincadeiras','🏝️ Mais brincadeiras',()=>island(worldId),'')
}
function step(next,delay=850){tap();busy=true;done++;progress();later(delay,()=>{busy=false;if(done>=goal)won();else next()})}
function tile(parent,w,data,callback,count){
const [name,icon,index]=data,el=btn(parent,name,'',callback,parent===$('isles')?'isle':'tile')
el.style.setProperty('--a',worlds[w][3]);el.style.setProperty('--b',worlds[w][4]);art(el,index,'');add(el,'i','',icon);add(el,'b','',name);if(count)add(el,'small','',count)
}
function homeTiles(){$('isles').replaceChildren();worlds.forEach((data,w)=>{let count=games.slice(w*4,w*4+4).filter((_,i)=>save.games?.[w*4+i]).length;tile($('isles'),w,data,()=>island(w),count?'★ '+count+'/4':'')})}
function home(){
clear();P.hidden=true;id=-1;if(washing)$('leaveBath').click()
$('snack').hidden=true;$('sound').hidden=false;reset();state('intro');homeTiles()
}
window.returnHome=home
function island(w){
clear();sound();id=-1;worldId=w;P.hidden=false;$('home').hidden=true
P.style.setProperty('--b',worlds[w][4]);$('region').hidden=true;$('zoneName').textContent=worlds[w][0]
let list=games.slice(w*4,w*4+4)
speak('Escolha uma brincadeira!',worlds[w][0]+'. '+list.map(g=>g[0]).join('. '))
let box=add(A,'div','tiles');list.forEach((g,i)=>tile(box,w,g,()=>start(w*4+i),save.games?.[w*4+i]?'★':''))
}
$('house').onclick=home;$('region').onclick=()=>island(worldId);$('speak').onclick=()=>say(instruction,true)
$('listen').onclick=()=>say('Helena, escolha uma ilha. Foguete para aventuras. Bolhas para cuidar. Lupa para descobrir. Tintas para criar!',true)
$('backMenu').onclick=home;$('exitRun').onclick=home
const leave=$('leaveBath').onclick;$('leaveBath').onclick=()=>{leave();homeTiles()}
document.addEventListener('keydown',e=>{if(!P.hidden&&e.key==='Escape'){if(id<0)home();else island(worldId)}})
const oldKey=window.onkeydown;window.onkeydown=e=>{if(P.hidden)oldKey(e)}
function start(i){
clear();id=i;done=0;attempt=0;sound();goal=[0,0,6,3,0,3,6,3,2,3,3,3,1,3,4,3][i]
if([0,1,4].includes(i)){P.hidden=true;$(i===0?'skyPlay':i===1?'roadPlay':'tubPlay').click();return}
$('region').hidden=false;$('zoneName').textContent=games[i][0];progress()
const actions={2:bubbles,3:hide,5:snack,6:teeth,7:sleep,8:memory,9:shadows,10:counting,11:shapes,12:paint,13:garden,14:puzzle,15:colors}
actions[i]()
}
function bubbles(){
speak('Estoure as bolhas!');let pic=scene();let box=grid(3,'bubbles')
for(let i=0;i<6;i++)btn(box,'Bolha '+(i+1),'🫧',el=>{el.disabled=true;el.textContent='✨';pic.firstChild.classList.remove('pop');void pic.offsetWidth;pic.firstChild.classList.add('pop');step(()=>{},155)})
}
function hide(){
A.replaceChildren();const k=Math.floor(Math.random()*3);speak('Cadê o personagem?','Helena, procure atrás das árvores!');art(A,chosen,'art')
let box=grid(3);for(let j=0;j<3;j++)btn(box,'Árvore '+(j+1),'🌳',el=>{el.disabled=true;el.replaceChildren();if(j===k){art(el,chosen,'pop');el.classList.add('found');say('Achou!');step(hide,1250)}else{el.textContent='🐰';help(box.children[k],'Olha, um coelho! Tente outra árvore.')}})
}
function snack(){
const order=shuffle(fruits.slice()).slice(0,3)
function feed(){A.replaceChildren();let target=order[done],other=randomOf(fruits.filter(f=>f!==target))
speak('Vamos comer '+target[1]+'!','Helena, dê '+target[1]+' para o seu amigo.')
let pic=scene(),prop=add(pic,'div','prop',target[0]),box=grid(2),yes
for(let f of shuffle([target,other])){let el=btn(box,f[1],f[0],b=>{if(f!==target)return help(yes,'É '+f[1]+'. Procure '+target[1]+'.')
b.disabled=true;prop.textContent='😋';pic.firstChild.classList.add('pop');say('Hum! '+target[1]+'!');step(feed,1400)});if(f===target)yes=el}
}feed()
}
function teeth(){
speak('Escove cada dentinho!','Passe a escova nos dentinhos. Pode tocar ou arrastar!')
let pic=scene();add(pic,'div','prop','🪥');let box=grid(3)
for(let j=0;j<6;j++){let el=btn(box,'Dentinho '+(j+1),'🦷',()=>{});el.style.background='#ffdb95';el.onclick=()=>{if(el.disabled||busy)return;el.disabled=true;el.style.background='white';el.textContent='✨';done++;progress();tone(520+done*80);if(done===6){busy=true;later(800,won)}}}
box.onpointermove=e=>{if(e.buttons){let el=document.elementFromPoint(e.clientX,e.clientY);if(el?.parentNode===box)el.click()}}
}
function sleep(){
let pic=scene();let prop=add(pic,'div','prop','☀️');let box=grid(3)
let tasks=[['🧸','Dê o ursinho'],['🛏️','Arrume a cama'],['💡','Apague a luz']]
let buttons=tasks.map(([icon,label],i)=>btn(box,label,icon,b=>{if(i!==done)return help(buttons[done],tasks[done][1]);b.disabled=true;prop.textContent=['🧸','🛌','💤'][i]
if(i===2){P.style.setProperty('--b','#101836');say('Boa noite, Helena!')}step(promptTask,i===2?2400:500)}))
function promptTask(){speak(tasks[done][1]+' '+tasks[done][0],tasks[done][1]);buttons[done].classList.add('tip')}promptTask()
}
function memory(){
speak('Encontre os pares!','Toque em duas cartas iguais.');let pair=[chosen,(chosen+1+Math.floor(Math.random()*5))%6],box=grid(2),prev=null
function hideCard(e){e.textContent='⭐';e.className='pick faceDown';e.setAttribute('aria-label','Virar carta')}
let cards=shuffle([...pair,...pair]).map(n=>{let e=btn(box,names[n],'',b=>{if(prev===b)return;b.replaceChildren();art(b,n,'');b.className='pick';b.setAttribute('aria-label',names[n]);if(!prev){prev=b;return}
let a=prev;prev=null;if(a.dataset.i===b.dataset.i){a.disabled=b.disabled=true;a.classList.add('found');b.classList.add('found');say('Um par!');step(()=>{})}else{busy=true;later(1300,()=>{hideCard(a);hideCard(b);busy=false})}});e.dataset.i=String(n);art(e,n,'');return e})
busy=true;later(2300,()=>{cards.forEach(hideCard);busy=false})
}
function shadows(){
let deck=shuffle([0,1,2,3,4,5])
function round(){A.replaceChildren();speak('Quem faz essa sombra?');let target=deck[done],pic=art(A,target);pic.style.filter='brightness(0) opacity(.8)'
let box=grid(2),yes;for(let i of shuffle([target,deck[done+3]])){let b=btn(box,names[i],'',el=>{if(i!==target)return help(yes);pic.style.filter='none';el.classList.add('found');step(round)});art(b,i,'');if(i===target)yes=b}
}round()
}
function counting(){
const nums=shuffle([1,2,3]);function round(){A.replaceChildren();let n=nums[done];speak('Conte os anéis!','Helena, toque em cada anel para contar!');art(A,chosen);let box=grid(n),num=0
for(let i=0;i<n;i++)btn(box,'Anel','⭕',b=>{num++;b.disabled=true;b.classList.add('found');b.textContent=num;tone(520+num*95);say(['Um','Dois','Três'][num-1]);if(num===n)step(round,1400)})}round()
}
function matching(palette){
let deck=shuffle(palette.slice())
function round(){A.replaceChildren();let [icon,word]=deck[done];speak('Ache o igual!','Encontre '+word);let pic=scene();add(pic,'div','prop',icon);let box=grid(2),yes
for(let item of shuffle([deck[done],deck[(done+1)%deck.length]])){let b=btn(box,item[1],item[0],el=>{if(item[0]!==icon)return help(yes,'Procure '+word);el.classList.add('found');say(word+'!');step(round,1200)});if(item[0]===icon)yes=b}
}round()
}
function shapes(){matching([['🔺','o triângulo'],['🟦','o quadrado'],['🟡','o círculo'],['⭐','a estrela']])}
function colors(){matching(sets[1])}
function garden(){
speak('Plante uma sementinha!');let pic=scene();let plant=add(pic,'div','prop','🪴');plant.style.fontSize='10dvh'
const tasks=[['🌰','Plante uma sementinha!'],['💧','Agora regue a plantinha!'],['☀️','Deixe o sol brilhar!']]
let box=grid(3),bs=tasks.map(([symbol,line],i)=>btn(box,line,symbol,b=>{if(i!==done)return help(bs[done],tasks[done][1]);b.disabled=true;plant.textContent=['🌱','🌿',randomOf(['🌻','🌷','🌹'])][i];if(i===2)say('Olha a flor que você fez crescer!');step(()=>speak(tasks[done][1]),i===2?2000:500)}))
}
function puzzle(){
speak('Monte o personagem!','Toque em uma peça para colocar no desenho!')
let board=add(A,'div','board'),box=grid(4),parts=[]
for(let i=0;i<4;i++){let part=add(board,'div','piece hole');parts.push(part)}
for(let i of shuffle([0,1,2,3])){let b=btn(box,'Peça '+(i+1),'',el=>{let part=parts[i];part.classList.remove('hole');part.append(el.firstChild);el.disabled=true;el.textContent='✓';step(()=>{},done===3?1750:230)},'pick piece')
b.style.position='relative';b.style.overflow='hidden';b.style.minWidth='0';b.style.height='10dvh'
let im=art(b,chosen,'');im.style.cssText='position:absolute;width:200%;max-width:none;height:200%;object-fit:contain;left:'+(-100*(i%2))+'%;top:'+(-100*Math.floor(i/2))+'%'}
}
function paint(){
speak('Desenhe com o dedo!','Escolha uma cor e desenhe com o dedo!')
let cv=add(A,'canvas','');cv.width=cv.height=540;let ctx=cv.getContext('2d'),ink='#1c6ffd',pointer=null,drawn=false
function clean(){ctx.fillStyle='#fff';ctx.fillRect(0,0,540,540);const img=sprites[chosen];if(img.naturalWidth){let w=410*img.naturalWidth/img.naturalHeight;ctx.drawImage(img,270-w/2,65,w,410)}drawn=false}
clean()
let palette=add(A,'div','palette')
for(let [color,label] of [['#1c6ffd','azul'],['#fc3766','vermelho'],['#ffcf16','amarelo'],['#00b973','verde'],['#9039cb','roxo'],['#ffffff','branco']]){
let b=btn(palette,label,'',el=>{ink=color;for(let k of palette.children)k.style.outline='';el.style.outline='3px solid gold';say(label)},'');b.style.background=color;if(color===ink)b.style.outline='3px solid gold'}
function draw(e,init){let r=cv.getBoundingClientRect(),u=(e.clientX-r.left)*540/r.width,v=(e.clientY-r.top)*540/r.height;ctx.lineWidth=20;ctx.lineCap='round';ctx.strokeStyle=ink;if(init){ctx.beginPath();ctx.moveTo(u-.1,v)}ctx.lineTo(u,v);ctx.stroke();ctx.beginPath();ctx.moveTo(u,v);drawn=true}
cv.onpointerdown=e=>{pointer=e.pointerId;cv.setPointerCapture(pointer);draw(e,true)}
cv.onpointermove=e=>{if(e.pointerId===pointer)draw(e,false)}
cv.onpointercancel=cv.onpointerup=()=>pointer=null
let row=add(A,'div','row');btn(row,'Limpar','↻',clean,'');btn(row,'Terminei','✔ Pronto',()=>{if(!drawn)return say('Faça um desenho primeiro!');try{localStorage.helenaDrawing=cv.toDataURL('image/webp',.85)}catch{}won()},'win')
}
const album=$('album').onclick
$('album').onclick=()=>{album();try{let url=localStorage.helenaDrawing;if(url?.startsWith('data:image/')){let img=add($('pages'),'img','');img.alt='Última pintura';img.style.width='75%';img.src=url}}catch{}}
homeTiles()
})()
