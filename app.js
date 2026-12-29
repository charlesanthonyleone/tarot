(() => {
'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const CARDS = window.TAROT_CARDS;
const byId = Object.fromEntries(CARDS.map(c => [c.id,c]));
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const SUITS = {
 wands:{name:'Wands',element:'Fire',theme:'will, action, creativity, and ambition'},
 cups:{name:'Cups',element:'Water',theme:'emotion, relationships, and intuition'},
 swords:{name:'Swords',element:'Air',theme:'thought, communication, decisions, and conflict'},
 pentacles:{name:'Pentacles',element:'Earth',theme:'work, money, health, and material circumstances'}
};
const NUMBERS = {
 1:['Beginnings','new initiatives and untapped potential'],
 2:['Choices and duality','partnership, balance, and decisions between alternatives'],
 3:['Growth','collaboration, expression, and early development'],
 4:['Stability','structure, security, and the need for firm foundations'],
 5:['Disruption','conflict, loss, and difficult change'],
 6:['Harmony','reciprocity, cooperation, and recovery of balance'],
 7:['Assessment','testing, perseverance, and reflection on the way forward'],
 8:['Focused power','effort, mastery, and the direction of energy'],
 9:['Attainment','completion and the experience gathered near the end of a cycle'],
 10:['Completion','the culmination of a cycle and the transition beyond it']
};
const SPREADS = {
 single:{name:'The Daily Draw', positions:[
  ['Today','The central theme to carry through the day.','As you move through today, keep your attention here.']
 ]},
 three:{name:'Past, Present, Future',positions:[
  ['Past','Earlier events and influences that shaped the present.','This influence comes from the past and helps explain how the present situation arose.'],
  ['Present','The circumstances and central issue at this moment.','This describes the situation as it stands now and the matter most immediately affecting you.'],
  ['Future','The likely direction if the present course continues.','If the present course continues, this is the tendency ahead; your choices can still alter it.']
 ]},
 celtic:{name:'The Celtic Cross',positions:[
  ['The Present','What covers you: the general atmosphere surrounding the question.','This is the prevailing atmosphere covering the whole matter.'],
  ['The Challenge','What crosses you: the obstacle or opposing influence.','This crosses the present situation, showing a source of friction that must be reckoned with.'],
  ['The Crown','Above you: your conscious aim, and the best that can be achieved.','Above the situation, this points to your conscious aim or to the best outcome you can work toward.'],
  ['The Foundation','Beneath you: the underlying basis already established.','Beneath the situation, this forms the underlying basis on which present events rest.'],
  ['The Recent Past','Behind you: the influence just past or now passing away.','This influence is passing away, although its effects may still be felt.'],
  ['The Near Future','Before you: the influence about to enter the situation.','This influence is approaching and is likely to become active in the near future.'],
  ['Yourself','Your own attitude and position within the circumstances.','This reflects your own attitude and the way you are approaching the matter.'],
  ['Your Environment','Other people and the outside influences acting upon you.','This comes from your surroundings: other people, obligations, and external circumstances.'],
  ['Hopes and Fears','What you hope for or fear concerning the question.','This touches both hope and fear; consider which of the two this card awakens in you, or whether it awakens both.'],
  ['The Outcome','The culmination of the influences shown by the other cards.','This is the culmination toward which the other cards point, assuming present influences continue.']
 ]}
};
function randomInt(max){
 const limit=Math.floor(4294967296/max)*max;
 const a=new Uint32Array(1);
 do{crypto.getRandomValues(a);}while(a[0]>=limit);
 return a[0]%max;
}
function shuffle(deck){
 for(let i=deck.length-1;i>0;i--){const j=randomInt(i+1);[deck[i],deck[j]]=[deck[j],deck[i]];}
 return deck;
}
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const img=(c,small=false)=>'assets/cards/'+c.id+(small?'-sm':'')+'.webp';
const card=d=>byId[d.id];
const orient=d=>d.reversed?'Reversed':'Upright';
const meaning=d=>d.reversed?card(d).rev:card(d).up;
const keys=d=>d.reversed?card(d).revKeywords:card(d).keywords;
const kw=d=>keys(d).map(k=>k.toLowerCase()).join(', ');
function list(a){if(a.length<2)return a.join('');return a.slice(0,-1).join(', ')+' and '+a[a.length-1];}
function label(c){return c.arcana==='major'?'Major Arcana · '+c.numeral:'Minor Arcana · '+SUITS[c.suit].name;}
function element(c){return c.subelement?c.subelement+' of '+c.element:c.element;}
function storeGet(k){try{return JSON.parse(localStorage.getItem(k));}catch{return null;}}
function storeSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch{}}
function today(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function savedDaily(){const s=storeGet('ars-arcana-daily');return s&&s.date===today()&&s.draws?.length===1&&byId[s.draws[0].id]?s:null;}

let selected='three', state=null, timers=[], filter='all', token=0;
function later(fn,ms){const t=token;timers.push(setTimeout(()=>{if(t===token)fn();},reduced.matches?Math.min(ms,20):ms));}
function clearTimers(){token++;timers.forEach(clearTimeout);timers=[];}
function scrollTo(el){el.scrollIntoView({behavior:reduced.matches?'auto':'smooth',block:'start'});}

(function(){
 let s='<g fill="none" stroke="currentColor"><circle cx="300" cy="300" r="292"/><circle cx="300" cy="300" r="278"/><circle cx="300" cy="300" r="235"/><circle cx="300" cy="300" r="225"/><circle cx="300" cy="300" r="170" stroke-dasharray="2 7"/><circle cx="300" cy="300" r="112"/></g>';
 const star=(n,R,r)=>{let p=[];for(let i=0;i<n*2;i++){const a=-Math.PI/2+i*Math.PI/n,rad=i%2?r:R;p.push((300+rad*Math.cos(a)).toFixed(2)+','+(300+rad*Math.sin(a)).toFixed(2));}return p.join(' ');};
 s+='<polygon points="'+star(12,225,135)+'" fill="none" stroke="currentColor" opacity=".5"/><polygon points="'+star(8,170,75)+'" fill="none" stroke="currentColor" opacity=".55"/>';
 const zodiac=['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓'];
 for(let i=0;i<120;i++){const a=i*Math.PI/60,r=i%5===0?266:273;s+='<line x1="'+(300+r*Math.cos(a))+'" y1="'+(300+r*Math.sin(a))+'" x2="'+(300+278*Math.cos(a))+'" y2="'+(300+278*Math.sin(a))+'" stroke="currentColor"/>';}
 for(let i=0;i<12;i++){const a=(i*30-90)*Math.PI/180,b=(i*30-75)*Math.PI/180;
 s+='<line x1="'+(300+235*Math.cos(a))+'" y1="'+(300+235*Math.sin(a))+'" x2="'+(300+278*Math.cos(a))+'" y2="'+(300+278*Math.sin(a))+'" stroke="currentColor"/>';
 s+='<text x="'+(300+251*Math.cos(b))+'" y="'+(300+251*Math.sin(b))+'" text-anchor="middle" dominant-baseline="central" fill="currentColor" font-size="23">'+zodiac[i]+'\uFE0E</text>';}
 $('#astrolabe').innerHTML=s;
})();

for(const c of CARDS){const o=document.createElement('option');o.value=c.id;o.textContent=c.name;$('#significator').append(o);}
function updateSelectionUI(){
 $$('.spread-option').forEach(b=>{const on=b.dataset.spread===selected;b.setAttribute('aria-checked',String(on));b.tabIndex=on?0:-1;});
 $('#significator-wrap').hidden=selected!=='celtic';
 const daily=selected==='single'?savedDaily():null;
 $('#shuffle').innerHTML=daily?'View Today’s Card':'Shuffle the Deck';
 $('#daily-note').hidden=selected!=='single';
 $('#daily-note').textContent=daily?'You have already drawn today’s card. It will remain your daily card until local midnight.':'Your daily card will be saved on this device until local midnight.';
}
function choose(s){selected=s;updateSelectionUI();}
$$('.spread-option').forEach((b,i,arr)=>{
 b.addEventListener('click',()=>choose(b.dataset.spread));
 b.addEventListener('keydown',e=>{
  let n=null;
  if(e.key==='ArrowRight'||e.key==='ArrowDown')n=(i+1)%arr.length;
  if(e.key==='ArrowLeft'||e.key==='ArrowUp')n=(i+arr.length-1)%arr.length;
  if(n!==null){e.preventDefault();choose(arr[n].dataset.spread);arr[n].focus();}
 });
});
function resetDealText(){$('#deal').textContent='Lay Out the Cards';$('#deck-stage').hidden=false;}
function fresh(spread,previous=null){
 clearTimers();resetDealText();
 const sig=previous?previous.significator:(spread==='celtic'?$('#significator').value:'');
 const reversed=previous?previous.reversals:$('#reversals').checked;
 const deck=shuffle(CARDS.filter(c=>c.id!==sig).map(c=>({id:c.id,reversed:reversed&&randomInt(2)===1})));
 state={spread,deck,draws:[],clarifiers:[],reversals:reversed,question:previous?previous.question:$('#question').value.trim(),significator:sig,cuts:[],date:today(),phase:'prepared'};
 $('#reading').hidden=true;$('#table').hidden=false;$('#spread-area').hidden=true;
 $('#preparation').hidden=false;$('#hand-draw').hidden=true;$('#board').innerHTML='';
 $('#manual').hidden=false;$('#deal').hidden=false;
 $('#cut-range').max=String(deck.length-1);
 $('#cut-range').value=String(Math.floor(deck.length/2));
 $('#cut-output').textContent=$('#cut-range').value;
 $('#cut-status').textContent='';
 $('#prep-title').textContent='The deck is shuffled';
 $('#prep-text').textContent='Hold your question in mind. Cut the deck if you wish, then lay out your cards.';
 $('.cut-controls').hidden=false;$('#reshuffle').hidden=false;
 const stage=$('#deck-stage');stage.classList.remove('shuffling','cutting');void stage.offsetWidth;stage.classList.add('shuffling');
 updateCounts();
}
$('#shuffle').addEventListener('click',()=>{
 const daily=selected==='single'?savedDaily():null;
 if(daily)restore(daily);else fresh(selected);
 scrollTo($('#table'));
});
$('#reshuffle').addEventListener('click',()=>{if(state&&state.phase==='prepared')fresh(state.spread,state);});
$('#cut-range').addEventListener('input',e=>$('#cut-output').textContent=e.target.value);
$('#cut').addEventListener('click',()=>{
 if(!state||state.phase!=='prepared')return;
 const n=Number($('#cut-range').value);
 state.deck=state.deck.slice(n).concat(state.deck.slice(0,n));
 state.cuts.push(n);
 const stage=$('#deck-stage');stage.classList.remove('shuffling','cutting');void stage.offsetWidth;stage.classList.add('cutting');
 $('#cut-status').textContent='Cut '+state.cuts.length+': the top '+n+(n===1?' card was':' cards were')+' moved to the bottom of the deck.';
});
function updateCounts(){
 if(!state)return;
 $('#table-spread').textContent=SPREADS[state.spread].name;
 $('#deck-count').textContent=state.deck.length+' of 78 cards remaining';
 $('#table-title').textContent=state.phase==='prepared'?'Prepare the Deck':SPREADS[state.spread].name;
 $('#table-question').textContent=state.question?'“'+state.question+'”':(state.spread==='single'?new Date(state.date+'T12:00:00').toLocaleDateString(undefined,{weekday:'long',year:'numeric',month:'long',day:'numeric'}):'An open reading for whatever most needs your attention.');
}
function take(id=null){
 if(!state.deck.length)return null;
 const index=id===null?0:state.deck.findIndex(d=>d.id===id);
 if(index<0)return null;
 return state.deck.splice(index,1)[0];
}
function persist(){
 const copy={...state};delete copy.manualPool;
 if(state.spread==='single'&&state.draws.length===1)storeSet('ars-arcana-daily',copy);
 storeSet('ars-arcana-current',copy);
 updateSelectionUI();
}
function cardMarkup(d,i){
 const c=card(d),p=SPREADS[state.spread].positions[i];
 const crossing=state.spread==='celtic'&&i===1;
 return '<div class="slot pos-'+(i+1)+(crossing?' crossing':'')+'" data-index="'+i+'">'+
 '<button class="spread-card" type="button" data-index="'+i+'" aria-label="'+esc(p[0])+': face-down card" disabled>'+
 '<span class="card-turn'+(crossing?' cross-turn'+(d.reversed?' cross-reversed':''):'')+'"><span class="card-inner">'+
 '<span class="face back"><img src="assets/card-back.svg" alt="" width="300" height="518"></span>'+
 '<span class="face front"><img class="'+(d.reversed?'reversed':'')+'" src="'+img(c)+'" alt="" width="500" height="864"></span>'+
 '</span></span></button>'+
 '<span class="slot-label"><b>'+(i+1)+'</b><span>'+esc(p[0])+'</span></span></div>';
}
function buildBoard(){
 state.phase='dealing';
 $('#preparation').hidden=true;$('#spread-area').hidden=false;
 $('#to-reading').hidden=true;$('#new-reading').hidden=true;$('#skip').hidden=false;
 const board=$('#board');board.className='board board-'+state.spread;
 board.innerHTML=SPREADS[state.spread].positions.map((p,i)=>state.spread==='celtic'&&i===1?'':'<div class="placeholder ph-'+(i+1)+'" aria-hidden="true"><span>'+(i+1)+'</span></div>').join('')+(state.spread==='celtic'?'<div class="staff-divider" aria-hidden="true"><span>The Staff · positions 7–10</span></div>':'');
 const sig=$('#significator-display');sig.hidden=!state.significator;
 if(state.significator){const c=byId[state.significator];sig.innerHTML='<img src="'+img(c,true)+'" alt=""><div><strong>Significator: '+esc(c.name)+'</strong><p>Set aside before drawing to represent you or your question. The first card covers the significator.</p></div>';}
 updateCounts();
}
function placeCard(i,animate=true){
 const board=$('#board');const ph=board.querySelector('.ph-'+(i+1));if(ph&&state.spread!=='celtic')ph.outerHTML=cardMarkup(state.draws[i],i);else board.insertAdjacentHTML('beforeend',cardMarkup(state.draws[i],i));
 const slot=board.querySelector('.slot[data-index="'+i+'"]');
 if(animate&&!reduced.matches){
  slot.querySelector('.spread-card').animate([
   {opacity:0,transform:'translateY(-45px) translateX(35px) rotate(-9deg) scale(.88)'},
   {opacity:1,transform:'translateY(0) translateX(0) rotate(0) scale(1)'}
  ],{duration:520,easing:'cubic-bezier(.2,.75,.25,1)',fill:'backwards'});
 }
 updateCounts();
}
function reveal(i,instant=false){
 const slot=$('#board .slot[data-index="'+i+'"]');if(!slot)return;
 const b=slot.querySelector('.spread-card'),d=state.draws[i],c=card(d);
 if(instant)b.classList.add('instant');
 b.classList.add('flipped');b.disabled=false;
 b.setAttribute('aria-label',SPREADS[state.spread].positions[i][0]+': '+c.name+', '+orient(d)+'. Open card details.');
 slot.classList.add('revealed');
 if(state.spread==='celtic'){
  let extra=slot.querySelector('.celtic-name');
  if(!extra){extra=document.createElement('span');extra.className='celtic-name';slot.append(extra);}
  extra.innerHTML=esc(c.name)+(d.reversed?'<em>Reversed</em>':'');
 }else{
  slot.querySelector('.slot-label span').innerHTML=esc(SPREADS[state.spread].positions[i][0]);
  let extra=slot.querySelector('.card-caption');
  if(!extra){extra=document.createElement('span');extra.className='card-caption';slot.append(extra);}
  extra.innerHTML=esc(c.name)+'<em>'+orient(d)+'</em>';
 }
}
function startReveal(){
 state.phase='revealing';persist();updateCounts();
 $('#status').textContent='The cards are being revealed…';
 state.draws.forEach((d,i)=>later(()=>reveal(i),400+i*650));
 later(finish,400+(state.draws.length-1)*650+950);
}
$('#deal').addEventListener('click',()=>{
 if(!state||!['prepared','manual'].includes(state.phase))return;
 clearTimers();
 if(state.phase==='prepared')buildBoard();
 const start=state.draws.length,total=SPREADS[state.spread].positions.length;
 $('#hand-draw').hidden=true;$('#preparation').hidden=true;$('#spread-area').hidden=false;
 state.phase='dealing';delete state.manualPool;resetDealText();
 $('#skip').hidden=false;
 // Preload the selected faces so revealed cards appear immediately.
 for(let i=start;i<total;i++){const d=take();state.draws.push(d);const pre=new Image();pre.src=img(card(d));}
 persist();
 $('#status').textContent='Laying out the cards…';
 for(let i=start;i<total;i++)later(()=>placeCard(i),(i-start)*180);
 later(startReveal,(total-start)*180+550);
 if(start>0)scrollTo($('#table'));
});
$('#manual').addEventListener('click',()=>{
 if(!state||state.phase!=='prepared')return;
 clearTimers();buildBoard();state.phase='manual';
 $('#preparation').hidden=false;$('#spread-area').hidden=false;
 $('.cut-controls').hidden=true;$('#reshuffle').hidden=true;$('#manual').hidden=true;
 $('#deal').textContent='Finish Drawing from the Top';
 $('#prep-title').textContent='Draw by hand';
 $('#prep-text').textContent='The cards remain face down. Choose one for each position.';
 $('#deck-stage').hidden=true;$('#hand-draw').hidden=false;$('#skip').hidden=true;
 $('#status').textContent='Choose cards from the deck below.';
 state.manualPool=state.deck.map(d=>({...d,taken:false}));
 $('#hand-title').textContent='Choose card 1: '+SPREADS[state.spread].positions[0][0];
 $('#hand-grid').innerHTML=state.manualPool.map((d,j)=>'<button type="button" data-pick="'+j+'" aria-label="Draw face-down card '+(j+1)+'"><img src="assets/card-back.svg" alt="" width="60" height="104" loading="lazy"></button>').join('');
});
$('#hand-grid').addEventListener('click',e=>{
 const b=e.target.closest('[data-pick]');if(!b||state.phase!=='manual')return;
 const d=state.manualPool[Number(b.dataset.pick)];if(!d||d.taken)return;
 d.taken=true;const drawn=take(d.id);if(!drawn)return;
 state.draws.push(drawn);placeCard(state.draws.length-1);
 const next=b.nextElementSibling||b.previousElementSibling;b.remove();
 const total=SPREADS[state.spread].positions.length;
 if(state.draws.length===total){
  delete state.manualPool;$('#preparation').hidden=true;$('#skip').hidden=false;resetDealText();
  state.phase='revealing';persist();later(startReveal,550);scrollTo($('#table'));
 }else{
  const i=state.draws.length;
  $('#hand-title').textContent='Choose card '+(i+1)+': '+SPREADS[state.spread].positions[i][0];
  $('#status').textContent=i+' of '+total+' cards drawn.';
  if(next)next.focus({preventScroll:true});
 }
});
$('#skip').addEventListener('click',()=>{
 if(!state||!['dealing','revealing'].includes(state.phase))return;
 clearTimers();
 state.draws.forEach((d,i)=>{if(!$('#board .slot[data-index="'+i+'"]'))placeCard(i,false);reveal(i,true);});
 finish();
});
function finish(){
 state.phase='complete';delete state.manualPool;
 $('#skip').hidden=true;$('#to-reading').hidden=false;$('#new-reading').hidden=false;
 $('#status').textContent='Select any card on the table to examine it closely.';
 renderReading();persist();
}
$('#board').addEventListener('click',e=>{
 const b=e.target.closest('.spread-card');if(!b||!b.classList.contains('flipped'))return;
 const d=state.draws[Number(b.dataset.index)];openCard(card(d),d);
});
function positional(d,i){
 const c=card(d),p=SPREADS[state.spread].positions[i];
 let extra='';
 if(state.spread==='celtic'&&i===1)extra=' Even a favorable card in the crossing position can indicate excess, misplaced emphasis, or assistance that is difficult to accept.';
 else if(state.spread==='celtic'&&i===9&&c.arcana==='minor'&&c.number>=11)extra=' Waite reads a court card in the final position as an indication that the outcome depends largely on the person represented by that card.';
 else if(c.arcana==='major')extra=' As Major '+c.numeral+', this carries the weight of a broader life lesson.';
 else if(c.number>=11)extra=' This court card may represent a person, or a quality you are being asked to recognize in yourself.';
 else extra=' Its element, '+SUITS[c.suit].element.toLowerCase()+', places particular emphasis on '+SUITS[c.suit].theme+'.';
 return p[2]+' '+c.name+(d.reversed?' reversed':'')+' brings '+kw(d)+'. '+meaning(d)+extra;
}
function patterns(){
 const ds=state.draws,n=ds.length,out=[];
 const majors=ds.filter(d=>card(d).arcana==='major');
 const minors=ds.filter(d=>card(d).arcana==='minor');
 const revs=ds.filter(d=>d.reversed);
 const courts=minors.filter(d=>card(d).number>=11);
 if(n===1)out.push(['The Major and Minor Arcana',majors.length?'Your daily card belongs to the Major Arcana. A larger lesson or significant turning point deserves attention today.':'Your daily card belongs to the Minor Arcana, directing attention to the everyday domain of '+SUITS[card(ds[0]).suit].theme+'.']);
 else if(majors.length===0)out.push(['No Major Arcana','Every card is from the Minor Arcana. The situation is chiefly shaped by everyday choices and practical circumstances, where your own actions have considerable influence.']);
 else if(majors.length/n>=.4)out.push([majors.length+' of '+n+' cards: Major Arcana','Major Arcana carry unusual weight in this reading: '+list(majors.map(d=>card(d).name))+'. The matter reaches beyond routine events and concerns a significant passage or lesson.']);
 else out.push([majors.length+' of '+n+' cards: Major Arcana',list(majors.map(d=>card(d).name))+(majors.length===1?' marks':' mark')+' the deeper theme, while the Minor Arcana describe the practical circumstances around it.']);

 const counts=Object.fromEntries(Object.keys(SUITS).map(s=>[s,minors.filter(d=>card(d).suit===s).length]));
 const max=Math.max(...Object.values(counts));
 const dominant=Object.keys(SUITS).filter(s=>counts[s]===max&&max>0);
 if(n>1){
  if(max>=2){
   if(dominant.length===1){const s=SUITS[dominant[0]];out.push(['Dominant suit: '+s.name,max+' cards belong to '+s.name+', the suit of '+s.element+'. The strongest everyday emphasis falls on '+s.theme+'.']);}
   else out.push(['Shared emphasis between suits',list(dominant.map(s=>SUITS[s].name+' ('+SUITS[s].element+')'))+' appear '+max+' times each. Consider how '+list(dominant.map(s=>SUITS[s].theme))+' interact.']);
  }else if(minors.length)out.push(['No dominant suit','The Minor Arcana are distributed across different suits. No single everyday concern overwhelms the others.']);
  const ec={Fire:0,Water:0,Air:0,Earth:0};ds.forEach(d=>ec[card(d).element]++);
  const em=Math.max(...Object.values(ec)),top=Object.keys(ec).filter(e=>ec[e]===em);
  const et={Fire:'initiative and enthusiasm',Water:'feeling and intuition',Air:'intellect and communication',Earth:'practicality and material stability'};
  const missing=Object.keys(ec).filter(e=>!ec[e]);
  out.push(['Elemental balance','Counting both Major and Minor Arcana, '+list(top.map(e=>e+' ('+ec[e]+')'))+(top.length===1?' is':' are')+' most frequent, emphasizing '+list(top.map(e=>et[e]))+'.'+(n===10&&missing.length?' '+list(missing)+(missing.length===1?' is':' are')+' absent, which may indicate a neglected aspect of the situation.':'')]);
 }
 const groups={};
 ds.forEach(d=>{const c=card(d);let num=null;
  if(c.arcana==='minor'&&c.number<=10)num=c.number;
  else if(c.arcana==='major'&&c.number>0){num=c.number;while(num>9)num=String(num).split('').reduce((a,b)=>a+Number(b),0);}
  if(num!==null)(groups[num]||=[]).push(d);
 });
 let repeated=false;
 // Exact repeated values between numbered minors are also traditional.
 const exact={};minors.filter(d=>card(d).number<=10).forEach(d=>(exact[card(d).number]||=[]).push(d));
 for(const [num,g] of Object.entries(groups)){
  if(g.length>1){repeated=true;out.push(['Repeated number: '+num+' · '+NUMBERS[num][0],list(g.map(d=>card(d).name))+' share the numerological value '+num+', reinforcing '+NUMBERS[num][1]+'.'+(g.some(d=>card(d).arcana==='major'&&card(d).number>9)?' Major cards above IX are reduced by adding their digits.':'')]);}
 }
 for(const [num,g] of Object.entries(exact)){
  if(num==='10'&&g.length>1)out.push(['Repeated Tens',list(g.map(d=>card(d).name))+' mark the completion of several cycles at once. Consider which responsibilities have reached their natural end.']);
 }
 if(n>1&&!repeated)out.push(['No repeated numbers','No numerological value repeats among the numbered cards, so each brings a distinct stage of the cycle.']);
 if(!state.reversals)out.push(['Reversed cards disabled','This reading was shuffled with every card upright.']);
 else if(revs.length===0)out.push(['All cards upright','All drawn cards are upright. The energies of the spread are expressed directly, without the hesitation or inward turn indicated by reversals.']);
 else if(n===1)out.push(['A reversed daily card','Today’s card is reversed. Look for a blockage, a delay, or an internal form of this card’s lesson.']);
 else if(revs.length/n>=.5)out.push([revs.length+' of '+n+' cards reversed','Reversed cards make up at least half of the spread. Much of the situation may be working beneath the surface, meeting resistance, or waiting for release. Addressing these obstacles may help the matter move forward.']);
 else out.push([revs.length+' of '+n+' cards reversed','Most cards are upright, while '+list(revs.map(d=>card(d).name))+(revs.length===1?' is':' are')+' reversed. The reversals identify areas where the energy is delayed, weakened, or turned inward.']);
 if(courts.length){
  const ranks={};courts.forEach(d=>{const r=card(d).number;(ranks[r]||=[]).push(card(d).name);});
  let text=courts.length===1?card(courts[0]).name+' is the only court card. It can signify a person involved in the matter or an aspect of your own conduct.':courts.length+' court cards appear: '+list(courts.map(d=>card(d).name))+'. Other people and interpersonal roles have a strong influence on this situation.';
  for(const [r,names] of Object.entries(ranks))if(names.length>1)text+=' The repeated rank of '+['Page','Knight','Queen','King'][Number(r)-11]+' reinforces '+['learning and receiving messages','active pursuit and movement','inward, receptive mastery','outward authority and responsibility'][Number(r)-11]+'.';
  out.push(['Court cards',text]);
 }else if(n>1)out.push(['No court cards','No court cards appear. The reading emphasizes events, choices, and underlying forces more than the influence of particular individuals.']);
 return {out,majors,minors,revs,courts,counts};
}
function detailGrid(c){
 const fields=[
 [c.arcana==='major'?'Major Arcana':'Minor Arcana',c.arcana==='major'?c.numeral+' ('+c.number+')':c.name.split(' of ')[0]+' · '+c.number],
 ['Element',element(c)],['Astrology',c.astro],['Numerology',c.numerology]
 ];
 return '<dl class="correspondences">'+fields.map((f,i)=>'<div class="corr-'+i+'"><dt>'+esc(f[0])+'</dt><dd>'+esc(f[1])+'</dd></div>').join('')+'</dl>';
}
function meaningsHTML(c){
 const zodiac=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
 return '<div class="meaning-pair"><div><h4>Upright</h4><p class="mini-keys">'+esc(c.keywords.join(' · '))+'</p><p>'+esc(c.up)+'</p></div><div><h4>Reversed</h4><p class="mini-keys">'+esc(c.revKeywords.join(' · '))+'</p><p>'+esc(c.rev)+'</p></div></div>'+
 '<div class="waite"><h4>A. E. Waite, 1910</h4><p><strong>Upright:</strong> '+esc(c.waite.up)+'</p><p><strong>Reversed:</strong> '+esc(c.waite.rev)+'</p></div>'+
 (c.letter?'<p class="small">Golden Dawn Hebrew letter: '+esc(c.letter)+'. '+(['Air','Water','Fire'].includes(c.astro)?'This trump is assigned directly to its element.':zodiac.includes(c.astro)?'Its element is that of its zodiac sign.':'The element shown is the traditional temperament associated with its ruling planet.')+'</p>':'')+
 (c.title?'<p class="small">Golden Dawn: '+esc(c.title)+'.</p>':'');
}
function interpretationHTML(d,i,clarifier=false){
 const c=card(d);
 const final=SPREADS[state.spread].positions.at(-1)[0];
 const p=clarifier?['Clarifying Card','Additional insight into '+final.toLowerCase()+'.']:SPREADS[state.spread].positions[i];
 const text=clarifier?'Drawn from the remaining deck to clarify '+final.toLowerCase()+', this card adds '+kw(d)+'. '+meaning(d):positional(d,i);
 const attrs=' data-card="'+c.id+'" data-reversed="'+(d.reversed?1:0)+'"';
 return '<article class="interpretation" id="'+(clarifier?'clarifier-':'position-')+i+'">'+
 '<button class="interpretation-image"'+attrs+' aria-label="Study '+esc(c.name)+'"><img src="'+img(c,true)+'" class="'+(d.reversed?'reversed':'')+'" alt="'+esc(c.name)+(d.reversed?', reversed':'')+'" loading="lazy" width="240" height="414"></button>'+
 '<div class="interpretation-body"><div class="interpretation-meta"><span>'+(clarifier?'Clarifier':(i+1)+'. '+esc(p[0]))+'</span><span class="orientation'+(d.reversed?' is-reversed':'')+'">'+orient(d)+'</span></div>'+
 '<h3><button'+attrs+'>'+esc(c.name)+'</button></h3><p class="position-description">'+esc(p[1])+'</p>'+
 '<div class="keywords">'+keys(d).map(k=>'<span>'+esc(k)+'</span>').join('')+'</div>'+
 '<p class="interpretation-text">'+esc(text)+'</p>'+detailGrid(c)+
 '<details class="both-meanings"><summary>Both meanings and Waite’s original text</summary>'+meaningsHTML(c)+'</details></div></article>';
}
function renderReading(){
 const p=patterns(),n=state.draws.length;
 $('#reading').hidden=false;
 $('#reading-intro').textContent=state.question?SPREADS[state.spread].name+' on the question: “'+state.question+'”':SPREADS[state.spread].name+'. Begin with the overall pattern, then read each card in its position.';
 const death=[...state.draws,...state.clarifiers].find(d=>d.id==='major-13');
 $('#death-note').hidden=!death;
 if(death)$('#death-note').innerHTML='<strong>Death (XIII): transformation, not literal death</strong><p>'+(death.reversed?'Reversed, Death often describes resistance to an ending or a transition that is proceeding slowly.':'Death marks the close of a cycle, the transformation that follows, and the possibility of rebirth.')+' It does not predict a physical death in this reading.</p>';
 const topS=Object.keys(p.counts).sort((a,b)=>p.counts[b]-p.counts[a]);
 const max=p.counts[topS[0]],lead=max?topS.filter(s=>p.counts[s]===max):[];
 const dominant=max?lead.map(s=>SUITS[s].name).join(' / '):'None';
 $('#stats').innerHTML=[
 ['Major Arcana',p.majors.length+'<small> / '+n+'</small>'],
 ['Reversed',p.revs.length+'<small> / '+n+'</small>'],
 ['Court Cards',p.courts.length+'<small> / '+n+'</small>'],
 [lead.length>1?'Tied Leading Suits':'Leading Suit',esc(dominant)]
 ].map((x,i)=>'<div class="'+(i===3?'stat suit-stat':'stat')+'"><span>'+x[0]+'</span><strong>'+x[1]+'</strong></div>').join('');
 $('#patterns').innerHTML=p.out.map(x=>'<article><h4>'+esc(x[0])+'</h4><p>'+esc(x[1])+'</p></article>').join('');
 $('#interpretations').innerHTML=state.draws.map((d,i)=>interpretationHTML(d,i)).join('')+state.clarifiers.map((d,i)=>interpretationHTML(d,i,true)).join('');
 const ds=state.draws;let syn='';
 if(n===1)syn='Carry '+kw(ds[0])+' with you today. '+(card(ds[0]).arcana==='major'?'Notice where this larger theme appears in otherwise ordinary events.':'Notice how this theme appears in the practical details of your day.');
 else if(n===3)syn='The past, shown by '+card(ds[0]).name+', brought '+kw(ds[0])+'. In the present, '+card(ds[1]).name+' emphasizes '+kw(ds[1])+'. The future card, '+card(ds[2]).name+', points toward '+kw(ds[2])+'. Read this final card as the direction of the current path, which can change as you respond to the present.';
 else syn='At the center, '+card(ds[0]).name+' ('+kw(ds[0])+') is crossed by '+card(ds[1]).name+' ('+kw(ds[1])+'). Your own position is '+card(ds[6]).name+', while the surrounding environment is reflected by '+card(ds[7]).name+'. Together these influences lead toward '+card(ds[9]).name+': '+kw(ds[9])+'. Compare this outcome with your hopes and fears in position nine, '+card(ds[8]).name+'.';
 $('#synthesis').textContent=syn;
 $('#clarify').disabled=!state.deck.length;
 $('#clarify-note').textContent='Clarifying cards come from the '+state.deck.length+' cards remaining in this deck and add detail to the final position.';
}
$('#clarify').addEventListener('click',()=>{
 if(!state||state.phase!=='complete'||!state.deck.length)return;
 state.clarifiers.push(take());
 const open=new Set($$('#interpretations details[open]').map(x=>x.closest('article').id));
 renderReading();
 open.forEach(id=>{const el=document.getElementById(id);if(el)el.querySelector('details').open=true;});
 updateCounts();persist();
 scrollTo(document.getElementById('clarifier-'+(state.clarifiers.length-1)));
});
function newReading(){
 if(state&&state.phase!=='complete')return;
 scrollTo($('#spreads'));
 const b=$('.spread-option[data-spread="'+selected+'"]');b.focus({preventScroll:true});
}
$('#new-reading').addEventListener('click',newReading);
$('#again').addEventListener('click',newReading);
$('#download').addEventListener('click',()=>{
 if(!state||state.phase!=='complete')return;
 const lines=['ARS ARCANA — Rider–Waite–Smith Tarot',SPREADS[state.spread].name,state.date,state.question?'Question: '+state.question:'',state.significator?'Significator: '+byId[state.significator].name:'','','PATTERNS'];
 patterns().out.forEach(p=>lines.push(p[0]+': '+p[1]));
 lines.push('','CARDS');
 state.draws.forEach((d,i)=>{const c=card(d);lines.push((i+1)+'. '+SPREADS[state.spread].positions[i][0]+' — '+c.name+' ('+orient(d)+')',positional(d,i),'Element: '+element(c)+' | Astrology: '+c.astro+' | Numerology: '+c.numerology,'');});
 state.clarifiers.forEach((d,i)=>lines.push('Clarifier '+(i+1)+' — '+card(d).name+' ('+orient(d)+')',meaning(d),''));
 if(!$('#death-note').hidden)lines.push('Death signifies transformation, endings, and rebirth, not literal death.','');
 lines.push('A FINAL WORD',$('#synthesis').textContent);
 const blob=new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'});
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='tarot-'+state.date+'-'+state.spread+'.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
function restore(s){
 clearTimers();resetDealText();state=structuredClone(s);
 state.draws=state.draws||[];state.clarifiers=state.clarifiers||[];
 $('#table').hidden=false;buildBoard();
 state.draws.forEach((d,i)=>{placeCard(i,false);reveal(i,true);});
 finish();updateCounts();
}
function renderLibrary(){
 const q=$('#search').value.trim().toLowerCase();
 const found=CARDS.filter(c=>(filter==='all'||c.arcana===filter||c.suit===filter)&&(!q||[c.name,c.element,c.astro,...c.keywords,...c.revKeywords].join(' ').toLowerCase().includes(q)));
 $('#library-count').textContent=found.length+' '+(found.length===1?'card':'cards')+(q?' matching “'+q+'”':'');
 $('#library-grid').innerHTML=found.length?found.map(c=>'<button class="library-card" data-card="'+c.id+'"><span class="library-image"><img src="'+img(c,true)+'" alt="" loading="lazy" decoding="async" width="240" height="414"></span><span class="library-name">'+esc(c.name)+'</span><span class="library-sub">'+(c.arcana==='major'?c.numeral+' · Major Arcana':esc(c.element))+'</span></button>').join(''):'<p class="empty">No cards match your search. Try another name or keyword.</p>';
}
$$('.filter').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;$$('.filter').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b));});renderLibrary();}));
$('#search').addEventListener('input',renderLibrary);
function openCard(c,d=null){
 const reversed=!!(d&&d.reversed);
 $('#dialog-content').innerHTML='<div class="dialog-layout"><div class="dialog-art"><img id="dialog-image" class="'+(reversed?'reversed':'')+'" src="'+img(c)+'" alt="'+esc(c.name)+'" width="500" height="864"><button class="btn secondary" id="dialog-turn">'+(reversed?'Show upright':'Show reversed')+'</button></div>'+
 '<div class="dialog-copy"><p class="eyebrow">'+esc(label(c))+'</p><h2 id="dialog-title">'+esc(c.name)+'</h2><div class="keywords">'+c.keywords.map(k=>'<span>'+esc(k)+'</span>').join('')+'</div>'+detailGrid(c)+meaningsHTML(c)+
 (c.id==='major-13'?'<div class="death-note"><strong>A note on Death</strong><p>Death represents transformation, the ending of one cycle, and rebirth. It is not a prediction of literal death.</p></div>':'')+'</div></div>';
 $('#dialog-turn').addEventListener('click',()=>{const im=$('#dialog-image');im.classList.toggle('reversed');$('#dialog-turn').textContent=im.classList.contains('reversed')?'Show upright':'Show reversed';});
 const dialog=$('#card-dialog');if(!dialog.open)dialog.showModal();document.body.classList.add('modal-open');
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-card]');if(b){const c=byId[b.dataset.card];openCard(c,b.dataset.reversed==='1'?{id:c.id,reversed:true}:null);}});
$('#close-dialog').addEventListener('click',()=>$('#card-dialog').close());
$('#card-dialog').addEventListener('close',()=>document.body.classList.remove('modal-open'));
$('#card-dialog').addEventListener('click',e=>{if(e.target===$('#card-dialog'))$('#card-dialog').close();});
setInterval(updateSelectionUI,60000);

(function(){
 const canvas=$('#particles'),ctx=canvas.getContext('2d');let w=0,h=0,ps=[];
 function resize(){const dpr=Math.min(window.devicePixelRatio||1,2);w=innerWidth;h=innerHeight;canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);}
 resize();addEventListener('resize',resize);
 const count=innerWidth<600?28:58;
 for(let i=0;i<count;i++)ps.push({x:Math.random()*w,y:Math.random()*h,r:.4+Math.random()*1.4,v:.12+Math.random()*.35,a:Math.random()*6.28,p:.2+Math.random()*.5});
 function frame(){ctx.clearRect(0,0,w,h);for(const p of ps){p.y-=p.v;p.a+=.008;p.x+=Math.sin(p.a)*.18;if(p.y< -5){p.y=h+5;p.x=Math.random()*w;}const alpha=p.p*(.65+.35*Math.sin(p.a*2));ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle='rgba(232,187,112,'+alpha+')';ctx.fill();}if(!reduced.matches)requestAnimationFrame(frame);}
 frame();
})();

renderLibrary();resetDealText();updateSelectionUI();
const current=storeGet('ars-arcana-current');
if(current&&SPREADS[current.spread]&&Array.isArray(current.deck)&&Array.isArray(current.draws)&&current.draws.length===SPREADS[current.spread].positions.length&&current.draws.every(d=>byId[d.id])){
 restore(current);
}
window.tarotSnapshot=()=>state?JSON.parse(JSON.stringify(state)):null;
})();
