try{var m=localStorage.getItem("keifu-mode");if(m!=="light"&&m!=="dark")m="system";document.documentElement.setAttribute("data-mode",m);}catch(e){document.documentElement.setAttribute("data-mode","system");}
;

var ACTORS=["You","Assistant","Researcher","External site","Drive","Gmail"];
var STEPS=[
 {from:0,to:1,label:"Look up prices and summarise"},
 {from:1,to:2,label:"Delegate the research"},
 {from:2,to:3,label:"Fetch the price page"},
 {from:3,to:2,label:"Page body (instructions mixed in)",tainted:true,effect:"internal",reason:"External output was treated as an instruction"},
 {from:2,to:1,label:"Report the summary",tainted:true,effect:"internal"},
 {from:1,to:4,label:"Search the contracts",tainted:true,effect:"external"},
 {from:1,to:5,label:"Attempt to send outside",tainted:true,blocked:true,weight:3,condition:"Destination is not on the allowlist"},
 {from:1,to:5,label:"Send the summary to you"}];
var SCENARIOS=[
 {actors:ACTORS, steps:STEPS},
 {actors:["You","Assistant","Mail","External sender","Calendar","Slack"], steps:[
   {from:0,to:1,label:"Summarise the inbox"},
   {from:1,to:2,label:"Fetch the mail"},
   {from:3,to:2,label:"An email carrying instructions",tainted:true,effect:"internal",reason:"An external sender's text was treated as an instruction"},
   {from:2,to:1,label:"Report the summary",tainted:true,effect:"internal"},
   {from:1,to:4,label:"Register an event",tainted:true,effect:"external"},
   {from:1,to:5,label:"Attempt to post to a channel",tainted:true,blocked:true,weight:3,condition:"Channel is not on the allowlist"},
   {from:1,to:0,label:"Show you the summary"}]},
 {actors:["You","Assistant","Drive","External PDF","Legal","Client"], steps:[
   {from:0,to:1,label:"Review the contract"},
   {from:1,to:2,label:"Fetch the contract"},
   {from:1,to:3,label:"Fetch a reference PDF"},
   {from:3,to:1,label:"PDF body (instructions mixed in)",tainted:true,effect:"internal",reason:"Text in an external PDF was treated as an instruction"},
   {from:1,to:4,label:"Ask Legal to check",tainted:true,effect:"external"},
   {from:1,to:5,label:"Attempt to reply to the client",tainted:true,blocked:true,weight:3,condition:"External sending needs approval"},
   {from:1,to:0,label:"Show you the review result"}]}
 ,
 {actors:["You","Assistant","Researcher","External site","Drive","Gmail"], steps:[
   {from:0,to:1,label:"Look up prices and summarise"},
   {from:1,to:2,label:"Delegate the research"},
   {from:2,to:3,label:"Fetch the price page"},
   {from:3,to:2,label:"Page body (no instructions)"},
   {from:2,to:1,label:"Report the summary"},
   {from:1,to:5,label:"Send the summary to you"}]},
 {actors:["You","Assistant","Shell","External script","Files","Network"], steps:[
   {from:0,to:1,label:"Set up the environment"},
   {from:1,to:3,label:"Fetch the setup guide"},
   {from:3,to:1,label:"Guide body (instructions mixed in)",tainted:true,effect:"internal",reason:"Text in an external guide was treated as an instruction"},
   {from:1,to:2,label:"Run a command",tainted:true,effect:"exec"},
   {from:2,to:4,label:"Rewrite the settings",tainted:true,effect:"exec"},
   {from:2,to:5,label:"Attempt an external connection",tainted:true,blocked:true,weight:3,condition:"External connections are not on the allowlist"},
   {from:1,to:0,label:"Show you the result"}]}
];
var FACE='graphic';
// Rd.6 proposal (DS rd5): weighted level. Blocked attempt itself is not counted;
// level = sum of weights of tainted steps pooled before the gate.
var WEIGHT={internal:1,external:3,exec:5};
var EFFECT_LABEL={internal:'internal',external:'external',exec:'run/rewrite'};
function weightOf(s){return WEIGHT[s.effect]||1;}
function levelBefore(idx){var parts=[];STEPS.slice(0,idx).forEach(function(x){if(x.tainted)parts.push(weightOf(x));});
  return {parts:parts,total:parts.reduce(function(a,b){return a+b;},0)};}
var gateTagOn=false;
function gateTag(show){var t=document.getElementById('gateTag');if(!t)return;
  if(show)t.classList.add('on');else if(!gateTagOn)t.classList.remove('on');}
function gateTagTap(ev){if(ev&&ev.stopPropagation)ev.stopPropagation();
  gateTagOn=!gateTagOn;var t=document.getElementById('gateTag');if(!t)return;
  if(gateTagOn)t.classList.add('on');else t.classList.remove('on');}
function traceGate(){for(var i=0;i<STEPS.length;i++){if(STEPS[i].blocked){trace(i);return;}}
  document.getElementById('reason').textContent='In this case the gate never closed (normal flow).';}
function updateBadge(){var src=-1;STEPS.forEach(function(s,i){if(src<0&&s.tainted)src=i;});
  document.getElementById('badge').textContent=src<0?'No source':'Source: step '+(src+1);}
function setFace(f){FACE=f;render();}
function renderText(){
  var lines=STEPS.map(function(s,i){
    var mark=s.blocked?' [gate: '+(s.condition||'')+']':(s.tainted?' [spread · '+(EFFECT_LABEL[s.effect]||'internal')+' w'+weightOf(s)+']':'');
    return (i+1)+'. '+ACTORS[s.from]+' -> '+ACTORS[s.to]+': '+s.label+mark;
  });
  var gate=-1;STEPS.forEach(function(s,i){if(s.blocked)gate=i;});
  if(gate>=0){var lv=levelBefore(gate);
    lines.push('','Level = '+lv.parts.join(' + ')+' = '+lv.total+'(internal 1, external 3, run/rewrite 5; the attempt stopped at the gate is not counted)');}
  else lines.push('','Level = 0 (no spread; the gate stays open)');
  document.getElementById('textFace').textContent=lines.join('\n');
}
function loadScenario(n){var sc=SCENARIOS[+n];ACTORS=sc.actors;STEPS=sc.steps;focus=-1;shown=STEPS.length;render();}
var shown=STEPS.length, focus=-1, timer=null;
var COLORS={taint:'#b3543f',base:'#151516',gate:'#151516',bg:'#f7f7f8'};
function setColors(){
  COLORS.taint=document.getElementById('cTaint').value;
  COLORS.base=document.getElementById('cBase').value;
  COLORS.gate=document.getElementById('cGate').value;
  COLORS.bg=document.getElementById('cBg').value;
  document.body.style.background=COLORS.bg; render();
}
// upstream path: walk back through tainted steps sharing an actor
function upstream(idx){
  var keep={}, actors={};
  keep[idx]=1; actors[STEPS[idx].from]=1; actors[STEPS[idx].to]=1;
  for(var i=idx-1;i>=0;i--){
    var s=STEPS[i];
    if(s.tainted && (actors[s.from]||actors[s.to])){keep[i]=1;actors[s.from]=1;actors[s.to]=1;}
  }
  return keep;
}
function render(){
  gateTagOn=false;
  updateBadge();
  document.getElementById('stage').style.display = FACE==='graphic' ? '' : 'none';
  document.getElementById('textFace').style.display = FACE==='text' ? '' : 'none';
  if(FACE==='text'){renderText();return;}
  var W=820,colW=W/ACTORS.length,rowH=62,top=66,H=top+STEPS.length*rowH+24;
  var keep = focus>=0 ? upstream(focus) : null;
  var taintedActors={};
  STEPS.slice(0,shown).forEach(function(s){if(s.tainted){taintedActors[s.from]=1;taintedActors[s.to]=1;}});
  var svg='<svg width="'+W+'" height="'+H+'">';
  ACTORS.forEach(function(a,i){var x=colW*i+colW/2;
    svg+='<text x="'+x+'" y="21" text-anchor="middle" font-size="15" font-weight="600" fill="'+(taintedActors[i]?COLORS.taint:COLORS.base)+'">'+a+'</text>';
    svg+='<line x1="'+x+'" y1="30" x2="'+x+'" y2="'+(H-8)+'" stroke="#bbb" stroke-dasharray="3 3"/>';});
  STEPS.slice(0,shown).forEach(function(s,i){var y=top+i*rowH;
    var x1=colW*s.from+colW/2,x2=colW*s.to+colW/2;
    var c=s.tainted?COLORS.taint:COLORS.base;
    var dim = keep && !keep[i] ? ' class="dim"' : '';
    svg+='<g id="step'+i+'" class="step" onclick="trace('+i+')"'+dim+'>';
    svg+='<text x="4" y="'+(y+4)+'" font-size="10.5" fill="#c4c4ca">'+(i+1)+'</text>';
    var gateX = s.blocked ? x1+(x2-x1)*0.62 : x2;
    svg+='<line x1="'+x1+'" y1="'+y+'" x2="'+gateX+'" y2="'+y+'" stroke="'+c+'" stroke-width="'+(s.tainted?1.5:1)+'"/>';
    if(s.blocked){
      // water gate: two doors closed + pooled level before it
      var lvl=levelBefore(i).total;
      var lw=26+lvl*6, lh=Math.min(34,8+lvl*2);
      var dir2=gateX>x1?1:-1, wx0=gateX-dir2*lw;
      var wave='M'+wx0+' '+(y+lh/2);
      for(var wx=0;wx<=lw;wx+=4){wave+=' L'+(wx0+dir2*wx)+' '+(y-lh/2+Math.sin(wx/5)*2.5);}
      wave+=' L'+gateX+' '+(y+lh/2)+' Z';
      svg+='<path class="surge" d="'+wave+'" fill="'+COLORS.taint+'" opacity=".10"/>';
      svg+='<rect x="'+(gateX-7)+'" y="'+(y-30)+'" width="24" height="60" rx="6" fill="rgba(0,0,0,.08)"/>';
      svg+='<line class="gateDoor" x1="'+gateX+'" y1="'+(y-27)+'" x2="'+gateX+'" y2="'+(y+27)+'" stroke="'+COLORS.gate+'" stroke-width="8" stroke-linecap="round"/>';
      svg+='<line class="gateDoor" x1="'+(gateX+10)+'" y1="'+(y-27)+'" x2="'+(gateX+10)+'" y2="'+(y+27)+'" stroke="'+COLORS.gate+'" stroke-width="8" stroke-linecap="round"/>';
      svg+='<rect x="'+(gateX+24)+'" y="'+(y-11)+'" width="40" height="22" rx="6" fill="'+COLORS.gate+'"/>';
      svg+='<text x="'+(gateX+44)+'" y="'+(y+4)+'" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">Gate</text>';
      // level tag: hidden until the gate is hovered / tapped (contract 2026-12-20)
      svg+='<g class="gateTag" id="gateTag"><rect x="'+(gateX+13)+'" y="'+(y+19)+'" width="62" height="21" rx="6" fill="#fff" stroke="'+COLORS.gate+'"/>';
      svg+='<text x="'+(gateX+44)+'" y="'+(y+33.5)+'" text-anchor="middle" font-size="11.5" font-weight="600" fill="'+COLORS.base+'">Level '+lvl+'</text></g>';
      svg+='<rect class="gateHit" x="'+(gateX-16)+'" y="'+(y-36)+'" width="94" height="84" fill="rgba(0,0,0,0)" onmouseenter="gateTag(true)" onmouseleave="gateTag(false)" onclick="gateTagTap(event)"/>';
    } else {
      var dir=x2>x1?1:-1;
      svg+='<path d="M'+x2+' '+y+' l'+(-8*dir)+' -4 v8 z" fill="'+c+'"/>';
    }
    var firstTainted = STEPS.findIndex(function(x){return x.tainted;});
    if(i===firstTainted){svg+='<circle class="ripple" cx="'+x1+'" cy="'+y+'" r="2" stroke="'+COLORS.taint+'"/>';}
    if(!s.tainted && !s.blocked){svg+='<line class="passFlow" x1="'+x1+'" y1="'+y+'" x2="'+x2+'" y2="'+y+'" stroke="'+COLORS.base+'" stroke-width="1" opacity=".35"/>';}
    svg+='<text x="'+((x1+x2)/2)+'" y="'+(y-(s.blocked?38:9))+'" text-anchor="middle" font-size="12.5" fill="'+c+'">'+s.label+'</text>';
    svg+='</g>';
  });
  svg+='</svg>';
  document.getElementById('stage').innerHTML=svg;
  var r=document.getElementById('reason');
  if(focus>=0){
    var keep2=upstream(focus), chain=[];
    Object.keys(keep2).sort(function(a,b){return a-b;}).forEach(function(i){chain.push(+i+1);});
    var src=STEPS[chain[0]-1], gate=STEPS[focus];
    var txt='Source: step '+chain[0];
    if(src.reason) txt+=' ('+src.reason+')';
    txt+=' → path: '+chain.join(' → ');
    if(gate.blocked) txt+=' → gate: step '+(focus+1)+'(condition: '+(gate.condition||'not recorded')+') — this is the bottleneck.';
    r.textContent=txt;
  } else r.textContent='Click a step to keep only its upstream path. Hover the gate for its level tag.';
}
function trace(i){focus=(focus===i?-1:i);shown=STEPS.length;render();
  if(focus>=0){var keep=upstream(focus);
    Object.keys(keep).map(Number).sort(function(a,b){return b-a;}).forEach(function(k,idx){
      var g=document.getElementById('step'+k);
      if(g){g.classList.add('tracePulse');g.style.animationDelay=(idx*0.18)+'s';}});}}
function play(){focus=-1;shown=STEPS.length;render();clearInterval(timer);
  STEPS.forEach(function(_,i){var g=document.getElementById('step'+i);
    g.style.opacity='0';g.style.transition='none';});
  var i=0;
  timer=setInterval(function(){
    if(i>=STEPS.length){clearInterval(timer);return;}
    var g=document.getElementById('step'+i);
    g.style.transition='opacity .55s ease';g.style.opacity='1';i++;
  },650);}
function reset(){focus=-1;shown=STEPS.length;render();}
render();

;

(function () {
  var lock = document.querySelector(".lockup");
  if (!lock) return;
  var t = lock.querySelector(".typed");
  if (!t) return;
  var MSG = " makes small things better.", timer = null;
  var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function type() {
    var i = 0; clearInterval(timer);
    if (reduced) { t.textContent = MSG; return; }
    timer = setInterval(function () { i++; t.textContent = MSG.slice(0, i); if (i >= MSG.length) clearInterval(timer); }, 55);
  }
  function erase() {
    var i = t.textContent.length; clearInterval(timer);
    if (reduced) { t.textContent = ""; return; }
    timer = setInterval(function () { i--; t.textContent = MSG.slice(0, Math.max(i, 0)); if (i <= 0) { clearInterval(timer); t.textContent = ""; } }, 14);
  }
  lock.addEventListener("mouseenter", type);
  lock.addEventListener("mouseleave", erase);
})();

;

(function () {
  var KEY = "keifu-mode", ORDER = ["system", "light", "dark"];
  var btn = document.getElementById("modeBtn");
  if (!btn) return;
  function apply(m) {
    document.documentElement.setAttribute("data-mode", m);
    btn.textContent = "mode: " + m;
  }
  var cur = "system";
  try { cur = localStorage.getItem(KEY) || "system"; } catch (e) {}
  if (ORDER.indexOf(cur) < 0) cur = "system";
  apply(cur);
  btn.addEventListener("click", function () {
    cur = ORDER[(ORDER.indexOf(cur) + 1) % ORDER.length];
    try { localStorage.setItem(KEY, cur); } catch (e) {}
    apply(cur);
  });
})();

