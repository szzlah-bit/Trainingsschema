import {firebaseConfig} from './firebase-config.js';
import {initializeApp} from 'https://www.gstatic.com/firebasejs/12.11.0/firebase-app.js';
import {getAuth,onAuthStateChanged,signInWithEmailAndPassword,signOut,setPersistence,browserLocalPersistence,browserSessionPersistence} from 'https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js';
import {getFirestore,collection,doc,onSnapshot,setDoc,deleteDoc,writeBatch} from 'https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js';
const $=id=>document.getElementById(id);
const base=await fetch('./plan.json').then(r=>r.json());
const baseMap=new Map(base.map(x=>[x.id,x]));
let auth=null,db=null,user=null,unsubscribe=null,overrides=new Map(),ready=false;
const phaseOf=d=>d<='2027-03-21'?'Stevensloop':d<='2027-09-05'?'IRONMAN 70.3':'Marathon Amsterdam';
const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const all=()=>{const m=new Map(baseMap);for(const [id,v] of overrides){if(v.deleted)m.delete(id);else m.set(id,{...baseMap.get(id),...v});}return [...m.values()].sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));};
function weekOf(dateString) {
    const date = new Date(dateString + "T12:00:00Z");

    // ISO-weeknummer: maandag is de eerste dag
    const day = (date.getUTCDay() + 6) % 7;

    // Verplaats naar donderdag van dezelfde week
    date.setUTCDate(date.getUTCDate() - day + 3);

    const year = date.getUTCFullYear();
    const firstThursday = new Date(Date.UTC(year, 0, 4));

    firstThursday.setUTCDate(
        firstThursday.getUTCDate() -
        ((firstThursday.getUTCDay() + 6) % 7) + 3
    );

    const week = 1 + Math.round(
        (date - firstThursday) / (7 * 24 * 60 * 60 * 1000)
    );

    return `${year}-W${String(week).padStart(2, "0")}`;
}const weekKeys=[...new Set(base.map(x=>weekOf(x.date)))];
$('week').innerHTML=weekKeys.map(w=>`<option value="${w}">${w.replace('-W',' · week ')}</option>`).join('');
const todayKey=weekOf(new Date().toISOString().slice(0,10));$('week').value=weekKeys.includes(todayKey)?todayKey:weekKeys[0];
function moveWeek(n){const idx=weekKeys.indexOf($('week').value);$('week').value=weekKeys[Math.max(0,Math.min(weekKeys.length-1,idx+n))];render();}
$('prevWeek').onclick=()=>moveWeek(-1);$('nextWeek').onclick=()=>moveWeek(1);
function render(){const phase=$('phase').value,kind=$('kind').value,week=$('week').value;const list=all().filter(x=>(phase==='all'||phaseOf(x.date)===phase)&&(kind==='all'||x.kind.split('+').includes(kind))&&(!week||weekOf(x.date)===week));$('prevWeek').disabled=$('week').value===weekKeys[0];$('nextWeek').disabled=$('week').value===weekKeys.at(-1);$('count').textContent=`${list.length} trainingen zichtbaar · ${all().filter(x=>x.done).length} afgerond · ${user?'live gesynchroniseerd':'voorbeeldplan (alleen lezen)'}`;const cards=$('cards');cards.innerHTML=list.slice(0,150).map(x=>`<article class="card ${safe(x.kind.split('+').at(-1))} ${x.done?'done':''}"><div class="card-top"><div class="day">${safe(new Date(x.date+'T12:00:00Z').toLocaleDateString('nl-NL',{weekday:'short',day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}))} ${x.done?'✓':''}</div><label class="donecheck"><input type="checkbox" data-done="${safe(x.id)}" ${x.done?'checked':''} ${!user?'disabled':''}> Klaar</label></div><span class="tag">${safe(phaseOf(x.date))} · ${safe(x.kind.replaceAll('+',' + '))}</span><h3>${safe(x.title)}</h3><p>${safe(x.details)}</p>${x.notes?`<p><b>Notitie:</b> ${safe(x.notes)}</p>`:''}<button data-edit="${safe(x.id)}" ${!user?'disabled':''}>Bewerken</button></article>`).join('');if(list.length>150) $('count').textContent+=' · Toon een week of fase om meer te bekijken.';cards.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>edit(b.dataset.edit));cards.querySelectorAll('[data-done]').forEach(b=>b.onchange=()=>toggleDone(b.dataset.done));}
function edit(id){const x=all().find(v=>v.id===id);if(!x||!user)return;$('editId').value=x.id;$('editDate').value=x.date;$('editKind').value=x.kind;$('editTitle').value=x.title;$('editDetails').value=x.details;$('editNotes').value=x.notes||'';$('editDone').checked=!!x.done;$('delete').disabled=false;$('editor').showModal();}
function create(){if(!user)return;$('editId').value='';$('editDate').value=new Date().toISOString().slice(0,10);$('editKind').value='run';$('editTitle').value='';$('editDetails').value='';$('editNotes').value='';$('editDone').checked=false;$('delete').disabled=true;$('editor').showModal();}
function collectionRef(){return collection(db,'trainingUsers',user.uid,'sessions');}
async function save(x){if(!user)throw Error('Log eerst in');await setDoc(doc(collectionRef(),x.id),x);}
async function toggleDone(id){const x=all().find(v=>v.id===id);if(!x)return;try{await save({...x,done:!x.done});}catch(e){alert('Opslaan mislukt: '+e.message);}}
$('editForm').onsubmit=async e=>{e.preventDefault();const old=$('editId').value;const id=old||crypto.randomUUID();const x={id,date:$('editDate').value,kind:$('editKind').value,title:$('editTitle').value.trim(),details:$('editDetails').value.trim(),notes:$('editNotes').value.trim(),done:$('editDone').checked};if(!x.title||!x.details)return;try{await save(x);$('editor').close();}catch(err){alert('Opslaan mislukt: '+err.message);}};
$('delete').onclick=async()=>{const id=$('editId').value;if(!user||!confirm('Training verwijderen?'))return;try{await save({id,deleted:true});$('editor').close();}catch(e){alert(e.message);}};
$('cancel').onclick=()=>$('editor').close();$('add').onclick=create;
for(const id of ['phase','kind','week'])$(id).addEventListener('change',render);
$('imgA').src='./exercise-1.png';$('imgB').src='./exercise-2.png';$('imgC').src='./exercise-3.png';
const configured=Object.values(firebaseConfig).every(v=>v&&v!=='VUL_IN');
if(configured){try{const app=initializeApp(firebaseConfig);auth=getAuth(app);db=getFirestore(app);ready=true;$('authStatus').textContent='Firebase ingesteld. Log in met je bestaande account.';onAuthStateChanged(auth,u=>{if(unsubscribe){unsubscribe();unsubscribe=null;}user=u;overrides.clear();$('add').disabled=!u;$('logout').hidden=!u;$('showLogin').hidden=!!u;$('accountSummary').textContent=u?'Aangemeld: '+u.email:'Niet aangemeld';if(u)$('loginDialog').close();$('cloudStatus').textContent=u?'Verbonden · '+u.email:'Niet ingelogd';$('authStatus').textContent=u?'Wijzigingen worden live opgeslagen en gesynchroniseerd.':'Log in met je Firebase e-mailadres en wachtwoord.';if(u){unsubscribe=onSnapshot(collectionRef(),snap=>{overrides=new Map(snap.docs.map(d=>[d.id,d.data()]));render();},e=>{$('cloudStatus').textContent='Synchronisatiefout';$('authStatus').textContent=e.message;});}render();});}catch(e){$('authStatus').textContent='Firebase-initialisatie mislukt: '+e.message;}}
$('showLogin').onclick=()=>{$('authStatus').textContent=ready?'':'Firebase niet ingesteld';$('loginDialog').showModal();};
$('closeLogin').onclick=()=>$('loginDialog').close();
$('loginForm').onsubmit=async e=>{e.preventDefault();if(!ready){$('authStatus').textContent='Firebase niet ingesteld';return;}try{$('login').disabled=true;await setPersistence(auth,$('rememberMe').checked?browserLocalPersistence:browserSessionPersistence);await signInWithEmailAndPassword(auth,$('email').value.trim(),$('password').value);$('password').value='';$('loginDialog').close();}catch(err){$('authStatus').textContent='Inloggen mislukt: '+err.message;}finally{$('login').disabled=false;}};
$('logout').onclick=async()=>{if(auth)await signOut(auth);};
render();
