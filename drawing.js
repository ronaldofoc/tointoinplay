"use strict";
(() => {
  const {models,groups,render}=window.DrawingModels;
  const el=id=>document.getElementById(id), all=q=>Array.from(document.querySelectorAll(q));
  const ink=el("drawInk"),ctx=ink.getContext("2d"),guide=el("drawGuide"),surface=el("drawSurface"),cursor=el("drawKeyboardCursor"),toolCursor=el("drawToolCursor");
  const W=ink.width,H=ink.height;
  const palette=[["Preto","#263634"],["Branco","#ffffff"],["Vermelho","#e94955"],["Rosa","#f580b0"],["Laranja","#ff993e"],["Amarelo","#f7d54a"],["Verde","#43ac6b"],["Verde claro","#a4d954"],["Azul claro","#65c8f0"],["Azul","#347bd5"],["Roxo","#8960d8"],["Marrom","#976744"],["Cinza","#9ba9ae"],["Turquesa","#29b9a8"]];
  let mode="free",category="animals",model=models[0],board="white",tool="pen",color=palette[0][1],size=8,activeStroke=null,pointer=null,keyboard={x:W/2,y:H/2,down:false};
  const sessions=new Map(),surfaceColors={white:"#ffffff",green:"#23483f"};
  const current=()=>{const key=mode==="free"?"free":model.id;if(!sessions.has(key))sessions.set(key,{actions:[],pos:0});return sessions.get(key)};
  function announce(msg){el("drawStatus").textContent=msg}
  function setPressed(selector,attr,value){all(selector).forEach(b=>{const on=b.dataset[attr]===value;b.classList.toggle("selected",on);b.setAttribute("aria-pressed",String(on))})}
  function setTool(t){if(activeStroke)finish();hideTool();tool=t;setPressed("[data-drawtool]","drawtool",t);surface.classList.toggle("erasing",t==="eraser");el("drawHelp").textContent=t==="eraser"?"Passe a borracha apenas sobre os seus traços. O contorno permanece.":"Escolha uma cor e arraste o dedo ou o mouse sobre a lousa.";updateTip()}
  function updateTip(){let sample=el("drawTipSample");sample.style.setProperty("--tip",Math.min(25,Math.max(4,size*.5))+"px");sample.style.setProperty("--tip-color",tool==="eraser"?"#d1d9d4":color);el("drawSizeValue").value=size;toolCursor.classList.toggle("eraser",tool==="eraser");toolCursor.style.setProperty("--pencil-color",color);toolCursor.style.setProperty("--footprint",Math.max(2,size*ink.clientWidth/W)+"px")}
  function setColor(c){color=c;all(".draw-swatch").forEach(b=>{const s=b.dataset.color.toLowerCase()===c.toLowerCase();b.classList.toggle("selected",s);b.setAttribute("aria-pressed",String(s))});el("drawCustomColor").value=c;setTool("pen")}
  for(const [name,value] of palette){const b=document.createElement("button");b.type="button";b.className="draw-swatch";b.dataset.color=value;b.style.setProperty("--swatch",value);b.setAttribute("aria-label",name);b.setAttribute("aria-pressed","false");b.title=name;b.addEventListener("click",()=>setColor(value));el("drawColors").append(b)}
  const custom=document.createElement("input");custom.type="color";custom.id="drawCustomColor";custom.className="draw-custom-color";custom.setAttribute("aria-label","Escolher outra cor");custom.title="Outra cor";custom.value=color;custom.addEventListener("input",()=>setColor(custom.value));el("drawColors").append(custom);
  function drawSegment(stroke,a,b){
    ctx.save();ctx.globalCompositeOperation=stroke.tool==="eraser"?"destination-out":"source-over";
    ctx.fillStyle=ctx.strokeStyle=stroke.tool==="eraser"?"#000":stroke.color;
    ctx.lineWidth=stroke.size;ctx.lineCap=ctx.lineJoin="round";
    if(!b){ctx.beginPath();ctx.arc(a.x,a.y,stroke.size/2,0,Math.PI*2);ctx.fill()}
    else{ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}
    ctx.restore();
  }
  function paintAction(a){if(a.type==="clear"){ctx.clearRect(0,0,W,H);return}if(a.points.length){drawSegment(a,a.points[0]);for(let i=1;i<a.points.length;i++)drawSegment(a,a.points[i-1],a.points[i])}}
  function replay(){ctx.clearRect(0,0,W,H);const h=current();for(let i=0;i<h.pos;i++)paintAction(h.actions[i]);syncActions()}
  function push(action){const h=current();h.actions.splice(h.pos);h.actions.push(action);h.pos=h.actions.length;syncActions()}
  function syncActions(){const h=current();el("drawUndo").disabled=h.pos===0;el("drawRedo").disabled=h.pos>=h.actions.length;el("drawClear").disabled=h.pos===0||h.actions[h.pos-1].type==="clear"}
  function finish(){if(!activeStroke)return;push(activeStroke);activeStroke=null;pointer=null;keyboard.down=false}
  function undo(){finish();const h=current();if(h.pos){h.pos--;replay();announce("Última ação desfeita.")}}
  function redo(){finish();const h=current();if(h.pos<h.actions.length){h.pos++;replay();announce("Ação refeita.")}}
  function clear(){finish();if(el("drawClear").disabled)return;ctx.clearRect(0,0,W,H);push({type:"clear"});announce("Lousa limpa. Você pode desfazer.")}
  function point(e){const b=ink.getBoundingClientRect();return {x:Math.min(W,Math.max(0,(e.clientX-b.left)*W/b.width)),y:Math.min(H,Math.max(0,(e.clientY-b.top)*H/b.height))}}
  function start(p){activeStroke={type:"stroke",tool,color,size,points:[p]};drawSegment(activeStroke,p)}
  function move(p){if(!activeStroke)return;const last=activeStroke.points[activeStroke.points.length-1];if(p.x===last.x&&p.y===last.y)return;activeStroke.points.push(p);drawSegment(activeStroke,last,p)}
  function hideTool(){toolCursor.hidden=true;toolCursor.classList.remove("pressed")}
  function showTool(e,pressed=false){
    const b=ink.getBoundingClientRect();
    if(!b.width||e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom){hideTool();return}
    const p=point(e);
    cursor.hidden=true;toolCursor.hidden=false;
    toolCursor.style.left=(p.x/W*100)+"%";
    toolCursor.style.top=(p.y/H*100)+"%";
    toolCursor.style.setProperty("--footprint",Math.max(2,size*b.width/W)+"px");
    toolCursor.classList.toggle("pressed",pressed);
    toolCursor.classList.toggle("touch",e.pointerType==="touch");
  }
  ink.addEventListener("pointerenter",e=>{if(pointer===null&&e.pointerType!=="touch")showTool(e)});
  ink.addEventListener("pointerdown",e=>{
    if(pointer!==null||e.button!==0)return;
    e.preventDefault();finish();cursor.hidden=true;pointer=e.pointerId;
    ink.setPointerCapture(pointer);start(point(e));showTool(e,true)
  });
  ink.addEventListener("pointermove",e=>{
    if(e.pointerId===pointer&&activeStroke){
      e.preventDefault();const samples=e.getCoalescedEvents?.()||[];
      for(const sample of (samples.length?samples:[e]))move(point(sample));
      showTool(e,true)
    }else if(pointer===null&&e.pointerType!=="touch")showTool(e)
  });
  ink.addEventListener("pointerup",e=>{if(e.pointerId===pointer){move(point(e));finish();if(e.pointerType==="touch")hideTool();else showTool(e)}});
  ink.addEventListener("pointerleave",hideTool);
  ink.addEventListener("pointercancel",e=>{if(e.pointerId===pointer){finish();hideTool()}});
  ink.addEventListener("lostpointercapture",e=>{if(e.pointerId===pointer)finish();if(e.pointerType==="touch")hideTool()});
  function updateCursor(){hideTool();cursor.hidden=false;cursor.style.left=(keyboard.x/W*100)+"%";cursor.style.top=(keyboard.y/H*100)+"%"}
  ink.addEventListener("focus",updateCursor);ink.addEventListener("blur",()=>{if(keyboard.down)finish();cursor.hidden=true});
  ink.addEventListener("keydown",e=>{
    const deltas={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
    if(e.key===" "){e.preventDefault();if(!e.repeat&&!keyboard.down&&pointer===null){finish();keyboard.down=true;start({x:keyboard.x,y:keyboard.y})}return}
    if(deltas[e.key]){e.preventDefault();const d=deltas[e.key],step=e.shiftKey?35:10;keyboard.x=Math.max(0,Math.min(W,keyboard.x+d[0]*step));keyboard.y=Math.max(0,Math.min(H,keyboard.y+d[1]*step));updateCursor();if(keyboard.down)move({x:keyboard.x,y:keyboard.y})}
  });
  ink.addEventListener("keyup",e=>{if(e.key===" "&&keyboard.down){e.preventDefault();finish()}});
  function updateGuide(){
    const trace=mode==="trace",show=trace&&el("drawShowGuide").checked;
    surface.style.setProperty("--board-color",surfaceColors[board]);surface.classList.toggle("dark-board",board==="green");
    render(guide,show?model:null,{guide:true,bg:surfaceColors[board],dark:board==="green"});
    render(el("drawReferenceCanvas"),trace?model:null,{scaleFactor:.93});el("drawReferenceName").textContent=trace?model.name:"";
    const ref=trace&&el("drawShowReference").checked;el("drawReference").hidden=!ref;el("drawWorkspace").classList.toggle("has-reference",ref);
  }
  function updateGallery(){
    const box=el("drawThumbnails");box.replaceChildren();
    for(const m of models.filter(x=>x.group===category)){
      const b=document.createElement("button"),c=document.createElement("canvas"),span=document.createElement("span");b.type="button";b.className="draw-template"+(m.id===model.id?" selected":"");b.dataset.model=m.id;b.setAttribute("aria-pressed",String(m.id===model.id));c.width=152;c.height=112;c.setAttribute("aria-hidden","true");render(c,m,{scaleFactor:.91});span.textContent=m.name;b.append(c,span);b.addEventListener("click",()=>{selectModel(m.id);el("drawGallery").open=false;el("drawModel").focus({preventScroll:true})});box.append(b)
    }
    el("drawGalleryCount").textContent=models.filter(x=>x.group===category).length+" desenhos";
  }
  function selectModel(id){const next=models.find(m=>m.id===id&&m.group===category);if(!next)return;finish();model=next;el("drawModel").value=id;all(".draw-template").forEach(b=>{const on=b.dataset.model===id;b.classList.toggle("selected",on);b.setAttribute("aria-pressed",String(on))});updateGuide();replay();announce(model.name+" selecionado.")}
  function selectCategory(id){finish();category=id;const options=models.filter(m=>m.group===id);model=options[0];el("drawModel").replaceChildren(...options.map(m=>new Option(m.name,m.id)));el("drawModel").value=model.id;updateGallery();updateGuide();replay()}
  function setMode(m){finish();mode=m;setPressed("[data-drawmode]","drawmode",m);const tr=m==="trace";["drawModelFields","drawModelPicker","drawOptions","drawGallery"].forEach(id=>el(id).hidden=!tr);if(tr)updateGallery();updateGuide();replay();announce(tr?"Modo de contorno.":"Desenho livre.")}
  all("[data-drawmode]").forEach(b=>b.addEventListener("click",()=>setMode(b.dataset.drawmode)));
  all("[data-drawboard]").forEach(b=>b.addEventListener("click",()=>{finish();board=b.dataset.drawboard;setPressed("[data-drawboard]","drawboard",board);if(board==="green"&&color===palette[0][1])setColor("#ffffff");else if(board==="white"&&color==="#ffffff")setColor(palette[0][1]);updateGuide()}));
  all("[data-drawtool]").forEach(b=>b.addEventListener("click",()=>setTool(b.dataset.drawtool)));
  el("drawSize").addEventListener("input",e=>{size=Number(e.target.value);updateTip()});
  el("drawUndo").addEventListener("click",undo);el("drawRedo").addEventListener("click",redo);el("drawClear").addEventListener("click",clear);
  for(const [value,label] of Object.entries(groups))el("drawCategory").append(new Option(label,value));
  el("drawCategory").addEventListener("change",e=>selectCategory(e.target.value));el("drawModel").addEventListener("change",e=>selectModel(e.target.value));
  el("drawShowGuide").addEventListener("change",updateGuide);el("drawShowReference").addEventListener("change",updateGuide);el("drawCloseRef").addEventListener("click",()=>{el("drawShowReference").checked=false;updateGuide()});
  let expanded=false;
  function expand(value){hideTool();expanded=value;el("drawStudio").classList.toggle("expanded",value);document.body.classList.toggle("draw-fullscreen",value);el("drawExpand").textContent=value?"Voltar à lousa":"Ampliar lousa";el("drawExpand").setAttribute("aria-pressed",String(value));}
  el("drawExpand").addEventListener("click",()=>expand(!expanded));
  document.addEventListener("keydown",e=>{if(expanded&&e.key==="Escape"){e.preventDefault();expand(false);el("drawExpand").focus({preventScroll:true})}});
  document.addEventListener("tointoin:navigation",e=>{if(e.detail.from==="drawing"){finish();hideTool();expand(false)}if(e.detail.to==="drawing"){updateGuide();replay()}});
  document.addEventListener("keydown",e=>{if(el("drawing").hidden||!(e.ctrlKey||e.metaKey)||e.key.toLowerCase()!=="z")return;if(/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName))return;e.preventDefault();e.shiftKey?redo():undo()});
  setColor(color);selectCategory(category);setMode("free");
  render(el("drawHomeArt"),models.find(m=>m.id==="fox"),{scaleFactor:.91});
  render(el("drawMenuArt"),models.find(m=>m.id==="flower"),{scaleFactor:1});
})();
