const API='https://www.themealdb.com/api/json/v1/1/';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let meals=[],limit=12,favOnly=false,charts={},favs=[];
try{favs=JSON.parse(localStorage.getItem('favs'))||[]}catch(e){}

const ings=m=>Array.from({length:20},(_,i)=>({n:(m['strIngredient'+(i+1)]||'').trim(),q:(m['strMeasure'+(i+1)]||'').trim()})).filter(x=>x.n);
const tally=list=>Object.entries(list.reduce((a,k)=>(k&&(a[k]=(a[k]||0)+1),a),{})).sort((a,b)=>b[1]-a[1]);

async function get(letter){
  for(let t=0;t<3;t++){
    try{
      const r=await fetch(API+'search.php?f='+letter,{signal:AbortSignal.timeout(10000)});
      if(r.ok)return (await r.json()).meals||[];
    }catch(e){}
    await new Promise(done=>setTimeout(done,1500*(t+1)));
  }
  return null;
}
function show(list,message){
  meals=list.map(m=>({...m,list:ings(m)}));
  fill('area','All cuisines','strArea');fill('cat','All categories','strCategory');
  $('status').textContent=message;
  spotlight();render();
}
async function load(){
  $('refresh').disabled=true;
  const abc='abcdefghijklmnopqrstuvwxyz';
  let got=[],failed=0;
  for(let i=0;i<26;i+=3){
    const res=await Promise.all([...abc.slice(i,i+3)].map(get));
    res.forEach(r=>r?got.push(...r):failed++);
    $('status').textContent=`Loading recipes… ${Math.min(i+3,26)} of 26 letters`;
    if(!got.length&&failed>=3)break;
    if(got.length&&i%9===0)show(got,$('status').textContent);
  }
  $('refresh').disabled=false;
  if(got.length){
    show(got,'Updated at '+new Date().toLocaleTimeString()+(failed?'. Some recipes did not load; press Refresh data.':''));
    try{localStorage.setItem('meals',JSON.stringify(got))}catch(e){}
    return;
  }
  let saved=null;
  try{saved=JSON.parse(localStorage.getItem('meals'))}catch(e){}
  if(saved?.length)show(saved,'Could not reach TheMealDB. Showing recipes saved from your last visit.');
  else $('status').textContent='Could not reach TheMealDB. Open this file in Chrome (not a preview), check your internet, then press Refresh data.';
}
function fill(id,label,key){
  const old=$(id).value;
  $(id).innerHTML=`<option value="">${label}</option>`+[...new Set(meals.map(m=>m[key]).filter(Boolean))].sort().map(v=>`<option>${esc(v)}</option>`).join('');
  $(id).value=old;
}
const random=a=>a[Math.floor(Math.random()*a.length)];
function spotlight(){
  const m=random(meals),s=$('spot');
  s.src=m.strMealThumb;s.alt=m.strMeal;s.hidden=false;s.onclick=()=>openMeal(m.idMeal);
}
function filtered(){
  const q=$('q').value.toLowerCase(),i=$('ing').value.toLowerCase(),a=$('area').value,c=$('cat').value,s=$('sort').value;
  return meals.filter(m=>m.strMeal.toLowerCase().includes(q)&&(!a||m.strArea===a)&&(!c||m.strCategory===c)
      &&(!i||m.list.some(x=>x.n.toLowerCase().includes(i)))&&(!favOnly||favs.includes(m.idMeal)))
    .sort((x,y)=>s==='few'?x.list.length-y.list.length:(s==='za'?-1:1)*x.strMeal.localeCompare(y.strMeal));
}
function draw(id,type,data,pick){
  if(!window.Chart)return;
  charts[id]?.destroy();
  charts[id]=new Chart($(id),{type,
    data:{labels:data.map(d=>d[0]),datasets:[{label:'Dishes',data:data.map(d=>d[1]),borderRadius:8,
      backgroundColor:['#e8335a','#ffb000','#0fa58a','#7b3fb5','#2d8cff','#ff7a45','#d946a8','#65a30d']}]},
    options:{maintainAspectRatio:false,indexAxis:id==='c3'?'y':'x',
      plugins:{legend:{display:type==='doughnut',position:'bottom'}},
      onClick:(e,els)=>{if(els[0]){$(pick).value=data[els[0].index][0];limit=12;render()}}}});
}
function render(){
  const f=filtered(),areas=tally(f.map(m=>m.strArea)),cats=tally(f.map(m=>m.strCategory)),top=tally(f.flatMap(m=>m.list.map(x=>x.n.toLowerCase())));
  $('stats').innerHTML=[[f.length,'dishes'],[areas.length,'cuisines'],[cats.length,'categories'],[favs.length,'favourites']]
    .map(([n,t])=>`<div class="stat"><b>${n}</b>${t}</div>`).join('');
  draw('c1','bar',areas.slice(0,8),'area');
  draw('c2','doughnut',cats.slice(0,8),'cat');
  draw('c3','bar',top.slice(0,8),'ing');
  $('count').textContent=f.length?`Showing ${Math.min(limit,f.length)} of ${f.length} dishes`:'No dishes match. Try clearing the filters.';
  $('grid').innerHTML=f.slice(0,limit).map(m=>`<article class="meal">
    <img src="${esc(m.strMealThumb)}" alt="${esc(m.strMeal)}" loading="lazy" tabindex="0" data-open="${esc(m.idMeal)}">
    <button class="fav" data-fav="${esc(m.idMeal)}" aria-label="Toggle favourite">${favs.includes(m.idMeal)?'❤️':'🤍'}</button>
    <h3>${esc(m.strMeal)}</h3><p>${esc(m.strArea)}, ${esc(m.strCategory)}</p></article>`).join('');
  $('more').hidden=limit>=f.length;
}
function openMeal(id){
  const m=meals.find(x=>x.idMeal===id),d=$('box');
  const link=(u,t)=>/^https?:/.test(u||'')?`<a href="${esc(u)}" target="_blank" rel="noopener">${t}</a>`:'';
  d.innerHTML=`<img src="${esc(m.strMealThumb)}" alt=""><h2>${esc(m.strMeal)}</h2>
    <ul>${m.list.map(x=>`<li>${esc(x.q)} ${esc(x.n)}</li>`).join('')}</ul>
    <p>${esc(m.strInstructions).replace(/\n/g,'<br>')}</p>${link(m.strYoutube,'Watch video')}${link(m.strSource,'Original recipe')}
    <form method="dialog"><button class="go">Close</button></form>`;
  d.showModal();
}
['q','area','cat','ing','sort'].forEach(id=>$(id).addEventListener('input',()=>{limit=12;render()}));
$('grid').onclick=e=>{
  const {open,fav}=e.target.dataset;
  if(open)openMeal(open);
  if(fav){favs=favs.includes(fav)?favs.filter(x=>x!==fav):[...favs,fav];try{localStorage.setItem('favs',JSON.stringify(favs))}catch(e){}render()}
};
$('grid').onkeydown=e=>{if(e.key==='Enter'&&e.target.dataset.open)openMeal(e.target.dataset.open)};
$('favs').onclick=()=>{favOnly=!favOnly;$('favs').setAttribute('aria-pressed',favOnly);$('favs').classList.toggle('go',favOnly);limit=12;render()};
$('reset').onclick=()=>{['q','area','cat','ing'].forEach(id=>$(id).value='');favOnly=false;$('favs').setAttribute('aria-pressed',false);$('favs').classList.remove('go');limit=12;render()};
$('more').onclick=()=>{limit+=12;render()};
$('surprise').onclick=()=>{if(meals.length){const m=random(meals);spotlight();openMeal(m.idMeal)}};
$('refresh').onclick=load;
load();
