const $ = (id) => document.getElementById(id);
const monthNames = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const dayNames = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
const shortDays = ['dom','lun','mar','mié','jue','vie','sáb'];
const today = new Date(); today.setHours(0,0,0,0);
let shownMonth = new Date(today.getFullYear(), today.getMonth(), 1);
let selectedDate = new Date(today);
let mode = 'global';
let weekOffset = 0;
let toastTimer;
let editingHabitId = null;
const storageKey = 'objetivo-himalaya-v1';
let data = loadData();

function dateKey(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
function parseKey(k){const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d);}
function addDays(d,n){const x=new Date(d);x.setDate(x.getDate()+n);return x;}
function sameDay(a,b){return dateKey(a)===dateKey(b);}
function loadData(){try{return JSON.parse(localStorage.getItem(storageKey))||{habits:[],days:{}}}catch{return {habits:[],days:{}}}}
function save(){localStorage.setItem(storageKey,JSON.stringify(data));}
function dayRecord(d){const k=dateKey(d);if(!data.days[k])data.days[k]={states:{},note:''};return data.days[k];}
function activeHabits(d){const k=dateKey(d);return data.habits.filter(h=>!h.removed && h.from<=k && (!h.until || k<=h.until) && (!h.onlyDate || h.onlyDate===k));}
function percent(d){const hs=activeHabits(d);if(!hs.length)return 0;const r=dayRecord(d);return Math.round(hs.filter(h=>r.states[h.id]==='yes').length/hs.length*100);}
function isFuture(d){return d>today;}
function fmtLong(d){return `${dayNames[d.getDay()]}, ${d.getDate()} de ${monthNames[d.getMonth()]}`;}
function fmtShort(d){return `${shortDays[d.getDay()]} ${d.getDate()}`;}
function ringHTML(d){if(isFuture(d))return `<div class="ring future"><span>?</span></div>`;const p=percent(d);return `<div class="ring" style="--progress:${p*3.6}deg"><span>${p}%</span></div>`;}
function render(){
  renderWeek();
  $('monthTitle').textContent=`${monthNames[shownMonth.getMonth()]} ${shownMonth.getFullYear()}`;
  renderTable();
  if(!$('dayView').classList.contains('hidden'))renderDay();
}
function renderWeek(){
  const baseStart=addDays(today,-((today.getDay()+6)%7));
  const start=addDays(baseStart,weekOffset*7);
  const end=addDays(start,6);
  const weekAnchor=addDays(start,3);
  shownMonth=new Date(weekAnchor.getFullYear(),weekAnchor.getMonth(),1);
  $('weekRange').textContent=`${start.getDate()} – ${end.getDate()} ${monthNames[end.getMonth()]}`;
  $('prevWeek').disabled=weekOffset<=-52; $('nextWeek').disabled=weekOffset>=52;
  $('weekStrip').innerHTML='';
  for(let i=0;i<7;i++){
    const d=addDays(start,i),b=document.createElement('button');b.className='week-day'+(sameDay(d,selectedDate)?' selected':'')+(sameDay(d,today)?' today':'');
    b.innerHTML=`<span class="weekday-name">${fmtShort(d)}</span>${ringHTML(d)}`;
    b.addEventListener('click',()=>openDay(d));$('weekStrip').appendChild(b);
  }
}
function renderTable(){
  const y=shownMonth.getFullYear(),m=shownMonth.getMonth(),count=new Date(y,m+1,0).getDate();
  $('habitHead').innerHTML=`<tr><th>Hábito</th>${Array.from({length:count},(_,i)=>`<th><button class="date-head-btn" data-open-date="${dateKey(new Date(y,m,i+1))}" aria-label="Abrir día ${i+1}">${i+1}</button></th>`).join('')}</tr>`;
  const monthStart=dateKey(new Date(y,m,1)),monthEnd=dateKey(new Date(y,m+1,0));
  const habits=data.habits.filter(h=>{if(h.onlyDate)return h.onlyDate>=monthStart&&h.onlyDate<=monthEnd;return h.from<=monthEnd&&(!h.until||h.until>=monthStart);});
  $('habitBody').innerHTML='';
  $('habitHead').querySelectorAll('[data-open-date]').forEach(btn=>btn.addEventListener('click',()=>openDay(parseKey(btn.dataset.openDate))));
  if(!habits.length){$('habitBody').innerHTML=`<tr><td colspan="${count+1}" class="muted">Todavía no hay hábitos. Pulsa + para añadir el primero.</td></tr>`;return;}
  habits.forEach(h=>{
    const tr=document.createElement('tr');let html=`<td><div class="habit-name"><span class="habit-symbol">${escapeHTML(h.symbol)}</span><span class="habit-label">${escapeHTML(h.name)}</span><button class="habit-menu-btn" data-habit-menu="${h.id}" aria-label="Opciones de ${escapeHTML(h.name)}" title="Opciones">···</button></div></td>`;
    for(let n=1;n<=count;n++){
      const d=new Date(y,m,n),r=dayRecord(d),state=r.states[h.id]||'';
      if(h.from>dateKey(d)||(h.until&&dateKey(d)>h.until)||(h.removed)||(h.onlyDate&&h.onlyDate!==dateKey(d)))html+='<td><span class="muted">—</span></td>';
      else html+=`<td><button class="mark-btn ${state==='no'?'no':state===''?'empty':''}" data-date="${dateKey(d)}" data-habit="${h.id}" aria-label="Cambiar estado">${state==='yes'?'✓':state==='no'?'×':'·'}</button></td>`;
    }
    tr.innerHTML=html;$('habitBody').appendChild(tr);
  });
  $('habitBody').querySelectorAll('[data-habit-menu]').forEach(btn=>btn.addEventListener('click',()=>showHabitMenu(btn,btn.dataset.habitMenu)));
  $('habitBody').querySelectorAll('.mark-btn').forEach(btn=>btn.addEventListener('click',()=>{
    const d=parseKey(btn.dataset.date),r=dayRecord(d),id=btn.dataset.habit;
    if(isFuture(d))return;
    const s=r.states[id]||'';r.states[id]=s===''?'yes':s==='yes'?'no':'';
    save();render();
  }));
}
function openDay(d){selectedDate=new Date(d);const monday=addDays(selectedDate,-((selectedDate.getDay()+6)%7));const baseStart=addDays(today,-((today.getDay()+6)%7));weekOffset=Math.round((monday-baseStart)/604800000);$('homeView').classList.add('hidden');$('dayView').classList.remove('hidden');render();}
function showHome(){ $('dayView').classList.add('hidden');$('homeView').classList.remove('hidden');render();}
function renderDay(){
  const r=dayRecord(selectedDate),hs=activeHabits(selectedDate),p=percent(selectedDate);
  $('dayTitle').textContent=fmtLong(selectedDate);
  $('dayProgress').style.setProperty('--progress',`${p*3.6}deg`);$('dayProgress').innerHTML=`<span>${isFuture(selectedDate)?'?':p+'%'}</span>`;
  $('dayCount').textContent=`${hs.length} hábitos`;
  $('dayHabitList').innerHTML='';
  if(!hs.length)$('dayHabitList').innerHTML='<p class="muted">No hay hábitos para este día todavía.</p>';
  hs.forEach(h=>{
    const state=r.states[h.id]||'',row=document.createElement('div');row.className='day-habit';
    row.innerHTML=`<span class="symbol">${escapeHTML(h.symbol)}</span><span class="name">${escapeHTML(h.name)}</span><button class="habit-menu-btn" data-habit-menu="${h.id}" aria-label="Opciones de ${escapeHTML(h.name)}" title="Opciones">···</button><button class="choice ${state==='yes'?'checked':state==='no'?'crossed':''}" aria-label="Cambiar estado">${state==='yes'?'✓':state==='no'?'×':'○'}</button>`;
    const choice=row.querySelector('.choice');choice.disabled=isFuture(selectedDate);
    choice.addEventListener('click',()=>{const s=r.states[h.id]||'';r.states[h.id]=s===''?'yes':s==='yes'?'no':'';save();renderDay();renderWeek();});
    row.querySelector('[data-habit-menu]').addEventListener('click',e=>showHabitMenu(e.currentTarget,h.id));
    $('dayHabitList').appendChild(row);
  });
  $('dayNotes').value=r.note||'';$('dayNotes').disabled=isFuture(selectedDate);
  $('addDayHabit').disabled=isFuture(selectedDate);
}

function showHabitMenu(anchor,id){
  document.querySelectorAll('.habit-popup').forEach(el=>el.remove());
  const menu=document.createElement('div');menu.className='habit-popup';
  menu.innerHTML='<button type="button" data-action="rename">Renombrar</button><button type="button" data-action="delete">Eliminar</button>';
  anchor.insertAdjacentElement('afterend',menu);
  menu.querySelector('[data-action="rename"]').addEventListener('click',()=>{menu.remove();openRenameDialog(id);});
  menu.querySelector('[data-action="delete"]').addEventListener('click',()=>{menu.remove();removeHabit(id);});
  const close=e=>{if(!menu.contains(e.target)&&e.target!==anchor){menu.remove();document.removeEventListener('click',close);}};
  setTimeout(()=>document.addEventListener('click',close),0);
}
function openRenameDialog(id){
  const h=data.habits.find(x=>x.id===id);if(!h)return;
  editingHabitId=id;$('renameHabitName').value=h.name;$('renameDialog').showModal();
  setTimeout(()=>$('renameHabitName').focus(),50);
}
function removeHabit(id){
  const h=data.habits.find(x=>x.id===id);if(!h)return;
  if(!confirm(`¿Eliminar «${h.name}» por completo? Desaparecerá de todos los días y se borrarán todas sus marcas.`))return;
  data.habits=data.habits.filter(x=>x.id!==id);
  Object.values(data.days).forEach(day=>{if(day.states)delete day.states[id];});
  save();render();if(!$('dayView').classList.contains('hidden'))renderDay();toast('Hábito eliminado por completo.');
}
$('renameHabitForm').addEventListener('submit',e=>{
  e.preventDefault();const name=$('renameHabitName').value.trim();
  if(!name){$('renameHabitName').focus();return;}
  const h=data.habits.find(x=>x.id===editingHabitId);if(h){h.name=name;save();render();if(!$('dayView').classList.contains('hidden'))renderDay();toast('Hábito renombrado.');}
  $('renameDialog').close();editingHabitId=null;
});
$('cancelRename').addEventListener('click',()=>{$('renameDialog').close();editingHabitId=null;});
$('cancelRenameBottom').addEventListener('click',()=>{$('renameDialog').close();editingHabitId=null;});
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function openHabitDialog(which){
  if(which==='day'&&isFuture(selectedDate)){toast('No puedes añadir hábitos a un día futuro todavía.');return;}
  mode=which;$('habitName').value='';$('habitSymbol').value='📚';
  $('dialogTitle').textContent=which==='global'?'Añadir hábito':'Añadir hábito a este día';
  $('dialogHint').textContent=which==='global'?'Se añadirá desde hoy en adelante.':'Este hábito solo aparecerá en el día seleccionado.';
  $('habitDialog').showModal();setTimeout(()=>$('habitName').focus(),50);
}
$('habitForm').addEventListener('submit',e=>{
  e.preventDefault();
  const name=$('habitName').value.trim();
  if(!name){$('habitName').focus();toast('Escribe un nombre para el hábito.');return;}
  const h={id:`h${Date.now()}${Math.random().toString(16).slice(2,6)}`,name,symbol:$('habitSymbol').value,from:mode==='global'?dateKey(today):dateKey(selectedDate)};
  if(mode==='day')h.onlyDate=dateKey(selectedDate);
  data.habits.push(h);save();$('habitDialog').close();render();if(mode==='day')renderDay();toast('Hábito añadido.');
});
$('closeHabitDialog').addEventListener('click',e=>{e.preventDefault();$('habitDialog').close();});
$('cancelHabit').addEventListener('click',e=>{e.preventDefault();$('habitDialog').close();});
$('dayNotes').addEventListener('input',()=>{dayRecord(selectedDate).note=$('dayNotes').value;save();});
$('addGlobalHabit').addEventListener('click',()=>openHabitDialog('global'));
$('addDayHabit').addEventListener('click',()=>openHabitDialog('day'));
$('backHome').addEventListener('click',showHome);$('homeButton').addEventListener('click',showHome);$('brandHome').addEventListener('click',e=>{e.preventDefault();showHome();});
$('prevWeek').addEventListener('click',()=>{weekOffset--;render();});
$('nextWeek').addEventListener('click',()=>{weekOffset++;render();});
function setWeekForMonth(delta){const target=new Date(shownMonth.getFullYear(),shownMonth.getMonth()+delta,15);const monday=addDays(target,-((target.getDay()+6)%7));const baseStart=addDays(today,-((today.getDay()+6)%7));weekOffset=Math.round((monday-baseStart)/604800000);render();}
$('prevMonth').addEventListener('click',()=>setWeekForMonth(-1));
$('nextMonth').addEventListener('click',()=>setWeekForMonth(1));
function openSearch(){$('dateSearch').value=dateKey(selectedDate);$('searchDialog').showModal();}
$('searchButton').addEventListener('click',openSearch);$('drawerSearch').addEventListener('click',()=>{closeDrawer();openSearch();});
$('goToDate').addEventListener('click',e=>{e.preventDefault();if(!$('dateSearch').value)return;$('searchDialog').close();openDay(parseKey($('dateSearch').value));});
$('menuToggle').addEventListener('click',()=>{ $('drawer').classList.add('open');$('scrim').classList.add('show');$('drawer').setAttribute('aria-hidden','false');});
function closeDrawer(){$('drawer').classList.remove('open');$('scrim').classList.remove('show');$('drawer').setAttribute('aria-hidden','true');}
$('scrim').addEventListener('click',closeDrawer);$('drawerHome').addEventListener('click',()=>{closeDrawer();showHome();});
function toast(msg){const t=$('toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2200);}
render();
if('serviceWorker' in navigator && location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
