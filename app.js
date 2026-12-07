const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];

// Independent, stable 2D house objects. The camera moves the map container only;
// hover effects animate each house button without overriding its map position.
const houses = [
 ['The Lantern House','#d8b995','#8e4c4d','lantern'],['The Gingerbread Home','#d9ad83','#8a5144','ginger'],['The Pinecone Cottage','#c4c9a7','#536c56','pine'],['The Snowflake House','#b8d0d5','#527187','snow'],['The Holly Cottage','#d5b6a3','#95554e','holly'],
 ['The Red Sled House','#d7b58e','#9c4742','sled'],['The Bell Tower Home','#c7c3ad','#687b78','bell'],['The Bluebird Cottage','#b6cbd0','#4f7186','blue'],['The Candlelight House','#ddc29b','#956448','candle'],['The Toymaker’s Home','#c9b49c','#81544f','toy'],
 ['The Starry Cottage','#d1c6b3','#6e6081','star'],['The Reindeer Lodge','#bbc7a9','#5f7756','deer'],['The Cocoa House','#d7b19b','#854c48','cocoa'],['The Wishing Well Home','#c4c9c2','#61767c','wish'],['The Northlight Cottage','#cdbca7','#77565d','north']
];
const grid = $('#houseGrid');
houses.forEach((h,i)=>{
 const b=document.createElement('button'); b.className=`house house-${h[3]}`; b.type='button'; b.dataset.house=i; b.setAttribute('aria-label',`Visit ${h[0]}`);
 b.style.setProperty('--wall',h[1]); b.style.setProperty('--roof',h[2]);
 b.innerHTML=`<span class="house-shadow"></span><span class="house-roof"><i></i></span><span class="house-front"><i class="window window-left"></i><i class="window window-right"></i><i class="door"></i><b class="number">${String(i+1).padStart(2,'0')}</b></span><span class="house-caption">${h[0].replace('The ','')}</span>`;
 b.addEventListener('click',()=>openHouse(i)); grid.appendChild(b);
});

// Snowfall is decorative only and does not affect map interaction.
const snow=$('#snow'); for(let i=0;i<58;i++){const f=document.createElement('i');f.className='flake';f.style.left=(Math.random()*100)+'%';f.style.animationDuration=(8+Math.random()*14)+'s';f.style.animationDelay=(-Math.random()*18)+'s';f.style.opacity=(.25+Math.random()*.65).toFixed(2);f.style.setProperty('--drift',(Math.random()*90-45)+'px');f.style.width=f.style.height=(2+Math.random()*3)+'px';snow.appendChild(f)}

// Separate navigation: map and calendar are distinct views, not stacked widgets.
function showPage(name){$$('[data-page-panel]').forEach(p=>p.classList.toggle('active',p.dataset.pagePanel===name));$$('.nav-btn').forEach(b=>b.classList.toggle('active',b.dataset.page===name));window.scrollTo({top:0,behavior:'smooth'});}
$$('.nav-btn').forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.page)));
$('#goCalendar').onclick=()=>showPage('calendar'); $('#firstChapter').onclick=()=>openDay(1); $('#goCalendar').setAttribute('type','button');

// Map camera: map objects keep their own coordinates; pointer drag moves the map as a whole.
const viewport=$('#mapViewport'), town=$('#townMap'); let scale=1, offsetX=0, offsetY=0, drag=null;
function renderCamera(){town.style.transform=`translate(${offsetX}px,${offsetY}px) scale(${scale})`;$('#zoomValue').textContent=Math.round(scale*100)+'%'}
function zoomBy(v){scale=Math.max(.78,Math.min(1.55,scale+v));renderCamera()}
$('#zoomIn').onclick=()=>zoomBy(.1);$('#zoomOut').onclick=()=>zoomBy(-.1);$('#mapReset').onclick=()=>{scale=1;offsetX=offsetY=0;renderCamera()};
viewport.addEventListener('wheel',e=>{e.preventDefault();zoomBy(e.deltaY<0?.06:-.06)},{passive:false});
viewport.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;drag={x:e.clientX,y:e.clientY,ox:offsetX,oy:offsetY};viewport.setPointerCapture(e.pointerId)});
viewport.addEventListener('pointermove',e=>{if(!drag)return;offsetX=drag.ox+(e.clientX-drag.x);offsetY=drag.oy+(e.clientY-drag.y);renderCamera()});
['pointerup','pointercancel','lostpointercapture'].forEach(ev=>viewport.addEventListener(ev,()=>drag=null));

// Dialog helpers and home interiors.
const overlay=$('#overlay'), dialogContent=$('#dialogContent');
function openDialog(html){dialogContent.innerHTML=html;overlay.classList.add('open');overlay.setAttribute('aria-hidden','false');document.body.classList.add('dialog-open')}
function closeDialog(){overlay.classList.remove('open');overlay.setAttribute('aria-hidden','true');document.body.classList.remove('dialog-open')}
$('#closeDialog').onclick=closeDialog;overlay.addEventListener('click',e=>{if(e.target===overlay)closeDialog()});document.addEventListener('keydown',e=>{if(e.key==='Escape')closeDialog()});
function openHouse(i){const h=houses[i];openDialog(`<div class="interior-screen"><div class="interior-top"><span>✦ ${h[0].toUpperCase()}</span><span>PARTICIPANT HOME · ${String(i+1).padStart(2,'0')}</span></div><div class="room room-home"><div class="room-window"><i></i><b>✧</b></div><div class="shelf"><i>▱</i><i>▱</i><i>▱</i></div><div class="fireplace"><div class="mantel"><span>♡</span><span>✦</span><span>♡</span></div><div class="firebox"><i class="logs"></i></div><div class="hearth"></div></div><div class="armchair"><i></i></div><div class="rug"></div><div class="cactus-tree"><b>✦</b><i></i><i></i><i></i><span>THE CACTUS TREE</span></div><div class="gift gift-one">✧</div><div class="gift gift-two">✦</div><div class="cat">♟</div></div><div class="interior-copy"><p class="eyebrow">A PLACE TO FEEL AT HOME</p><h2>Come in, stay a while.</h2><p>The hearth is quiet for now, the snow is falling outside, and a little cactus-shaped Christmas tree is waiting to be decorated. Look around and discover your own cosy corner.</p><div class="interior-actions"><button class="gold-btn" id="roomTask">Open today’s task →</button><button class="outline-btn" id="roomBack">Back to the village</button></div></div></div>`);
 $('#roomTask').onclick=()=>{closeDialog();showPage('calendar');openDay(1)};$('#roomBack').onclick=closeDialog;
 // Light the selected home's windows only after the visitor enters it.
 const homeButton=$(`[data-house="${i}"]`);homeButton.classList.add('visited');
}
function openTeacherHouse(){openDialog(`<div class="interior-screen"><div class="interior-top"><span>✦ THE TEACHER’S HOUSE</span><span>PRIVATE STUDY</span></div><div class="room room-teacher"><div class="room-window"><i></i><b>✧</b></div><div class="teacher-library">BOOKS · BOOKS · BOOKS</div><div class="teacher-desk"><i></i><b>✎</b></div><div class="teacher-fireplace"><div class="firebox"><i class="flame"></i><i class="flame f2"></i></div></div><div class="teacher-tree">✦</div><div class="teacher-pet dog">♟<small>Buddy</small></div><div class="teacher-pet cat">♟<small>Whiskers</small></div><div class="teacher-rug"></div></div><div class="interior-copy"><p class="eyebrow">A LITTLE DIFFERENT FROM THE OTHERS</p><h2>The teacher’s cosy study.</h2><p>A quiet place for planning the adventure, keeping books, preparing surprises and watching over the village. A cat and a dog have made themselves at home here.</p><button class="outline-btn" id="teacherBack">Back to the village</button></div></div>`);$('#teacherBack').onclick=closeDialog}
$('#teacherHouse').onclick=openTeacherHouse;

// Nineteen-day calendar. Days 1–3 are loaded from the original project source
// (all six CEFR levels); later days remain clearly marked as forthcoming.
const ADVENTURE = window.ADVENTURE_DAYS || {};
const LEVELS = ['A1','A2','B1','B2','C1','C2'];
let selectedLevel = localStorage.getItem('rescueLevel') || 'A1';
const completed=new Set(JSON.parse(localStorage.getItem('rescueCompleted')||'[]'));
const chapterFor = (n, level=selectedLevel) => ADVENTURE[n]?.[level] || null;
const chapterTitle = n => chapterFor(n,'A1')?.title || (n===1?'A Letter by the Fireplace':n===2?'Footprints in the Snow':n===3?'The Cactus Christmas Tree':'A new chapter awaits');
function escapeHTML(v){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function renderCalendar(){
 const board=$('#calendarBoard');board.innerHTML='';
 for(let n=1;n<=19;n++){
  const d=chapterFor(n,'A1');const unlocked=n===1||completed.has(n-1);const card=document.createElement('button');
  card.className=`day-card ${completed.has(n)?'done':''} ${unlocked?'unlocked':'locked'}`;card.disabled=!unlocked;
  card.innerHTML=`${unlocked&&!completed.has(n)?'<span class="today-tag">TODAY · START HERE</span>':''}<span class="day-num">DAY ${String(n).padStart(2,'0')}</span><span class="day-art">${n===1?'✉':n===2?'❄':n===3?'🌵':'✦'}</span><strong>${escapeHTML(d?.title||'A new chapter awaits')}</strong><small>${completed.has(n)?'✓ COMPLETED':unlocked?'OPEN CHAPTER':'LOCKED · COMPLETE THE DAY BEFORE'}</small>`;
  card.onclick=()=>openDay(n);board.appendChild(card);
 }
 $('#progressText').textContent=`${completed.size} / 19 completed`;
 $('#progressBar').style.width=(completed.size/19*100)+'%';
 const shelf=$('#rewardShelf');shelf.innerHTML=completed.size?[...completed].sort((a,b)=>a-b).map(n=>`<span class="reward-token" title="Day ${n}">${n===1?'❄':n===2?'🧤':n===3?'🌵':'✦'}</span>`).join(''):'<span class="empty-reward">Your first surprise is waiting…</span>';
}
function renderQuestion(day, level){
 const d=chapterFor(day,level);if(!d)return;
 selectedLevel=level;localStorage.setItem('rescueLevel',level);
 const levels=LEVELS.map(l=>`<button class="level-chip ${l===level?'selected':''}" data-level="${l}">${l}</button>`).join('');
 const opts=d.options.map((o,i)=>`<label class="answer-option"><input type="radio" name="answer" value="${i}"><span>${escapeHTML(o)}</span></label>`).join('');
 const existing=$('#taskInteractive');if(!existing)return;
 existing.innerHTML=`<div class="level-row"><span>YOUR ENGLISH LEVEL</span><div class="level-options">${levels}</div></div><div class="task-card"><span class="eyebrow">${escapeHTML(d.taskTitle)}</span><p class="task-story">${escapeHTML(d.story)}</p><p class="task-instructions">${escapeHTML(d.instructions)}</p><strong class="task-question">${escapeHTML(d.question)}</strong><div class="answer-list">${opts}</div><div class="task-feedback" id="taskFeedback" aria-live="polite"></div><button class="gold-btn" id="checkAnswer">Check my answer</button></div>`;
 $$('.level-chip',existing).forEach(b=>b.onclick=()=>renderQuestion(day,b.dataset.level));
 $('#checkAnswer',existing).onclick=()=>{
  const chosen=$('input[name="answer"]:checked',existing);const feedback=$('#taskFeedback',existing);
  if(!chosen){feedback.textContent='Choose an answer first.';feedback.className='task-feedback neutral';return;}
  if(Number(chosen.value)===d.correctIndex){feedback.textContent=d.correctFeedback;feedback.className='task-feedback correct';const btn=$('#checkAnswer',existing);btn.textContent='Complete chapter & collect reward';btn.onclick=()=>{completed.add(day);localStorage.setItem('rescueCompleted',JSON.stringify([...completed]));renderCalendar();openDay(day,true)};}
  else{feedback.textContent=d.tryAgainFeedback;feedback.className='task-feedback retry';}
 };
}
function openDay(n,justCompleted=false){
 const d=chapterFor(n,selectedLevel);
 if(!d){openDialog(`<div class="chapter-dialog"><p class="eyebrow">DAY ${String(n).padStart(2,'0')} · COMING SOON</p><div class="chapter-icon">✧</div><h2 id="dialogTitle">A new chapter is on its way</h2><p>The next part of the Christmas Rescue will appear here as its original story and six level-specific English activities are added.</p><button class="gold-btn" id="chapterClose">Back to calendar</button></div>`);$('#chapterClose').onclick=closeDialog;return;}
 if(justCompleted){openDialog(`<div class="chapter-dialog"><p class="eyebrow">CHAPTER COMPLETED</p><div class="chapter-icon">🎁</div><h2 id="dialogTitle">A little reward is yours!</h2><p>${escapeHTML(d.reward)} has been added to your reward shelf. The next day is now unlocked.</p><button class="gold-btn" id="chapterClose">Lovely! Back to calendar</button></div>`);$('#chapterClose').onclick=closeDialog;return;}
 openDialog(`<div class="chapter-dialog"><p class="eyebrow">DAY ${String(n).padStart(2,'0')} · ${escapeHTML(d.location.toUpperCase())}</p><div class="chapter-icon">${n===1?'✉':n===2?'❄':'🌵'}</div><h2 id="dialogTitle">${escapeHTML(d.title)}</h2><p>${escapeHTML(d.subtitle)}</p><div id="taskInteractive"></div><div class="reward-preview"><span>✧ CHAPTER REWARD</span><b>${escapeHTML(d.reward)}</b></div><button class="outline-btn" id="chapterClose">Close chapter</button></div>`);
 $('#chapterClose').onclick=closeDialog;renderQuestion(n,selectedLevel);
}
renderCalendar();

// User-supplied soundtrack: local file is played in this browser session; no upload to a server.
const audio=$('#player'), fileInput=$('#musicFile'), playButton=$('#musicToggle');let hasMusic=false;
fileInput.addEventListener('change',()=>{const f=fileInput.files?.[0];if(!f)return;if(audio.dataset.objectUrl)URL.revokeObjectURL(audio.dataset.objectUrl);const url=URL.createObjectURL(f);audio.src=url;audio.dataset.objectUrl=url;audio.volume=Number($('#volume').value);hasMusic=true;audio.play().then(()=>playButton.textContent='Ⅱ').catch(()=>playButton.textContent='▶');});
playButton.onclick=()=>{if(!hasMusic){fileInput.click();return}if(audio.paused){audio.play().then(()=>playButton.textContent='Ⅱ').catch(()=>{});}else{audio.pause();playButton.textContent='▶'}};
$('#volume').addEventListener('input',e=>audio.volume=Number(e.target.value));
