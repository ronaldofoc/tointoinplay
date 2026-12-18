"use strict";
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const pad=n=>String(n).padStart(2,"0");
function formatTime(s){s=Math.max(0,Math.floor(s));const h=Math.floor(s/3600);return (h?pad(h)+":":"")+pad(Math.floor(s/60)%60)+":"+pad(s%60)}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
let active="home", soundOn=false,audioCtx=null;
try{soundOn=localStorage.getItem("tointoin.sound")==="1"}catch{}
function renderSound(){$("#sound").setAttribute("aria-pressed",String(soundOn));$("#soundLabel").textContent=soundOn?"Som on":"Som off";$("#sound").title=soundOn?"Desativar sons":"Ativar sons";$("#sound").setAttribute("aria-label",soundOn?"Desativar sons":"Ativar sons");}
function tone(kind="tap"){if(!soundOn)return;try{audioCtx??=new (window.AudioContext||window.webkitAudioContext)();audioCtx.resume();const now=audioCtx.currentTime;const notes=kind==="win"?[523,659,784,1047]:kind==="match"?[660,880]:kind==="miss"?[310,230]:kind==="bite"?[480,600]:[520];notes.forEach((freq,i)=>{const osc=audioCtx.createOscillator(),g=audioCtx.createGain();osc.type="sine";osc.frequency.value=freq;osc.connect(g);g.connect(audioCtx.destination);g.gain.setValueAtTime(0.0001,now+i*.10);g.gain.exponentialRampToValueAtTime(.075,now+i*.10+.015);g.gain.exponentialRampToValueAtTime(.0001,now+i*.10+.16);osc.start(now+i*.10);osc.stop(now+i*.10+.18)})}catch{}}
$("#sound").addEventListener("click",()=>{soundOn=!soundOn;try{localStorage.setItem("tointoin.sound",soundOn?"1":"0")}catch{}renderSound();tone("tap")});renderSound();
// Compact disclosure navigation: games are exposed only while the menu is open.
const gamesMenu=$("#gamesMenu"),gamesToggle=$("#gamesMenuToggle"),gamesMenuWrap=$("#gamesMenuWrap");
function setGamesMenu(open,{restoreFocus=false}={}){
  gamesMenu.hidden=!open;
  gamesToggle.setAttribute("aria-expanded",String(open));
  if(!open&&restoreFocus)gamesToggle.focus({preventScroll:true});
}
gamesToggle.addEventListener("click",e=>{
  const open=gamesMenu.hidden;
  tone();setGamesMenu(open);
  if(open&&e.detail===0)(gamesMenu.querySelector(".active")||gamesMenu.querySelector("button"))?.focus({preventScroll:true});
});
document.addEventListener("pointerdown",e=>{
  if(!gamesMenu.hidden&&!gamesMenuWrap.contains(e.target))setGamesMenu(false);
});
document.addEventListener("focusin",e=>{
  if(!gamesMenu.hidden&&!gamesMenuWrap.contains(e.target))setGamesMenu(false);
});
document.addEventListener("keydown",e=>{
  if(e.key==="Escape"&&!gamesMenu.hidden){e.preventDefault();e.stopPropagation();setGamesMenu(false,{restoreFocus:true});}
  if(e.key==="ArrowDown"&&document.activeElement===gamesToggle){e.preventDefault();setGamesMenu(true);(gamesMenu.querySelector(".active")||gamesMenu.querySelector("button"))?.focus({preventScroll:true});}
});
function go(id,{changeHash=true}={}){if(!["home","memory","maze","timer","associate","puzzle","roach","race","drawing"].includes(id))id="home";const previous=active;active=id;setGamesMenu(false,{restoreFocus:gamesMenu.contains(document.activeElement)});$$(".screen").forEach(el=>{el.hidden=el.id!==id;el.classList.toggle("active",el.id===id)});$$(".nav-btn").forEach(el=>{el.classList.toggle("active",el.dataset.go===id);if(el.dataset.go===id)el.setAttribute("aria-current","page");else el.removeAttribute("aria-current")});gamesToggle.classList.toggle("active",!!gamesMenu.querySelector(".game-menu-item.active"));if(changeHash&&location.hash!=="#"+id){try{history.replaceState(null,"","#"+id)}catch{}}if(id==="maze")renderMaze();if(id==="timer")syncFeeding();window.scrollTo({top:0,behavior:"instant"});document.dispatchEvent(new CustomEvent("tointoin:navigation",{detail:{from:previous,to:id}}));}
$$("[data-go]").forEach(b=>b.addEventListener("click",()=>{tone();go(b.dataset.go)}));
window.addEventListener("hashchange",()=>go(location.hash.slice(1),{changeHash:false}));
let celebrateAction,lastFocus;
function confetti(){const box=$("#confetti");box.replaceChildren();const colors=["#8360d8","#f6b64d","#43c68b","#f59fb0","#6dbfff"];for(let i=0;i<65;i++){const el=document.createElement("i");el.className="confetti-bit";el.style.left=Math.random()*100+"%";el.style.background=colors[i%colors.length];el.style.setProperty("--duration",(2+Math.random()*2)+"s");el.style.setProperty("--delay",(Math.random()*.55)+"s");el.style.setProperty("--drift",(Math.random()*200-100)+"px");box.append(el)}setTimeout(()=>box.replaceChildren(),5000)}
function celebrate(title,description,action,label="Brincar de novo"){lastFocus=document.activeElement;$("#celebrateTitle").textContent=title;$("#celebrateText").textContent=description;$("#celebrateAgain").textContent=label;celebrateAction=action;$("#celebration").hidden=false;$("#celebrateAgain").focus();tone("win");confetti()}
function closeCelebration(){const el=$("#celebration");if(el.hidden)return;el.hidden=true;celebrateAction=null;if(lastFocus&&document.contains(lastFocus))lastFocus.focus({preventScroll:true})}
$("#celebrateClose").addEventListener("click",closeCelebration);
$("#celebrateAgain").addEventListener("click",()=>{const action=celebrateAction;closeCelebration();action?.()});
$("#celebration").addEventListener("click",e=>{if(e.target.id==="celebration")closeCelebration()});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeCelebration();if(e.key==="Tab"&&!$("#celebration").hidden){const a=$("#celebrateAgain"),b=$("#celebrateClose");if(e.shiftKey&&document.activeElement===a){e.preventDefault();b.focus()}else if(!e.shiftKey&&document.activeElement===b){e.preventDefault();a.focus()}}});

// Jogo da memória: atlas de 64 fotografias por arquivo; cada par tem identidade única.
let theme="animals", size=4, memory={};
const photoSets={animals:["animals1","animals2"],objects:["objects1","objects2"],mixed:["animals1","objects1","animals2","objects2"]};
function photoPool(t){return photoSets[t].flatMap(atlas=>Array.from({length:64},(_,i)=>({atlas,index:i,key:atlas+"-"+i})))}
function setCardImage(face,p){face.style.backgroundImage='url("assets/'+p.atlas+'.webp")';face.style.backgroundPosition=(p.index%8)*100/7+"% "+Math.floor(p.index/8)*100/7+"%";}
function updateMemory(){const total=size*size/2;$("#memoryPairs").textContent=memory.pairs+" / "+total;$("#memoryMoves").textContent=memory.moves;$("#memoryTime").textContent=formatTime(memory.started?((memory.ended||Date.now())-memory.started)/1000:0);$("#memoryProgress").style.width=memory.pairs/total*100+"%"}
function newMemory(){
  if(memory.pending)clearTimeout(memory.pending);
  memory={started:0,ended:0,pairs:0,moves:0,first:null,second:null,locked:false,finished:false,pending:null};
  const board=$("#memoryBoard"),pool=shuffle(photoPool(theme)).slice(0,size*size/2);
  const cards=shuffle(pool.flatMap(p=>[p,p]));
  board.replaceChildren();board.style.setProperty("--cols",size);board.style.setProperty("--gap",size>=12?"4px":size>=8?"6px":"8px");board.style.setProperty("--board-max",size<=4?"480px":size<=6?"610px":"100%");board.style.setProperty("--board-min",size>=8?(size*44+(size-1)*5)+"px":"0px");board.style.setProperty("--question-size",size<=4?"43px":size<=8?"29px":"20px");$("#scrollHint").hidden=size<8;
  const frag=document.createDocumentFragment();
  cards.forEach((p,i)=>{const b=document.createElement("button");b.type="button";b.className="memory-cell";b.dataset.key=p.key;b.setAttribute("aria-label","Carta "+(i+1)+", fechada");b.dataset.index=i;
    const inner=document.createElement("span");inner.className="card-inner";const back=document.createElement("span");back.className="card-back";back.textContent="?";const face=document.createElement("span");face.className="card-face";setCardImage(face,p);const mark=document.createElement("i");mark.className="match-mark";mark.textContent="✓";face.append(mark);inner.append(back,face);b.append(inner);b.addEventListener("click",()=>flipCard(b));frag.append(b)});
  board.append(frag);$("#memoryScroll").scrollTo(0,0);$("#memoryStatus").textContent="Vire uma carta para começar!";updateMemory();
}
function flipCard(card){if(memory.locked||memory.finished||card.classList.contains("flipped")||card.classList.contains("matched"))return;
  if(!memory.started)memory.started=Date.now();tone();card.classList.add("flipped");card.setAttribute("aria-label","Carta "+(Number(card.dataset.index)+1)+", aberta");
  if(!memory.first){memory.first=card;$("#memoryStatus").textContent="Agora encontre a carta igual!";return}
  memory.second=card;memory.moves++;memory.locked=true;const a=memory.first,b=memory.second,isMatch=a.dataset.key===b.dataset.key;
  if(isMatch){
    memory.pairs++;$("#memoryStatus").textContent="Isso aí! Você encontrou um par!";
    memory.pending=setTimeout(()=>{for(const c of [a,b]){c.classList.add("matched");c.classList.remove("flipped");c.setAttribute("aria-label","Par encontrado, carta "+(Number(c.dataset.index)+1));c.disabled=true}tone("match");memory.first=memory.second=null;memory.locked=false;memory.pending=null;
      if(memory.pairs===size*size/2){memory.ended=Date.now();memory.finished=true;$("#memoryStatus").textContent="Parabéns! Você encontrou todos os pares!";updateMemory();if(active==="memory")celebrate("Memória incrível!", "Você encontrou "+memory.pairs+" pares em "+formatTime((memory.ended-memory.started)/1000)+", usando "+memory.moves+" jogadas!",newMemory)}},475);
  }else{
    $("#memoryStatus").textContent="Não foi desta vez. Tente de novo!";tone("miss");
    memory.pending=setTimeout(()=>{for(const c of [a,b]){c.classList.remove("flipped");c.setAttribute("aria-label","Carta "+(Number(c.dataset.index)+1)+", fechada")}memory.first=memory.second=null;$("#memoryStatus").textContent="Escolha outras duas cartas.";memory.pending=setTimeout(()=>{memory.locked=false;memory.pending=null},480)},1050)
  }
  updateMemory()
}
$$(".theme-choice").forEach(b=>b.addEventListener("click",()=>{if(theme===b.dataset.theme)return;theme=b.dataset.theme;$$(".theme-choice").forEach(c=>{c.classList.toggle("selected",c===b);c.setAttribute("aria-pressed",String(c===b))});newMemory();tone()}));
$$(".size-choice").forEach(b=>b.addEventListener("click",()=>{let next=Number(b.dataset.size);if(next===size)return;size=next;$$(".size-choice").forEach(c=>{c.classList.toggle("selected",c===b);c.setAttribute("aria-pressed",String(c===b))});newMemory();tone()}));
$("#newMemory").addEventListener("click",()=>{tone();newMemory()});

// Labirinto gerado por busca em profundidade; colisão circular e movimento por passos.
const canvas=$("#mazeCanvas"),ctx=canvas.getContext("2d");
let level=0,maze={},drag=null;
const levels=[{name:"Fácil",cols:9,rows:7,ball:.28},{name:"Médio",cols:13,rows:9,ball:.27},{name:"Difícil",cols:17,rows:11,ball:.26}];
const ballColors=[["#e4faff","#76c3ff","#2472d7"],["#fff5bd","#ffcb62","#e68326"],["#fbdfff","#bca2ff","#7956d4"]];
function generateMaze(cols,rows){
  const grid=Array.from({length:rows},()=>Array(cols).fill(1));let stack=[[1,1]];grid[1][1]=0;
  while(stack.length){const [x,y]=stack[stack.length-1];const options=shuffle([[2,0],[-2,0],[0,2],[0,-2]]).filter(([dx,dy])=>x+dx>0&&x+dx<cols-1&&y+dy>0&&y+dy<rows-1&&grid[y+dy][x+dx]===1);if(options.length){const [dx,dy]=options[0];grid[y+dy/2][x+dx/2]=0;grid[y+dy][x+dx]=0;stack.push([x+dx,y+dy])}else stack.pop()}
  // On the easy level, make a few connections to add forgiving shortcuts.
  if(level===0){for(let k=0;k<3;k++){const x=1+Math.floor(Math.random()*(cols-2)),y=1+Math.floor(Math.random()*(rows-2));if((x%2)!==(y%2))grid[y][x]=0}}
  return grid;
}
function newMaze(){const config=levels[level];maze={grid:generateMaze(config.cols,config.rows),cols:config.cols,rows:config.rows,x:1.5,y:1.5,goalX:config.cols-1.5,goalY:config.rows-1.5,rad:config.ball,count:0,started:0,ended:0,finished:false};drag=null;canvas.classList.remove("dragging");canvas.width=config.cols*72;canvas.height=config.rows*72;canvas.style.setProperty("--maze-ratio",config.cols/config.rows);$("#mazeStatus").textContent="Leve a bolinha até a estrela!";$("#mazeLevel").textContent=config.name;updateMaze();renderMaze()}
function updateMaze(){$("#mazeCount").textContent=maze.count+" / 3";$("#mazeTime").textContent=formatTime(maze.started?((maze.ended||Date.now())-maze.started)/1000:0);$("#mazeProgress").style.width=maze.count/3*100+"%";}
function star(ctx,x,y,outer,inner){ctx.beginPath();for(let i=0;i<10;i++){const r=i%2?inner:outer,a=-Math.PI/2+i*Math.PI/5;const px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;i===0?ctx.moveTo(px,py):ctx.lineTo(px,py)}ctx.closePath()}
function renderMaze(){if(!maze.grid)return;const u=canvas.width/maze.cols;ctx.clearRect(0,0,canvas.width,canvas.height);ctx.fillStyle="#c1e5bb";ctx.fillRect(0,0,canvas.width,canvas.height);
  for(let y=0;y<maze.rows;y++)for(let x=0;x<maze.cols;x++){const wall=maze.grid[y][x]===1;const px=x*u,py=y*u;ctx.fillStyle=wall?((x+y)%2?"#8cc69b":"#92cea1"):"#f7e7bd";ctx.fillRect(px,py,u+.5,u+.5);if(wall){ctx.strokeStyle="#74ba8c66";ctx.lineWidth=1.4;ctx.strokeRect(px+3,py+3,u-6,u-6);if((x*7+y*11)%9===0){ctx.fillStyle="#f7f0ba";ctx.beginPath();ctx.arc(px+u*.48,py+u*.48,u*.075,0,Math.PI*2);ctx.fill();ctx.fillStyle="#fff8db";for(let n=0;n<5;n++){const a=n*Math.PI*2/5;ctx.beginPath();ctx.arc(px+u*.48+Math.cos(a)*u*.105,py+u*.48+Math.sin(a)*u*.105,u*.065,0,Math.PI*2);ctx.fill()}}}else{ctx.fillStyle="#dcbd7440";if((x+y)%3===0){ctx.beginPath();ctx.arc(px+u*.22,py+u*.72,u*.025,0,Math.PI*2);ctx.fill()}}}
  // start spot and landing pad
  ctx.fillStyle="#b4e3c4";ctx.beginPath();ctx.arc(1.5*u,1.5*u,.37*u,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#5bb987";ctx.lineWidth=2.5;ctx.stroke();
  const gx=maze.goalX*u,gy=maze.goalY*u;ctx.fillStyle="#ffdc7a";ctx.beginPath();ctx.arc(gx,gy,u*.43,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#e3a83b";ctx.lineWidth=3;ctx.stroke();ctx.fillStyle="#c5841e";star(ctx,gx,gy,u*.29,u*.135);ctx.fill();ctx.fillStyle="#ffe292";star(ctx,gx,gy-1,u*.25,u*.115);ctx.fill();
  if(!maze.finished){const x=maze.x*u,y=maze.y*u,r=maze.rad*u,colors=ballColors[maze.count%3];ctx.fillStyle="#77562633";ctx.beginPath();ctx.ellipse(x,y+r*.70,r*.88,r*.35,0,0,Math.PI*2);ctx.fill();const gradient=ctx.createRadialGradient(x-r*.35,y-r*.45,r*.05,x,y,r);gradient.addColorStop(0,colors[0]);gradient.addColorStop(.46,colors[1]);gradient.addColorStop(1,colors[2]);ctx.fillStyle=gradient;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#ffffffa0";ctx.lineWidth=2;ctx.stroke()}
}
function clearAt(x,y){const r=maze.rad+.018;if(x-r<0||y-r<0||x+r>=maze.cols||y+r>=maze.rows)return false;for(let cy=Math.floor(y-r);cy<=Math.floor(y+r);cy++)for(let cx=Math.floor(x-r);cx<=Math.floor(x+r);cx++){if(maze.grid[cy][cx]!==1)continue;let nearX=Math.max(cx,Math.min(x,cx+1)),nearY=Math.max(cy,Math.min(y,cy+1));if((nearX-x)**2+(nearY-y)**2<r*r)return false}return true}
function moveBall(tx,ty){if(maze.finished)return;const dx=tx-maze.x,dy=ty-maze.y,dist=Math.hypot(dx,dy);if(dist<.001)return;const steps=Math.min(300,Math.ceil(dist/.045));const sx=dx/steps,sy=dy/steps;
  for(let i=0;i<steps;i++){if(clearAt(maze.x+sx,maze.y+sy)){maze.x+=sx;maze.y+=sy}else{if(clearAt(maze.x+sx,maze.y))maze.x+=sx;if(clearAt(maze.x,maze.y+sy))maze.y+=sy}}
  if(!maze.started)maze.started=Date.now();
  if(Math.hypot(maze.x-maze.goalX,maze.y-maze.goalY)<.30){maze.count++;drag=null;canvas.classList.remove("dragging");tone("match");if(maze.count===3){maze.finished=true;maze.ended=Date.now();$("#mazeStatus").textContent="Todas as bolinhas chegaram!";if(active==="maze")celebrate("Que aventura!", "Você levou as 3 bolinhas ao destino em "+formatTime((maze.ended-maze.started)/1000)+"!",newMaze,"Novo labirinto")}else{maze.x=1.5;maze.y=1.5;$("#mazeStatus").textContent="Oba! Agora leve a próxima bolinha."}updateMaze()}
  renderMaze()
}
function pointerPoint(e){const rect=canvas.getBoundingClientRect();return{x:(e.clientX-rect.left)/rect.width*maze.cols,y:(e.clientY-rect.top)/rect.height*maze.rows}}
canvas.addEventListener("pointerdown",e=>{if(maze.finished||e.button>0||drag)return;let p=pointerPoint(e);if(Math.hypot(p.x-maze.x,p.y-maze.y)>maze.rad+.30){$("#mazeStatus").textContent="Toque na bolinha para arrastá-la.";return}e.preventDefault();drag={id:e.pointerId,offsetX:maze.x-p.x,offsetY:maze.y-p.y};canvas.setPointerCapture(e.pointerId);canvas.classList.add("dragging");$("#mazeStatus").textContent="Continue pelo caminho até a estrela!";tone()});
canvas.addEventListener("pointermove",e=>{if(drag?.id!==e.pointerId)return;e.preventDefault();const p=pointerPoint(e);moveBall(p.x+drag.offsetX,p.y+drag.offsetY)});
function release(e){if(drag?.id!==e.pointerId)return;drag=null;canvas.classList.remove("dragging");if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId)}
canvas.addEventListener("pointerup",release);canvas.addEventListener("pointercancel",release);canvas.addEventListener("lostpointercapture",release);
canvas.addEventListener("keydown",e=>{const dirs={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};if(dirs[e.key]){e.preventDefault();const [dx,dy]=dirs[e.key];moveBall(maze.x+dx*.16,maze.y+dy*.16)}});
$$(".level-choice").forEach(b=>b.addEventListener("click",()=>{const next=Number(b.dataset.level);if(next===level)return;level=next;$$(".level-choice").forEach(c=>{c.classList.toggle("selected",c===b);c.setAttribute("aria-pressed",String(c===b))});newMaze();tone()}));
$("#newMaze").addEventListener("click",()=>{tone();newMaze()});

// Contagem regressiva com prazo real, 10 segmentos correspondentes às cenouras.
const MIN=1,MAX=180*60+59;
let timer={total:120,remaining:120,deadline:0,running:false,paused:false,finished:false,eaten:0};
function buildCarrots(){const row=$("#carrotRow");row.replaceChildren();for(let i=0;i<10;i++){const wrap=document.createElement("span");wrap.className="carrot-wrap";wrap.setAttribute("aria-hidden","true");const leaves=document.createElement("i");leaves.className="carrot-leaves";const root=document.createElement("i");root.className="carrot";wrap.append(leaves,root);row.append(wrap)}}
function durationInput(){const minutes=Math.min(180,Math.max(0,Math.floor(Number($("#minutes").value)||0)));const seconds=Math.min(59,Math.max(0,Math.floor(Number($("#seconds").value)||0)));return Math.max(MIN,Math.min(MAX,minutes*60+seconds))}
function setDurationInput(s){$("#minutes").value=String(Math.floor(s/60));$("#seconds").value=String(s%60);$$(".preset").forEach(b=>{const on=Number(b.dataset.sec)===s;b.classList.toggle("selected",on);b.setAttribute("aria-pressed",String(on))})}
function timerFieldsDisabled(state){$("#minutes").disabled=state;$("#seconds").disabled=state;$$(".preset").forEach(b=>b.disabled=state)}
// Each interval consumes exactly one carrot. The first is already in the paws;
// subsequent carrots arrive only after the previous one is gone.
const bunnyAvatar=$("#bunny"),feedCarrot=$("#biteCarrot");
const reducedMotion=window.matchMedia("(prefers-reduced-motion: reduce)");
let feedingFrame=0, inFlightIndex=-1;
function feedingState(remaining){
  if(timer.finished||remaining<=0)return null;
  if(!timer.running&&!timer.paused)return {index:0,reach:1,chew:0};
  const segment=timer.total/10;
  const elapsed=Math.max(0,Math.min(timer.total-Number.EPSILON,timer.total-remaining));
  const index=Math.min(9,Math.floor(elapsed/segment));
  const segmentElapsed=Math.max(0,elapsed-index*segment);
  const emptyWait=index===0?0:Math.min(.35,segment*.12);
  const approachTime=index===0?0:Math.min(.6,segment*.20);
  if(segmentElapsed<emptyWait)return null;
  const approach=approachTime===0?1:Math.min(1,(segmentElapsed-emptyWait)/approachTime);
  const reach=1-(1-approach)**3;
  const chewTime=Math.min(2.4,segment*.62);
  const chew=Math.max(0,Math.min(1,(segmentElapsed-(segment-chewTime))/chewTime));
  return {index,reach,chew};
}
function renderFeeding(remaining=timer.remaining){
  const state=feedingState(remaining),index=state?state.index:-1;
  if(index!==inFlightIndex){
    const carrots=$$(".carrot-wrap");
    if(inFlightIndex>=0)carrots[inFlightIndex]?.classList.remove("being-fed");
    if(index>=0)carrots[index]?.classList.add("being-fed");
    inFlightIndex=index;
  }
  bunnyAvatar.classList.toggle("paused",timer.paused);
  bunnyAvatar.classList.toggle("feeding",!!state);
  if(!state){
    bunnyAvatar.classList.remove("chewing");
    feedCarrot.hidden=true;
    return;
  }
  const {reach,chew}=state;
  // Chew only while the countdown runs and a carrot is in the paws.
  // Keep the same fixed rhythm for short and long timers.
  bunnyAvatar.classList.toggle("chewing",timer.running&&reach>=.97&&chew<.97);
  const width=bunnyAvatar.clientWidth||200;
  const offsetX=reducedMotion.matches?0:(1-reach)*width*.88;
  const offsetY=reducedMotion.matches?0:(1-reach)*width*.48-Math.sin(Math.PI*reach)*width*.11;
  // Incremental bites shrink the carrot above the paws; the hands are composited in front.
  const consumed=Math.max(0,(chew-.10)/.90);
  const scale=Math.max(0,1-consumed);
  const lift=consumed*width*.09;
  feedCarrot.hidden=chew>=.97;
  feedCarrot.style.opacity=String(reach===1?1:Math.min(1,reach*5));
  feedCarrot.style.transform=`translate(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY-lift}px)) rotate(${158-(1-reach)*60}deg) scale(${.98*scale})`;
}
function feedFrame(){
  feedingFrame=0;
  if(!timer.running||active!=="timer")return;
  renderFeeding(Math.max(0,(timer.deadline-Date.now())/1000));
  feedingFrame=requestAnimationFrame(feedFrame);
}
function syncFeeding(){
  if(timer.running&&active==="timer"){
    if(!feedingFrame)feedingFrame=requestAnimationFrame(feedFrame);
  }else if(feedingFrame){cancelAnimationFrame(feedingFrame);feedingFrame=0}
  renderFeeding(timer.remaining);
}
function renderTimer(animate=false){const seconds=Math.ceil(timer.remaining);$("#timerDisplay").textContent=formatTime(seconds);$("#timerProgress").style.width=Math.max(0,timer.remaining/timer.total*100)+"%";
  const eaten=timer.remaining<=0?10:Math.max(0,Math.min(10,Math.floor((timer.total-timer.remaining)/timer.total*10+1e-8)));
  if(animate&&eaten>timer.eaten)tone("bite");timer.eaten=eaten;$$(".carrot-wrap").forEach((c,i)=>c.classList.toggle("eaten",i<eaten));
  const left=10-eaten;const status=left===0?"Todas as cenouras foram comidas!":left===1?"1 cenoura para o coelhinho":left+" cenouras para o coelhinho";if($("#carrotStatus").textContent!==status)$("#carrotStatus").textContent=status;
  $("#timerState").textContent=timer.finished?"TEMPO ESGOTADO!":timer.running?"O COELHINHO ESTÁ COMENDO...":timer.paused?"TIMER PAUSADO":"PRONTO PARA COMEÇAR";
  const actionText=timer.running?'Pausar <span>Ⅱ</span>':timer.paused?'Continuar <span>▶</span>':'Começar <span>▶</span>';if($("#timerStart").innerHTML!==actionText)$("#timerStart").innerHTML=actionText;
  timerFieldsDisabled(timer.running||timer.paused);
  syncFeeding();
}
function resetTimer(s=durationInput()){inFlightIndex=-1;$$(".carrot-wrap").forEach(c=>c.classList.remove("being-fed"));timer={total:s,remaining:s,deadline:0,running:false,paused:false,finished:false,eaten:0};bunnyAvatar.classList.remove("happy","nibble","feeding","chewing","paused");setDurationInput(s);renderTimer()}
function finishTimer(){timer.running=false;timer.paused=false;timer.finished=true;timer.remaining=0;renderTimer(true);$("#bunny").classList.add("happy");if(active==="timer"){setTimeout(()=>{if(timer.finished&&active==="timer")celebrate("O tempo acabou!", "O coelhinho comeu todas as cenouras. Muito bem!",()=>resetTimer(timer.total),"Usar de novo")},500)}else tone("win")}
function tickTimer(){if(!timer.running)return;timer.remaining=Math.max(0,(timer.deadline-Date.now())/1000);if(timer.remaining<=0){finishTimer();return}renderTimer(true)}
$("#timerStart").addEventListener("click",()=>{tone();if(timer.running){tickTimer();if(timer.finished)return;timer.running=false;timer.paused=true;renderTimer();return}if(!timer.paused)resetTimer(durationInput());timer.running=true;timer.paused=false;timer.deadline=Date.now()+timer.remaining*1000;renderTimer()});
$("#timerReset").addEventListener("click",()=>{tone();resetTimer(timer.running||timer.paused?timer.total:durationInput())});
$$(".preset").forEach(b=>b.addEventListener("click",()=>{tone();resetTimer(Number(b.dataset.sec))}));
for(const input of [$("#minutes"),$("#seconds")]){input.addEventListener("input",()=>{if(!timer.running&&!timer.paused){const s=durationInput();timer={total:s,remaining:s,deadline:0,running:false,paused:false,finished:false,eaten:0};$$(".preset").forEach(b=>{const on=Number(b.dataset.sec)===s;b.classList.toggle("selected",on);b.setAttribute("aria-pressed",String(on))});renderTimer()}});input.addEventListener("change",()=>{if(!timer.running&&!timer.paused)resetTimer(durationInput())})}
newMemory();newMaze();buildCarrots();resetTimer(120);
setInterval(()=>{if(memory.started&&!memory.finished)updateMemory();if(maze.started&&!maze.finished)updateMaze();tickTimer()},160);
go(location.hash.slice(1)||"home",{changeHash:false});
