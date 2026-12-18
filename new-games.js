"use strict";
(() => {
  // Associação: cada tema possui 12 pares distintos, fotografados em células de um atlas.
  const associationSets = {
    daily: [
      ["Biquíni","Praia"],["Quadrado","Encaixe quadrado"],["Raquete","Bola de tênis"],["Chave","Cadeado"],["Escova de dentes","Pasta de dentes"],
      ["Martelo","Prego"],["Cachorro","Casinha"],["Botas de chuva","Poça de água"],["Colher","Sopa"],["Pincel","Paleta de tintas"],["Guarda-chuva","Chuva"],["Bola de futebol","Gol de futebol"]
    ],
    nature: [
      ["Abelha","Mel"],["Vaca","Leite"],["Galinha","Ovo"],["Peixe","Aquário"],["Pássaro","Ninho"],
      ["Aranha","Teia"],["Esquilo","Bolota"],["Borboleta","Flor"],["Sapo","Lago"],["Urso-polar","Gelo e neve"],["Panda","Bambu"],["Cavalo","Ferradura"]
    ],
    shapes: [
      ["Quadrado","Encaixe quadrado"],["Círculo","Encaixe circular"],["Triângulo","Encaixe triangular"],["Estrela","Encaixe de estrela"],["Coração","Encaixe de coração"],
      ["Hexágono","Encaixe hexagonal"],["Retângulo","Encaixe retangular"],["Oval","Encaixe oval"],["Pentágono","Encaixe pentagonal"],["Cruz","Encaixe de cruz"],["Losango","Encaixe de losango"],["Semicírculo","Encaixe semicircular"]
    ]
  };
  const pairColors = ["#8ee4bd","#ffd57c","#a9ccff","#f6abd0","#c9b4ff","#ffb48b","#a4e8e8","#f9e490","#ecc2a8","#baec94","#f9a6a1","#d1ecff"];
  const board = $("#associationBoard"), assocCanvas=$("#assocCanvas"), pen=$("#drawingPencil"), ac=assocCanvas.getContext("2d");
  let assocTheme="daily", assocSize=4, assoc={};
  const leftCard=id=>$("#assocLeft .assoc-card[data-pair='"+id+"']");
  const rightCard=id=>$("#assocRight .assoc-card[data-pair='"+id+"']");
  function makeAssocCard(id,side){
    const pair=associationSets[assocTheme][id],i=side==="left"?id*2:id*2+1;
    const b=document.createElement("button");
    b.type="button";b.className="assoc-card";b.dataset.pair=id;b.dataset.side=side;b.setAttribute("aria-label",(side==="left"?"Imagem: ":"Correspondência: ")+pair[side==="left"?0:1]);b.setAttribute("aria-pressed","false");
    const img=document.createElement("img");img.src="assets/assoc-"+assocTheme+"-"+i+".webp";img.alt="";img.draggable=false;
    const label=document.createElement("span");label.className="assoc-label";label.textContent=pair[side==="left"?0:1];
    const dot=document.createElement("i");dot.className="assoc-dot";dot.setAttribute("aria-hidden","true");
    b.append(img,label,dot);return b;
  }
  function newAssociation(){
    if(assoc.drag&&board.hasPointerCapture(assoc.drag.pointerId))try{board.releasePointerCapture(assoc.drag.pointerId)}catch{}
    if(assoc.wrongTimeout)clearTimeout(assoc.wrongTimeout);
    assoc={theme:assocTheme,size:assocSize,lines:[],matched:new Set(),selected:null,drag:null,wrong:null,tries:0,started:0,ended:0,finished:false,wrongTimeout:null};
    const l=$("#assocLeft"),r=$("#assocRight");l.replaceChildren();r.replaceChildren();
    board.dataset.pairCount=String(assoc.size);
    const ids=shuffle(Array.from({length:associationSets[assocTheme].length},(_,i)=>i)).slice(0,assoc.size),left=shuffle([...ids]),right=shuffle([...ids]);
    // Avoid the improbable case where the whole shuffled sequence coincides.
    if(right.every((v,i)=>v===left[i]))right.push(right.shift());
    left.forEach(i=>l.append(makeAssocCard(i,"left")));right.forEach(i=>r.append(makeAssocCard(i,"right")));
    pen.hidden=true;$("#assocStatus").textContent="Qual imagem combina com qual?";updateAssoc();drawAssoc();
  }
  function updateAssoc(){
    $("#assocScore").textContent=assoc.matched.size+" / "+assoc.size;
    $("#assocTries").textContent=String(assoc.tries);
    $("#assocProgress").style.width=(assoc.matched.size/assoc.size*100)+"%";
    $("#assocTime").textContent=formatTime(assoc.started?((assoc.ended||Date.now())-assoc.started)/1000:0);
  }
  function anchor(id,side){
    const item=side==="left"?leftCard(id):rightCard(id);
    const dot=item?.querySelector(".assoc-dot"),rect=assocCanvas.getBoundingClientRect();
    if(!dot||!rect.width||!rect.height)return {x:side==="left"?.25:.75,y:.5};
    const d=dot.getBoundingClientRect();
    return {x:(d.left+d.width/2-rect.left)/rect.width,y:(d.top+d.height/2-rect.top)/rect.height};
  }
  function pointAt(clientX,clientY){
    const r=assocCanvas.getBoundingClientRect();
    return {x:(clientX-r.left)/r.width,y:(clientY-r.top)/r.height};
  }
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  function clampedPoint(e,id){
    const start=anchor(id,"left");
    const endAnchor=anchor(0,"right");
    const p=pointAt(e.clientX,e.clientY);
    return {x:clamp(p.x,start.x,endAnchor.x),y:clamp(p.y,.025,.98)};
  }
  function strokeLine(points,color,width=3.4,dashed=false){
    if(points.length<2)return;
    const rect=assocCanvas.getBoundingClientRect(),w=rect.width,h=rect.height;
    ac.beginPath();ac.moveTo(points[0].x*w,points[0].y*h);
    for(let i=1;i<points.length;i++)ac.lineTo(points[i].x*w,points[i].y*h);
    ac.strokeStyle=color;ac.lineWidth=width;ac.lineCap="round";ac.lineJoin="round";ac.setLineDash(dashed?[6,5]:[]);
    ac.shadowColor=color;ac.shadowBlur=1;ac.stroke();ac.shadowBlur=0;ac.setLineDash([]);
  }
  function drawAssoc(){
    if(active!=="associate"||!assoc.lines)return;
    const rect=assocCanvas.getBoundingClientRect();if(!rect.width||!rect.height)return;
    const dpr=Math.min(2,window.devicePixelRatio||1),w=Math.round(rect.width*dpr),h=Math.round(rect.height*dpr);
    if(assocCanvas.width!==w||assocCanvas.height!==h){assocCanvas.width=w;assocCanvas.height=h}
    ac.setTransform(dpr,0,0,dpr,0,0);ac.clearRect(0,0,rect.width,rect.height);
    for(const line of assoc.lines){
      strokeLine([anchor(line.l,"left"),...line.middle,anchor(line.r,"right")],line.color);
    }
    if(assoc.wrong){
      const line=assoc.wrong;strokeLine([anchor(line.l,"left"),...line.middle,anchor(line.r,"right")],"#ff9a94",3.4,true);
    }
    if(assoc.drag&&assoc.drag.moved){
      const points=[anchor(assoc.drag.id,"left"),...assoc.drag.points];strokeLine(points,"#fff0a4",3.2);
      const p=points[points.length-1];pen.hidden=false;pen.style.left=p.x*rect.width+"px";pen.style.top=p.y*rect.height+"px";
    }else pen.hidden=true;
  }
  function selectLeft(id){
    if(assoc.finished||assoc.matched.has(id))return;
    if(!assoc.started)assoc.started=Date.now();
    assoc.selected=id;
    $$("#assocLeft .assoc-card").forEach(b=>{const selected=Number(b.dataset.pair)===id;b.classList.toggle("selected",selected);b.setAttribute("aria-pressed",String(selected));});
    $("#assocStatus").textContent="Ligue "+associationSets[assocTheme][id][0].toLowerCase()+" à imagem correspondente!";
  }
  function clearSelection(){assoc.selected=null;$$("#assocLeft .assoc-card").forEach(b=>{b.classList.remove("selected");b.setAttribute("aria-pressed","false")})}
  function clearWrong(){
    if(assoc.wrongTimeout)clearTimeout(assoc.wrongTimeout);assoc.wrongTimeout=null;assoc.wrong=null;$$(".assoc-card.wrong").forEach(b=>b.classList.remove("wrong"));
  }
  function tryAssociation(id,middle=[]){
    if(assoc.selected===null||assoc.finished||assoc.matched.has(id))return;
    const l=assoc.selected;clearWrong();assoc.tries++;
    if(l===id){
      const color=pairColors[l%pairColors.length];assoc.matched.add(l);assoc.lines.push({l,r:id,middle,color});
      for(const card of [leftCard(l),rightCard(id)]){
        card.classList.add("matched");card.style.setProperty("--pair-color",color);card.setAttribute("aria-label",card.getAttribute("aria-label")+", par encontrado");card.disabled=true;
      }
      clearSelection();tone("match");$("#assocStatus").textContent="Muito bem! Você encontrou o par!";
      if(assoc.matched.size===assoc.size){
        assoc.ended=Date.now();assoc.finished=true;$("#assocStatus").textContent="Parabéns! Todos os pares estão ligados!";
        const round=assoc;
        setTimeout(()=>{if(assoc===round&&active==="associate")celebrate("Que combinação!", "Você ligou os "+round.size+" pares em "+formatTime((round.ended-round.started)/1000)+" e fez "+round.tries+" tentativas!",newAssociation,"Nova rodada")},350);
      }
    }else{
      assoc.wrong={l,r:id,middle};leftCard(l).classList.add("wrong");rightCard(id).classList.add("wrong");tone("miss");$("#assocStatus").textContent="Quase! Tente ligar a outra imagem.";
      const round=assoc;assoc.wrongTimeout=setTimeout(()=>{if(assoc===round){clearWrong();drawAssoc()}},700);
    }
    updateAssoc();drawAssoc();
  }
  function findRight(e){
    const target=document.elementFromPoint(e.clientX,e.clientY)?.closest(".assoc-card[data-side='right']");
    if(target&&board.contains(target))return Number(target.dataset.pair);
    // Also accept a release on the small connecting dot.
    const rect=assocCanvas.getBoundingClientRect();
    const p=pointAt(e.clientX,e.clientY);
    for(const b of $$("#assocRight .assoc-card")){
      const id=Number(b.dataset.pair),d=anchor(id,"right");
      if(Math.abs(p.x-d.x)*rect.width<=21&&Math.abs(p.y-d.y)*rect.height<=24)return id;
    }
    return null;
  }
  board.addEventListener("pointerdown",e=>{
    if(assoc.finished||e.button>0||assoc.drag)return;
    const card=e.target.closest(".assoc-card");
    if(!card||card.disabled)return;
    const id=Number(card.dataset.pair);
    if(card.dataset.side==="left"){
      e.preventDefault();selectLeft(id);
      assoc.drag={id,pointerId:e.pointerId,x:e.clientX,y:e.clientY,points:[],moved:false};
      try{board.setPointerCapture(e.pointerId)}catch{}
      tone();drawAssoc();
    }else if(assoc.selected!==null){e.preventDefault();tryAssociation(id)}
  });
  board.addEventListener("pointermove",e=>{
    const d=assoc.drag;if(!d||e.pointerId!==d.pointerId)return;e.preventDefault();
    if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>5)d.moved=true;
    if(!d.moved)return;
    const p=clampedPoint(e,d.id),last=d.points.at(-1);
    if(!last||Math.hypot((p.x-last.x)*board.clientWidth,(p.y-last.y)*board.clientHeight)>1.7)d.points.push(p);
    drawAssoc();
  });
  function stopAssocDrag(e,cancel=false){
    const d=assoc.drag;if(!d||e.pointerId!==d.pointerId)return;
    const id=cancel?null:findRight(e);
    assoc.drag=null;pen.hidden=true;
    if(board.hasPointerCapture(e.pointerId))try{board.releasePointerCapture(e.pointerId)}catch{}
    if(id!==null&&!assoc.matched.has(id))tryAssociation(id,d.moved?d.points:[]);
    else drawAssoc();
  }
  board.addEventListener("pointerup",e=>stopAssocDrag(e));
  board.addEventListener("pointercancel",e=>stopAssocDrag(e,true));
  board.addEventListener("lostpointercapture",e=>{if(assoc.drag?.pointerId===e.pointerId)stopAssocDrag(e,true)});
  board.addEventListener("click",e=>{
    if(e.detail!==0)return;const card=e.target.closest(".assoc-card");if(!card||card.disabled)return;
    const id=Number(card.dataset.pair);
    if(card.dataset.side==="left")selectLeft(id);else tryAssociation(id);
  });
  $$(".assoc-theme").forEach(b=>b.addEventListener("click",()=>{
    if(assocTheme===b.dataset.assocTheme)return;assocTheme=b.dataset.assocTheme;
    $$(".assoc-theme").forEach(c=>{const selected=c===b;c.classList.toggle("selected",selected);c.setAttribute("aria-pressed",String(selected))});
    tone();newAssociation();
  }));
  $$("[data-assoc-size]").forEach(b=>b.addEventListener("click",()=>{
    const size=Number(b.dataset.assocSize);if(size===assocSize)return;
    assocSize=size;
    $$("[data-assoc-size]").forEach(c=>{const selected=c===b;c.classList.toggle("selected",selected);c.setAttribute("aria-pressed",String(selected))});
    tone();newAssociation();
  }));
  $("#newAssociation").addEventListener("click",()=>{tone();newAssociation()});
  if(window.ResizeObserver)new ResizeObserver(()=>drawAssoc()).observe(board);else window.addEventListener("resize",drawAssoc);

  // Caça às baratas: o jogo usa um alvo por vez e relógio real de partida.
  const arena=$("#roachArena"),target=$("#roachTarget"),sprite=$("#roachSprite"),slipper=$("#slipperPointer"),strike=$("#slipperStrike"),point=$("#roachPoint"),overlay=$("#roachOverlay");
  const configs=[{name:"Fácil",speed:84,scale:1},{name:"Médio",speed:132,scale:.89},{name:"Difícil",speed:232,scale:.79}];
  const roachImages=["assets/roach-walk-1.webp","assets/roach-walk-2.webp","assets/roach-crushed.webp"];
  roachImages.forEach(src=>{let img=new Image();img.src=src});
  let roachLevel=0,roachDuration=30,roach={},roachFrame=0,slapTimeout=0,pointTimeout=0,hasMouse=false,lastMouse=null;
  function updateRoach(){
    const secs=Math.ceil(Math.max(0,roach.remaining));
    const t=formatTime(secs);
    if($("#roachTime").textContent!==t)$("#roachTime").textContent=t;
    $("#roachScore").textContent=String(roach.score);
    $("#roachLevel").textContent=configs[roachLevel].name;
    $("#roachProgress").style.width=clamp(roach.remaining/roachDuration*100,0,100)+"%";
  }
  function stopFrame(){if(roachFrame)cancelAnimationFrame(roachFrame);roachFrame=0}
  function hideEffects(){clearTimeout(slapTimeout);clearTimeout(pointTimeout);strike.hidden=true;point.hidden=true;slipper.hidden=true}
  function renderRoachControls(){
    const running=roach.status==="running",paused=roach.status==="paused",finished=roach.status==="finished";
    arena.classList.toggle("is-running",running);
    const label=running?'Pausar <span>Ⅱ</span>':paused?'Continuar <span>▶</span>':finished?'Jogar de novo <span>▶</span>':'Começar <span>▶</span>';
    if($("#roachStart").innerHTML!==label)$("#roachStart").innerHTML=label;
    $$(".roach-layout [data-roach-level],.roach-layout [data-roach-sec]").forEach(b=>{b.disabled=running||paused});
    overlay.hidden=running;
    if(!running){
      $("#roachOverlayTitle").textContent=paused?"Pausa na brincadeira!":finished?"Tempo acabou!":"Pegue o chinelo!";
      $("#roachOverlayText").textContent=paused?"Continue quando estiver pronto.":finished?"Você acertou "+roach.score+(roach.score===1?" barata.":" baratas."):"Acerte quantas baratas conseguir.";
      $("#roachOverlayStart").innerHTML=paused?'Continuar partida <span>▶</span>':finished?'Jogar de novo <span>▶</span>':'Começar partida <span>▶</span>';
    }
  }
  function resetRoach(){
    stopFrame();hideEffects();roach={status:"ready",remaining:roachDuration,deadline:0,score:0,x:0,y:0,vx:0,vy:0,size:80,hitAt:0,lastFrame:0,turnAt:0,frameIndex:-1,lastStats:0};
    target.hidden=true;target.disabled=false;target.classList.remove("crushed");$("#roachStatus").textContent="Pronto para caçar?";updateRoach();renderRoachControls();
  }
  function dimensions(){
    return {w:arena.clientWidth,h:arena.clientHeight};
  }
  function limit(n,min,max){return max<min?(max+min)/2:clamp(n,min,max)}
  function setVelocity(angle,w){
    const speed=configs[roachLevel].speed*limit(w/600,.72,1.25)*(1+Math.min(roach.score,15)*.012);
    roach.vx=Math.cos(angle)*speed;roach.vy=Math.sin(angle)*speed;
  }
  function placeTarget(){
    target.style.left=roach.x+"px";target.style.top=roach.y+"px";target.style.setProperty("--roach-angle",(Math.atan2(roach.vy,roach.vx)*180/Math.PI+90)+"deg");
  }
  function spawnRoach(){
    const {w,h}=dimensions();if(!w||!h)return;
    const oldX=roach.x,oldY=roach.y,marginMin=Math.min(w,h);
    roach.size=clamp(marginMin*.235*configs[roachLevel].scale,55,102);target.style.setProperty("--roach-size",roach.size+"px");
    const margin=roach.size*.53+4;
    let x,y;
    for(let i=0;i<8;i++){x=margin+Math.random()*Math.max(0,w-margin*2);y=margin+Math.random()*Math.max(0,h-margin*2);if(Math.hypot(x-oldX,y-oldY)>roach.size*1.2)break}
    roach.x=limit(x,margin,w-margin);roach.y=limit(y,margin,h-margin);
    setVelocity(Math.random()*Math.PI*2,w);roach.hitAt=0;roach.turnAt=performance.now()+600+Math.random()*700;roach.frameIndex=-1;
    target.hidden=false;target.disabled=false;target.classList.remove("crushed");sprite.src=roachImages[0];placeTarget();
  }
  function finishRoach(){
    if(roach.status!=="running")return;
    stopFrame();roach.remaining=0;roach.status="finished";target.hidden=true;hideEffects();updateRoach();renderRoachControls();
    $("#roachStatus").textContent="Fim da partida! Você acertou "+roach.score+(roach.score===1?" barata.":" baratas.");
    const round=roach;
    if(active==="roach")celebrate("Tempo acabou!", "Você acertou "+round.score+(round.score===1?" barata":" baratas")+" em "+roachDuration+" segundos!",()=>{resetRoach();startRoach()},"Jogar de novo");
  }
  function tickRoach(now){
    roachFrame=0;
    if(roach.status!=="running")return;
    roach.remaining=Math.max(0,(roach.deadline-Date.now())/1000);
    if(roach.remaining<=0){finishRoach();return}
    const dt=roach.lastFrame?Math.min(.055,(now-roach.lastFrame)/1000):0;roach.lastFrame=now;
    if(roach.hitAt){if(now>=roach.hitAt+430)spawnRoach()}
    else{
      const {w,h}=dimensions();
      if(w&&h){
        const margin=roach.size*.53+4;
        if(now>=roach.turnAt){setVelocity(Math.atan2(roach.vy,roach.vx)+(Math.random()-.5)*1.4,w);roach.turnAt=now+650+Math.random()*850}
        roach.x+=roach.vx*dt;roach.y+=roach.vy*dt;
        if(roach.x<=margin||roach.x>=w-margin){roach.x=limit(roach.x,margin,w-margin);roach.vx=roach.x<=margin?Math.abs(roach.vx):-Math.abs(roach.vx)}
        if(roach.y<=margin||roach.y>=h-margin){roach.y=limit(roach.y,margin,h-margin);roach.vy=roach.y<=margin?Math.abs(roach.vy):-Math.abs(roach.vy)}
        placeTarget();
        const frame=Math.floor(now/105)%2;
        if(frame!==roach.frameIndex){roach.frameIndex=frame;sprite.src=roachImages[frame]}
      }
    }
    if(now-roach.lastStats>=100){roach.lastStats=now;updateRoach()}
    roachFrame=requestAnimationFrame(tickRoach);
  }
  function pauseRoach(){
    if(roach.status!=="running")return;
    roach.remaining=Math.max(0,(roach.deadline-Date.now())/1000);
    if(roach.remaining<=0){finishRoach();return}
    stopFrame();roach.status="paused";target.hidden=true;hideEffects();updateRoach();renderRoachControls();$("#roachStatus").textContent="Partida pausada.";
  }
  function startRoach(){
    if(roach.status==="running"){pauseRoach();return}
    const paused=roach.status==="paused";
    if(!paused)resetRoach();
    roach.status="running";roach.deadline=Date.now()+roach.remaining*1000;roach.lastFrame=0;roach.lastStats=0;
    renderRoachControls();$("#roachStatus").textContent="Acerte a barata com o chinelo!";
    if(!paused||roach.hitAt)spawnRoach();else{target.hidden=false;placeTarget()}
    updateRoach();if(hasMouse&&lastMouse){slipper.hidden=false;moveSlipper(lastMouse.x,lastMouse.y)}
    tone();roachFrame=requestAnimationFrame(tickRoach);
  }
  function arenaPoint(e){const r=arena.getBoundingClientRect();return {x:e.clientX-r.left-arena.clientLeft,y:e.clientY-r.top-arena.clientTop}}
  function moveSlipper(x,y){slipper.style.left=x+"px";slipper.style.top=y+"px"}
  function slap(x,y){
    clearTimeout(slapTimeout);slipper.hidden=true;strike.hidden=true;strike.style.left=x+"px";strike.style.top=y+"px";void strike.offsetWidth;strike.hidden=false;
    const round=roach;slapTimeout=setTimeout(()=>{strike.hidden=true;if(roach===round&&roach.status==="running"&&hasMouse&&lastMouse){slipper.hidden=false;moveSlipper(lastMouse.x,lastMouse.y)}},350);
  }
  function hitRoach(x,y){
    if(roach.status!=="running"||roach.hitAt||target.hidden)return false;
    roach.score++;roach.hitAt=performance.now();target.disabled=true;sprite.src=roachImages[2];target.classList.add("crushed");updateRoach();
    clearTimeout(pointTimeout);point.hidden=true;point.style.left=roach.x+"px";point.style.top=roach.y+"px";void point.offsetWidth;point.hidden=false;pointTimeout=setTimeout(()=>point.hidden=true,620);
    $("#roachStatus").textContent=roach.score===1?"Acertou a primeira!":"Acertou! Continue assim!";tone("match");return true;
  }
  arena.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse"&&roach.status==="running"){hasMouse=true;const p=arenaPoint(e);lastMouse=p;moveSlipper(p.x,p.y);slipper.hidden=false}});
  arena.addEventListener("pointermove",e=>{
    if(e.pointerType!=="mouse"||roach.status!=="running")return;hasMouse=true;const p=arenaPoint(e);lastMouse=p;moveSlipper(p.x,p.y);if(strike.hidden)slipper.hidden=false;
  });
  arena.addEventListener("pointerleave",()=>{hasMouse=false;lastMouse=null;slipper.hidden=true});
  arena.addEventListener("pointerdown",e=>{
    if(roach.status!=="running"||e.button>0)return;
    e.preventDefault();const p=arenaPoint(e);if(e.pointerType!=="mouse")hasMouse=false;
    slap(p.x,p.y);
    const direct=e.target.closest("#roachTarget");
    const near=Math.hypot(p.x-roach.x,p.y-roach.y)<roach.size*.48;
    if((direct||near)&&hitRoach(p.x,p.y))return;
    tone("tap");
    if(!roach.hitAt)$("#roachStatus").textContent="Quase! Tente acertar de novo.";
  });
  target.addEventListener("click",e=>{if(e.detail===0&&roach.status==="running"){slap(roach.x,roach.y);hitRoach(roach.x,roach.y)}});
  $("#roachStart").addEventListener("click",startRoach);$("#roachOverlayStart").addEventListener("click",startRoach);$("#roachReset").addEventListener("click",()=>{tone();resetRoach()});
  $$(".roach-layout [data-roach-level]").forEach(b=>b.addEventListener("click",()=>{
    roachLevel=Number(b.dataset.roachLevel);$$(".roach-layout [data-roach-level]").forEach(c=>{c.classList.toggle("selected",c===b);c.setAttribute("aria-pressed",String(c===b))});resetRoach();tone();
  }));
  $$(".roach-layout [data-roach-sec]").forEach(b=>b.addEventListener("click",()=>{
    roachDuration=Number(b.dataset.roachSec);$$(".roach-layout [data-roach-sec]").forEach(c=>{c.classList.toggle("selected",c===b);c.setAttribute("aria-pressed",String(c===b))});resetRoach();tone();
  }));
  document.addEventListener("tointoin:navigation",e=>{
    if(e.detail.from==="roach"&&e.detail.to!=="roach")pauseRoach();
    if(e.detail.to==="associate")requestAnimationFrame(drawAssoc);
    if(e.detail.from==="associate"&&e.detail.to!=="associate"&&assoc.drag){const id=assoc.drag.pointerId;assoc.drag=null;pen.hidden=true;if(board.hasPointerCapture(id))try{board.releasePointerCapture(id)}catch{}}
  });
  newAssociation();resetRoach();
  setInterval(()=>{
    if(assoc.started&&!assoc.finished)updateAssoc();
    if(roach.status==="running"&&Date.now()>=roach.deadline)finishRoach();
  },180);
})();
