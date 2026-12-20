const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const LEVELS=['A1','A2','B1','B2','C1','C2'];
const HOUSE_NAMES=['The Lantern House','The Gingerbread Home','The Pinecone Cottage','The Snowflake House','The Holly Cottage','The Red Sled House','The Bell Tower Home','The Bluebird Cottage','The Candlelight House','The Toymaker’s Home','The Starry Cottage','The Reindeer Lodge','The Cocoa House','The Wishing Well Home','The Northlight Cottage'];
const POSITIONS=[
[11,51],[30.5,51],[50,51],[69.5,51],[89,51],
[11,66],[30.5,66],[50,66],[69.5,66],[89,66],
[11,81],[30.5,81],[50,81],[69.5,81],[89,81]
];
/* chimney position inside each house illustration (fraction of width / height) */
const CHIMNEYS=[[.62,.11],[.17,.09],[.75,.09],[.34,.11],[.39,.09],[.24,.10],[.76,.08],[.24,.06],[.64,.06],[.29,.07],[.71,.10],[.28,.06],[.64,.07],[.62,.08],[.28,.05]];
const COLORS=[['#d35f51','#753b3c'],['#d7a36e','#8c5340'],['#a9b68a','#526b50'],['#a9c8d2','#526f84'],['#c68d79','#8e4845'],['#d6a15e','#9a473e'],['#b8b7a4','#65746c'],['#9bbbc9','#4d718a'],['#dfbd80','#93603d'],['#c49e80','#81534c'],['#b3a5c9','#655678'],['#a6b98d','#5b7753'],['#c98c79','#844a46'],['#b4c5c0','#5d7778'],['#c7a9a0','#76565d']];
const modal=$('#modal'),modalContent=$('#modalContent');
let racePollTimer=null,activeHouse=null,houseData=null,currentLevel=sessionStorage.getItem('rescue_level')||'A1',houseCode=(localStorage.getItem('rescue_house_code')||sessionStorage.getItem('rescue_house_code'))||'',furniture=[],completed=[],inventory=[],answers={},homework={},treeItems=[],personalTreeItems=[],sharedTreeItems=[],sharedMessages=[],treeMode='shared',messages=[],guestName=sessionStorage.getItem('rescue_guest_name')||'',adminKey=sessionStorage.getItem('rescueAdminKey')||'',villageState=[],catTimer=null;
const DAY_COUNT=19,DAY_START=6,DAY_END=24;
const DAY_THEMES=[
  ["A Letter by the Fireplace","A message is waiting in your stocking."],
  ["Footprints in the Snow","Follow a mysterious trail across the village."],
  ["The Cactus Christmas Tree","Discover why a strange cactus replaced the tree."],
  ["The Missing Star","The toy maker needs help finding a golden star."],
  ["The Spell Begins to Break","The cactus gives its first sign of magic."],
  ["The Grinch’s Secret","Listen before you decide who caused the trouble."],
  ["Tiny Yellow Footprints","A tiny visitor has left clues in the snow."],
  ["The Workshop Mystery","The missing decorations lead to the workshop."],
  ["Colours Return to the Village","Neighbours bring back the colours of Christmas."],
  ["A Map Beneath the Snow","A hidden map reveals a new place to explore."],
  ["The Bell in the Forest","A distant bell rings between the snowy trees."],
  ["The Frozen Bridge","Help the villagers find a safe way across."],
  ["The Lost Reindeer","A young reindeer needs help finding its way."],
  ["The Lantern Trail","Follow warm lights through the winter evening."],
  ["The Toy Maker’s Promise","A forgotten promise explains the missing gifts."],
  ["The Snowflake Code","Decode a message hidden in a snowflake pattern."],
  ["A Gift for a Stranger","Prepare a thoughtful surprise for someone new."],
  ["The Great Village Race","Take part in a friendly winter challenge."],
  ["The Secret of the North Wind","Discover where the cold wind began."],
  ["The Christmas Choir","Bring the village voices together again."],
  ["The Last Missing Decoration","Find the final decoration for the square."],
  ["The Tree Awakens","The spell is lifted and the true tree returns."],
  ["A Village Full of Light","Celebrate what everyone has achieved together."],
  ["Christmas Eve","A final window, waiting for its story."]
];
const REFLECTIONS=["Think of a kind thing you can do for someone in winter. Describe it in English.","Describe the footprints you might see after fresh snowfall.","Which three words describe a magical Christmas tree?","Describe a star using colour, shape and size.","What can help a community solve a difficult problem?","Why is it important to listen before making a judgement?","What small animal might leave tiny footprints in snow?","Name three things you might find in a craft workshop.","Which colours remind you of winter celebrations?","Give directions from your house to a place in the village.","What sounds can you hear in a quiet winter forest?","Describe how people can help each other cross a difficult path.","What does a lost animal need from a kind person?","Write three sentences about following a lantern trail.","What makes a handmade gift special?","Create a short secret code using winter words.","Describe a thoughtful gift for a new friend.","What makes a competition friendly and fair?","Describe the north wind as if it were a character.","Write one line for a winter village song.","Where would you look for a missing decoration?","What would you put on a Christmas tree first?","Describe how the village feels when all the lights return."];
const HOMEWORK=["Draw or describe a warm place where you feel safe in winter.","Write three things you notice outside on a winter day.","Design a small decoration for the village tree and give it an English name.","Ask someone about a favourite winter tradition and write one sentence.","Make a paper snowflake or draw one. Describe its shape in English.","Write a friendly message to someone in the village.","Create a tiny character and write three facts about it.","Design a colourful ornament and explain your colour choices.","Describe the evening sky using three adjectives.","Draw a simple map with three places and label them in English.","Write a short description of a sound you might hear in a forest.","Write two safety rules for crossing an icy bridge.","Describe a reindeer using five English adjectives.","Write directions using left, right, straight ahead and near.","Invent a toy and describe how it works.","Write a secret message using the first letters of six winter words.","Plan a small surprise for a friend and explain why you chose it.","Write three fair rules for a winter word race.","Write a short weather report about the north wind.","Invent a title for the village choir’s Christmas song.","Draw or describe the final missing ornament.","Draw a Christmas tree and label five decorations in English.","Write a thank-you message to the whole village."];
const DIALOGUES=[["A folded letter falls from the red stocking.","“Dear friend, our Christmas tree has disappeared. Will you help us?”"],["A fox waits beside the footprints.","“I saw a tall figure near the market. It looked like the Grinch.”"],["An elf looks at the giant cactus.","“This is not our tree. Someone has put a spell on it.”"],["The toy maker opens an empty velvet box.","“The star is missing too. We need to follow the clues.”"],["The cactus begins to shimmer.","“You did it! The spell is weakening. The tree can wake up now.”"],["The Grinch steps out from behind the bridge.","“I did not steal Christmas. I have been trying to help you find it.”"],["Tiny footprints appear in the fresh snow.","“These are much smaller than the Grinch’s footprints.”"],["The workshop door swings open.","“The decorations are safe. Someone wanted to surprise the village.”"],["The villagers bring back the missing colours.","“Let us decorate together. Every person can add something special.”"],["A folded map appears beneath a snowdrift.","“The next clue is hidden beyond the old pine trees.”"],["A silver bell rings in the forest.","“The sound will guide us if we listen carefully.”"],["The bridge is covered in ice.","“We can cross safely if we help one another.”"],["A young reindeer waits beside a fir tree.","“I cannot find the path back to my family.”"],["Lanterns glow along a narrow path.","“Follow the warm lights. They lead to the village.”"],["The toy maker opens an old notebook.","“I promised to make a gift for every neighbour.”"],["A snowflake has six tiny symbols.","“Each symbol stands for a letter. Can you solve the code?”"],["A small parcel waits on the bench.","“The best gifts show that someone has been remembered.”"],["The village race begins at the clock tower.","“Ready, set, snow! Let’s make this a friendly race.”"],["The north wind grows quiet.","“The wind was carrying a message, not a warning.”"],["Voices rise from the village square.","“Every voice makes our winter song brighter.”"],["One silver ornament is still missing.","“Look carefully. The final decoration is close to home.”"],["The cactus glows and slowly changes.","“The spell is broken. Our Christmas tree has returned!”"],["Every window shines across the village.","“We brought the light back by working together.”"]];
const TASKS={
A1:[['Choose the correct word: A letter is…',['a message','a window','a candle'],0],['What is a footprint?',['A mark left by a foot','A kind of cake','A winter coat'],0],['Choose the winter object.',['A mitten','A swimsuit','A fan'],0],['Complete: The star is ___.',['bright','drink','walk'],0],['Choose the correct sentence.',['The tree is tall.','The tree are tall.','The tree tall is.'],0],['What does “help” mean?',['Make something easier for someone','Hide a present','Close a door'],0],['Choose a kind request.',['Can I help you?','Go away!','Give it now!'],0],['A bakery is a place where people…',['make bread and cakes','repair cars','read maps'],0],['Choose the opposite of “dark”.',['bright','cold','quiet'],0],['What does “together” mean?',['with other people','very far away','without help'],0]],
A2:[['Choose the best meaning of “mysterious”.',['Difficult to explain','Very ordinary','Extremely noisy'],0],['Why do people leave footprints?',['They walk through the snow','They paint the sky','They ring a bell'],0],['Choose the correct sentence.',['The villagers are working.','The villagers is working.','The villagers working.'],0],['What should the villagers do first?',['Look for clues','Forget the tree','Close the workshop'],0],['Which phrase means “to the left”?',['Turn left','Go upstairs','Walk straight'],0],['Choose the best description.',['The lantern glows softly.','The lantern tastes sweet.','The lantern runs quickly.'],0],['What does “decorate” mean?',['Make something look festive','Break something','Hide something'],0],['Complete: If we hurry, we ___ the bell.',['will find','found yesterday','finding'],0],['Choose a polite suggestion.',['Why don’t we ask the baker?','You are wrong.','Stop asking.'],0],['Why is teamwork useful?',['People can solve a problem together','It makes the snow disappear','It hides every clue'],0]],
B1:[['Which sentence describes evidence?',['A clue that supports an idea','A decoration with no meaning','A random guess'],0],['“The footprints gradually disappeared.” Gradually means…',['Little by little','All at once','Without a reason'],0],['What is the best way to investigate?',['Compare several clues','Ignore every detail','Choose without thinking'],0],['Complete: If we follow the map, we ___ the workshop.',['will find','found yesterday','finding'],0],['Which phrase is a polite request?',['Would you mind helping us?','Give it now!','You must go!'],0],['What does “miniature” mean?',['Very small','Very old','Very noisy'],0],['Choose the correct reported idea.',['The maker said the colours had faded.','The maker say colours fade yesterday.','The maker saying colours.'],0],['Which word means “to bring back”?',['restore','remove','refuse'],0],['What is a reliable clue?',['One that can be checked','A rumour with no source','A random opinion'],0],['What is the story’s message?',['Cooperation can restore hope','Magic solves everything alone','The village should stay isolated'],0]],
B2:[['Which clue is most reliable?',['A detail confirmed by two witnesses','An unsupported rumour','A guess made in a hurry'],0],['“The footprints gradually disappeared.” Gradually means…',['Little by little','All at once','Without a reason'],0],['What makes an explanation convincing?',['Clear reasoning supported by evidence','A louder voice','More adjectives'],0],['Choose the correct conditional.',['If we had the map, we could find the path.','If we have had map, we found path.','If we would have map, we can found.'],0],['Which response shows tact?',['I see your point; could we check one more clue?','That is nonsense.','Stop talking.'],0],['What does “restore” mean?',['Bring back to a good state','Move to another country','Make something smaller'],0],['Choose the most precise phrase.',['A carefully crafted miniature','A thing that is nice','A stuff'],0],['Which sentence uses passive voice?',['The ornaments were painted by hand.','The elves painted ornaments.','The elves are painting.'],0],['What is an implication?',['An idea suggested indirectly','A spelling mistake','A list of instructions'],0],['Which ending best fits the story?',['The village succeeds through shared effort','The clues are ignored','Everyone leaves'],0]],
C1:[['Which statement is supported by corroborated evidence?',['Two independent accounts confirm the same detail','One anonymous rumour repeats itself','A conclusion is drawn before observation'],0],['“The silence was conspicuous.” Conspicuous means…',['Noticeable','Comforting','Uncertain'],0],['Which approach avoids confirmation bias?',['Consider evidence that challenges the first idea','Collect only supportive clues','Dismiss alternatives'],0],['Choose the natural inversion.',['Rarely had the village witnessed such a spectacle.','Rarely the village had witnessed such a spectacle.','Rarely did the village has witnessed such a spectacle.'],0],['Which phrase diplomatically challenges a claim?',['Might there be another interpretation?','You are obviously wrong.','That is ridiculous.'],0],['“The restoration was painstaking.” This suggests it was…',['Careful and requiring patience','Quick and careless','Unnecessary'],0],['Which word captures a subtle hint?',['Allusion','Contradiction','Interruption'],0],['Choose the correct construction.',['Had the clue been noticed, the outcome might have differed.','If the clue would be noticed, outcome differed.','Had the clue noticed, outcome might differed.'],0],['What is a narrative motif?',['A recurring element that develops meaning','A random detail','A list of characters'],0],['Which conclusion is most nuanced?',['Collective action mattered, although each contribution was distinct.','One person did everything.','The outcome had no causes.'],0]],
C2:[['Which inference is warranted by converging evidence?',['A conclusion supported by independent, consistent clues','A claim based solely on coincidence','A theory that cannot be tested'],0],['“The account was equivocal.” Equivocal means…',['Open to more than one interpretation','Completely transparent','Unquestionably accurate'],0],['Which practice strengthens an investigation?',['Testing rival hypotheses against the same evidence','Changing criteria after seeing results','Ignoring contradictory observations'],0],['Choose the idiomatic construction.',['Not until dusk did the final lantern illuminate the square.','Not until dusk the final lantern did illuminate the square.','Not until dusk did illuminate the final lantern the square.'],0],['Which formulation is appropriately hedged?',['The evidence appears to suggest a gradual change.','This proves every possible explanation.','There is no conceivable doubt.'],0],['“To reinstate a tradition” means to…',['Restore it after interruption','Replace it permanently','Question its origin'],0],['Which term denotes an underlying recurring theme?',['Motif','Digression','Oxymoron'],0],['Choose the correct mixed conditional.',['If the warning had been heeded, the village would be safer now.','If the warning was heeded, village would have safe now.','If warning had heed, village is safer yesterday.'],0],['What is the strongest critical response?',['It is persuasive, provided its assumptions are explicit.','It is good because I like it.','It must be true because it sounds elegant.'],0],['Which statement captures the resolution?',['The rescue emerges from coordinated action and renewed trust.','The rescue occurs without anyone contributing.','The village abandons its purpose.'],0]]
};
const $esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function safeParse(s,fallback){try{return JSON.parse(s)}catch{return fallback}}
function syncHouseLocalAssets(h){if(!h||!h.id||!h.claimed_at)return;const key=`rescue_house_claim_${h.id}`,previous=localStorage.getItem(key);if(previous&&previous!==String(h.claimed_at)){localStorage.removeItem(`rescue_custom_room_${h.id}`);localStorage.removeItem(`rescue_toys_${h.id}`)}localStorage.setItem(key,String(h.claimed_at))}
async function api(path,options={}){const headers={'Content-Type':'application/json',...(houseCode?{'X-House-Code':houseCode}:{}),...(adminKey?{'X-Admin-Key':adminKey}:{}),...(options.headers||{})};const r=await fetch('/api'+path,{...options,headers});let data={};try{data=await r.json()}catch{}if(!r.ok)throw new Error(data.error||`Request failed (${r.status})`);return data}
function showModal(html,cls=''){modalContent.innerHTML=html;modal.classList.add('open');modal.setAttribute('aria-hidden','false');const card=modal.querySelector('.modal-card');if(card)card.className='modal-card '+cls}
function closeModal(){if(racePollTimer){clearInterval(racePollTimer);racePollTimer=null}modal.classList.remove('open');modal.setAttribute('aria-hidden','true');const card=modal.querySelector('.modal-card');if(card)card.className='modal-card';if(catTimer){clearInterval(catTimer);catTimer=null}}
$('#modalClose').onclick=closeModal;modal.addEventListener('click',e=>{if(e.target===modal)closeModal()});document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});

const MARKET_ITEMS=[
 {id:'star',name:'Golden tree star',price:30,emoji:'⭐',desc:'A shining star for the top branch.'},
 {id:'bauble',name:'Ruby bauble',price:20,emoji:'🔴',desc:'A bright red ornament for your room.'},
 {id:'bell',name:'Silver bell',price:20,emoji:'🔔',desc:'A little bell with a clear winter sound.'},
 {id:'gift',name:'Mystery gift',price:40,emoji:'🎁',desc:'A wrapped surprise for your home.'},
 {id:'lantern',name:'Snow lantern',price:30,emoji:'🏮',desc:'A warm light for a snowy evening.'},
 {id:'gingerbread',name:'Gingerbread friend',price:20,emoji:'🍪',desc:'A sweet little visitor for your shelf.'},
 {id:'snowglobe',name:'Winter snow globe',price:50,emoji:'❄️',desc:'A tiny winter scene in glass.'},
 {id:'wreath',name:'Evergreen wreath',price:40,emoji:'🌿',desc:'A festive welcome for your door.'}
];
function renderMarket(){
 const spent=Number(answers.marketSpent||0),balance=Math.max(0,completed.filter(n=>n<=23).length*10-spent);
 $('#marketBalance').textContent=`${balance} snowflakes`;
 $('#marketGrid').innerHTML=MARKET_ITEMS.map(it=>{const owned=inventory.includes('market:'+it.id);return `<article class="market-item ${owned?'owned':''}"><div class="market-art">${it.emoji}</div><h3>${it.name}</h3><p>${it.desc}</p><small>❄ ${it.price} snowflakes</small><button class="${owned?'glass-btn':'gold-btn'}" data-buy="${it.id}" ${owned?'disabled':''}>${owned?'In your collection':'Buy treasure'}</button></article>`}).join('');
 $$('[data-buy]').forEach(b=>b.onclick=async()=>{const it=MARKET_ITEMS.find(x=>x.id===b.dataset.buy);const now=Math.max(0,completed.filter(n=>n<=23).length*10-Number(answers.marketSpent||0));if(now<it.price){$('#marketNote').textContent='Complete more advent chapters to earn snowflakes.';return}if(inventory.includes('market:'+it.id))return;inventory.push('market:'+it.id);answers.marketSpent=Number(answers.marketSpent||0)+it.price;const ok=await saveProgress();$('#marketNote').textContent=ok?`${it.name} has been added to your collection.`:'The purchase could not be saved. Please try again.';renderMarket()});
}
$('#marketBack').onclick=()=>showPage('village');
function showPage(p){if((p==='calendar'||p==='market')&&!activeHouse){showModal('<div class="modal-body"><h2>Your personal world awaits</h2><p>Enter your own house first. The advent calendar and winter market are personal spaces.</p></div>');return}$$('[data-page-panel]').forEach(x=>x.classList.toggle('active',x.dataset.pagePanel===p));$$('.nav').forEach(x=>x.classList.toggle('active',x.dataset.page===p));window.scrollTo({top:0,behavior:'smooth'});if(p==='calendar')renderCalendar();if(p==='tree')renderTree();if(p==='market')renderMarket()}
$$('.nav').forEach(b=>b.onclick=()=>showPage(b.dataset.page));
$$('[data-map-go]').forEach(b=>b.onclick=()=>showPage(b.dataset.mapGo));
/* Enchanted settlement: every magical house is a teleport to a shop or a mini-game (not a personal room). */
const PORTALS=[
{game:'words',tag:'Mini-game · Word explorer'},{game:'bake',tag:'Mini-game · Gingerbread recipe'},{page:'market',tag:'Shop · Winter market'},
{game:'snow',tag:'Mini-game · Catch snowflakes'},{game:'ornament',tag:'Mini-game · Ornament studio'},{game:'race',tag:'Mini-game · Snowy race'},
{game:'memory',tag:'Mini-game · Winter memory'},{game:'spell',tag:'Mini-game · Winter spelling'},{page:'market',tag:'Shop · Winter market'},
{page:'workshop',tag:'Shop · Toy workshop'},{page:'market',tag:'Shop · Winter market'},{page:'market',tag:'Shop · Winter market'},
{page:'market',tag:'Shop · Winter market'},{page:'market',tag:'Shop · Winter market'},{page:'market',tag:'Shop · Winter market'}];
function teleportTo(p,btn){
  if(document.querySelector('.portal-flash'))return;
  const f=document.createElement('div');f.className='portal-flash';f.innerHTML='<span></span>';document.body.appendChild(f);
  if(btn)btn.classList.add('teleporting');
  setTimeout(()=>{f.remove();if(btn)btn.classList.remove('teleporting');if(p.game)openGame(p.game);else showPage(p.page)},750);
}
function renderEnchantedHomes(){
  const box=document.querySelector('.realm-homes');if(!box)return;box.innerHTML='';
  PORTALS.forEach((p,i)=>{
    const n=String(i+1).padStart(2,'0'),b=document.createElement('button');b.type='button';b.className='realm-home';
    b.setAttribute('aria-label',`${HOUSE_NAMES[i]}: teleport to ${p.tag}`);
    b.innerHTML=`<span class="portal-ring" aria-hidden="true"></span><img src="/assets/hom${i+1}.png" alt="" draggable="false"><span class="portal-tag"><b>${n}</b><span class="txt"> ${$esc(p.tag.split(' · ')[1]||p.tag)}</span></span>`;
    b.title=`${HOUSE_NAMES[i]} — ${p.tag}`;
    b.onclick=()=>teleportTo(p,b);box.appendChild(b);
  });
}
renderEnchantedHomes();
/* Houses stand in an arc around the giant tree, evenly spaced by real arc length for the current screen size */
function layoutRing(){
  const box=document.querySelector('.enchanted-settlement'),homes=[...document.querySelectorAll('.realm-homes .realm-home')];
  if(!box||!homes.length)return;const W=box.clientWidth,H=box.clientHeight;if(!W||!H)return;
  const cx=.5*W,cy=.72*H,rx=.44*W,ry=.40*H,a0=197*Math.PI/180,a1=-17*Math.PI/180,N=500,pts=[];let len=0,prev=null;
  for(let k=0;k<=N;k++){const t=a0+(a1-a0)*k/N,x=cx+rx*Math.cos(t),y=cy-ry*Math.sin(t);if(prev)len+=Math.hypot(x-prev.x,y-prev.y);pts.push({x,y,len});prev={x,y}}
  homes.forEach((h,i)=>{const want=len*i/(homes.length-1);let j=pts.findIndex(p=>p.len>=want);if(j<0)j=pts.length-1;const p=pts[j];h.style.left=(p.x/W*100).toFixed(2)+'%';h.style.top=(p.y/H*100).toFixed(2)+'%'});
}
(function(){const box=document.querySelector('.enchanted-settlement');if(box&&window.ResizeObserver)new ResizeObserver(layoutRing).observe(box);window.addEventListener('resize',layoutRing);layoutRing()})();
/* ===== session: stay inside your house until you press "Leave my house" ===== */
function syncSessionUI(){const b=document.getElementById('myHouseBtn');if(!b)return;const on=!!(activeHouse&&houseCode);b.hidden=!on;b.textContent=on?`My house ${String(activeHouse).padStart(2,'0')}`:'My house';b.onclick=()=>{if(activeHouse&&houseCode)openInterior(false)}}
function leaveHouse(){
  closeNovel();closeModal();
  houseCode='';activeHouse=null;houseData=null;guestName='';completed=[];inventory=[];answers={};homework={};
  try{localStorage.removeItem('rescue_house_code');sessionStorage.removeItem('rescue_house_code')}catch(e){}
  syncSessionUI();showPage('village');refreshVillage();renderCalendar();
}


/* ===== Visual novel player: 24 chapters x 6 English levels (data: window.RESCUE_NOVEL) ===== */
let novelState=null;
function novelChapters(){return (window.RESCUE_NOVEL&&window.RESCUE_NOVEL.chapters)||[]}
function novelBackground(ch){const t=(ch.title||'').toLowerCase();if(Number(ch.day)===1)return '/assets/user-fireplace-stocking.jpg';if(/workshop|toymaker/.test(t))return '/assets/toy-workshop.webp';return '/assets/user-winter-village.jpg'}
function novelText(line){const i=Math.max(0,LEVELS.indexOf(currentLevel));return (line.texts&&(line.texts[i]||line.texts[0]))||''}
function closeNovel(){if(novelState&&novelState.timer)clearInterval(novelState.timer);document.getElementById('novelOverlay')?.remove();document.removeEventListener('keydown',novelKey);novelState=null}
function novelKey(e){if(!novelState)return;if(e.key==='Escape'){closeNovel()}else if(e.key===' '||e.key==='Enter'||e.key==='ArrowRight'){if(document.activeElement&&document.activeElement.tagName==='BUTTON'&&e.key!=='ArrowRight')return;e.preventDefault();novelNext()}}
function markNovelSeen(n,task){try{const prev=Number(answers.novel)||0;let ch=false;if(n>prev){answers.novel=n;ch=true}if(task){answers.dayStory=answers.dayStory||{};if(!answers.dayStory[task]){answers.dayStory[task]=1;ch=true}}if(ch)saveProgress()}catch(e){}}
function openNovel(n=1,opts={}){
  const ch=novelChapters().find(c=>Number(c.day)===Number(n));
  if(!ch)return;
  closeNovel();closeModal();
  novelState={n:Number(n),ch,idx:0,opts,timer:null,full:'',typing:false,choiceDone:false,turnDone:false,cast:[],mode:''};
  const o=document.createElement('div');o.id='novelOverlay';o.className='novel-overlay';o.setAttribute('role','dialog');o.setAttribute('aria-label','Story chapter '+n);
  o.innerHTML=`<div class="novel-bg"></div><div class="novel-shade"></div>
  <header class="novel-top"><div><span class="eyebrow">CHAPTER ${n} OF 24 · ${$esc(currentLevel)}</span><h2>${$esc(ch.title)}</h2></div>
  <div class="novel-tools"><button class="glass-btn" id="novelRecap">Short recap</button><button class="glass-btn" id="novelSkip">Skip chapter</button><button class="glass-btn" id="novelClose" aria-label="Close story">✕</button></div></header>
  <aside class="novel-recap-panel" id="novelRecapPanel" hidden><span class="eyebrow">RECAP</span><p>${$esc(ch.summary||ch.scene||'')}</p><button class="glass-btn" id="novelRecapClose">Back to the story</button></aside>
  <div class="novel-stage" id="novelStage"></div>
  <section class="novel-box" id="novelBox"><div class="novel-name" id="novelName"></div><p class="novel-text" id="novelText"></p><div class="novel-choices" id="novelChoices"></div><div class="novel-foot"><span id="novelProgress"></span><button class="gold-btn" id="novelNext">Next ▶</button></div></section>`;
  document.body.appendChild(o);document.addEventListener('keydown',novelKey);
  o.querySelector('.novel-bg').style.backgroundImage=`url('${novelBackground(ch)}')`;
  $('#novelClose').onclick=closeNovel;
  $('#novelSkip').onclick=()=>novelEnd();
  $('#novelRecap').onclick=()=>{$('#novelRecapPanel').hidden=false};
  $('#novelRecapClose').onclick=()=>{$('#novelRecapPanel').hidden=true};
  $('#novelNext').onclick=novelNext;
  $('#novelBox').onclick=e=>{if(e.target.closest('button'))return;novelNext()};
  novelShowLine();
}
function novelType(text,done){
  const s=novelState,el=$('#novelText');if(!s||!el)return;clearInterval(s.timer);s.full=text;s.typing=true;let i=0;el.textContent='';
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches){el.textContent=text;s.typing=false;done&&done();return}
  s.timer=setInterval(()=>{i+=2;el.textContent=text.slice(0,i);if(i>=text.length){clearInterval(s.timer);s.typing=false;done&&done()}},18);
}
/* up to two big characters on stage; the one who speaks is bright, the other one waits dimmed */
function novelCast(line){
  const s=novelState,stage=$('#novelStage');if(!s||!stage)return;
  const key=line.portrait||'character-elf-neutral.png';let fresh=false;
  if(!s.cast.find(c=>c.key===key)){s.cast.push({key,speaker:line.speaker});fresh=true;if(s.cast.length>2)s.cast.shift()}
  stage.innerHTML=s.cast.map((c,i)=>`<img class="novel-char ${s.cast.length===1?'solo':(i===0?'left':'right')} ${c.key===key?'active':''} ${fresh&&c.key===key?'enter':''}" src="/assets/${encodeURI(c.key)}" alt="${$esc(c.speaker||'')}" draggable="false">`).join('');
}
function novelShowLine(){
  const s=novelState;if(!s)return;const line=s.ch.lines[s.idx];if(!line)return novelAfterLines();
  s.mode='';novelCast(line);
  $('#novelName').textContent=line.speaker||'';$('#novelChoices').innerHTML='';$('#novelNext').hidden=false;
  $('#novelProgress').textContent=`${s.idx+1} / ${s.ch.lines.length}`;
  novelType(novelText(line));
}
function novelNext(){
  const s=novelState;if(!s)return;
  if(s.typing){clearInterval(s.timer);s.typing=false;$('#novelText').textContent=s.full;return}
  if(s.mode==='end'||s.mode==='choice'||s.mode==='turn')return;
  if(s.mode==='reaction'){s.mode='';return novelAfterLines()}
  s.idx++;
  if(s.idx<s.ch.lines.length)novelShowLine();else novelAfterLines();
}
function novelAfterLines(){
  const s=novelState;if(!s)return;
  if(s.ch.choice&&!s.choiceDone){
    s.mode='choice';const c=s.ch.choice;$('#novelName').textContent='Your choice';$('#novelNext').hidden=true;$('#novelProgress').textContent='';
    novelType(c.question,()=>{});
    $('#novelChoices').innerHTML=(c.options||[]).map((o,i)=>`<button class="glass-btn novel-choice" data-i="${i}">${$esc(o)}</button>`).join('');
    $$('#novelChoices .novel-choice').forEach(b=>b.onclick=()=>{
      s.choiceDone=true;s.mode='reaction';$('#novelChoices').innerHTML='';$('#novelNext').hidden=false;
      $('#novelName').textContent='Story';novelType((c.reactions&&(c.reactions[Number(b.dataset.i)]||c.reactions[0]))||'');
    });
    return;
  }
  novelYourTurn();
}
/* the player answers inside the story, not only reads it (skipped when a door of the calendar follows with its own task) */
function novelYourTurn(){
  const s=novelState;if(!s)return;
  const d=window.ADVENTURE_DAYS&&window.ADVENTURE_DAYS[String(s.n)],q=d&&(d[currentLevel]||d.A1);
  if(s.opts.task||s.turnDone||!q||!q.options||!q.options.length)return novelEnd();
  s.mode='turn';$('#novelName').textContent='Your turn';$('#novelNext').hidden=true;$('#novelProgress').textContent='';
  const opts=shuffleOptions(q.options,Number(q.correctIndex)||0);
  novelType(`${q.story?q.story+' ':''}${q.question||''}`,()=>{});
  $('#novelChoices').innerHTML=opts.map(o=>`<button class="glass-btn novel-choice" data-i="${o.index}">${$esc(o.text)}</button>`).join('');
  $$('#novelChoices .novel-choice').forEach(b=>b.onclick=()=>{
    if(Number(b.dataset.i)===Number(q.correctIndex)){s.turnDone=true;$$('#novelChoices .novel-choice').forEach(x=>x.disabled=true);b.classList.add('right');$('#novelName').textContent='Correct!';novelType(q.correctFeedback||'Well done!',()=>setTimeout(novelEnd,900))}
    else{b.disabled=true;b.classList.add('wrong');$('#novelName').textContent='Try again';novelType(q.tryAgainFeedback||'Read the clue again.',()=>{})}
  });
}
function novelEnd(){
  const s=novelState;if(!s)return;clearInterval(s.timer);s.typing=false;s.mode='end';markNovelSeen(s.n,s.opts.task);
  const n=s.n,box=$('#novelBox'),arrival=s.opts&&s.opts.arrival&&n===1,task=s.opts&&s.opts.task;
  $('#novelStage').innerHTML=s.cast.slice(-1).map(c=>`<img class="novel-char solo active" src="/assets/${encodeURI(c.key)}" alt="" draggable="false">`).join('');
  box.innerHTML=`<div class="novel-name">Chapter ${n} complete</div><p class="novel-text">${$esc(s.ch.summary||'')}</p><div class="novel-foot novel-end-actions">`+
   (arrival?`<button class="gold-btn" id="novelGoCal">Go to the Advent calendar ▶</button>`:(task?`<button class="gold-btn" id="novelGoTask">Today’s challenge ▶</button>`:(n<24?`<button class="gold-btn" id="novelNextCh">Next chapter ▶</button>`:`<button class="gold-btn" id="novelDone">Finish</button>`)))+
   `<button class="glass-btn" id="novelAll">All 24 chapters</button><button class="glass-btn" id="novelAgain">Read again</button></div>`;
  box.onclick=null;
  $('#novelGoCal')&&($('#novelGoCal').onclick=()=>{closeNovel();showPage('calendar')});
  $('#novelGoTask')&&($('#novelGoTask').onclick=()=>{closeNovel();openDayTask(task)});
  $('#novelNextCh')&&($('#novelNextCh').onclick=()=>openNovel(n+1));
  $('#novelDone')&&($('#novelDone').onclick=closeNovel);
  $('#novelAll').onclick=()=>{closeNovel();openStoryIndex()};
  $('#novelAgain').onclick=()=>openNovel(n,s.opts);
}
function teleportToNovel(){
  const f=document.createElement('div');f.className='portal-flash';f.innerHTML='<span></span>';document.body.appendChild(f);
  setTimeout(()=>{f.remove();showPage('map');openNovel(1,{arrival:true})},750);
}

// Christmas workshop: an interactive, locally saved stocking designer.
let sockSvg=null,sockPart='body',sockColors={},sockStickers=[];
const sockPartVars={body:'--sock-body',cuff:'--sock-cuff',loop:'--sock-loop',heel:'--sock-heel',toe:'--sock-toe',stitch:'--sock-stitch'};
const sockHost=$('#sockSvgHost'),sockStickerLayer=$('#sockStickerLayer');
function paintSock(){
  if(!sockSvg)return;
  Object.entries(sockColors).forEach(([part,color])=>sockSvg.style.setProperty(sockPartVars[part],color));
  const pattern=sockSvg.querySelector('#pattern-layer');if(pattern)pattern.style.display=$('#sockPattern').checked?'inline':'none';
  sockStickerLayer.innerHTML=sockStickers.map((x,i)=>`<span class="sock-sticker" style="left:${x.x}%;top:${x.y}%">${x.symbol}</span>`).join('');
}
function renderSockSaved(){
  const host=$('#sockSavedList');if(!host)return;
  let list=[];try{list=JSON.parse(localStorage.getItem('christmas_sock_designs')||'[]')}catch(e){}
  host.innerHTML=list.length?list.map((x,i)=>`<button class="saved-sock" data-sock-load="${i}"><span>🧦</span> ${$esc(x.name||'My stocking '+(i+1))}</button>`).join(''):'Your saved designs will appear here.';
  host.querySelectorAll('[data-sock-load]').forEach(b=>b.onclick=()=>{const item=list[Number(b.dataset.sockLoad)];sockColors=item.colors||{};sockStickers=item.stickers||[];$('#sockPattern').checked=!!item.pattern;paintSock();$('#sockSavedNote').textContent='Design loaded.'});
}
fetch('/assets/christmas_stocking_customizable.svg').then(r=>r.text()).then(markup=>{
  sockHost.innerHTML=markup;sockSvg=sockHost.querySelector('svg');if(sockSvg){sockSvg.setAttribute('class','custom-stocking');paintSock()}
}).catch(()=>{sockHost.innerHTML='<p>The stocking template could not be loaded. Please refresh the page.</p>'});
$('#sockParts')?.querySelectorAll('[data-part]').forEach(b=>b.onclick=()=>{$('#sockParts').querySelectorAll('button').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');sockPart=b.dataset.part;$('#sockColor').value=sockColors[sockPart]||({body:'#8bc43f',cuff:'#c9252d',loop:'#8bc43f',heel:'#6d9828',toe:'#6d9828',stitch:'#b51f2a'}[sockPart])});
$('#sockColor')?.addEventListener('input',e=>{sockColors[sockPart]=e.target.value;paintSock()});
$$('.preset-colors [data-color]').forEach(b=>b.onclick=()=>{$('#sockColor').value=b.dataset.color;sockColors[sockPart]=b.dataset.color;paintSock()});
$$('[data-sticker]').forEach(b=>b.onclick=()=>{sockStickers.push({symbol:b.dataset.sticker,x:25+Math.random()*42,y:38+Math.random()*43});paintSock()});
$('#sockPattern')?.addEventListener('change',paintSock);
$('#sockReset')?.addEventListener('click',()=>{sockColors={};sockStickers=[];$('#sockPattern').checked=false;paintSock();$('#sockSavedNote').textContent='Your stocking is ready for a fresh design.'});
$('#sockSave')?.addEventListener('click',()=>{if(!sockSvg)return;let list=[];try{list=JSON.parse(localStorage.getItem('christmas_sock_designs')||'[]')}catch(e){};list.unshift({name:'My stocking '+(list.length+1),colors:sockColors,stickers:sockStickers,pattern:$('#sockPattern').checked});localStorage.setItem('christmas_sock_designs',JSON.stringify(list.slice(0,12)));renderSockSaved();$('#sockSavedNote').textContent='Saved on this device.'});
$('#sockDownload')?.addEventListener('click',()=>{if(!sockSvg)return;const clone=sockSvg.cloneNode(true);Object.entries(sockColors).forEach(([part,color])=>clone.style.setProperty(sockPartVars[part],color));const pat=clone.querySelector('#pattern-layer');if(pat)pat.style.display=$('#sockPattern').checked?'inline':'none';const blob=new Blob([new XMLSerializer().serializeToString(clone)],{type:'image/svg+xml'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='my-christmas-stocking.svg';a.click();URL.revokeObjectURL(url)});
$('#workshopBack')?.addEventListener('click',()=>showPage('village'));
renderSockSaved();
$('#workshopBtn')?.addEventListener('click',()=>showPage('workshop'));$('#backVillage').onclick=()=>showPage('village');$('#treeBack').onclick=()=>showPage('village');
function houseSVG(i,occupied){const [wall,roof]=COLORS[i];return `<svg viewBox="0 0 120 112" aria-hidden="true"><ellipse cx="60" cy="105" rx="48" ry="6" fill="#07101d" opacity=".45"/><path d="M17 48 60 24 103 48V99H17Z" fill="${wall}" stroke="#d9c9ad" stroke-width="2"/><path d="M9 49 60 7 111 49 102 57 60 22 18 57Z" fill="${roof}" stroke="#eadfc9" stroke-width="2"/><path d="M83 29V11H96V39" fill="${roof}" stroke="#d9c9ad" stroke-width="2"/><path d="M90 8q-8-10 0-15m4 14q-4-9 4-14" fill="none" stroke="#dce8ed" stroke-width="2" opacity=".65" class="smoke"/><g fill="${occupied?'#ffd978':'#536579'}" stroke="#e9dfca" stroke-width="2"><rect x="29" y="60" width="16" height="19" rx="2"/><rect x="75" y="60" width="16" height="19" rx="2"/></g><path d="M37 60V79M29 69.5H45M83 60V79M75 69.5H91" stroke="#e9dfca" stroke-width="1.5"/><path d="M49 99V74Q60 61 71 74V99" fill="#624738" stroke="#d9c9ad" stroke-width="2"/><text x="60" y="94" text-anchor="middle" font-size="8" font-weight="900" fill="#f5d89e">${String(i+1).padStart(2,'0')}</text><image href="/assets/village-house-${String(i+1).padStart(2,'0')}.png" x="0" y="0" width="120" height="112" preserveAspectRatio="xMidYMid meet"/></svg>`}
function renderHouses(state=[]){
  const grid=$('#houseGrid'),pinLayer=$('#villageHousePins');
  grid.innerHTML='';if(pinLayer)pinLayer.innerHTML='';
  for(let i=0;i<15;i++){
    const s=state.find(x=>Number(x.id)===i+1)||{};
    const makeButton=()=>{
      const b=document.createElement('button');
      b.className=`house-pin vh ${s.occupied?'occupied':'available'}`;
      b.setAttribute('aria-label',HOUSE_NAMES[i]+' — house '+(i+1));
      b.setAttribute('title',`${HOUSE_NAMES[i]} · ${s.occupied?'Occupied':'Available'}`);
      const houseNumber=String(i+1).padStart(2,'0'),[cx,cy]=CHIMNEYS[i];
      b.innerHTML=`<span class="vh-figure"><span class="vh-lightbox" aria-hidden="true" style="top:${({12:54,6:47,4:42})[i]||41}%"></span><img class="vh-art" src="/assets/hom${i+1}.png" alt="" draggable="false"><span class="vh-glow" aria-hidden="true"></span>${s.occupied?`<span class="vh-smoke" aria-hidden="true" style="left:${cx*100}%;top:${cy*100}%"><i></i><i></i><i></i></span>`:''}<span class="vh-number" aria-hidden="true">${houseNumber}</span></span><span class="pin-label"><b>${houseNumber}</b> · ${HOUSE_NAMES[i].replace(/^The /,'')}</span>`;
      b.onclick=()=>{if(activeHouse&&houseCode){if(Number(activeHouse)===i+1){openInterior(false)}else{showModal(`<div class="modal-body entry-card"><span class="eyebrow">YOU ARE AT HOME</span><h2>You live in house ${String(activeHouse).padStart(2,'0')}</h2><p>To open the code screen of another house, leave your own house first.</p><div class="form-actions"><button class="gold-btn" id="goMyHouse">Go to my house</button><button class="glass-btn" id="switchHouse">Leave my house</button></div></div>`);$('#goMyHouse').onclick=()=>{closeModal();openInterior(false)};$('#switchHouse').onclick=()=>{leaveHouse()}}return}houseDetails(i+1,s)};
      return b;
    };
    const card=makeButton();grid.appendChild(card);
    if(pinLayer){const pin=makeButton();pin.style.left=POSITIONS[i][0]+'%';pin.style.top=POSITIONS[i][1]+'%';pinLayer.appendChild(pin)}
  }
  $('#villageStatus').textContent=`${state.filter(x=>x.occupied).length} of 15 homes have residents · The village is waiting for you`;
}
async function refreshVillage(){try{const r=await api('/state');villageState=r.houses||[];sharedTreeItems=r.sharedTreeItems||[];sharedMessages=r.messages||[];renderHouses(villageState);renderTree()}catch(e){renderHouses(villageState||[]);$('#villageStatus').textContent='The village connection is unavailable. Houses remain visible; sign-in needs the server connection.'}}
function houseDetails(id,s){showModal(`<div class="modal-body entry-card"><span class="eyebrow">${s.occupied?'WELCOME BACK':'A LITTLE HOME IN THE VILLAGE'}</span><h2>${$esc(HOUSE_NAMES[id-1])}</h2><p>${s.occupied?'Enter your private house code to return to your home.':'Your teacher has given you a private house code. Enter it to move into this home.'}</p><form id="houseEnterForm"><div class="form-row"><label>YOUR NAME</label><input id="playerName" maxlength="32" value="${$esc(guestName)}" placeholder="Your name" required></div><div class="form-row"><label>HOUSE ACCESS CODE</label><input id="houseCodeInput" autocomplete="off" placeholder="WINTER-XXXX-XXXX" required></div><div class="form-row"><label>YOUR ENGLISH LEVEL</label><select id="playerLevel">${LEVELS.map(x=>`<option ${x===currentLevel?'selected':''}>${x}</option>`).join('')}</select></div><div class="form-actions"><button class="gold-btn" type="submit">${s.occupied?'Enter my house':'Move into this house'}</button><button class="glass-btn" type="button" id="cancelHouse">Cancel</button></div><p id="enterError" class="error"></p></form><p class="guest-note">Keep your access code private. If you do not have one, ask your teacher.</p></div>`);$('#cancelHouse').onclick=closeModal;$('#houseEnterForm').onsubmit=async e=>{e.preventDefault();const btn=e.submitter;btn.disabled=true;$('#enterError').textContent='Opening your home…';try{const r=await fetch('/api/enter',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({house_id:id,code:$('#houseCodeInput').value.trim(),name:$('#playerName').value.trim(),level:$('#playerLevel').value})});const d=await r.json();if(!r.ok)throw new Error(d.error||'Could not enter this house.');houseCode=d.house.code;localStorage.setItem('rescue_house_code',houseCode);setTimeout(syncSessionUI,0);activeHouse=id;houseData=d.house;syncHouseLocalAssets(d.house);guestName=d.house.owner_name;currentLevel=d.house.level||'A1';sessionStorage.setItem('rescue_level',currentLevel);sessionStorage.setItem('rescue_guest_name',guestName);loadProgressData(d.progress);const room=await api(`/house/${id}`);furniture=safeParse(room.house.furniture_json||'[]',[]);closeModal();renderCalendar();refreshVillage();openInterior(true)}catch(err){$('#enterError').textContent=err.message;btn.disabled=false}}}
const _joinBtn=$('#joinBtn');if(_joinBtn)_joinBtn.onclick=()=>{if(activeHouse&&houseCode){openInterior(false);return}showModal(`<div class="modal-body"><span class="eyebrow">YOUR OWN LITTLE CORNER</span><h2>Find your house</h2><p>Choose your cottage in the village and enter the private code from your teacher.</p><button class="gold-btn" id="chooseHome">Explore the houses</button></div>`);$('#chooseHome').onclick=()=>{closeModal();($('#villageScene')||$('#houseGrid')).scrollIntoView({behavior:'smooth',block:'center'})}};
function loadProgressData(p={}){completed=Array.isArray(p.completed)?p.completed:[];inventory=Array.isArray(p.inventory)?p.inventory:[];answers=p.answers&&typeof p.answers==='object'?p.answers:{};homework=p.homework&&typeof p.homework==='object'?p.homework:{};treeItems=Array.isArray(p.treeItems)?p.treeItems:[];personalTreeItems=Array.isArray(p.personalTreeItems)?p.personalTreeItems:[];messages=Array.isArray(p.messages)?p.messages:[]}
async function saveProgress(){if(!activeHouse||!houseCode)return false;try{await api('/progress',{method:'PUT',body:JSON.stringify({completed,inventory,answers,homework,treeItems,personalTreeItems,messages})});const r=await api('/state');sharedTreeItems=r.sharedTreeItems||[];sharedMessages=r.messages||[];renderTree();return true}catch(e){console.warn('Progress sync failed',e);return false}}

const TREE_WAKE_DAY=10; /* 5th calendar door (6,7,8,9,10) — change here to move the moment the cactus turns into the tree */
function isTreeAwake(){return completed.includes(TREE_WAKE_DAY)}
function chapterPortrait(n){const map={1:'/assets/santa-smiling.png',2:'/assets/deer-smiling.png',3:'/assets/goat-smiling.png',4:'/assets/elf-smiling.png',5:'/assets/horse-smiling.png',6:'/assets/grinch-thinking.png',7:'/assets/minion-smiling.png',8:'/assets/minion-speaking.png',9:'/assets/deer-smiling.png',10:'/assets/goat-smiling.png',11:'/assets/horse-smiling.png',12:'/assets/goat-smiling.png',13:'/assets/reindeer-speaking.png',14:'/assets/elf-smiling.png',15:'/assets/santa-smiling.png',16:'/assets/minion-speaking.png',17:'/assets/deer-smiling.png',18:'/assets/horse-smiling.png',19:'/assets/goat-smiling.png',20:'/assets/santa-smiling.png',21:'/assets/elf-smiling.png',22:'/assets/horse-smiling.png',23:'/assets/grinch-smiling.png',24:'/assets/santa-smiling.png'};return map[n]||'/assets/santa-smiling.png'}
function awardMiniGameReward(game){if(!activeHouse)return;answers.miniGames=answers.miniGames||{};if(answers.miniGames[game])return;answers.miniGames[game]={completed:true,at:new Date().toISOString()};const prize='Winter '+({words:'word token',bake:'gingerbread',memory:'memory star',spell:'spelling star',snow:'snowflake'}[game]||'star');inventory.push(prize);saveProgress().then(()=>{const target=$('#gameRewardFeedback')||$(({words:'#wordFeedback',bake:'#bakeFeedback',memory:'#memoryFeedback',spell:'#spellFeedback',snow:'#snowCatchFeedback'}[game]||''));if(target)target.textContent=(target.textContent||'')+' · Reward saved: '+prize+' ✨';renderCalendar()})}
function openStoryIndex(){
 const cards=[];
 for(let n=1;n<=24;n++){
  const chapter=ADVENTURE_DAYS[String(n)]?.[currentLevel]||ADVENTURE_DAYS[String(n)]?.A1;
  if(!chapter)continue;
  cards.push(`<button class="story-index-item" data-story-chapter="${n}"><img src="${chapterPortrait(n)}" alt="" loading="lazy"><span>CHAPTER ${String(n).padStart(2,'0')}${n<=(Number(answers.novel)||0)?' ✓':''}</span><b>${$esc(chapter.title||`Winter chapter ${n}`)}</b><small>${$esc(chapter.location||'The Enchanted World')}</small></button>`);
 }
 showModal(`<div class="modal-body story-index"><span class="eyebrow">YOUR PERSONAL STORY · 24 CHAPTERS</span><h2>The Christmas Rescue</h2><p>Return to any chapter. The Advent calendar remains a separate 19-door journey.</p><div class="story-index-grid">${cards.join('')}</div><button class="glass-btn" id="closeStoryIndex">Close</button></div>`,'story-modal-card');
 $$('[data-story-chapter]').forEach(b=>b.onclick=()=>openNovel(Number(b.dataset.storyChapter)));
 $('#closeStoryIndex').onclick=closeModal;
}
function openStoryChapter(n){
 const chapter=ADVENTURE_DAYS[String(n)]?.[currentLevel]||ADVENTURE_DAYS[String(n)]?.A1;
 if(!chapter)return;
 const storyText=$esc(chapter.story||chapter.subtitle||''),taskText=$esc(chapter.question||'');
 showModal(`<div class="modal-body story-modal"><span class="eyebrow">STORY CHAPTER ${n} · ${currentLevel} · ${$esc(chapter.location||'The Enchanted World')}</span><h2>${$esc(chapter.title||`Chapter ${n}`)}</h2><div id="chapterNarrative"><p>${storyText}</p></div><button class="glass-btn" id="skipChapterStory">Skip story text</button><section class="task-box"><span class="eyebrow">${$esc(chapter.taskTitle||'STORY CHALLENGE')}</span><h3>${taskText}</h3><p>${$esc(chapter.instructions||'Choose the best answer.')}</p><div class="advent-options">${(chapter.options||[]).map((o,i)=>`<button class="glass-btn chapter-answer" data-answer="${i}">${$esc(o)}</button>`).join('')}</div></section><p class="feedback" id="chapterFeedback"></p><button class="glass-btn" id="chapterBack">All 24 chapters</button></div>`,'story-modal-card');
 $('#skipChapterStory').onclick=()=>{$('#chapterNarrative').hidden=true;$('#skipChapterStory').hidden=true};
 $$('.chapter-answer').forEach(b=>b.onclick=()=>{const ok=Number(b.dataset.answer)===Number(chapter.correctIndex);$('#chapterFeedback').textContent=ok?(chapter.correctFeedback||'Well done!'):(chapter.tryAgainFeedback||'Try again.');if(ok)b.disabled=true});
 $('#chapterBack').onclick=openStoryIndex;
}
function openInterior(firstEntry=false){const h=houseData||{},name=h.owner_name||guestName||'Little resident';const showLetter=!answers.introSeen;const storyChapterNo=Math.min(24,Math.max(1,new Date().getMonth()===11?new Date().getDate():1));const roomChapter=ADVENTURE_DAYS[String(storyChapterNo)]?.[currentLevel]||ADVENTURE_DAYS[String(storyChapterNo)]?.A1;showModal(`<div class="home-fullscreen"><div class="home-top"><div><span class="eyebrow">YOUR HOME · ${String(activeHouse).padStart(2,'0')} · ${$esc(h.level||currentLevel)}</span><h2>Welcome home, ${$esc(name)}.</h2></div><button class="glass-btn" id="exitRoom">Back to village</button></div><div class="room-scene photo-room" id="roomScene"><div class="fireplace"><div class="fireplace-opening" id="fireplaceOpening" title="The magic fireplace"></div><button class="stocking ${showLetter?'has-letter':''}" id="stocking" aria-label="The red stocking"><span></span><em aria-hidden="true">✉</em></button><div class="portal-glow" id="portalGlow"></div></div><button class="room-cat" id="roomCat" aria-label="Pet the cat"><img src="/assets/student-cat.png" alt="The house cat"></button></div><div class="room-footer"><p id="roomMessage">${showLetter?'A letter is peeking out of the red stocking. Click the stocking to read it.':'The fireplace is quiet and the portal is closed. Click the fireplace to travel to the magical world.'}</p><button class="gold-btn" id="roomCalendar">Open my Advent calendar</button><button class="glass-btn" id="roomStory">Open the 24-day story</button><button class="glass-btn" id="roomTree">Visit the village square</button><button class="glass-btn" id="openMailbox">Open my mailbox</button><button class="glass-btn" id="writeNote">Write a village note</button><button class="glass-btn" id="leaveHouse">Leave my house</button></div>${showLetter?`<div class="letter-overlay" id="letterOverlay" style="display:none"><div class="falling-letter"></div><div class="letter-card" id="letterCard"><span class="eyebrow">A LETTER FROM THE VILLAGE</span><h3>Dear ${$esc(name)},</h3><p>Christmas is in danger. Our tree has disappeared, and the village has lost its light. We need someone curious, kind and brave enough to help us find it.</p><p>Will you come with us?</p><strong>With hope,<br>The Winter Village</strong><button class="gold-btn" id="readLetter">Read the letter</button></div><div class="portal-card" id="portalCard"><span class="portal-ring"></span><h3>A voice comes through the light…</h3><p>“Come with us. The village is waiting.”</p><button class="gold-btn" id="enterPortal">Enter the magical world</button></div></div>`:''}</div>`,'home-modal');$('#exitRoom').onclick=()=>{closeModal();showPage('village')};$('#fireplaceOpening').onclick=()=>{if(showLetter&&!answers.introSeen){$('#stocking').click()}else if(!(Number(answers.novel)>0)){closeModal();teleportToNovel()}else{$('#roomCalendar').click()}};$('#stocking').onclick=()=>{if(showLetter&&$('#letterOverlay')){const lo=$('#letterOverlay');lo.style.display='';setTimeout(()=>$('#letterCard')?.classList.add('visible'),900)}else{$('#roomMessage').textContent='The stocking is empty now. Maybe the village will write again soon.'}};$('#leaveHouse').onclick=leaveHouse;$('#roomCalendar').onclick=()=>{if(!activeHouse||!houseCode)return;$('#portalGlow')?.classList.add('active');closeModal();showPage('calendar')};$('#roomStory').onclick=openStoryIndex;$('#roomCat').onclick=()=>{$('#roomMessage').textContent='The cat purrs softly and curls up beside the warm fireplace.';$('#roomCat').classList.add('petted')};$('#roomTree').onclick=()=>{closeModal();showPage('village')};$('#openMailbox').onclick=openMailbox;$('#writeNote').onclick=writeVillageNote;if(showLetter){$('#readLetter').onclick=()=>{$('#letterCard').classList.remove('visible');$('#portalGlow').classList.add('active');$('#portalCard').classList.add('visible');$('#roomMessage').textContent='A portal of light opens inside the fireplace.';answers.introSeen='yes';saveProgress()};$('#enterPortal').onclick=()=>{closeModal();teleportToNovel()}}}
function todayAvailable(){const d=new Date();if(d.getMonth()!==11)return 5;return Math.max(5,Math.min(24,d.getDate()))}
function renderCalendar(){
 const board=$('#calendarBoard');board.innerHTML='';const available=todayAvailable();
 for(let n=DAY_START;n<=DAY_END;n++){
  const chapter=ADVENTURE_DAYS[String(n)]?.[currentLevel]||ADVENTURE_DAYS[String(n)]?.A1||{};
  const b=document.createElement('button'),open=n<=available,done=completed.includes(n);
  b.className=`day-card ${done?'done':''} ${n<available?'past':''} ${open?'':'locked'} ${n===available?'today':''}`;
  b.disabled=!open;
  b.innerHTML=`<span class="day-no">${String(n).padStart(2,'0')} DEC</span><span class="day-symbol">${String(n).padStart(2,'0')}</span><strong>${$esc(chapter.title||'A winter surprise')}</strong><small>${done?'COMPLETED':open?'OPEN DOOR':'OPENS ON '+n+' DEC'}</small>`;
  b.onclick=()=>openDay(n);board.appendChild(b);
 }
 const count=completed.filter(n=>n>=DAY_START&&n<=DAY_END).length;
 $('#progressText').textContent=`${count} / 19 days completed`;
 $('#progressBar').style.width=(count/19*100)+'%';
 $('#rewardShelf').innerHTML=inventory.length?inventory.map(x=>`<span class="reward-token">${$esc(x)}</span>`).join(''):'Your first reward is waiting.';
 const treeAwake=isTreeAwake();
 $('#treeStatus').textContent=treeAwake?'THE TREE IS AWAKENING':'THE CURSED CACTUS';
 $('#villageScene').classList.toggle('tree-awake',treeAwake);$('#sharedTreeOpen').classList.toggle('tree-awake',treeAwake);$('#mapPage').classList.toggle('realm-awake',treeAwake);
 $('#sharedTreeOpen').style.setProperty('--growth',String(Math.min(1.14,0.82+completed.length*0.032)));
}
function shuffleOptions(options,correctIndex){const a=options.map((text,index)=>({text,index}));for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function dayTaskKind(n){return ['quiz','listen','write'][(Math.max(0,n-DAY_START))%3]}
function openDay(n){
 if(!activeHouse||n<DAY_START||n>todayAvailable()||n>DAY_END)return;
 const hasStory=novelChapters().some(c=>Number(c.day)===Number(n));
 if(hasStory&&!(answers.dayStory&&answers.dayStory[n]))openNovel(n,{task:n});else openDayTask(n);
}
function openDayTask(n){
 if(!activeHouse||n<DAY_START||n>todayAvailable()||n>DAY_END)return;
 const chapter=window.ADVENTURE_DAYS?.[String(n)]?.[currentLevel]||window.ADVENTURE_DAYS?.[String(n)]?.A1,saved=answers[n]||{},done=completed.includes(n);
 const theme=[chapter?.title||`December ${n}`,chapter?.subtitle||'A new winter chapter'];
 if(!chapter){showModal('<div class="modal-body"><h2>This chapter is being prepared.</h2><p>Please return soon.</p></div>');return}
 const shuffled=shuffleOptions(chapter.options||[],Number(chapter.correctIndex)||0);
 const priorChoice=Number.isInteger(saved.choice)?saved.choice:null;
 showModal(`<div class="modal-body story-modal"><span class="eyebrow">DAY ${n} · ${currentLevel} · ${$esc(chapter.location||'The Enchanted World')}</span><h2>${$esc(chapter.title||theme[0])}</h2><div class="novel-scene" id="novelScene"><img src="${chapterPortrait(n)}" alt="Story character" loading="lazy"><p>${$esc(chapter.story||theme[1])}</p></div><button class="glass-btn" id="skipNovelText">Skip story text</button><section class="task-box"><span class="eyebrow">${$esc(chapter.taskTitle||'TODAY’S ENGLISH CHALLENGE')}</span><h3>${$esc(chapter.question||'Choose the best answer.')}</h3><p>${$esc(chapter.instructions||'Read and choose the best answer.')}</p><div class="advent-options">${shuffled.map((o,i)=>`<button class="glass-btn advent-option ${priorChoice===o.index?'selected':''}" data-answer="${o.index}" ${done?'disabled':''}>${$esc(o.text)}</button>`).join('')}</div></section><p class="feedback" id="dailyFeedback">${done?'This chapter is complete.':saved.feedback||''}</p><p class="feedback" id="gameRewardFeedback"></p><div class="form-actions"><button class="glass-btn" id="storyMiniGame">Play a mini-game</button><button class="glass-btn" id="storyClose">Close</button></div></div>`,'story-modal-card');
 let selected=priorChoice;
 const kind=dayTaskKind(n),taskBox=document.querySelector('.task-box'),optBox=document.querySelector('.advent-options');
 $('#storyMiniGame').insertAdjacentHTML('beforebegin','<button class="glass-btn" id="replayStory">Replay the story</button>');
 $('#replayStory').onclick=()=>openNovel(n,{task:n});
 taskBox.insertAdjacentHTML('afterbegin',`<span class="task-kind">${kind==='listen'?'🎧 LISTENING':kind==='write'?'✍️ WRITING':'❓ QUIZ'}</span>`);
 if(kind==='listen'){
  $('#novelScene').hidden=true;$('#skipNovelText').hidden=true;
  taskBox.insertAdjacentHTML('afterbegin','<div class="listen-card"><p>Press play and listen. You can listen as many times as you like, then answer.</p><button class="gold-btn" id="listenPlay">▶ Listen</button><button class="glass-btn" id="listenSlow">▶ Slowly</button><p class="listen-note" id="listenNote"></p></div>');
  const say=slow=>{
   if(!('speechSynthesis' in window)){$('#listenNote').textContent='Your device cannot read aloud. Read the text: '+(chapter.story||'');return}
   speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(chapter.story||chapter.title||'');u.lang='en-GB';
   const rate={A1:.75,A2:.85,B1:.95,B2:1,C1:1.05,C2:1.1}[currentLevel]||.9;u.rate=rate*(slow?.8:1);
   const v=(speechSynthesis.getVoices()||[]).find(x=>/^en/i.test(x.lang));if(v)u.voice=v;speechSynthesis.speak(u)};
  const ins2=taskBox.querySelector('h3 + p');if(ins2)ins2.textContent='Listen to the story clue, then choose the answer that fits.';
  $('#listenPlay').onclick=()=>say(false);$('#listenSlow').onclick=()=>say(true);
 }
 if(kind==='write'){
  const min={A1:6,A2:10,B1:15,B2:22,C1:30,C2:40}[currentLevel]||8;
  optBox.innerHTML=`<textarea id="writeAnswer" rows="5" placeholder="Write your answer in English…" ${done?'disabled':''}>${$esc(saved.written||'')}</textarea><div class="write-meta"><span id="writeCount"></span><button class="gold-btn" id="writeSubmit" ${done?'disabled':''}>Send my answer</button></div>`;
  const words=()=>($('#writeAnswer').value.trim().match(/[A-Za-zÀ-ž’']+/g)||[]).length;
  const ins=taskBox.querySelector('h3 + p');if(ins)ins.textContent=`Write at least ${min} words in English. Use your own words — there is no single right answer.`;
  const upd=()=>{$('#writeCount').textContent=`${words()} / ${min} words`};upd();$('#writeAnswer').oninput=upd;
  $('#writeSubmit').onclick=()=>{
   if(done)return;if(words()<min){$('#dailyFeedback').textContent=`Please write at least ${min} words (you wrote ${words()}).`;return}
   answers[n]={...(answers[n]||{}),written:$('#writeAnswer').value.trim(),feedback:'Thank you! Your teacher can read your answer.'};
   if(!completed.includes(n)){completed.push(n);inventory.push(chapter.reward||'A winter star')}
   $('#dailyFeedback').textContent='Thank you! Your answer is saved and your reward is ready.';
   saveProgress().then(ok=>{if(ok){renderCalendar();$('#writeSubmit').disabled=true;$('#writeAnswer').disabled=true}else $('#dailyFeedback').textContent='Saved on this device, but syncing failed. Please try again.'});
  };
 }
 $$('.advent-option').forEach(btn=>btn.onclick=()=>{if(done)return;selected=Number(btn.dataset.answer);$$('.advent-option').forEach(x=>x.classList.toggle('selected',x===btn));if(selected===Number(chapter.correctIndex)){answers[n]={...(answers[n]||{}),choice:selected,feedback:chapter.correctFeedback||'Correct!'};if(!completed.includes(n)){completed.push(n);inventory.push(chapter.reward||'A winter star')}$('#dailyFeedback').textContent=chapter.correctFeedback||'Correct! Your progress is saved.';saveProgress().then(ok=>{if(ok){renderCalendar();$$('.advent-option').forEach(x=>x.disabled=true)}else $('#dailyFeedback').textContent='Your answer is correct, but syncing failed. Please try again.'})}else{$('#dailyFeedback').textContent=chapter.tryAgainFeedback||'Try again. Read the clue carefully.'}});
 $('#skipNovelText').onclick=()=>{$('#novelScene').hidden=true;$('#skipNovelText').hidden=true};$('#storyMiniGame').onclick=()=>openGame('words');$('#storyClose').onclick=closeModal;
}
function renderTree(){const unlocked=isTreeAwake();$('#bigTree').classList.toggle('visible',unlocked);$('#cactusPlaceholder').classList.toggle('visible',!unlocked);$('#treePageTitle').innerHTML=unlocked?(treeMode==='shared'?'The Village <em>Christmas Tree</em>':'My Own <em>Christmas Tree</em>'):'The Cursed <em>Cactus</em>';$('#treePageText').textContent=unlocked?(treeMode==='shared'?'Everyone can see the decorations placed by the village residents.':'This tree belongs to your house. Arrange your own decorations.'):'The cactus is still enchanted. Finish the December 10 door of the Advent calendar to break the spell.';const items=treeMode==='shared'?sharedTreeItems:personalTreeItems;$('#treeHint').textContent=unlocked?`${inventory.length} rewards earned · ${items.length} decorations shown`:'Finish the December 10 door of the Advent calendar to break the spell and unlock the tree.';const layer=$('#treeOrnaments');layer.innerHTML='';items.forEach(item=>{const el=document.createElement('span');el.className=`tree-ornament ornament-${item.shape}`;el.style.left=item.x+'%';el.style.top=item.y+'%';el.style.transform=`translate(-50%,-50%) scale(${Math.max(.55,Math.min(2.2,Number(item.scale)||1))})`;el.style.setProperty('--ornament-color',item.color);el.title=treeMode==='personal'?'Drag to move · Mouse wheel to resize · Right-click to remove':`${item.name}${item.resident?' · '+item.resident:''}`;const canEdit=treeMode==='personal'||Number(item.houseId)===Number(activeHouse);const editItem=treeMode==='personal'?item:(treeItems.find(x=>x.id===item.id)||item);if(canEdit){el.style.cursor='grab';el.addEventListener('pointerdown',e=>{e.preventDefault();el.setPointerCapture(e.pointerId);const rect=layer.getBoundingClientRect();const move=ev=>{const x=Math.max(4,Math.min(96,(ev.clientX-rect.left)/rect.width*100));const y=Math.max(5,Math.min(94,(ev.clientY-rect.top)/rect.height*100));editItem.x=x;editItem.y=y;el.style.left=x+'%';el.style.top=y+'%'};const up=()=>{el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',up);saveProgress()};el.addEventListener('pointermove',move);el.addEventListener('pointerup',up,{once:true})});el.addEventListener('wheel',e=>{e.preventDefault();editItem.scale=Math.max(.55,Math.min(2.2,(Number(editItem.scale)||1)+(e.deltaY<0?.1:-.1)));el.style.transform=`translate(-50%,-50%) scale(${editItem.scale})`;saveProgress()},{passive:false});el.addEventListener('contextmenu',e=>{e.preventDefault();if(treeMode==='personal')personalTreeItems=personalTreeItems.filter(x=>x!==item);else treeItems=treeItems.filter(x=>x.id!==item.id);saveProgress().then(renderTree)})}layer.appendChild(el)});$('#createOrnament').disabled=!unlocked||!activeHouse;$('#createOrnament').textContent=unlocked?'Create your own ornament':'Locked until December 8';const place=$('#placeReward');place.disabled=!unlocked||!activeHouse||!inventory.length;place.textContent='Place an earned reward'}
$('#showSharedTree').onclick=()=>{treeMode='shared';renderTree()};$('#showPersonalTree').onclick=()=>{treeMode='personal';renderTree()};
$('#sharedTreeOpen').onclick=()=>showPage('tree');$('#placeReward').onclick=openRewardPlacement;$('#createOrnament').onclick=()=>{if(!isTreeAwake()||!activeHouse){showModal('<div class="modal-body"><h2>The tree is still enchanted.</h2><p>Enter your house and complete the December 8 door and solve Word Explorer to unlock the ornament workshop.</p></div>');return}openGame('ornament')};
function openRewardPlacement(){if(!activeHouse||!isTreeAwake())return;const used=[...treeItems,...personalTreeItems].map(x=>x.name);const available=inventory.filter(x=>!used.includes(x));if(!available.length){showModal('<div class="modal-body"><h2>No unused rewards</h2><p>Complete more advent tasks to earn new decorations.</p></div>');return}showModal(`<div class="modal-body"><span class="eyebrow">YOUR ADVENT REWARDS</span><h2>Choose a reward</h2><p>Select one of the decorations you have earned.</p><div class="form-row"><label>REWARD</label><select id="earnedReward">${available.map((x,i)=>`<option value="${i}">${$esc(x)}</option>`).join('')}</select></div><button class="gold-btn" id="rewardPlaceNext">Choose a place on the tree</button></div>`);$('#rewardPlaceNext').onclick=()=>{const reward=available[Number($('#earnedReward').value)];closeModal();showModal(`<div class="modal-body"><h2>Place ${$esc(reward)}</h2><p>Click anywhere on the tree to hang this decoration.</p><div class="placement-board" id="placementBoard"><div class="placement-tree"></div></div><button class="glass-btn" id="cancelPlacement">Cancel</button></div>`);$('#placementBoard').onclick=e=>{const r=e.currentTarget.getBoundingClientRect(),x=Math.max(5,Math.min(95,(e.clientX-r.left)/r.width*100)),y=Math.max(5,Math.min(90,(e.clientY-r.top)/r.height*100));addTreeItem({name:reward,shape:'round',color:'#e8bd68',x,y});closeModal();showPage('tree')};$('#cancelPlacement').onclick=closeModal}}
function addTreeItem(item){if(!activeHouse)return;const placed={id:`${activeHouse}-${Date.now()}-${Math.floor(Math.random()*10000)}`,name:item.name,shape:item.shape,color:item.color,x:item.x??50,y:item.y??45,scale:1};(treeMode==='shared'?treeItems:personalTreeItems).push(placed);saveProgress().then(ok=>{if(ok){renderTree();$('#treeHint').textContent=treeMode==='shared'?'Your ornament is now part of the shared tree.':'Your ornament is saved on your personal tree.'}})}
function openGame(type){if(type==='words')return gameWords();if(type==='bake')return gameBake();if(type==='race')return gameRace();if(type==='memory')return gameMemory();if(type==='ornament')return gameOrnament();if(type==='spell')return gameSpelling();if(type==='snow')return gameSnowflake()}
$$('[data-game]').forEach(el=>el.addEventListener('click',()=>openGame(el.dataset.game)));
function gameWords(){const words={A1:'SNOW',A2:'MITTEN',B1:'FOOTPRINT',B2:'MYSTERIOUS',C1:'EVIDENCE',C2:'CORROBORATE'},word=words[currentLevel]||words.A1;let mixed=word.split('').sort(()=>Math.random()-.5).join('');if(mixed===word)mixed=word.slice(1)+word[0];showModal(`<div class="modal-body mini-game"><span class="eyebrow">WORD LIBRARY</span><h2>Word explorer</h2><p>Unscramble this winter word for level ${currentLevel}.</p><div class="scrambled-word">${mixed.split('').map(c=>`<span>${c}</span>`).join('')}</div><div class="form-row"><label>YOUR WORD</label><input id="wordGuess" autocomplete="off"></div><p id="wordFeedback" class="feedback"></p><button class="gold-btn" id="wordCheck">Check word</button></div>`);$('#wordCheck').onclick=()=>{const ok=$('#wordGuess').value.trim().toUpperCase()===word;$('#wordFeedback').textContent=ok?'Excellent. You found the word.':'Try again. Look carefully at every letter.';if(ok)awardMiniGameReward('words')}}
function gameBake(){const stepsByLevel={A1:['Get a bowl.','Add flour and sugar.','Add butter.','Mix the dough.','Cut out shapes.','Bake the biscuits.'],A2:['Measure the flour and sugar.','Add softened butter.','Mix until a dough forms.','Roll out the dough.','Cut out the shapes.','Bake and decorate when cool.'],B1:['Combine the dry ingredients.','Rub in the butter.','Add the liquid gradually.','Knead and chill the dough.','Roll and cut the shapes.','Bake, cool and decorate.'],B2:['Sift the dry ingredients together.','Incorporate the butter until crumbly.','Bind the mixture with liquid.','Knead briefly and refrigerate.','Roll evenly and cut shapes.','Bake until golden, then decorate.'],C1:['Sift and aerate the dry ingredients.','Work the butter in until the mixture resembles crumbs.','Add liquid sparingly to bind the dough.','Knead lightly, then allow it to rest.','Roll to an even thickness and cut shapes.','Bake until set; cool completely before icing.'],C2:['Aerate the dry ingredients by sifting them together.','Incorporate chilled butter without overworking the mixture.','Add just enough liquid to achieve a cohesive dough.','Knead minimally and refrigerate to relax the gluten.','Roll uniformly and cut precise shapes.','Bake until evenly coloured, then cool before decorating.']};const steps=stepsByLevel[currentLevel]||stepsByLevel.A1;let order=[...steps].sort(()=>Math.random()-.5);showModal(`<div class="modal-body mini-game"><span class="eyebrow">THE VILLAGE BAKERY</span><h2>Gingerbread recipe</h2><p>Tap the steps in the correct order.</p><div id="bakeSteps" class="sequence-list">${order.map((s,i)=>`<button data-step="${steps.indexOf(s)}">${s}</button>`).join('')}</div><p id="bakeFeedback" class="feedback"></p><button class="glass-btn" id="bakeReset">Start again</button></div>`);let next=0;$$('[data-step]').forEach(b=>b.onclick=()=>{if(Number(b.dataset.step)===next){b.classList.add('chosen');b.disabled=true;next++;$('#bakeFeedback').textContent=next===steps.length?'Perfect recipe. The gingerbread is ready.':'Correct. Choose the next step.';if(next===steps.length)awardMiniGameReward('bake')}else $('#bakeFeedback').textContent='That step comes later. Try another one.'});$('#bakeReset').onclick=gameBake}
const WINTER_RIDDLES=[
['I fall from clouds, I am white and cold, each one is unique. What am I?','SNOW','A1'],
['I have a handle and keep your hands warm. What am I?','MITTEN','A1'],
['I shine on top of a Christmas tree. What am I?','STAR','A1'],
['I ring at Christmas and make a bright sound. What am I?','BELL','A1'],
['You hang me by the fireplace for small gifts. What am I?','STOCKING','A2'],
['I am pulled by reindeer and carry presents. What am I?','SLEIGH','A2'],
['I am green, I have needles, and people decorate me. What am I?','FIR TREE','A2'],
['I am a sweet house made from biscuits and icing. What am I?','GINGERBREAD HOUSE','A2'],
['I sparkle in the sky and guide travellers at night. What am I?','NORTH STAR','B1'],
['I am a round decoration hanging from a tree branch. What am I?','BAUBLE','B1'],
['I am a warm drink made with cocoa, often topped with cream. What am I?','HOT CHOCOLATE','B1'],
['I am a long strip of shining decoration wrapped around a tree. What am I?','TINSEL','B1'],
['I am a person who makes toys in Santa’s workshop. Who am I?','TOYMAKER','B2'],
['I appear on windows when water freezes in delicate patterns. What am I?','FROST','B2'],
['I am a song traditionally sung by a group during Christmas. What am I?','CAROL','B2'],
['I describe the feeling of being warmly comfortable on a cold evening. What word am I?','COSY','B2'],
['I am a path of small marks left behind in fresh snow. What am I?','FOOTPRINT TRAIL','C1'],
['I am a decorative light made to guide people through darkness. What am I?','LANTERN','C1'],
['I describe a place filled with mystery, wonder and enchantment. What adjective am I?','MAGICAL','C1'],
['I am the act of giving something willingly without expecting payment. What am I?','GIFT-GIVING','C1'],
['I am a traditional circular decoration made from evergreen branches. What am I?','WREATH','C2'],
['I describe the gradual return of brightness after a dark period. What noun am I?','REAWAKENING','C2'],
['I am a short written message sent to invite or thank someone. What am I?','NOTE','C2'],
['I describe a community working together towards a shared purpose. What phrase am I?','COLLECTIVE EFFORT','C2'],
['I am a feeling of joyful expectation before a celebration. What noun am I?','ANTICIPATION','C2']
];
function gameRace(){
 if(!activeHouse||!houseCode){showModal('<div class="modal-body"><h2>Enter your own house first</h2><p>Snowy races are for village residents.</p></div>');return}
 const now=new Date(),raceId='winter-'+[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
 showModal(`<div class="modal-body mini-game race-game"><span class="eyebrow">CLOCK TOWER · VILLAGE CHALLENGE</span><h2>Snowy riddles race</h2><p>Compete with other residents. Every correct winter answer moves your sleigh forward.</p><div id="raceLobby"><p>Today’s shared race is open to all signed-in residents.</p><button class="gold-btn" id="raceJoin">Join today’s race</button></div><div id="raceBoard"></div></div>`);
 $('#raceJoin').onclick=async()=>{
  if(!answers.race||answers.race.raceId!==raceId)answers.race={raceId,score:0,step:0,level:currentLevel,updatedAt:new Date().toISOString()};
  const ok=await saveProgress();if(!ok){$('#raceLobby').innerHTML='<p class="error">Could not join the shared race. Please try again.</p>';return}
  startRaceRound();
 };
 async function refreshBoard(){
  try{const r=await api('/race?raceId='+encodeURIComponent(raceId));const rows=r.players||[];const mine=rows.find(x=>x.houseId===activeHouse);$('#raceBoard').innerHTML=`<h3>Village leaderboard</h3><ol class="race-leaderboard">${rows.sort((a,b)=>b.score-a.score||b.step-a.step).map(x=>`<li class="${x.houseId===activeHouse?'is-you':''}"><span>${$esc(x.name)}</span><b>${x.score} pts</b><small>${x.step}/25</small></li>`).join('')||'<li>Waiting for other racers…</li>'}</ol>${mine?`<p class="feedback">Your current score: ${mine.score} · ${mine.step} riddles answered</p>`:''}`}
  catch(e){$('#raceBoard').textContent='Leaderboard will reconnect shortly.'}
 }
 async function startRaceRound(){
  $('#raceLobby').innerHTML='';
  const saved=answers.race&&answers.race.raceId===raceId?answers.race:{score:0,step:0};
  let step=Math.max(0,Math.min(25,Number(saved.step)||0)),score=Math.max(0,Number(saved.score)||0);
  const order=WINTER_RIDDLES;
  $('#raceLobby').innerHTML=`<div class="race-track"><div class="race-sleigh" id="raceSleigh" style="left:${score/25*90}%"></div></div><div class="progress-track"><i id="raceProgress" style="width:${step/25*100}%"></i></div><p class="feedback" id="raceQuestionNo"></p><h3 id="racePrompt"></h3><input id="raceAnswer" autocomplete="off" placeholder="Your answer in English"><p class="feedback" id="raceFeedback"></p><p id="raceScore">Your score: ${score} · ${step}/25</p><div class="form-actions"><button class="gold-btn" id="raceSubmit">Check answer</button><button class="glass-btn" id="raceNext" disabled>Next riddle</button></div>`;
  const draw=()=>{if(step>=25){$('#raceQuestionNo').textContent='FINISH LINE';$('#racePrompt').textContent='You completed all 25 winter riddles!';$('#raceAnswer').disabled=true;$('#raceSubmit').disabled=true;$('#raceNext').disabled=true;return}const q=order[step];$('#raceQuestionNo').textContent=`Riddle ${step+1} of 25 · ${q[2]}`;$('#racePrompt').textContent=q[0];$('#raceAnswer').value='';$('#raceFeedback').textContent='';$('#raceProgress').style.width=(step/25*100)+'%';$('#raceScore').textContent=`Your score: ${score} · ${step}/25`;$('#raceSubmit').disabled=false;$('#raceNext').disabled=true};
  draw();await refreshBoard();
  $('#raceSubmit').onclick=async()=>{const val=$('#raceAnswer').value.trim().toUpperCase().replace(/[^A-Z ]/g,'').replace(/\s+/g,' ');if(!val)return;const accepted=order[step][1].toUpperCase();if(val===accepted){score++;$('#raceFeedback').textContent='Correct! Your sleigh moves forward.'}else $('#raceFeedback').textContent=`Not quite. The answer is ${accepted}.`;step++;answers.race={raceId,score,step,level:currentLevel,updatedAt:new Date().toISOString()};const ok=await saveProgress();if(!ok)$('#raceFeedback').textContent+=' Your score could not sync yet.';$('#raceSleigh').style.left=(score/25*90)+'%';$('#raceProgress').style.width=(step/25*100)+'%';$('#raceScore').textContent=`Your score: ${score} · ${step}/25` ;$('#raceSubmit').disabled=true;$('#raceNext').disabled=false;await refreshBoard();if(step>=25)draw()};
  $('#raceNext').onclick=()=>draw();
  if(racePollTimer)clearInterval(racePollTimer);racePollTimer=setInterval(refreshBoard,3500);
 }
}
function gameMemory(){const pairsByLevel={A1:[['SNOW','❄'],['STAR','✦'],['BELL','♢']],A2:[['MITTEN','❄'],['SLEIGH','✦'],['CANDLE','♢']],B1:[['FOOTPRINT','❄'],['TINSEL','✦'],['BAUBLE','♢']],B2:[['GINGERBREAD','❄'],['TOYMAKER','✦'],['REINDEER','♢']],C1:[['GENEROSITY','❄'],['SOLIDARITY','✦'],['RESILIENCE','♢']],C2:[['CORROBORATE','❄'],['PERSEVERANCE','✦'],['RESTORATION','♢']]};const pairs=pairsByLevel[currentLevel]||pairsByLevel.A1;let deck=[...pairs,...pairs].sort(()=>Math.random()-.5),first=null,matched=0;showModal(`<div class="modal-body mini-game"><span class="eyebrow">ICE PAVILION</span><h2>Winter memory</h2><p>Find all three matching pairs.</p><div class="memory-grid">${deck.map((p,i)=>`<button data-card="${p[0]}" data-i="${i}">?</button>`).join('')}</div><p id="memoryFeedback" class="feedback"></p></div>`);let lock=false;$$('[data-card]').forEach(b=>b.onclick=()=>{if(lock||b.disabled||b===first)return;b.textContent=b.dataset.card;if(!first){first=b;return}if(first.dataset.card===b.dataset.card){first.disabled=true;b.disabled=true;matched++;first=null;$('#memoryFeedback').textContent=matched===3?'All pairs found. Excellent memory.':'A match. Find another pair.';if(matched===3)awardMiniGameReward('memory')}else{lock=true;const old=first;first=null;setTimeout(()=>{old.textContent='?';b.textContent='?';lock=false},650)}})}
function gameOrnament(){if(!activeHouse||!isTreeAwake()){showModal('<div class="modal-body"><h2>The ornament studio is not open yet.</h2><p>Enter your house and complete the December 8 door and solve Word Explorer to unlock tree decorations.</p></div>');return}const colors=['#d64e55','#e8bd68','#65a98a','#6d8fc4','#b98bc8','#f3e7cc'];let shape='star',color=colors[0];showModal(`<div class="modal-body mini-game"><span class="eyebrow">TOY WORKSHOP</span><h2>Ornament studio</h2><p>Choose a shape, colour and name. Then place it on the shared tree.</p><div class="ornament-preview" id="ornamentPreview"></div><div class="shape-options">${['star','bell','round','snowflake','gift'].map(s=>`<button data-shape="${s}">${s}</button>`).join('')}</div><div class="color-options">${colors.map(c=>`<button data-color="${c}" style="background:${c}"></button>`).join('')}</div><div class="form-row"><label>ORNAMENT NAME</label><input id="ornamentName" maxlength="32" placeholder="A little winter star"></div><button class="gold-btn" id="placeOrnament">Choose a place on the tree</button><p class="feedback" id="ornamentFeedback"></p></div>`);const preview=()=>{$('#ornamentPreview').className=`ornament-preview ornament-${shape}`;$('#ornamentPreview').style.setProperty('--ornament-color',color)};preview();$$('[data-shape]').forEach(b=>b.onclick=()=>{shape=b.dataset.shape;preview()});$$('[data-color]').forEach(b=>b.onclick=()=>{color=b.dataset.color;preview()});$('#placeOrnament').onclick=()=>{const name=$('#ornamentName').value.trim()||'My winter ornament';closeModal();showModal(`<div class="modal-body"><h2>Choose its place</h2><p>Click anywhere on the tree to place your decoration.</p><div class="placement-board" id="placementBoard"><div class="placement-tree"></div><button class="placement-target" aria-label="Place ornament"></button></div><button class="glass-btn" id="cancelPlacement">Cancel</button></div>`);$('#placementTarget')?.addEventListener('click',()=>{});$('#placementBoard').onclick=e=>{const r=e.currentTarget.getBoundingClientRect(),x=Math.max(5,Math.min(95,(e.clientX-r.left)/r.width*100)),y=Math.max(5,Math.min(90,(e.clientY-r.top)/r.height*100));addTreeItem({name,shape,color,x,y});closeModal();showPage('tree')};$('#cancelPlacement').onclick=closeModal}}
async function openMailbox(){await refreshVillage();const inbox=sharedMessages.filter(m=>Number(m.toHouse)===Number(activeHouse));showModal(`<div class="modal-body"><span class="eyebrow">YOUR LITTLE MAILBOX</span><h2>Letters from the village</h2>${inbox.length?inbox.map(m=>`<article class="submission-card"><small>${m.kind==='challenge'?'A LITTLE CHALLENGE':'A FRIENDLY NOTE'} · FROM HOUSE ${String(m.fromHouse).padStart(2,'0')}</small><p>${$esc(m.text)}</p></article>`).join(''):'<p>Your mailbox is quiet. Maybe someone will send you a kind note.</p>'}<button class="gold-btn" id="mailWrite">Write a note</button></div>`);$('#mailWrite').onclick=writeVillageNote}
function writeVillageNote(){const others=villageState.filter(h=>h.occupied&&Number(h.id)!==Number(activeHouse));if(!others.length){showModal('<div class="modal-body"><h2>No neighbours yet</h2><p>When another house is occupied, you can send a note or a little English challenge.</p></div>');return}showModal(`<div class="modal-body"><span class="eyebrow">VILLAGE POST</span><h2>Send a little message</h2><p>Your message will be delivered to another occupied house.</p><div class="form-row"><label>MESSAGE TYPE</label><select id="messageKind"><option value="note">A friendly note</option><option value="challenge">A little English challenge</option></select></div><div class="form-row"><label>YOUR MESSAGE</label><textarea id="messageText" rows="4" maxlength="500" placeholder="Write something kind in English…"></textarea></div><button class="gold-btn" id="sendVillageMessage">Send to a random neighbour</button><p class="feedback" id="messageFeedback"></p></div>`);$('#sendVillageMessage').onclick=async()=>{const text=$('#messageText').value.trim();if(!text){$('#messageFeedback').textContent='Write a short message first.';return}const recipient=others[Math.floor(Math.random()*others.length)];messages.push({id:`${activeHouse}-${Date.now()}`,toHouse:recipient.id,kind:$('#messageKind').value,text,createdAt:new Date().toISOString()});const ok=await saveProgress();$('#messageFeedback').textContent=ok?`Your message was sent to ${recipient.name}.`:'The message could not be saved. Try again.'}}
function openTeacherHouse(){showModal(`<div class="modal-body teacher-home"><span class="eyebrow">THE STORYKEEPER’S HOUSE</span><h2>Teacher’s House</h2><p>A quiet reading room with a cat, a dog and the village register.</p><div class="teacher-room"><div class="teacher-fire"></div><div class="teacher-pets"><img src="/assets/student-cat.png" alt="Teacher’s cat"><img src="/assets/teacher-dog.png" alt="Teacher’s dog"></div></div><div class="form-actions"><button class="gold-btn" id="teacherAdmin">Open administration</button><button class="glass-btn" id="teacherClose">Back</button></div></div>`);$('#teacherAdmin').onclick=adminLogin;$('#teacherClose').onclick=closeModal}
$('#teacherHouse').onclick=openTeacherHouse;$('#teacherHomePin').onclick=openTeacherHouse;
function adminLogin(){showModal(`<div class="modal-body"><span class="eyebrow">PRIVATE TEACHER SPACE</span><h2>Village register</h2><p>Enter the existing administrator key. It is checked by the Worker and is not stored in public files.</p><form id="adminForm"><div class="form-row"><label>ADMINISTRATOR KEY</label><input id="adminPassword" type="password" required></div><button class="gold-btn">Open dashboard</button><p class="error" id="adminError"></p></form></div>`);$('#adminForm').onsubmit=async e=>{e.preventDefault();adminKey=$('#adminPassword').value;try{const r=await api('/admin/houses');sessionStorage.setItem('rescueAdminKey',adminKey);renderAdmin(r.houses)}catch(err){adminKey='';$('#adminError').textContent=err.message}}}
function renderAdmin(houses){showModal(`<div class="modal-body admin-room"><span class="eyebrow">PRIVATE TEACHER SPACE</span><h2>Village register</h2><div class="admin-summary"><span><b>${houses.length}</b> houses</span><span><b>${houses.filter(h=>h.owner_name).length}</b> occupied</span><span><b>${houses.filter(h=>!h.owner_name).length}</b> available</span></div><div class="admin-actions"><button class="gold-btn" id="adminExpel">Expel resident</button><button class="glass-btn" id="adminTransfer">Move resident</button><button class="glass-btn" id="adminReset">Reset house data</button><button class="glass-btn" id="adminSubmissions">View student work</button><button class="glass-btn" id="adminArchives">Former residents</button><button class="glass-btn" id="adminExit">Log out</button></div><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>HOUSE</th><th>RESIDENT</th><th>LEVEL</th><th>ACCESS CODE</th><th>TEACHER ACCESS</th></tr></thead><tbody>${houses.map(h=>`<tr><td>${String(h.id).padStart(2,'0')} · ${$esc(h.name)}</td><td>${$esc(h.owner_name||'—')}</td><td>${$esc(h.level||'—')}</td><td><code>${$esc(h.code)}</code></td><td>${h.owner_name?`<button class="glass-btn admin-open-house" data-house="${h.id}" data-code="${$esc(h.code)}" data-name="${$esc(h.owner_name)}" data-level="${$esc(h.level||'A1')}">Open as teacher</button>`:'—'}</td></tr>`).join('')}</tbody></table></div></div>`);$('#adminExit').onclick=()=>{adminKey='';sessionStorage.removeItem('rescueAdminKey');closeModal()};$('#adminExpel').onclick=()=>adminActionForm(houses,'expel');$('#adminReset').onclick=()=>adminActionForm(houses,'reset');$('#adminTransfer').onclick=()=>adminActionForm(houses,'transfer');$$('.admin-open-house').forEach(b=>b.onclick=async()=>{try{const res=await fetch('/api/enter',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({house_id:Number(b.dataset.house),code:b.dataset.code,name:b.dataset.name,level:b.dataset.level})});const d=await res.json();if(!res.ok)throw new Error(d.error||'Could not open this house.');houseCode=d.house.code;localStorage.setItem('rescue_house_code',houseCode);setTimeout(syncSessionUI,0);activeHouse=d.house.id;houseData=d.house;guestName=d.house.owner_name||b.dataset.name;currentLevel=d.house.level||'A1';loadProgressData(d.progress);const r=await api(`/house/${activeHouse}`);furniture=safeParse(r.house.furniture_json||'[]',[]);closeModal();renderCalendar();openInterior(false)}catch(e){alert(e.message)}});$('#adminArchives').onclick=async()=>{try{const r=await api('/admin/archives');const rows=r.archives||[];showModal(`<div class="modal-body admin-room"><span class="eyebrow">HOUSE HISTORY</span><h2>Former residents</h2><p>Learning records are retained when a resident is checked out.</p><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>HOUSE</th><th>RESIDENT</th><th>LEVEL</th><th>COMPLETED DAYS</th></tr></thead><tbody>${rows.map(a=>`<tr><td>${String(a.houseId).padStart(2,'0')} · ${$esc(a.houseName)}</td><td>${$esc(a.resident)}</td><td>${$esc(a.level)}</td><td>${a.completed}</td></tr>`).join('')||'<tr><td colspan="4">No archived residents yet.</td></tr>'}</tbody></table></div><button class="glass-btn" id="archivesBack">Back to register</button></div>`);$('#archivesBack').onclick=()=>api('/admin/houses').then(x=>renderAdmin(x.houses))}catch(e){alert(e.message)}};$('#adminSubmissions').onclick=async()=>{try{const r=await api('/admin/submissions');const rows=r.submissions||[];showModal(`<div class="modal-body admin-room"><span class="eyebrow">STUDENT WORK</span><h2>Answers and homework</h2>${rows.map(s=>`<section class="submission-card"><h3>${$esc(s.resident)} · ${$esc(s.houseName)} · ${$esc(s.level||'')}</h3><p>${(s.completed||[]).length} completed days</p>${Object.entries(s.answers||{}).filter(([k])=>k!=='introSeen').map(([day,a])=>`<p><b>Day ${$esc(day)}</b><br>${$esc(a.activity||a.reflection||'')}</p>`).join('')}${Object.entries(s.homework||{}).map(([day,a])=>`<p><b>Homework ${$esc(day)}</b><br>${$esc(a.text||'')}<small>${$esc(a.photoName||'')}</small></p>`).join('')}</section>`).join('')||'<p>No student work submitted yet.</p>'}<button class="glass-btn" id="backAdmin">Back</button></div>`);$('#backAdmin').onclick=()=>api('/admin/houses').then(x=>renderAdmin(x.houses))}catch(e){alert(e.message)}}}
function adminActionForm(houses,action){const occupied=houses.filter(h=>h.owner_name),empty=houses.filter(h=>!h.owner_name);if(action==='transfer'&&(!occupied.length||!empty.length)){alert('A resident and an empty destination house are both required.');return}showModal(`<div class="modal-body admin-confirm"><span class="eyebrow">${action==='expel'?'EXPEL RESIDENT':action==='reset'?'RESET HOUSE':'MOVE RESIDENT'}</span><h2>${action==='expel'?'Expel resident and preserve learning history':action==='reset'?'Reset one house':'Transfer a resident'}</h2><form id="houseActionForm"><div class="form-row"><label>${action==='reset'?'HOUSE':'RESIDENT TO MOVE'}</label><select id="sourceHouse">${(action==='reset'?houses:occupied).map(h=>`<option value="${h.id}">${String(h.id).padStart(2,'0')} · ${$esc(h.name)} — ${$esc(h.owner_name||'Empty')}</option>`).join('')}</select></div>${action==='transfer'?`<div class="form-row"><label>EMPTY DESTINATION</label><select id="targetHouse">${empty.map(h=>`<option value="${h.id}">${String(h.id).padStart(2,'0')} · ${$esc(h.name)}</option>`).join('')}</select></div>`:''}<div class="form-row"><label>RE-ENTER ADMIN KEY</label><input id="actionPassword" type="password" required></div><label class="confirm-check"><input type="checkbox" id="actionConfirm" required> I understand this action affects the selected house and its resident.</label><p id="actionError" class="error"></p><div class="form-actions"><button class="gold-btn" id="actionSubmit">Confirm</button><button class="glass-btn" type="button" id="actionCancel">Cancel</button></div></form></div>`);$('#actionCancel').onclick=()=>api('/admin/houses').then(r=>renderAdmin(r.houses));$('#houseActionForm').onsubmit=async e=>{e.preventDefault();const btn=$('#actionSubmit');btn.disabled=true;const typed=$('#actionPassword').value;try{const body={action,house_id:Number($('#sourceHouse').value),confirmed:$('#actionConfirm').checked};if(action==='transfer')body.target_house_id=Number($('#targetHouse').value);const res=await fetch('/api/admin/house-action',{method:'POST',headers:{'X-Admin-Key':typed,'Content-Type':'application/json'},body:JSON.stringify(body)}),data=await res.json();if(!res.ok)throw new Error(data.error||'The action failed.');adminKey=typed;sessionStorage.setItem('rescueAdminKey',typed);const r=await api('/admin/houses');renderAdmin(r.houses);refreshVillage();alert(action==='reset'?`House reset. New access code: ${data.house.code}`:action==='expel'?`Resident ${data.archivedName} was checked out. Learning history was preserved in the house archive.`:`Resident moved. Destination house access code: ${data.house.code}`)}catch(err){$('#actionError').textContent=err.message;btn.disabled=false}}}
document.querySelectorAll('.central-art').forEach(img=>img.addEventListener('load',()=>img.parentElement.classList.add(img.classList.contains('tree-art-img')?'has-tree-art':'has-cactus-art')));
function showIntro(){
  const intro=$('#curtainIntro');
  intro.classList.add('show');
  $('#openCurtain').onclick=()=>{
    $('#openCurtain').disabled=true;
    intro.classList.add('opening');
    setTimeout(()=>{
      intro.classList.add('reveal');
      const title=$('#villageRevealTitle');
      title.classList.add('gold-dissolve-ready');
      const particleLayer=$('#goldParticles');
      for(let i=0;i<46;i++){
        const star=document.createElement('i');star.className='gold-particle';
        star.style.setProperty('--x',(Math.random()*90-45)+'vw');
        star.style.setProperty('--y',(-20-Math.random()*55)+'vh');
        star.style.setProperty('--delay',(Math.random()*.55)+'s');
        particleLayer.appendChild(star);
      }
      setTimeout(()=>{title.classList.add('dissolve');particleLayer.classList.add('fly');},1700);
      setTimeout(()=>{createSkyStars();intro.classList.add('finished');if(audio.src)audio.play().catch(()=>{});setTimeout(()=>intro.remove(),900)},3100);
    },2100);
  };
}
const audio=$('#player'),musicPicker=$('#musicFile'),volumeControl=$('#musicVolume');let chosenMusicUrl=null;
const MUSIC_DB='christmas-rescue-media',MUSIC_STORE='tracks';
function openMusicDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open(MUSIC_DB,1);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(MUSIC_STORE))req.result.createObjectStore(MUSIC_STORE)};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
async function saveMusicFile(file){try{const db=await openMusicDB();await new Promise((resolve,reject)=>{const tx=db.transaction(MUSIC_STORE,'readwrite');tx.objectStore(MUSIC_STORE).put(file,'chosen');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)});db.close()}catch(e){console.warn('Music could not be stored for next visit',e)}}
async function restoreMusicFile(){try{const db=await openMusicDB();const file=await new Promise((resolve,reject)=>{const req=db.transaction(MUSIC_STORE).objectStore(MUSIC_STORE).get('chosen');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)});db.close();if(file){chosenMusicUrl=URL.createObjectURL(file);audio.src=chosenMusicUrl;$('#musicToggle').textContent='Play music';audio.volume=Number(volumeControl.value)}}catch(e){console.warn('No saved soundtrack',e)}}
const savedVolume=localStorage.getItem('rescue_music_volume');if(savedVolume!==null)volumeControl.value=savedVolume;audio.volume=Number(volumeControl.value);
$('#musicToggle').onclick=()=>{if(!audio.src){musicPicker.click();return}if(audio.paused){audio.play().then(()=>$('#musicToggle').textContent='Pause music').catch(()=>$('#musicToggle').textContent='Play music')}else{audio.pause();$('#musicToggle').textContent='Play music'}};
volumeControl.oninput=()=>{audio.volume=Number(volumeControl.value);localStorage.setItem('rescue_music_volume',volumeControl.value);const out=$('#musicVolumeValue');if(out)out.textContent=Math.round(audio.volume*100)+'%'};volumeControl.value=savedVolume??volumeControl.value;$('#musicVolumeValue').textContent=Math.round(Number(volumeControl.value)*100)+'%';audio.addEventListener('play',()=>$('#musicToggle').textContent='Pause music');audio.addEventListener('pause',()=>$('#musicToggle').textContent='Play music');audio.addEventListener('error',()=>{const out=$('#musicVolumeValue');if(out)out.textContent='Could not play this audio file';});
musicPicker.onchange=()=>{const file=musicPicker.files&&musicPicker.files[0];if(!file)return;if(chosenMusicUrl)URL.revokeObjectURL(chosenMusicUrl);chosenMusicUrl=URL.createObjectURL(file);audio.src=chosenMusicUrl;audio.volume=Number(volumeControl.value);audio.load();const playAttempt=audio.play();if(playAttempt&&typeof playAttempt.then==='function'){playAttempt.then(()=>$('#musicToggle').textContent='Pause music').catch(err=>{console.warn('Audio playback was blocked or the file is unsupported',err);$('#musicToggle').textContent='Play music';const out=$('#musicVolumeValue');if(out)out.textContent='Playback unavailable — choose an MP3/WAV file'});}saveMusicFile(file);};
restoreMusicFile();
for(let i=0;i<65;i++){const f=document.createElement('i');f.className='flake';f.style.left=Math.random()*100+'%';f.style.animationDuration=8+Math.random()*15+'s';f.style.animationDelay=-Math.random()*18+'s';f.style.opacity=.25+Math.random()*.7;f.style.setProperty('--drift',(Math.random()*90-45)+'px');f.style.width=f.style.height=2+Math.random()*4+'px';$('#snow').appendChild(f)}
function createSkyStars(){const sky=$('#skyStars');if(sky.childElementCount)return;for(let i=0;i<70;i++){const s=document.createElement('i');s.className='sky-star';s.style.left=Math.random()*100+'%';s.style.top=Math.random()*65+'%';s.style.animationDelay=Math.random()*4+'s';sky.appendChild(s)}}
async function restoreSession(){if(!houseCode)return;try{const r=await api('/me');activeHouse=r.house.id;houseData=r.house;syncHouseLocalAssets(r.house);guestName=r.house.owner_name;currentLevel=r.house.level||'A1';loadProgressData(r.progress);const room=await api(`/house/${activeHouse}`);furniture=safeParse(room.house.furniture_json||'[]',[]);renderCalendar();syncSessionUI()}catch(e){houseCode='';activeHouse=null;localStorage.removeItem('rescue_house_code');sessionStorage.removeItem('rescue_house_code')}}
showIntro();refreshVillage();restoreSession();renderCalendar();

function gameSpelling(){
 const wordsByLevel={A1:['SNOW','STAR','BELL','TREE'],A2:['MITTEN','CANDLE','SLEIGH','STOCKING'],B1:['FOOTPRINT','TINSEL','BAUBLE','REINDEER'],B2:['GINGERBREAD','TOYMAKER','STARLIGHT','FROSTBITE'],C1:['GENEROSITY','SOLIDARITY','RESILIENCE','RESTORATION'],C2:['CORROBORATE','PERSEVERANCE','TRANSFORMATION','RECONCILIATION']};const dailyWords=(wordsByLevel[currentLevel]||wordsByLevel.A1).map(x=>[x,x]);
 const items=[dailyWords[(Math.max(1,todayAvailable())-1)%dailyWords.length]];
 const item=items[Math.floor(Math.random()*items.length)];
 const choices=[item[1],item[1].slice(1)+'X','SNOW'+item[1].slice(0,3)];
 showModal(`<div class="modal-body mini-game"><span class="eyebrow">LANTERN LANE</span><h2>Winter spelling</h2><p>Choose the correctly spelled winter word.</p><div class="answer-list">${choices.sort(()=>Math.random()-.5).map(x=>`<button class="answer-option" data-spell="${x}">${x}</button>`).join('')}</div><p class="feedback" id="spellFeedback"></p></div>`);
 $$('[data-spell]').forEach(b=>b.onclick=()=>{$('#spellFeedback').textContent=b.dataset.spell===item[1]?'Correct spelling. The lantern shines brighter!':'Not quite. Look at every letter and try again.';if(b.dataset.spell===item[1])awardMiniGameReward('spell')});
}
function gameSnowflake(){
 let caught=0;
 showModal(`<div class="modal-body mini-game"><span class="eyebrow">SNOWY SQUARE</span><h2>Catch the snowflakes</h2><p>Click the falling snowflakes until you collect 8.</p><div class="snow-catch-area" id="snowCatchArea">${Array.from({length:8},(_,i)=>`<button class="catch-flake" style="--i:${i}" aria-label="Catch snowflake">❄</button>`).join('')}</div><p class="feedback" id="snowCatchFeedback">0 / 8 collected</p></div>`);
 $$('.catch-flake').forEach(b=>b.onclick=()=>{if(b.disabled)return;b.disabled=true;b.textContent='✦';caught++;$('#snowCatchFeedback').textContent=caught===8?'All eight snowflakes collected. Wonderful!':`${caught} / 8 collected`;if(caught===8)awardMiniGameReward('snow')});
}

document.querySelectorAll('.central-art').forEach(img=>{if(img.complete&&!img.naturalWidth)img.remove();else img.addEventListener('error',()=>img.remove())});
