const phrases=[
['سُبْحَانَ اللَّهِ','SubhanAllah','Glory be to Allah','سبحان الله|subhanallah|subhanalla|سبحان اللاه|سبحان اللهه'],
['الْحَمْدُ لِلَّهِ','Alhamdulillah','All praise is due to Allah','الحمد لله|الحمد الله|الحمدلله|alhamdulillah|alhamdullilah|hamdulillah|alhamdulilla'],
['اللَّهُ أَكْبَرُ','Allahu Akbar','Allah is the Greatest','الله اكبر|الله واكبر|allahuakbar|allahakbar|allahuakber'],
['أَسْتَغْفِرُ اللَّهَ','Astaghfirullah','I seek forgiveness from Allah','استغفر الله|استغفرالله|astaghfirullah|astagfirullah|astagfurullah'],
['لَا إِلَٰهَ إِلَّا اللَّهُ','La ilaha illallah','There is no deity worthy of worship except Allah','لا اله الا الله|لا الاه الا الله|lailahaillallah|lailahailallah'],
['سُبْحَانَ اللَّهِ وَبِحَمْدِهِ','SubhanAllahi wa bihamdihi','Glory and praise be to Allah','سبحان الله وبحمده|subhanallahiwabihamdihi|subhanallahwabihamdih'],
['سُبْحَانَ اللَّهِ الْعَظِيمِ','SubhanAllahil Azeem','Glory be to Allah, the Magnificent','سبحان الله العظيم|subhanallahilazim|subhanallahilazeem|subhanallahiladheem'],
['لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ','La hawla wa la quwwata illa billah','There is no power or strength except through Allah','لا حول ولا قوة الا بالله|lahawlawalaquwwataillabillah|lahawlawalaquwataillabillah'],
['حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ','HasbunAllahu wa ni’mal wakeel','Allah is sufficient for us and the best disposer of affairs','حسبنا الله ونعم الوكيل|hasbunallahuwanimalwakeel|hasbunallahwanimalwakil'],
['رَبِّ اغْفِرْ لِي','Rabbighfir li','My Lord, forgive me','ربي اغفر لي|رب اغفر لي|rabbighfirli|rabbigfirli'],
['اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ','Allahumma salli ala Muhammad','O Allah, send blessings upon Muhammad','اللهم صل على محمد|اللهم صلي على محمد|allahummasallialamuhammad'],
['أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ','Astaghfirullaha wa atubu ilayh','I seek forgiveness from Allah and repent to Him','استغفر الله واتوب اليه|astaghfirullahawaatubuilayh|astaghfirullahwaatubuilaih'],
['لَا إِلَٰهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ','La ilaha illa anta subhanaka inni kuntu minaz-zalimin','There is no deity except You. Glory be to You. I was among the wrongdoers.','لا اله الا انت سبحانك اني كنت من الظالمين|lailahaillaantasubhanakainnikuntuminazzalimin'],
['رَبِّ زِدْنِي عِلْمًا','Rabbi zidni ilma','My Lord, increase me in knowledge','رب زدني علما|ربي زدني علما|rabbizidniilma'],
['اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي','Allahumma innaka afuwwun tuhibbul afwa fa’fu anni','O Allah, You are Pardoning and love to pardon, so pardon me','اللهم انك عفو تحب العفو فاعف عني|allahummainnakaafuwwuntuhibbulafwafafuanni']
]
function norm(t){
 return t.toLowerCase().normalize('NFKD').replace(/[\p{M}ـ]/gu,'').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[^\p{L}\p{N}]/gu,'')
}
function dictionary(items,focus,flex,learned={}){
 let words=[]
 items.forEach(([ar,name,,aliases],id)=>{
  if(focus!=null && id!==focus)return
  for(let w of new Set([ar,name,...aliases.split('|'),...(learned[id]||[])].map(norm).filter(Boolean))){
   words.push({id,w,k:flex?Math.min(4,Math.floor((w.length+2)/10)):0})
  }
 })
 return words.sort((a,b)=>b.w.length-a.w.length)
}
// Bounded edit distance on a prefix. Prefer equal-length substitutions to clipping a word.
function near(t,w,k){
 if(t.length<w.length-k)return
 let n=Math.min(w.length+k,t.length)
 if(n<w.length-k)return
 let a=Array.from({length:n+1},(_,i)=>i)
 for(let i=1;i<=w.length;i++){
  let b=[i],min=i
  for(let j=1;j<=n;j++)min=Math.min(min,b[j]=Math.min(a[j]+1,b[j-1]+1,a[j-1]+(w[i-1]!==t[j-1])))
  if(min>k)return
  a=b
 }
 let best
 for(let j=w.length-k;j<=n;j++)if(a[j]<=k&&(!best||a[j]<best.errors||a[j]===best.errors&&Math.abs(j-w.length)<Math.abs(best.len-w.length)))best={len:j,errors:a[j]}
 return best
}
function scan(raw,dict){
 let t=norm(raw),matches=[],bounds=new Set([0])
 if(dict.some(x=>x.w.length<6)){
  let pos=0
  for(let token of raw.split(/[^\p{L}\p{M}\p{N}]+/u)){
   pos+=norm(token).length
   bounds.add(pos)
  }
 }
 for(let i=0;i<t.length;){
  let hit
  for(let {w,id,k} of dict){
   if(hit&&w.length+k<=hit.score)continue
   if(t[i]!==w[0])continue
   let m=t.startsWith(w,i)?{len:w.length,errors:0}:k&&t[i]===w[0]&&t[i+1]===w[1]?near(t.slice(i,i+w.length+k),w,k):null
   if(!m)continue
   let end=i+m.len
   if(m.errors && end<t.length && dict.some(x=>t.startsWith(x.w,i+1)))continue
   if(w.length<6 && (!bounds.has(i)||!bounds.has(end))){
    let j=end
    while(!bounds.has(j)&&t.startsWith(w,j))j+=w.length
    if(!bounds.has(j)||(!bounds.has(i)&&matches.at(-1)?.end!==i))continue
   }
   let score=m.len-2*m.errors
   if(!hit||score>hit.score)hit={id,end,score,errors:m.errors}
  }
  if(hit){matches.push(hit);i=hit.end}else i++
 }
 return matches
}
// Browser result positions are authoritative within one recognition run.
class Transcript{
 constructor(dict){this.dict=dict;this.slots=[]}
 update(event){
  this.slots.length=event.results.length
  for(let i=event.resultIndex||0;i<event.results.length;i++){
   let r=event.results[i]
   this.slots[i]={text:r[0].transcript,final:r.isFinal}
  }
  let full=this.slots.map(x=>x.text).join(' '),fixed=this.slots.filter(x=>x.final).map(x=>x.text).join(' ')
  if(this.last!==fixed){this.last=fixed;this.saved=scan(fixed,this.dict)}
  return {full,fixed,live:full===fixed?this.saved:scan(full,this.dict),saved:this.saved}
 }
}
