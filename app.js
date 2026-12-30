const $=s=>document.querySelector(s),by=id=>$('#'+id)
const paths={
 history:'M3 12a9 9 0 1 1 2 6M3 5v7h6M12 7v5l4 2',
 settings:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
 moon:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11',
 minus:'M5 12h14',reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',down:'M6 9l6 6 6-6',edit:'M4 16L17 3l4 4L8 20l-5 1zM14 6l4 4',close:'M6 6l12 12M6 18L18 6',
 mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0ZM5 11v1a7 7 0 0 0 14 0v-1M12 19v3M9 22h6',
 stop:'M6 5h12v14H6Z',wave:'M3 11v2m4-6v10m5-14v18m5-14v10m4-6v2'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
document.querySelectorAll('[data-i]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.i)))
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
let timer
function flash(msg){clearTimeout(timer);by('toast').textContent=msg;timer=setTimeout(()=>by('toast').textContent='',2000)}
let state={learned:{},counts:{},goals:{},custom:[],id:0,auto:true,lang:'ar-SA',flex:true,day:false}
try{Object.assign(state,JSON.parse(localStorage.getItem('sakinah1')))}catch{}
function save(){try{localStorage.setItem('sakinah1',JSON.stringify(state))}catch{flash('Counts only available until this page closes')}}
const base=phrases.length
phrases.push(...state.custom)
const count=i=>state.counts[i]||0,target=i=>state.goals[i]??(i===2?34:33)
let lastHeard=''
let active=false,rec=null,cycle=0,retry,lock,failures=0,preview=null
const tally=hits=>hits.reduce((a,h)=>(a[h.id]=(a[h.id]||0)+1,a),{})
function draw(){
 let id=preview?.id??state.id,n=Math.max(0,count(id)+(preview?.diff||0)),g=target(id),[arabic,name,meaning]=phrases[id]
 document.body.classList.toggle('day',state.day)
 by('theme').innerHTML=icon(state.day?'moon':'sun')
 by('arabic').textContent=arabic||name
 by('choice').innerHTML=esc(arabic?name:'Custom du’a')+icon('down')
 by('meaning').textContent=meaning
 by('number').textContent=n
 by('number').style.fontSize='calc(var(--size) * '+Math.min(.32,1.04/String(n).length)+')'
 by('goal').innerHTML=(g?'Goal '+g:'No goal')+icon('edit')
 let dots=g&&g<=100?g:60,progress=g?Math.min(1,n/g):n%60/60
 by('ring').innerHTML='<circle cx="160" cy="160" r="157" stroke="var(--accent)" opacity=".46" fill="none"/><circle cx="160" cy="160" r="137" stroke="var(--line)" fill="none"/>'+
 Array.from({length:dots},(_,i)=>'<circle transform="rotate('+360*i/dots+' 160 160)" cx="160" cy="13" r="'+Math.min(5,310/dots)+'" fill="var(--accent)" opacity="'+(i<Math.round(dots*progress)?1:.26)+'"/>').join('')+
 '<circle transform="rotate('+progress*360+' 160 160)" cx="160" cy="13" r="6.5" fill="var(--accent)" style="filter:drop-shadow(0 0 5px #b69cff)"/>'
 by('mode').innerHTML=icon('wave')+(state.auto?'Auto-detect dhikr':'Selected phrase only')+icon('down')
 by('listen').classList.toggle('on',active)
 by('listen').innerHTML=icon(active?'stop':'mic')+(active?'Stop listening':'Start listening')
 $('.grid').innerHTML=phrases.slice(0,4).map(([ar,name],i)=>'<button class="card '+(i===id?'active':'')+'" data-pick="'+i+'"><b lang="ar">'+ar+'</b><span>'+name+'</span><strong class="badge">'+count(i)+'</strong></button>').join('')
}
function pulse(){let el=by('number');el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop')}
function feedback(id,amount){
 let g=target(id),n=count(id)
 flash(phrases[id][1]+'  +'+amount+'  ·  '+n+(g&&n>=g&&n-amount<g?'   ✓ Goal reached':''))
 pulse()
}
function adjust(d){
 if(preview)stop()
 let i=state.id
 state.counts[i]=Math.max(0,count(i)+d);save();draw();if(d>0)feedback(i,d)
}
by('tap').onclick=()=>adjust(1)
by('minus').onclick=()=>adjust(-1)
by('theme').onclick=()=>{state.day=!state.day;save();draw()}
const dialog=$('dialog'),content=by('content')
function modal(title,html){by('title').textContent=title;content.innerHTML=html;if(!dialog.open)dialog.showModal();dialog.scrollTop=0}
dialog.onclick=e=>{if(e.target===dialog&&e.clientX<dialog.getBoundingClientRect().left)dialog.close()}
function pick(id){
 let resume=active
 stop();state.id=id;save();draw();dialog.close()
 if(resume)start()
}
document.addEventListener('click',e=>{let b=e.target.closest('[data-pick]');if(b)pick(+b.dataset.pick)})
by('reset').onclick=()=>{
 stop()
 modal('Reset count?','<p>Clear all '+count(state.id)+' repetitions of '+esc(phrases[state.id][1])+'? Your other counts will stay saved.</p><div class="row"><button class="pill" id="cancel">Cancel</button><button class="primary" id="confirm">Reset to zero</button></div>')
 by('cancel').onclick=()=>dialog.close()
 by('confirm').onclick=()=>{state.counts[state.id]=0;save();draw();dialog.close()}
}
by('goal').onclick=()=>{
 stop()
 modal('Set a goal','<p>'+esc(phrases[state.id][1])+'</p><div class="row">'+[33,34,100,0].map(n=>'<button class="pill" data-goal="'+n+'">'+(n||'∞')+'</button>').join('')+'</div><form><label>Repetitions (0 for unlimited)<input id="amount" type="number" min="0" max="999999" required value="'+target(state.id)+'"></label><button class="primary">Save goal</button></form>')
 content.querySelectorAll('[data-goal]').forEach(b=>b.onclick=()=>by('amount').value=b.dataset.goal)
 $('form').onsubmit=e=>{e.preventDefault();state.goals[state.id]=+by('amount').value;save();draw();dialog.close()}
}
function list(history=false){
 stop()
 modal(history?'My counts':'Choose a dhikr',(history?'<p>'+Object.values(state.counts).reduce((a,b)=>a+b,0)+' total repetitions saved in this browser.</p>':'<input id="query" placeholder="Search in Arabic or English" aria-label="Search">')+'<button class="link" id="custom">＋ Add your own du’a</button><div id="results"></div>')
 by('custom').onclick=add
 function filter(){
 let rows=phrases.map(([ar,name,,aliases],i)=>({ar,name,aliases,i}))
 if(history)rows.sort((a,b)=>count(b.i)-count(a.i))
 by('results').innerHTML=rows.filter(x=>history?count(x.i):norm(x.ar+x.name+x.aliases).includes(norm(by('query').value))).map(({ar,name,i})=>'<button class="entry" data-pick="'+i+'"><span><b>'+esc(ar)+'</b>'+esc(name)+'</span><strong>'+count(i)+'</strong></button>').join('')||'<p>'+(history?'Your first count will appear here.':'No matches. Add this as a custom du’a.')+'</p>'
 }
 if(!history)by('query').oninput=filter
 filter()
}
by('browse').onclick=by('choice').onclick=()=>list()
by('history').onclick=()=>list(true)
function add(){
 stop()
 modal('Add a du’a','<form><label>Phrase in Arabic or your language<textarea style="display:block;width:100%;padding:12px;border-radius:12px;font:inherit;margin-top:8px" id="phrase" dir="auto" maxlength="600" required rows="3"></textarea></label><label>Transliteration or alternate wording (optional)<input id="alias" dir="auto" maxlength="600"></label><p>Use the wording your browser hears. For best results, include Arabic for Arabic speech. You can change the recognition language in settings.</p><button class="primary">Add and select</button></form>')
 $('form').onsubmit=e=>{
 e.preventDefault()
 let t=by('phrase').value.trim(),alt=by('alias').value.trim()
 if(!norm(t))return by('phrase').focus()
 let old=dictionary(phrases,null,false).find(x=>x.w===norm(t))
 if(old&&!alt)return pick(old.id)
 let item=/[ء-ي]/.test(t)?[t,alt||'My du’a '+(state.custom.length+1),'',t]:[alt,t,'',t]
 state.custom.push(item);phrases.push(item);state.auto=false;pick(phrases.length-1)
 }
}
by('add').onclick=add
by('settings').onclick=by('mode').onclick=()=>{
 let resume=active;stop()
 modal('Voice settings','<form><label>Count<select id="auto"><option value="1">Auto-detect all saved phrases</option><option value="0">Selected phrase only</option></select></label><label>Recognition language<select id="lang">'+Object.entries({'ar-SA':'Arabic · Saudi Arabia','ar-EG':'Arabic · Egypt','ar-AE':'Arabic · UAE','en-US':'English · US','en-GB':'English · UK','bn-BD':'Bangla','ur-PK':'Urdu','hi-IN':'Hindi','id-ID':'Indonesian','tr-TR':'Turkish','ms-MY':'Malay'}).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select></label><label><input style="width:auto" type="checkbox" id="flex"> Allow small pronunciation differences</label><button class="link" type="button" id="train">Teach a pronunciation →</button><p>The number previews live speech. A flash confirms saved repetitions. A longer phrase may replace a shorter match. Use +1 by tapping the circle or − to correct mistakes.</p><small>Your browser may send audio to its speech service. This app stores counts and custom phrases locally. It does not save audio.</small><button style="margin-top:18px" class="primary">Save settings</button></form>')
 by('train').onclick=train
 by('auto').value=+state.auto;by('lang').value=state.lang;by('flex').checked=state.flex
 $('form').onsubmit=e=>{e.preventDefault();state.auto=!!+by('auto').value;state.lang=by('lang').value;state.flex=by('flex').checked;save();draw();dialog.close();if(resume)start()}
}
function statusText(s){by('heard').textContent=s}
function stop(msg=''){
 active=false;cycle++;clearTimeout(retry);preview=null
 if(rec){try{rec.abort()}catch{}rec=null}
 lock?.release().catch(()=>{});lock=null;statusText(msg);draw()
}
async function awake(){
 try{let token=await navigator.wakeLock.request('screen');if(active)lock=token;else token.release()}catch{}
}
function start(){
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition
 if(!Speech||!isSecureContext)return stop('Voice needs a supported browser. Open the HTTPS site in Chrome or Safari, or tap to count.')
 active=true;failures=0;awake();draw();statusText('Starting microphone…')
 function run(){
 if(!active)return
 const gen=++cycle,session=new Transcript(dictionary(phrases,state.auto?null:state.id,state.flex,state.learned))
 let previous={},last='',r
 try{r=rec=new Speech()}catch{return stop('Speech recognition unavailable. Tap to count.')}
 r.lang=state.lang;r.continuous=true;r.interimResults=true
 r.onstart=()=>{if(gen===cycle)statusText('Listening…')}
 r.onresult=e=>{
 if(gen!==cycle)return
 failures=0
 const {live,saved,full,fixed}=session.update(e)
 lastHeard=full.trim().slice(-600)
 const next=tally(saved),temp=tally(live)
 let gains=[]
 for(let key of new Set([...Object.keys(previous),...Object.keys(next)])){
 let d=(next[key]||0)-(previous[key]||0)
 if(d)state.counts[key]=Math.max(0,count(key)+d)
 if(d>0)gains.push([+key,d])
 }
 if(fixed!==last){
 if(saved.length&&gains.length)state.id=saved.at(-1).id
 previous=next;last=fixed;save()
 }
 let id=live.at(-1)?.id
 preview=full!==fixed&&id!=null?{id,diff:(temp[id]||0)-(next[id]||0)}:null
 draw()
 if(gains.length===1)feedback(...gains[0])
 if(gains.length>1){flash(gains.map(([i,n])=>phrases[i][1]+' +'+n).join(' · '));pulse()}
 statusText((full===fixed?'Heard · ':'Listening · ')+full.trim().slice(-95))
 }
 r.onerror=e=>{
 if(gen!==cycle)return
 if(e.error==='no-speech')return
 if(e.error==='network'&&++failures<3){statusText('Reconnecting…');return}
 stop(({'not-allowed':'Allow microphone access in your browser and try again.','service-not-allowed':'Speech service blocked. Open the site directly in Chrome or Safari.','audio-capture':'No microphone available. Check your input device.','network':'Speech service unavailable. Check your connection and retry.','language-not-supported':'Choose another recognition language in settings.'})[e.error]||'Listening stopped. Tap to restart.')
 }
 r.onend=()=>{
 if(gen!==cycle)return
 cycle++;rec=null;preview=null;draw()
 if(!active)statusText('');else {statusText('Restarting microphone…');retry=setTimeout(run,180)}
 }
 try{r.start()}catch{stop('Could not start the microphone. Check browser permissions.')}
 }
 run()
}
by('listen').onclick=()=>{
 if(!active)return start()
 if(!rec)return stop()
 active=false;draw();statusText('Finishing…')
 const gen=cycle
 try{rec.stop()}catch{return stop()}
 lock?.release().catch(()=>{});lock=null
 setTimeout(()=>{if(gen===cycle)stop('Stopped. Check your last count.')},3000)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)stop('Paused while the page was hidden. Tap to resume.')})
draw()

function train(){
 modal('Teach a pronunciation','<form><label>Which phrase did you say?<select id="trainId">'+phrases.map(([a,n],i)=>'<option value="'+i+'">'+esc(n)+'</option>').join('')+'</select></label><p>Say the phrase once. Check what your browser heard and keep just one repetition. Save only a consistent mishearing, as it will count in future sessions.</p><button type="button" class="pill" id="sample">'+icon('mic')+' Listen once</button><label>What the browser heard<input id="variant" dir="auto" maxlength="600" required value="'+esc(lastHeard)+'"></label><p id="notice" role="status"></p><button class="primary">Save pronunciation</button></form><div id="learned"></div>')
 const select=by('trainId'),field=by('variant'),note=by('notice'),btn=by('sample')
 select.value=state.id
 function show(){
 const entries=state.learned[select.value]||[]
 by('learned').innerHTML=entries.map((x,i)=>'<button class="entry" data-remove="'+i+'"><span>'+esc(x)+'</span> Remove</button>').join('')
 by('learned').querySelectorAll('button').forEach(b=>b.onclick=()=>{entries.splice(+b.dataset.remove,1);save();show()})
 }
 show();select.onchange=show
 let sample
 function cancel(){if(sample){sample.onend=sample.onerror=sample.onresult=null;sample.abort();sample=null}}
 dialog.addEventListener('close',cancel,{once:true})
 btn.onclick=()=>{
 cancel()
 try{
 sample=new (window.SpeechRecognition||window.webkitSpeechRecognition)()
 sample.lang=state.lang
 sample.onresult=e=>{field.value=e.results[0][0].transcript;note.textContent='Check the text before saving.'}
 sample.onerror=()=>note.textContent='Could not hear a phrase. Try again or enter the text.'
 sample.onend=()=>{btn.disabled=false;btn.innerHTML=icon('mic')+' Listen once';if(note.textContent==='Listening…')note.textContent='Try again.'}
 sample.start();btn.disabled=true;note.textContent='Listening…'
 }catch{note.textContent='Speech unavailable. Enter the text manually.'}
 }
 $('form').onsubmit=e=>{
 e.preventDefault()
 let v=field.value.trim(),w=norm(v)
 if(w.length<3){note.textContent='Use at least three letters.';return}
 let old=dictionary(phrases,null,false,state.learned).find(x=>x.w===w)
 if(old){note.textContent='Already recognized as '+phrases[old.id][1];return}
 ;(state.learned[select.value]??=[]).push(v)
 state.id=+select.value;cancel();save();dialog.close();draw();flash('Pronunciation saved')
 }
}
