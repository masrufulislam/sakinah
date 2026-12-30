// A seeded skyline keeps the same composition on each visit.
{
let seed=18,rand=()=> (seed=seed*16807%2147483647)/2147483647
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
document.querySelector('#logo').innerHTML=repeat(8,i=>'<path transform="rotate('+i*45+')" d="M0 -20 Q-12 -8 0 1 Q12 -8 0 -20Z"/>')
function ridge(y,h,color){
 let a=0,d='M0 340'
 for(let x=0;x<=1440;x+=3){
 a=a*.88+(rand()-.5)*8
 d+=' L'+x+' '+(y+h*(Math.sin(x/76)+Math.cos(x/34)*.34)+a+60*Math.sin(x/1440*Math.PI))
 }
 return '<path fill="var(--'+color+')" d="'+d+' V340Z"/>'
}
function tower(x,y,s){
return '<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M-9 300 L-6 56 -10 50 -10 47 -5 47 -5 31 -7 28 0 0 7 28 5 31 5 47 10 47 10 50 6 56 9 300Z"/><path fill="#ffdba5" d="M-3 36h2v9h-2zm4 0h2v9H1zM-1 67h2v7h-2z"/></g>'
}
function dome(x,y,s){
return '<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M-57 200V76H-50C-74 27 -8 28 0 1C8 28 74 27 50 76H57V200Z"/><path stroke="currentColor" d="M0 -11V9"/><circle cy="-6" r="3"/>'+repeat(9,i=>'<path fill="#ffd099" opacity="'+(.4+rand()*.6)+'" transform="translate('+(i*11-44)+' 86)" d="M-2 13V2Q0 -3 2 2V13Z"/>')+'</g>'
}
document.querySelector('.art').innerHTML='<svg class="stars">'+repeat(200,i=>'<circle fill="white" cx="'+rand()*100+'%" cy="'+rand()*76+'%" r="'+(rand()*1.12+.28)+'" opacity="'+(rand()*.7+.12)+'"/>')+
'<svg x="9%" y="17%" width="5%" height="9%" style="filter:drop-shadow(0 0 17px #ffe3b488)" viewBox="0 0 64 64"><path fill="#ffebcb" d="M44 4A28 28 0 1 0 59 40A25 25 0 0 1 44 4"/></svg></svg>'+
'<svg class="land" viewBox="0 0 1440 340" preserveAspectRatio="none">'+ridge(116,22,'ridge')+ridge(162,23,'near')+
'<g fill="var(--near)" color="var(--near)">'+tower(298,85,.64)+dome(245,135,.68)+tower(1105,117,.55)+'</g>'+
'<g fill="var(--front)" color="var(--front)">'+repeat(100,i=>'<rect x="'+i*15+'" y="'+(238-rand()*38)+'" width="18" height="140"/>')+
tower(48,59,.87)+dome(112,152,.86)+tower(194,104,.75)+tower(1180,53,.94)+tower(1380,8,1.12)+dome(1224,155,.7)+dome(1344,146,.86)+dome(1283,84,1.18)+
repeat(180,i=>'<rect x="'+rand()*1440+'" y="'+(222+rand()*61)+'" width="3" height="4" fill="#ffca94" opacity="'+rand()+'"/>')+
'</g>'+ridge(232,15,'front')+'<defs><linearGradient id="fade" x2="0" y2="1"><stop stop-color="var(--base)" stop-opacity="0"/><stop offset="1" stop-color="var(--base)"/></linearGradient></defs><rect y="203" width="1440" height="137" fill="url(#fade)"/></svg>'
}
