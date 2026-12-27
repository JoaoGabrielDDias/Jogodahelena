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
['Desenhar','🖍️',1],['Jardim','🌻',2],['Montar','🧩',4],['Cores','🌈',3],['Carrinho','🏎️',1],['Pescaria','🎣',2],['Cozinha','🍕',0],['Roupas','👒',2],['Hospital','🩹',0],['Piano','🎹',5],['Futebol','⚽',4],['Balões','🎈',3],['Decorar','🏠',1],['Borboletas','🦋',2]]
const A=$('area'),P=$('park'),D=$('stepDots')
let worldId=0,id=-1,busy=false,goal=0,done=0,instruction='',attempt=0
let room=-1,fromHouse=false,raf=0,dispose=null
const rooms=[['Quarto','🛏️',[7,19,24,8]],['Banheiro','🛁',[4,6,20,2]],['Cozinha','🍕',[18,5,10,15]],['Brinquedos','🧸',[16,21,23,12]],['Quintal','🌻',[17,22,25,13]]]
const timers=new Set()
function later(ms,fn){const key=setTimeout(()=>{timers.delete(key);fn()},ms);timers.add(key)}
function clear(){cancelAnimationFrame(raf);dispose?.();dispose=null;A.className='';timers.forEach(clearTimeout);timers.clear();busy=false;A.replaceChildren();D.textContent='';silence()}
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
btn(A,'De novo','↻ De novo',()=>start(id),'win');btn(A,'Mais brincadeiras','🏝️ Mais brincadeiras',backToGames,'')
}
function step(next,delay=850){tap();busy=true;done++;progress();later(delay,()=>{busy=false;if(done>=goal)won();else next()})}
function tile(parent,w,data,callback,count){
const [name,icon,index]=data,el=btn(parent,name,'',callback,parent===$('isles')?'isle':'tile')
el.style.setProperty('--a',worlds[w][3]);el.style.setProperty('--b',worlds[w][4]);art(el,index,'');add(el,'i','',icon);add(el,'b','',name);if(count)add(el,'small','',count)
}
function homeTiles(){$('isles').replaceChildren();worlds.forEach((data,w)=>{let count=games.slice(w*4,w*4+4).filter((_,i)=>save.games?.[w*4+i]).length;tile($('isles'),w,data,()=>island(w),count?'★ '+count+'/4':'')})}
function home(){fromHouse=false;
clear();P.hidden=true;id=-1;if(washing)$('leaveBath').click()
$('snack').hidden=true;$('sound').hidden=false;reset();state('intro');homeTiles()
}
window.returnHome=home
function island(w){fromHouse=false;
clear();sound();id=-1;worldId=w;P.hidden=false;$('home').hidden=true
P.style.setProperty('--b',worlds[w][4]);$('region').hidden=true;$('zoneName').textContent=worlds[w][0]
let list=games.slice(w*4,w*4+4)
speak('Escolha uma brincadeira!',worlds[w][0]+'. '+list.map(g=>g[0]).join('. '))
let box=add(A,'div','tiles');list.forEach((g,i)=>tile(box,w,g,()=>start(w*4+i),save.games?.[w*4+i]?'★':''))
}
$('house').onclick=home;$('region').onclick=backToGames;$('speak').onclick=()=>say(instruction,true)
$('listen').onclick=()=>say('Helena, toque na casinha para explorar ou escolha uma ilha. Foguete para aventuras. Bolhas para cuidar. Lupa para descobrir. Tintas para criar!',true)
$('backMenu').onclick=home;$('exitRun').onclick=home
const leave=$('leaveBath').onclick;$('leaveBath').onclick=()=>{leave();homeTiles()}
document.addEventListener('keydown',e=>{if(!P.hidden&&e.key==='Escape'){if(id<0)home();else backToGames()}})
const oldKey=window.onkeydown;window.onkeydown=e=>{if(P.hidden)oldKey(e)}
function start(i){P.style.setProperty("--b",worlds[worldId][4]);
clear();id=i;done=0;attempt=0;sound();goal=[0,0,6,3,0,3,6,3,2,3,3,3,1,3,4,3][i]
if([0,1,4].includes(i)){P.hidden=true;$(i===0?'skyPlay':i===1?'roadPlay':'tubPlay').click();return}
$('region').hidden=false;$('zoneName').textContent=games[i][0];progress()
if([2,5,6,7,13].includes(i)||i>=16){playScene(i);return}
const actions={3:hide,8:memory,9:shadows,10:counting,11:shapes,12:paint,14:puzzle,15:colors}
actions[i]()
}
function hide(){
A.replaceChildren();const k=Math.floor(Math.random()*3);speak('Cadê o personagem?','Helena, procure atrás das árvores!');art(A,chosen,'art')
let box=grid(3);for(let j=0;j<3;j++)btn(box,'Árvore '+(j+1),'🌳',el=>{el.disabled=true;el.replaceChildren();if(j===k){art(el,chosen,'pop');el.classList.add('found');say('Achou!');step(hide,1250)}else{el.textContent='🐰';help(box.children[k],'Olha, um coelho! Tente outra árvore.')}})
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
function puzzle(){
speak('Monte o personagem!','Arraste uma peça para o desenho ou toque nela!')
let board=add(A,'div','board'),box=grid(4),parts=[]
for(let i=0;i<4;i++){let part=add(board,'div','piece hole');parts.push(part)}
for(let i of shuffle([0,1,2,3])){let b=btn(box,'Peça '+(i+1),'',el=>{let part=parts[i];part.classList.remove('hole');part.append(el.firstChild);el.disabled=true;el.textContent='✓';step(()=>{},done===3?1750:230)},'pick piece')
b.style.position='relative';b.style.overflow='hidden';b.style.minWidth='0';b.style.height='10dvh'
dragTo(b,parts[i],()=>b.click())
let im=art(b,chosen,'');im.style.cssText='position:absolute;width:200%;max-width:none;height:200%;object-fit:contain;left:'+(-100*(i%2))+'%;top:'+(-100*Math.floor(i/2))+'%'}
}
function paint(){A.className='painting';
speak('Desenhe com o dedo!','Escolha uma cor e desenhe com o dedo!')
let brush='pen',cv=add(A,'canvas','');cv.width=cv.height=540;let ctx=cv.getContext('2d'),ink='#1c6ffd',pointer=null,drawn=false
function clean(){ctx.fillStyle='#fff';ctx.fillRect(0,0,540,540);const img=sprites[chosen];if(img.naturalWidth){let w=410*img.naturalWidth/img.naturalHeight;ctx.drawImage(img,270-w/2,65,w,410)}drawn=false}
clean()
let original=document.createElement('canvas');original.width=original.height=540;original.getContext('2d').drawImage(cv,0,0)
let palette=add(A,'div','palette')
for(let [color,label] of [['#1c6ffd','azul'],['#fc3766','vermelho'],['#ffcf16','amarelo'],['#00b973','verde'],['#9039cb','roxo'],['#ffffff','branco']]){
let b=btn(palette,label,'',el=>{ink=color;if(brush==='erase')brush='pen';for(let k of palette.children)k.style.outline='';el.style.outline='3px solid gold';say(label)},'');b.style.background=color;if(color===ink)b.style.outline='3px solid gold'}
function draw(e,init){let r=cv.getBoundingClientRect(),u=(e.clientX-r.left)*540/r.width,v=(e.clientY-r.top)*540/r.height;if(brush==='stamp'||brush==='glitter'){if(init||brush==='glitter'){ctx.font=brush==='stamp'?'68px system-ui':'28px system-ui';ctx.fillText(brush==='stamp'?'⭐':'✨',u-15,v+14);drawn=true}return}ctx.lineWidth=brush==='thick'?42:20;ctx.lineCap='round';if(brush==='erase'){ctx.save();ctx.beginPath();ctx.arc(u,v,28,0,Math.PI*2);ctx.clip();ctx.drawImage(original,0,0);ctx.restore();return}ctx.strokeStyle=ink;if(init){ctx.beginPath();ctx.moveTo(u-.1,v)}ctx.lineTo(u,v);ctx.stroke();ctx.beginPath();ctx.moveTo(u,v);drawn=true}
cv.onpointerdown=e=>{pointer=e.pointerId;cv.setPointerCapture(pointer);draw(e,true)}
cv.onpointermove=e=>{if(e.pointerId===pointer)draw(e,false)}
cv.onpointercancel=cv.onpointerup=()=>pointer=null
let tools=add(A,'div','palette')
for(const [what,icon] of [['pen','🖊️'],['thick','🖌️'],['stamp','⭐'],['glitter','✨'],['erase','🧽']])btn(tools,what,icon,b=>{brush=what;for(let k of tools.children)k.style.outline='';b.style.outline='3px solid gold'},'')
let row=add(A,'div','row');btn(row,'Limpar','↻',clean,'');btn(row,'Terminei','✔ Pronto',()=>{if(!drawn)return say('Faça um desenho primeiro!');try{localStorage.helenaDrawing=cv.toDataURL('image/webp',.85)}catch{}won()},'win')
}
const album=$('album').onclick
$('album').onclick=()=>{album();try{let url=localStorage.helenaDrawing;if(url?.startsWith('data:image/')){let img=add($('pages'),'img','');img.alt='Última pintura';img.style.width='75%';img.src=url}}catch{}}
function backToGames(){
 if(!fromHouse)return island(worldId)
 if(id>=0)return enterRoom(room)
 showHouse()
}
function showHouse(){
 clear();sound();id=-1;fromHouse=true;room=-1;P.hidden=false;$('home').hidden=true
 P.style.setProperty('--b','#227dc2');$('region').hidden=true;$('zoneName').textContent='🏡 Casinha'
 speak('Qual cômodo vamos visitar?','Helena, escolha o quarto, o banheiro, a cozinha, a sala de brinquedos ou o quintal!')
 D.textContent='★ '+Object.keys(save.games||{}).length+'/26';let plan=add(A,'div','housePlan')
 rooms.forEach(([name,icon],i)=>{let b=btn(plan,name,'',()=>enterRoom(i),'door');b.style.background=['#d8b7ff','#a9ebfc','#ffce9a','#ffc5da','#a6efb2'][i];add(b,'i','',icon);art(b,[0,1,2,5,4][i],'');add(b,'b','',name)})
}
function enterRoom(i){
 clear();room=i;id=-1;fromHouse=true;worldId=[3,0,2,1,0][i]
 P.style.setProperty('--b',worlds[worldId][4]);$('region').hidden=false;$('zoneName').textContent=rooms[i][0]
 let list=rooms[i][2];speak('Escolha uma brincadeira!',rooms[i][0]+'. '+list.map(k=>games[k][0]).join('. '))
 let box=add(A,'div','tiles');list.forEach(k=>tile(box,worldId,games[k],()=>start(k),save.games?.[k]?'★':''))
}
$('housePlay').onclick=showHouse
$('listen').onclick=()=>say('Helena, toque na casa amarela para brincar em casa! Ou escolha uma das quatro ilhas.',true)
function dragTo(el,target,accept){
 let pos=null,drop=false
 el.onpointerdown=e=>{if(busy||el.disabled)return;drop=false;pos=[e.clientX,e.clientY];el.setPointerCapture(e.pointerId)}
 el.onpointermove=e=>{if(!pos)return;let dx=e.clientX-pos[0],dy=e.clientY-pos[1];if(Math.hypot(dx,dy)>9)drop=true
 if(drop){el.classList.add('dragging');el.style.transform='translate('+dx+'px,'+dy+'px)';target.style.background='#8affda'}}
 function stop(){pos=null;el.style.transform='';target.style.background='';el.classList.remove('dragging')}
 el.onpointercancel=stop
 el.onpointerup=e=>{if(!pos)return;let r=target.getBoundingClientRect();stop();if(drop&&Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)<r.width*1.65){drop=false;accept();target.classList.add('snap')}}
 el.addEventListener('click',e=>{if(drop){e.stopImmediatePropagation();drop=false}},true)
}
function playScene(k){
 const cv=add(A,'canvas','living');cv.width=900;cv.height=1200;cv.setAttribute('aria-label',games[k][0]);cv.tabIndex=0
 const ctx=cv.getContext('2d');ctx.scale(2,2)
 const descriptions={
 2:['Estoure as bolhas!',8],5:['Dê uma fruta ao seu amigo!',3],6:['Esfregue a escova nos dentinhos!',6],7:['Feche as cortinas!',4],13:['Cave a terra!',4],
 16:['Leve o carro até as estrelas!',5],17:['Toque nos peixinhos!',5],18:['Vamos preparar uma pizza!',4],19:['Escolha um chapéu!',3],20:['Cuide dos dodóis!',3],21:['Toque nas teclas do piano!',8],22:['Chute a bola para o gol!',3],23:['Ache o balão igual!',4],24:['Escolha o papel de parede!',3],25:['Pegue as borboletas!',5]}
 let [line,total]=descriptions[k];goal=total;progress()
 let now=0,lastTime=0,held=null,particles=[],jump=0,pointer=[225,300],marks=[],objects=[],aim=null,shot=null,feedback='',coach=0,lock=0,action=0,source=null
 let outfit=[],decor=(save.decor||[0,0,0]).slice(),recipe=0,fruitOrder=shuffle(fruits.slice()).slice(0,3)
 let car=225,dest=225,road=0,lane=1,obstacle=0,nextLane=2
 const hue=['#ff5570','#4294ff','#ffd83d','#6bd973','#ff9560','#ba82ff','#57dcea','#ff9add']
 const optionsByGame={
 7:[['🪟','🧸','🛏️','💡'],['Feche as cortinas!','Dê o ursinho!','Cubra seu amigo!','Apague a luz!']],
 13:[['🥄','🌰','💦','☀️'],['Cave a terra!','Plante a semente!','Regue a plantinha!','Deixe o sol entrar!']],
 18:[['🍅','🧀','🍄','🔥'],['Espalhe o molho!','Coloque o queijo!','Adicione cogumelos!','Toque no forno!']],
 20:[['🧊','🩹','💗'],['Use o gelo!','Coloque o curativo!','Mande um carinho!']]}
 const styles={19:[['🎩','👑','🧢'],['🎀','🧣','🏅'],['🎒','👜','🎈']],24:[['🌸','🌊','🌌'],['🪴','🧸','🚀'],['🖼️','🕰️','🌟']]}
 const pal=['#ff656d','#3b84fe','#ffce28','#44be7f'],colorsPT=['vermelho','azul','amarelo','verde']
 let greeting=.95, affection=0
const chooseBalloon=shuffle([0,1,2,3])
 const foods=()=>shuffle([fruitOrder[done],randomOf(fruits.filter(f=>f!==fruitOrder[done]))])
 let menu=foods()
 const rng=(a,b)=>a+Math.random()*(b-a)
 const dist=(x,y,u,v)=>Math.hypot(x-u,y-v)
 function box(x,y,w,h,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
 function dot(x,y,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
 function text(str,x,y,size,col='#193576'){ctx.fillStyle=col;ctx.font='900 '+size+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(str,x,y)}
 function burst(x,y,s='✨'){for(let j=0;j<12;j++)particles.push({x,y,vx:rng(-155,155),vy:rng(-280,-85),life:.85,icon:j%3?s:'⭐'})}
 function hero(x,y,h,face=chosen){
  let img=sprites[face];if(!img.naturalWidth)return
  let w=h*img.naturalWidth/img.naturalHeight
  ctx.save();ctx.translate(x,y-10*Math.sin(Math.max(0,jump)*6));ctx.rotate(.032*Math.sin(now*2)+.045*(pointer[0]-225)/225);let size=1+.013*Math.sin(now*3);ctx.scale(size,size);ctx.shadowColor='#15376242';ctx.shadowBlur=13;ctx.shadowOffsetY=7;ctx.drawImage(img,-w/2,-h/2,w,h);ctx.shadowBlur=ctx.shadowOffsetY=0
  if(k===7&&save.outfit?.length===3){text(save.outfit[0],0,-.45*h,h*.28);text(save.outfit[1],0,-.03*h,h*.18);text(save.outfit[2],.35*h,.2*h,h*.21)}
  if(greeting>0&&h>=180){ctx.save();ctx.translate(.34*h,-.2*h);ctx.rotate(.4*Math.sin(now*12));text('👋',0,0,h*.25);ctx.restore()}
  if(affection>0)text('💕',w*.36,-h*.45,h*.23)
  ctx.restore()
 }
 function prompt(){if(done>=goal)return
  let q=line
  if(k===5)q='Dê '+fruitOrder[done][1]+' ao seu amigo!'
  if(optionsByGame[k])q=optionsByGame[k][1][done]
  if(k===19)q=['Escolha um chapéu!','Escolha um enfeite!','Escolha um acessório!'][done]
  if(k===24)q=['Escolha a cor do quarto!','Escolha um brinquedo!','Enfeite a parede!'][done]
  if(k===23)q='Estoure o balão '+colorsPT[chooseBalloon[done]]+'!'
  if(k===18&&recipe===1)q=['Coloque a banana!','Adicione os morangos!','Coloque o leite!','Bata a vitamina!'][done]
  if(k===18&&recipe===2)q=['Coloque os ovos!','Adicione a farinha!','Misture a massa!','Enfeite o bolo!'][done]
  speak(q)
 }
 function hit(x,y,delay=360,icon='✨'){
  if(busy||done>=goal)return
  burst(x,y,icon);jump=.50;coach=0;done++;progress();lock=now+delay/1000;action=now
  if(k!==21)tone(480+done*48)
  if(done===goal){busy=true;if(k===24){save.decor=decor;persist()}if(k===19){save.outfit=outfit;persist()}
   if(k===7)say('Boa noite! Bons sonhos, Helena!')
   if(k===13)say('Olha a flor que você fez crescer!')
   later([7,13,18,19,24].includes(k)?2500:1150,won);return}
  if(k===5)menu=foods()
  if([5,7,13,18,19,20,23,24].includes(k))later(delay,prompt)
 }
 function toy(x,y,s,selected=false,w=86){
  box(x-w/2,y-40,w,86,21,selected?'#e59b21':'#335d96');box(x-w/2,y-44,w,84,21,selected?'#ffed76':'#fff');text(s,x,y,50)
 }
 function prepare(){
  if([2,17,25].includes(k))for(let j=0;j<total;j++)objects.push({x:80+(j%2)*260,y:115+Math.floor(j/2)*118,r:k===2?41:38,vx:rng(26,52)*(j%2?-1:1),vy:rng(-28,28),i:j})
  if(k===18)recipe=(save.games?.[18]||0)%3
  if(k===6)for(let j=0;j<6;j++)marks.push([121+j%3*104,306+Math.floor(j/3)*105,false])
  if(k===16){objects=[];nextLane=0}
 }
 function background(){
  let colors=k===7&&done>=4?['#0f194b','#6349a5']:k===17?['#71e4ff','#1264ae']:k===22?['#4bc78c','#13845a']:k===24||k===7?[['#ffe1ef','#a9efff','#aaa2fa'][decor[0]],'#ffc787']:['#89dcff','#fff5c4']
  let bg=ctx.createLinearGradient(0,0,0,600);bg.addColorStop(0,colors[0]);bg.addColorStop(1,colors[1]);ctx.fillStyle=bg;ctx.fillRect(0,0,450,600)
  if(k===22||k===16)return
  if([7,24].includes(k)){
   box(0,398,450,220,0,'#af724e');for(let a=0;a<5;a++)box(0,405+40*a,450,3,1,'#70432c44')
   box(30,37,164,166,14,'white');box(40,47,144,145,10,'#283d8e');text('🌙',117,119,62)
   for(let d of [0,1])box(d?(k===7&&done?112:161):34,39,k===7&&done?78:31,162,6,'#8462d0')
   text(styles[24][2][decor[2]],343,122,86);text(styles[24][1][decor[1]],373,385,85)
  }else if(k!==17){
   for(let j=0;j<4;j++)text('☁️',520-(now*10+173*j)%620,70+(j%2)*87,80)
   dot(75,565,190,'#70cb89');dot(360,600,234,'#47bf94')
  }else{for(let i=0;i<21;i++)dot((i*137)%450,600-(i*71+now*32)%610,3+i%7,'#ffffff66');for(let i=0;i<6;i++)text('🌿',38+i*80,571,66)}
 }
 function floatToys(dt){
  hero(225,476,213)
  for(let a of objects){if(a.gone)continue
   a.x+=a.vx*dt;a.y+=a.vy*dt
   if(k===2)for(const b of objects){if(a.i>=b.i||b.gone)continue
    let dx=b.x-a.x,dy=b.y-a.y,r=Math.hypot(dx,dy)||1
    if(r<82){dx/=r;dy/=r;let overlap=(82-r)/2;a.x-=dx*overlap;a.y-=dy*overlap;b.x+=dx*overlap;b.y+=dy*overlap
    let impulse=(a.vx-b.vx)*dx+(a.vy-b.vy)*dy;if(impulse>0){a.vx-=impulse*dx;a.vy-=impulse*dy;b.vx+=impulse*dx;b.vy+=impulse*dy}}}
   if(a.x<47||a.x>403){a.vx*=-1;a.x=Math.max(47,Math.min(403,a.x))}
   if(a.y<60||a.y>520){a.vy*=-1;a.y=Math.max(60,Math.min(520,a.y))}
   if(k===2){dot(a.x,a.y,a.r,'#a8f1ffc9');ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.stroke();dot(a.x-15,a.y-14,10,'white')}
   else{ctx.save();ctx.translate(a.x,a.y);ctx.scale(k===25?.8+.23*Math.cos(now*6+a.i):a.vx>0?-1:1,1);text(k===25?'🦋':['🐠','🐟','🐡'][a.i%3],0,0,68);ctx.restore()}
  }
  if(k===17){box(pointer[0]-1,0,3,pointer[1],1,'#fff9');text('🪝',...pointer,42)}
 }
 function drive(dt){
  box(0,0,450,600,0,'#52c780');box(35,0,380,600,0,'#495377')
  car+=(dest-car)*Math.min(1,dt*9);road+=dt*100
  for(let i=0;i<10;i++)for(let a of [161,289])box(a,((road+i*75)%750)-75,5,38,2,'#fff9')
  let y=road%690-50
  if(y<obstacle){lane=nextLane;nextLane=(lane+1+Math.floor(Math.random()*2))%3;marks=[]}obstacle=y
  if(!marks[0])text('⭐',97+128*lane,y,68)
  if(!marks[1])text('🚧',97+128*nextLane,y,62)
  if(Math.abs(480-y)<58){
   if(!marks[0]&&Math.abs(car-97-128*lane)<69){marks[0]=true;hit(car,460)}
   if(!marks[1]&&Math.abs(car-97-128*nextLane)<50){marks[1]=true;dest=97+128*lane;tone(170)}
  }
  box(car-40,438,80,107,24,'#e34438');box(car-33,450,66,70,16,'#74c9fa');hero(car,467,97);dot(car-24,530,8,'#ffea86');dot(car+24,530,8,'#ffea86')
  text('◀     ●     ▶',225,572,25,'white')
 }
 function soccer(dt){
  for(let i=0;i<6;i++)box(0,i*100,450,47,0,'#ffffff14')
  box(86,42,278,106,6,'white');box(94,52,262,96,2,'#1e694d')
  for(let j=0;j<13;j++)box(94+j*21,53,2,95,0,'#fffa')
  for(let j=0;j<5;j++)box(94,53+j*21,262,2,0,'#fffa')
  hero(96,456,185);text('🥅',225,202,50)
  if(shot){shot.time+=dt;let f=Math.min(1,shot.time/.85)
   text('⚽',239+(shot.x-239)*f,490-390*f-65*Math.sin(f*Math.PI),85-38*f)
   if(f===1){let goalX=shot.x;shot=null;if(goalX>=85&&goalX<=365){say('Gol!');hit(goalX,100)}else say('Tente de novo, mire no gol!')}
  }else{if(aim&&held){for(let j=1;j<8;j++)dot(239+(aim[0]-239)*j/8,490-390*j/8,6,'#fff9')}text('⚽',239,490,92);text('↑',239,353,76,'white')}
 }
 function toolRow(arr,z){
  arr.forEach((symbol,i)=>{let x=(i+.5)*450/arr.length
   if(i<done&&z)text('✅',x,525,42);else toy(x,525,symbol,z?i===done:false)})
 }
 function cooking(){return [optionsByGame[18][0],['🍌','🍓','🥛','🌀'],['🥚','🌾','🥣','🍒']][recipe]}
 function care(){
  if(k===5){
   hero(225,226,360);let ft=fruitOrder[Math.min(done,2)]
   if(!busy)text(ft[0],365,98,76)
   if(now-action<.84&&done){let a=Math.min(1,(now-action)/.55);let [mx,my]=[[225,114],[205,185],[259,175],[268,183],[224,192],[243,167]][chosen];if(a<1)text(fruitOrder[done-1][0],225+(mx-225)*a,390+(my-390)*a,65-50*a);else text('✨',mx,my,36);text('💗',330,145,43)}
   if(!busy)toolRow(menu.map(f=>f[0]),false)
  }
  if(k===6){
   hero(225,123,210);box(39,242,372,233,75,'#ff8589');box(50,253,350,210,65,'#932e59')
   marks.forEach(([x,y,ok])=>{box(x-48,y-47,96,96,23,ok?'#fff':'#ffecad');text(ok?'✨':'🦠',x,y,ok?40:51)})
   text('🪥',held?pointer[0]:225,held?pointer[1]:535,78)
  }
  if(k===7){
   box(17,330,416,113,32,'#9051aa');box(23,303,404,88,38,'#fff9e6')
   hero(209,260,246);if(done>=2)text('🧸',319,321,80)
   if(done>=3){box(40,273,370,122,33,'#66a0f9');for(let i=0;i<5;i++)text('⭐',82+i*70,330,35)}
   if(done===4){box(0,0,450,600,0,'#080b5160');text('💤',265,160,60)}else toolRow(optionsByGame[7][0],true)
  }
  if(k===13){hero(100,255,236);box(169,348,217,86,25,'#c76038');box(150,326,257,44,18,'#f39855');box(164,321,228,20,10,'#65341b')
   if(done)dot(278,328,22,'#41251a')
   if(done>=2)text(done===2?'🌰':done===3?'🌱':'🌻',278,done===4?244:292,done===4?164:78)
   if(done===3)for(let i=0;i<9;i++)text('💧',220+i*15,100+(i*29+now*125)%158,20)
   toolRow(optionsByGame[13][0],true)}
  if(k===18){
   hero(85,124,184);box(0,251,450,349,0,'#daa16c');dot(237,303,152,'#fff');dot(237,303,133,'#d4edf4')
   if(recipe===0){dot(237,303,126,'#f9b240');if(done)dot(237,303,108,'#e45332');if(done>=2)dot(237,303,99,'#ffe385');if(done>=3)for(let j=0;j<6;j++)text('🍄',237+67*Math.cos(j*1.047),303+67*Math.sin(j*1.047),41)}
   else{text(done===4?(recipe===1?'🥤':'🎂'):'🥣',237,317,169);if(done<4)for(let j=0;j<done;j++)text(cooking()[j],182+j*52,279,48)}
   if(done===4)text('✨',327,191,56);toolRow(cooking(),true)}
  if(k===19||k===24){
   hero(224,254,308);if(k===19){let coords=[[220,97],[221,234],[329,302]];outfit.forEach((item,j)=>text(item,...coords[j],j===0?105:65))}
   if(done<3)toolRow(styles[k][done],false)}
  if(k===20){hero(225,225,373);let [u,v]=[[223,130],[273,255],[202,312]][Math.min(2,done)];text(['💥','🩹','💗','✨'][done],u,v,64);toolRow(optionsByGame[20][0],true)}
 }
 function piano(){hero(225,170,265);text('🎵',82,118+Math.sin(now*4)*17,56);text('🎶',359,158,60)
  for(let i=0;i<8;i++){let x=14+i*53;box(x,337,50,205,14,hue[i]);if(i===lane&&jump>0)box(x,337,50,205,14,'#ffffffaa');text(i+1,x+25,505,28,'#12265b')}
 }
 function balloon(i){return [114+i%2*220,137+Math.floor(i/2)*220+18*Math.sin(now*1.8+i)]}
 function balloons(){
  hero(237,498,150);if(done<4)dot(228,60,34,pal[chooseBalloon[done]])
  for(let i=0;i<4;i++){if(marks[i])continue;let [x,y]=balloon(i);box(x,y,2,117,1,'white');dot(x,y,65,pal[i]);dot(x-25,y-22,14,'#ffffff95')}
 }
 function tick(t){
  const dt=Math.min(.04,(t-lastTime)/1000);lastTime=t;now+=dt;greeting-=dt;affection-=dt;jump=Math.max(0,jump-dt);coach+=dt
  background()
  if([2,17,25].includes(k))floatToys(dt)
  else if(k===16)drive(dt)
  else if(k===22)soccer(dt)
  else if(k===21)piano()
  else if(k===23)balloons()
  else care()
  if(held&&source)text(source,...pointer,73)
  particles=particles.filter(p=>p.life>0)
  for(let p of particles){p.life-=dt;p.x+=p.vx*dt;p.vy+=dt*465;p.y+=p.vy*dt;text(p.icon,p.x,p.y,28)}
  if(coach>5&&!busy){
   let pos=optionsByGame[k]?[450*(done+.5)/optionsByGame[k][0].length,500]:k===23?balloon(chooseBalloon[done]):k===5?[menu.indexOf(fruitOrder[done])*225+112,500]:k===16?[97+128*lane,458]:null
   if(pos)text('👇',pos[0],pos[1]-47+Math.sin(now*5)*8,50)
  }
  raf=requestAnimationFrame(tick)
 }
 function pos(e){const r=cv.getBoundingClientRect();return [Math.max(0,Math.min(449,(e.clientX-r.left)*450/r.width)),Math.max(0,Math.min(599,(e.clientY-r.top)*600/r.height))]}
 function sweep(x,y){
  if(busy)return
  if(k===6){let m=marks.find(([a,b,ok])=>!ok&&dist(a,b,x,y)<68);if(m){m[2]=true;hit(m[0],m[1],40)}}
  if(k===22&&held.position[1]>392&&y<375)aim=[x,y]
  if(k===16)dest=[97,225,353][Math.floor(x/150)]
  if(k===21&&y>280){let i=Math.max(0,Math.min(7,Math.floor((x-14)/53)));if(i!==held.note){held.note=lane=i;tone([261.63,293.66,329.63,349.23,392,440,493.88,523.25][i]);hit(x,330,20,'🎶')}}
 }
 function release(x,y){
  if(busy||now<lock)return
  if(objects.length){let a=objects.filter(a=>!a.gone).sort((a,b)=>dist(a.x,a.y,x,y)-dist(b.x,b.y,x,y))[0];if(a&&dist(x,y,a.x,a.y)<78){a.gone=true;hit(a.x,a.y,100,k===17?'💧':'✨')}return}
  if(k===22&&!shot){shot={time:0,x:aim?aim[0]:y>400?225:x};aim=null;tone(330);return}
  if(k===23){let i=pal.findIndex((_,j)=>!marks[j]&&dist(x,y,...balloon(j))<83);if(i<0)return;if(i!==chooseBalloon[done]){coach=6;say(instruction);return}marks[i]=true;hit(x,y);return}
  const [sx,sy]=held.position
  if(sy<435){if(k===6||k===16||k===21)return;jump=.5;affection=.8;burst(x,y,'💗');tone(710);later(115,()=>tone(940));return}
  if(k===5){let f=menu[Math.floor(sx/225)];if(f!==fruitOrder[done]){coach=6;say('É '+f[1]+'. '+instruction);return}hit(225,225,900);return}
  if(styles[k]){let j=Math.floor(sx/150);if(k===19)outfit.push(styles[k][done][j]);else decor[done]=j;hit(228,216);return}
  if(optionsByGame[k]){let j=Math.floor(sx/450*optionsByGame[k][0].length);if(j!==done){coach=6;say(instruction);return}hit(238,320,650,k===13?'💧':'✨')}
 }
 cv.onpointerdown=e=>{if(busy||held)return;pointer=pos(e);aim=null;held={id:e.pointerId,position:pointer};cv.setPointerCapture(e.pointerId);let [x,y]=pointer
  let list=k===5?menu.map(v=>v[0]):k===18?cooking():optionsByGame[k]?.[0]||styles[k]?.[done]
  source=y>=435&&list?list[Math.floor(x/450*list.length)]:null;sweep(x,y)}
 cv.onpointermove=e=>{if(held?.id!==e.pointerId)return;pointer=pos(e);sweep(...pointer)}
 cv.onpointerup=e=>{if(held?.id!==e.pointerId)return;release(...pos(e));held=null;source=null}
 cv.onpointercancel=cv.onlostpointercapture=()=>{held=null;source=null}
 prepare();prompt();raf=requestAnimationFrame(tick)
}

homeTiles()
})()
