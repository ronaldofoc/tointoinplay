"use strict";
(() => {
  const arena=$("#raceArena"), player=$("#racePlayer"), vehicleImage=$("#racePlayerImg"), obstacles=$("#raceObstacles");
  const overlay=$("#raceOverlay"), overlayTitle=$("#raceOverlayTitle"),overlayText=$("#raceOverlayText"), overlayImage=$("#raceOverlayImage");
  const status=$("#raceStatus"), flash=$("#raceFlash"), plus=$("#racePlus");
  const clamp=(n,low,high)=>Math.max(low,Math.min(high,n));
  const assets={
    car:{label:"Carro",width:.132,ratio:1.86},motorcycle:{label:"Moto",width:.083,ratio:2.35},truck:{label:"Caminhão",width:.17,ratio:2.04},
    boat:{label:"Lancha",width:.14,ratio:2.13},jetski:{label:"Jet ski",width:.09,ratio:2.30},
    pothole:{label:"Buraco",width:.20,ratio:.67},barrier:{label:"Cavalete",width:.19,ratio:.64},parked:{label:"Carro parado",width:.15,ratio:1.83},
    buoy:{label:"Boia",width:.14,ratio:1},log:{label:"Tronco",width:.20,ratio:.60},rocks:{label:"Pedras",width:.19,ratio:.82},lifering:{label:"Boia circular",width:.15,ratio:1}
  };
  const url=id=>"assets/race-"+id+".webp";
  const courses={
    road:{vehicles:["car","motorcycle","truck"],hazards:["pothole","barrier","parked"],ready:"Pronto para dirigir?",start:"Começar corrida",prompt:"Desvie dos buracos, cavaletes e carros parados!"},
    sea:{vehicles:["boat","jetski"],hazards:["buoy","lifering","rocks","log"],ready:"Pronto para navegar?",start:"Começar passeio",prompt:"Desvie das boias, pedras e objetos flutuantes!"},
    river:{vehicles:["boat","jetski"],hazards:["log","rocks","buoy"],ready:"Vamos explorar o rio?",start:"Começar passeio",prompt:"Desvie dos troncos, pedras e boias do rio!"}
  };
  const levels=[
    {name:"Fácil",speed:.22,gap:1.65,double:0},
    {name:"Médio",speed:.31,gap:1.28,double:.21},
    {name:"Difícil",speed:.44,gap:1.0,double:.42}
  ];
  const lanes=[.25,.5,.75], cached={};
  // Warm the image cache; the race also works while images finish loading.
  for(const id of Object.keys(assets)){const im=new Image();im.src=url(id);cached[id]=im;}
  let course="road",vehicle="car",difficulty=0,vehicleChoice={road:"car",sea:"boat",river:"boat"};
  let game, raf=0,lastFrame=0,measure={w:560,h:500},effectTimer=0,scoreTimer=0,dragId=null;
  let bests={};
  try{const records=JSON.parse(localStorage.getItem("tointoin.race.records")||"{}");if(records&&typeof records==="object")bests=records}catch{}
  const key=()=>course+":"+difficulty;
  const record=()=>Math.max(0,Number(bests[key()])||0);
  const saveRecord=()=>{
    if(game.score<=record())return;
    bests[key()]=game.score;try{localStorage.setItem("tointoin.race.records",JSON.stringify(bests))}catch{}
  };
  function actualSize(){
    if(arena.clientWidth>0&&arena.clientHeight>0)measure={w:arena.clientWidth,h:arena.clientHeight};
    return measure;
  }
  function dimensions(id,isPlayer=false){
    const {w,h}=measure,spec=assets[id],im=cached[id];
    const ratio=(im.complete&&im.naturalWidth&&im.naturalHeight)?im.naturalHeight/im.naturalWidth:spec.ratio;
    let width=w*spec.width;
    // Keep obstacle sizes manageable on wide screens and make mobile targets legible.
    width=clamp(width,isPlayer?26:31,isPlayer?104:118);
    let height=width*ratio;
    const heightMax=h*(isPlayer?.23:.22);
    if(height>heightMax){height=heightMax;width=height/ratio}
    return {width,height};
  }
  function displayHearts(){
    $("#raceLives").textContent=["♥","♥","♥"].map((h,i)=>i<game.lives?h:"♡").join(" ");
    $("#raceLives").setAttribute("aria-label",game.lives+(game.lives===1?" vida":" vidas"));
  }
  function updateStats(){
    $("#raceScore").textContent=game.score;
    $("#raceTime").textContent=formatTime(game.elapsed);
    displayHearts();$("#raceRecord").textContent=Math.max(record(),game.score);
  }
  function selectedControl(selector,selected){
    $$(selector).forEach(b=>{const yes=selected(b);b.classList.toggle("selected",yes);b.setAttribute("aria-pressed",String(yes))});
  }
  function renderSettings(){
    selectedControl("[data-race-course]",b=>b.dataset.raceCourse===course);
    selectedControl("[data-race-level]",b=>Number(b.dataset.raceLevel)===difficulty);
    selectedControl("[data-race-vehicle]",b=>b.dataset.raceVehicle===vehicle);
    $$("#raceVehicles [data-race-vehicle]").forEach(b=>{b.hidden=!courses[course].vehicles.includes(b.dataset.raceVehicle);});
    $("#raceVehicles").dataset.vehicleCount=String(courses[course].vehicles.length);
    arena.dataset.course=course;
    vehicleImage.src=url(vehicle);overlayImage.src=url(vehicle);
  }
  function showControls(){
    const running=game.status==="running",paused=game.status==="paused",finished=game.status==="finished";
    arena.dataset.status=game.status;
    overlay.hidden=running;
    const locked=running||paused;
    $$("[data-race-course],[data-race-level],[data-race-vehicle]").forEach(b=>b.disabled=locked);
    const text=running?"Pausar":paused?"Continuar":finished?"Jogar novamente":"Começar";
    $("#raceStart").innerHTML=text+(running?' <span>Ⅱ</span>':' <span>▶</span>');
    $("#racePause").innerHTML=(running?"Ⅱ":"▶")+" <span>"+text+"</span>";
    $("#racePause").setAttribute("aria-label",text+" a corrida");
    $("#raceLeft").disabled=!running;$("#raceRight").disabled=!running;
    if(paused){overlayTitle.textContent="Corrida pausada";overlayText.textContent="Continue quando estiver pronto.";$("#raceOverlayStart").textContent="Continuar";}
    else if(finished){
      overlayTitle.textContent=game.score>=8?"Que aventura!":"Fim da corrida!";
      overlayText.textContent="Você desviou de "+game.score+(game.score===1?" obstáculo":" obstáculos")+" em "+formatTime(game.elapsed)+".";
      $("#raceOverlayStart").textContent="Jogar de novo";
    }else{
      overlayTitle.textContent=courses[course].ready;
      overlayText.textContent=courses[course].prompt;
      $("#raceOverlayStart").textContent=courses[course].start;
    }
  }
  function stopFrame(){if(raf)cancelAnimationFrame(raf);raf=0;lastFrame=0}
  function clearEffects(){
    clearTimeout(effectTimer);clearTimeout(scoreTimer);
    flash.hidden=true;plus.hidden=true;player.classList.remove("race-hit","race-shield");arena.classList.remove("race-bump");
  }
  function reset(){
    stopFrame();clearEffects();dragId=null;arena.scrollTop=0;arena.scrollLeft=0;obstacles.replaceChildren();
    game={status:"ready",elapsed:0,score:0,lives:3,x:.5,targetX:.5,lean:0,shift:0,objects:[],next:.68,shield:0,lastHud:-1};
    renderSettings();updateStats();showControls();status.textContent="Pronto para a aventura?";draw();
  }
  function draw(){
    if(!game)return;
    const {w,h}=actualSize(),size=dimensions(vehicle,true);
    const py=h*.83;
    if(player.style.width!==size.width+"px")player.style.width=size.width+"px";
    if(player.style.height!==size.height+"px")player.style.height=size.height+"px";
    player.style.transform=`translate3d(${game.x*w}px,${py}px,0) translate(-50%,-50%) rotate(${game.lean}deg)`;
    arena.style.setProperty("--race-shift",game.shift.toFixed(2)+"px");
    for(const o of game.objects){
      const d=dimensions(o.type);
      if(o.node.style.width!==d.width+"px")o.node.style.width=d.width+"px";
      if(o.node.style.height!==d.height+"px")o.node.style.height=d.height+"px";
      o.node.style.transform=`translate3d(${o.x*w}px,${o.y*h}px,0) translate(-50%,-50%) rotate(${o.angle}deg)`;
    }
  }
  function createObstacle(lane,type,y){
    const el=document.createElement("div");el.className="race-obstacle";el.dataset.type=type;
    const img=document.createElement("img");img.src=url(type);img.alt="";img.draggable=false;el.append(img);
    obstacles.append(el);
    const fixed=["parked","barrier","pothole"].includes(type);
    return {node:el,x:lanes[lane],y,type,angle:fixed?0:(Math.random()-.5)*22,passed:false,hit:false};
  }
  function spawn(){
    const config=levels[difficulty],order=shuffle([0,1,2]);
    const types=courses[course].hazards;
    // A pair of obstacles may share a row, but one clear lane is always left open.
    const count=Math.random()<config.double?2:1;
    for(let i=0;i<count;i++){
      const type=types[Math.floor(Math.random()*types.length)];
      game.objects.push(createObstacle(order[i],type,-.12));
    }
    game.next=Math.max(.78,config.gap-Math.min(.22,game.elapsed*.0016))*(.9+Math.random()*.20);
  }
  function hit(o){
    o.hit=true;o.passed=true;
    if(game.shield>game.elapsed)return;
    game.lives--;game.shield=game.elapsed+1.2;
    player.classList.add("race-hit","race-shield");arena.classList.add("race-bump");
    flash.hidden=false;status.textContent=game.lives>0?"Ops! "+game.lives+(game.lives===1?" vida restante.":" vidas restantes."):"Fim da corrida!";
    tone("miss");updateStats();
    clearTimeout(effectTimer);effectTimer=setTimeout(()=>{flash.hidden=true;arena.classList.remove("race-bump");player.classList.remove("race-hit")},400);
    if(game.lives<=0)finish();
  }
  function scorePoint(){
    game.score++;saveRecord();updateStats();
    plus.hidden=true;void plus.offsetWidth;plus.hidden=false;
    clearTimeout(scoreTimer);scoreTimer=setTimeout(()=>plus.hidden=true,600);
    if(game.score%5===0){status.textContent="Muito bem! "+game.score+" obstáculos desviados!";tone("match");}
    else if(game.shield<=game.elapsed)status.textContent="Boa! Continue desviando.";
  }
  function finish(){
    stopFrame();game.status="finished";dragId=null;saveRecord();updateStats();showControls();player.classList.remove("race-shield");
    status.textContent="Você desviou de "+game.score+(game.score===1?" obstáculo.":" obstáculos.");
    if(game.score>=8){tone("win");confetti();}
  }
  function tick(now){
    raf=0;if(game.status!=="running")return;
    const dt=lastFrame?Math.min(.055,Math.max(0,(now-lastFrame)/1000)):0;lastFrame=now;
    game.elapsed+=dt;
    const config=levels[difficulty],{w,h}=actualSize(),speed=config.speed*(1+Math.min(.35,game.elapsed*.002));
    game.shift=(game.shift+speed*h*dt)%23040;
    const pd=dimensions(vehicle,true);
    const oldX=game.x;game.x+=(game.targetX-game.x)*Math.min(1,dt*14);
    const goalLean=clamp((game.x-oldX)*130,-12,12);game.lean+=(goalLean-game.lean)*Math.min(1,dt*12);
    if(game.elapsed>=game.shield)player.classList.remove("race-shield");
    game.next-=dt;if(game.next<=0)spawn();
    const py=h*.83;
    for(const o of game.objects){
      o.y+=speed*dt;
      const d=dimensions(o.type),oy=o.y*h;
      // Slightly inset hitboxes are forgiving and follow each actual sprite's size.
      const hitX=Math.abs((o.x-game.x)*w)<(pd.width+d.width)*.37;
      const hitY=Math.abs(oy-py)<(pd.height+d.height)*.37;
      if(!o.passed&&hitX&&hitY){hit(o);if(game.status!=="running"){draw();return;}}
      if(!o.passed&&oy>py+(pd.height+d.height)*.47){o.passed=true;scorePoint();}
    }
    game.objects=game.objects.filter(o=>{if(o.y>1.16){o.node.remove();return false;}return true;});
    if(Math.floor(game.elapsed)!==game.lastHud){game.lastHud=Math.floor(game.elapsed);updateStats();}
    draw();raf=requestAnimationFrame(tick);
  }
  function pause(){
    if(game.status!=="running")return;
    stopFrame();dragId=null;game.status="paused";showControls();status.textContent="Corrida pausada.";
  }
  function start(){
    if(game.status==="running"){pause();return;}
    if(game.status==="finished")reset();
    game.status="running";lastFrame=0;status.textContent=course==="road"?"Desvie para os lados!":"Navegue para os lados!";
    showControls();tone();draw();raf=requestAnimationFrame(tick);
    if(window.innerWidth<=700)$("#racePanel").scrollIntoView({block:"start",behavior:"instant"});
    arena.focus({preventScroll:true});
  }
  function steer(x){
    if(game.status!=="running")return;
    const {w}=actualSize(),dw=dimensions(vehicle,true).width;
    const margin=Math.max(.14,.105+dw/(2*w));
    game.targetX=clamp(x,margin,1-margin);
  }
  function pointerSteer(e){
    const r=arena.getBoundingClientRect();
    if(r.width>0)steer((e.clientX-r.left-arena.clientLeft)/arena.clientWidth);
  }
  arena.addEventListener("pointerdown",e=>{
    if(game.status!=="running"||e.button>0)return;
    e.preventDefault();dragId=e.pointerId;try{arena.setPointerCapture(e.pointerId)}catch{}pointerSteer(e);
  });
  arena.addEventListener("pointermove",e=>{
    if(game.status==="running"&&(e.pointerType==="mouse"||dragId===e.pointerId)){pointerSteer(e);if(dragId===e.pointerId)e.preventDefault();}
  });
  arena.addEventListener("scroll",()=>{if(arena.scrollTop||arena.scrollLeft){arena.scrollTop=0;arena.scrollLeft=0}});
  const stopDrag=e=>{if(dragId===e.pointerId){dragId=null;try{if(arena.hasPointerCapture(e.pointerId))arena.releasePointerCapture(e.pointerId)}catch{}}};
  arena.addEventListener("pointerup",stopDrag);arena.addEventListener("pointercancel",stopDrag);arena.addEventListener("lostpointercapture",stopDrag);
  function step(dir){steer(game.targetX+dir*.265);}
  $("#raceLeft").addEventListener("click",()=>step(-1));$("#raceRight").addEventListener("click",()=>step(1));
  window.addEventListener("keydown",e=>{
    if(active!=="race"||game.status!=="running")return;
    if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();step(e.key==="ArrowLeft"?-1:1);}
    if(e.key==="Escape"){e.preventDefault();pause();}
  });
  for(const id of ["raceStart","raceOverlayStart","racePause"])$("#"+id).addEventListener("click",start);
  $("#raceReset").addEventListener("click",()=>{tone();reset()});
  $$("[data-race-course]").forEach(b=>b.addEventListener("click",()=>{
    if(b.disabled||b.dataset.raceCourse===course)return;
    vehicleChoice[course]=vehicle;course=b.dataset.raceCourse;vehicle=vehicleChoice[course];tone();reset();
  }));
  $$("[data-race-vehicle]").forEach(b=>b.addEventListener("click",()=>{
    if(b.disabled||b.hidden||b.dataset.raceVehicle===vehicle)return;
    vehicle=b.dataset.raceVehicle;vehicleChoice[course]=vehicle;tone();reset();
  }));
  $$("[data-race-level]").forEach(b=>b.addEventListener("click",()=>{
    if(b.disabled||difficulty===Number(b.dataset.raceLevel))return;
    difficulty=Number(b.dataset.raceLevel);tone();reset();
  }));
  document.addEventListener("tointoin:navigation",e=>{
    if(e.detail.from==="race"&&e.detail.to!=="race")pause();
    if(e.detail.to==="race")requestAnimationFrame(draw);
  });
  document.addEventListener("visibilitychange",()=>{if(document.hidden)pause()});
  if(window.ResizeObserver)new ResizeObserver(()=>draw()).observe(arena);else window.addEventListener("resize",draw);
  for(const im of Object.values(cached))im.addEventListener("load",()=>draw(),{once:true});
  reset();
})();
