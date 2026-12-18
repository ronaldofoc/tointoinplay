"use strict";
(() => {
  const themes={
    shapes:["Quadrado","Triângulo","Coração","Círculo","Estrela","Retângulo","Oval","Hexágono"],
    animals:["Elefante","Girafa","Peixe","Borboleta","Coelho","Tartaruga","Cachorro","Papagaio"],
    objects:["Avião","Carro","Violão","Guarda-chuva","Tênis","Caneca","Maçã","Folha"]
  };
  const board=$("#woodPuzzle"),current=$("#puzzleCurrent"),pieceImage=$("#currentPieceImage"),ghost=$("#puzzleGhost");
  let puzzleTheme="shapes",puzzle={};
  const asset=(theme,id)=>"assets/puzzle-"+theme+"-"+id+".webp";
  const slotFor=id=>board.querySelector('.puzzle-slot[data-id="'+id+'"]');
  const names=()=>themes[puzzleTheme];
  function updatePuzzle(){
    $("#puzzleScore").textContent=puzzle.filled.size+" / 8";
    $("#puzzleRemaining").textContent=String(puzzle.queue.length);
    $("#puzzleProgress").style.width=puzzle.filled.size/8*100+"%";
    $("#puzzleTime").textContent=formatTime(puzzle.started?((puzzle.ended||Date.now())-puzzle.started)/1000:0);
  }
  function createSlot(id){
    const b=document.createElement("button");b.type="button";b.className="puzzle-slot";b.dataset.id=id;b.setAttribute("aria-label","Espaço de "+names()[id].toLowerCase());
    const inner=document.createElement("span");inner.className="puzzle-slot-inner";inner.style.setProperty("--piece-url",'url("'+asset(puzzleTheme,id)+'")');
    const hole=document.createElement("span");hole.className="puzzle-silhouette";
    const img=document.createElement("img");img.src=asset(puzzleTheme,id);img.alt="";img.draggable=false;
    const check=document.createElement("span");check.className="slot-check";check.textContent="✓";check.setAttribute("aria-hidden","true");
    inner.append(hole,img);b.append(inner,check);return b;
  }
  function stopGhost(){
    if(puzzle.drag){
      const id=puzzle.drag.pointerId;puzzle.drag=null;
      if(current.hasPointerCapture(id))try{current.releasePointerCapture(id)}catch{}
    }
    ghost.hidden=true;ghost.classList.remove("returning");current.classList.remove("dragging");board.querySelectorAll(".over").forEach(s=>s.classList.remove("over"));
  }
  function showCurrent(){
    current.classList.remove("selected","dragging");current.setAttribute("aria-pressed","false");puzzle.selected=false;
    const id=puzzle.queue[0];
    if(id===undefined){current.hidden=true;$("#puzzlePieceName").textContent="Bolsa vazia!";$("#puzzleBagText").textContent="Você encaixou todas as peças.";return}
    const url=asset(puzzleTheme,id);
    pieceImage.src=url;current.hidden=false;current.disabled=false;current.setAttribute("aria-label","Pegar "+names()[id].toLowerCase());$("#puzzlePieceName").textContent=names()[id];$("#puzzleBagText").textContent="Pegue a peça da bolsa e arraste.";
  }
  function newPuzzle(){
    stopGhost();
    if(puzzle.nextTimeout)clearTimeout(puzzle.nextTimeout);if(puzzle.returnTimeout)clearTimeout(puzzle.returnTimeout);
    const ids=Array.from({length:names().length},(_,i)=>i);
    puzzle={queue:shuffle([...ids]),filled:new Set(),started:0,ended:0,finished:false,drag:null,selected:false,locked:false,nextTimeout:null,returnTimeout:null};
    board.replaceChildren();shuffle([...ids]).forEach(id=>board.append(createSlot(id)));
    $("#puzzleStatus").textContent="Pegue a primeira peça da bolsa!";showCurrent();updatePuzzle();
  }
  function beginPuzzle(){if(!puzzle.started)puzzle.started=Date.now();}
  function selectPiece(){
    if(puzzle.locked||puzzle.finished||!puzzle.queue.length)return;
    beginPuzzle();puzzle.selected=true;current.classList.add("selected");current.setAttribute("aria-pressed","true");
    $("#puzzleStatus").textContent="Encontre o espaço que combina com "+names()[puzzle.queue[0]].toLowerCase()+"!";
  }
  function sparks(slot){
    const palette=["#fff4b6","#ffdf65","#5bbf84","#b692f4","#ffad94","#fff"];
    for(let i=0;i<8;i++){
      const s=document.createElement("span");s.className="slot-spark";s.textContent=i%3===0?"★":"✦";
      const a=i*Math.PI/4;
      const distance=Math.max(25,Math.min(58,slot.clientWidth*.52));
      s.style.setProperty("--sx",Math.cos(a)*distance+"px");s.style.setProperty("--sy",Math.sin(a)*distance+"px");s.style.setProperty("--spark-color",palette[i%palette.length]);
      slot.append(s);setTimeout(()=>s.remove(),760);
    }
  }
  function returnToBag(){
    if(ghost.hidden){current.classList.remove("dragging");return}
    const round=puzzle,r=current.getBoundingClientRect();
    ghost.classList.add("returning");ghost.style.left=r.left+r.width/2+"px";ghost.style.top=r.top+r.height/2+"px";
    puzzle.locked=true;
    puzzle.returnTimeout=setTimeout(()=>{if(puzzle!==round)return;ghost.hidden=true;ghost.classList.remove("returning");current.classList.remove("dragging");puzzle.locked=false;puzzle.returnTimeout=null;selectPiece()},235);
  }
  function placePiece(slot,fromDrag=false){
    if(!slot||puzzle.finished||puzzle.locked||!puzzle.queue.length)return false;
    const expected=puzzle.queue[0],id=Number(slot.dataset.id);
    if(puzzle.filled.has(id)){if(fromDrag)returnToBag();return false}
    beginPuzzle();
    if(id!==expected){
      slot.classList.remove("wrong");void slot.offsetWidth;slot.classList.add("wrong");setTimeout(()=>slot.classList.remove("wrong"),380);
      $("#puzzleStatus").textContent="Quase! Essa peça tem outro formato. Tente de novo!";tone("miss");
      if(fromDrag)returnToBag();return false;
    }
    ghost.hidden=true;ghost.classList.remove("returning");current.classList.remove("dragging","selected");
    puzzle.filled.add(id);puzzle.queue.shift();puzzle.selected=false;puzzle.locked=true;
    slot.classList.add("filled","success");slot.disabled=true;slot.setAttribute("aria-label",names()[id]+" encaixado");sparks(slot);tone("match");
    current.hidden=true;$("#puzzleStatus").textContent="Perfeito! A peça encaixou!";
    updatePuzzle();
    const round=puzzle;
    if(!puzzle.queue.length){
      puzzle.finished=true;puzzle.ended=Date.now();puzzle.locked=false;showCurrent();updatePuzzle();$("#puzzleStatus").textContent="Parabéns! Todas as peças estão encaixadas!";
      puzzle.nextTimeout=setTimeout(()=>{if(puzzle===round&&active==="puzzle")celebrate("Tabuleiro completo!","Você encaixou as 8 peças em "+formatTime((round.ended-round.started)/1000)+". Muito bem!",newPuzzle,"Nova rodada")},620);
    }else{
      $("#puzzlePieceName").textContent="Muito bem!";$("#puzzleBagText").textContent="A próxima peça está chegando.";
      puzzle.nextTimeout=setTimeout(()=>{if(puzzle!==round)return;puzzle.nextTimeout=null;puzzle.locked=false;showCurrent();$("#puzzleStatus").textContent="Agora pegue a próxima peça!"},440);
    }
    return true;
  }
  function slotAt(e){
    const s=document.elementFromPoint(e.clientX,e.clientY)?.closest(".puzzle-slot");
    return s&&board.contains(s)?s:null;
  }
  function updateDrag(e){
    if(!puzzle.drag||puzzle.drag.pointerId!==e.pointerId)return;
    e.preventDefault();
    if(Math.hypot(e.clientX-puzzle.drag.x,e.clientY-puzzle.drag.y)>5)puzzle.drag.moved=true;
    ghost.style.left=e.clientX+"px";ghost.style.top=e.clientY+"px";
    const slot=slotAt(e);
    board.querySelectorAll(".over").forEach(s=>{if(s!==slot)s.classList.remove("over")});
    if(slot&&!slot.disabled)slot.classList.add("over");
  }
  current.addEventListener("pointerdown",e=>{
    if(puzzle.locked||puzzle.finished||puzzle.drag||e.button>0)return;
    e.preventDefault();selectPiece();tone();
    puzzle.drag={pointerId:e.pointerId,x:e.clientX,y:e.clientY,moved:false};try{current.setPointerCapture(e.pointerId)}catch{}
    const slot=board.querySelector(".puzzle-slot-inner"),rect=slot?.getBoundingClientRect();
    ghost.src=asset(puzzleTheme,puzzle.queue[0]);ghost.style.width=(rect?.width||90)+"px";ghost.style.height=(rect?.height||90)+"px";ghost.style.left=e.clientX+"px";ghost.style.top=e.clientY+"px";ghost.classList.remove("returning");ghost.hidden=false;current.classList.add("dragging");
  });
  current.addEventListener("pointermove",updateDrag);
  function finishDrag(e,cancel=false){
    const d=puzzle.drag;if(!d||d.pointerId!==e.pointerId)return;
    const s=cancel?null:slotAt(e);puzzle.drag=null;
    if(current.hasPointerCapture(e.pointerId))try{current.releasePointerCapture(e.pointerId)}catch{}
    board.querySelectorAll(".over").forEach(b=>b.classList.remove("over"));
    if(s&&!s.disabled){placePiece(s,true);return}
    if(!d.moved||cancel){ghost.hidden=true;current.classList.remove("dragging");selectPiece();return}
    returnToBag();
  }
  current.addEventListener("pointerup",e=>finishDrag(e));current.addEventListener("pointercancel",e=>finishDrag(e,true));
  current.addEventListener("lostpointercapture",e=>{if(puzzle.drag?.pointerId===e.pointerId)finishDrag(e,true)});
  current.addEventListener("click",e=>{if(e.detail===0)selectPiece()});
  board.addEventListener("click",e=>{const slot=e.target.closest(".puzzle-slot");if(puzzle.selected&&!puzzle.drag&&!slot?.disabled)placePiece(slot,false)});
  $$(".puzzle-theme").forEach(b=>b.addEventListener("click",()=>{
    if(puzzleTheme===b.dataset.puzzleTheme)return;puzzleTheme=b.dataset.puzzleTheme;
    $$(".puzzle-theme").forEach(c=>{c.classList.toggle("selected",c===b);c.setAttribute("aria-pressed",String(c===b))});newPuzzle();tone();
  }));
  $("#newPuzzle").addEventListener("click",()=>{newPuzzle();tone()});
  document.addEventListener("tointoin:navigation",e=>{if(e.detail.from==="puzzle"&&e.detail.to!=="puzzle"){stopGhost();if(puzzle.returnTimeout){clearTimeout(puzzle.returnTimeout);puzzle.returnTimeout=null;puzzle.locked=false;showCurrent()}}});
  newPuzzle();setInterval(()=>{if(puzzle.started&&!puzzle.finished)updatePuzzle()},200);
})();
