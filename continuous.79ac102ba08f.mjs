const one = s => document.querySelector(s);
const shell = one('#continuous');
const pages = one('#pages');
const outline = one('#outline');
const toggle = one('#outline-button');
const small = matchMedia('(max-width:960px)');
const items = [...pages.querySelectorAll('article')];
const anchors = [...outline.querySelectorAll('[data-jump]')];
const byId = new Map(items.map((el,i) => [el.dataset.section,i]));
const pt = document.documentElement.lang.startsWith('pt');
const key = pt ? 'dnd:' : 'dnd-en:';
const read = k => {try{return localStorage.getItem(key+k)}catch{return null}};
const store = (k,value) => {try{localStorage.setItem(key+k,value)}catch{}};
const route = i => '#ler/' + items[i].dataset.section;
const index = () => byId.get(location.hash.split('/')[1]);
const normal = e => e.button===0 && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey;
const topOf = el => el.getBoundingClientRect().top - pages.getBoundingClientRect().top;
const goTo = (el,delta=0) => {pages.scrollTop+=topOf(el)+delta};
const title = document.title;
const previous = one('#resume');
const bg = [...document.querySelectorAll('body > :is(header, main, footer, .skip)')];
let current=-1, trigger=null, frame=0, saving;
const search = one('#find');
const fold = str => str.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
let contents;
const names = anchors.map(a=>a.textContent);

function currentInView() {
  const link=anchors[current];
  if (!link || search.value) return;
  const y=link.getBoundingClientRect().top-outline.getBoundingClientRect().top;
  if(y<10 || y+link.offsetHeight>outline.clientHeight)
    outline.scrollTop+=y-outline.clientHeight*.35;
}
function setMenu(open) {
  open = Boolean(open && small.matches);
  shell.classList.toggle('outlined',open);
  toggle.setAttribute('aria-expanded',String(open));
  pages.inert=open;
  if(open) {
    currentInView();
    outline.querySelector('.dismiss').focus({preventScroll:true});
  }
}
function resumeLink() {
  const saved=items.find(el=>el.dataset.file===read('last'));
  if(!saved)return;
  previous.hidden=false;
  previous.href=route(items.indexOf(saved));
  previous.dataset.open=saved.dataset.section;
  one('#read').hidden=true;
}
function activate(i) {
  if(i===current)return;
  if(current!==-1)anchors[current].removeAttribute('aria-current');
  current=i;
  anchors[i].setAttribute('aria-current','location');
  one('.reader-lang').hash=route(i);
  document.title=names[i]+' · '+title;
  if(location.hash!==route(i))history.replaceState(history.state,'',route(i));
  if(!small.matches)currentInView();
  store('last',items[i].dataset.file);
}
function update(){
  if(shell.hidden)return;
  const atEnd=pages.scrollTop+pages.clientHeight>=pages.scrollHeight-2;
  let i = items.findLastIndex(el=>topOf(el)<=12);
  if(atEnd)i=items.length-1;
  activate(Math.max(0,i));
  const ratio=pages.scrollTop/Math.max(1,pages.scrollHeight-pages.clientHeight);
  one('.reading-track div').style.transform='scaleX('+ratio+')';
}
function mark() {
  if(current<0)return null;
  const article=items[current];
  const children=[...article.children];
  const n=children.findLastIndex(el=>topOf(el)<=0);
  const el=n<0?article:children[n];
  return {id:article.dataset.section,n,fraction:-topOf(el)/Math.max(el.offsetHeight,1)};
}
function save(){
  if(shell.hidden || current<0)return;
  store('continuous',JSON.stringify(mark()));
}
function restore(i,place){
  const article=items[i];
  if(place && place.id===article.dataset.section && Number.isFinite(place.fraction)){
    const el=article.children[place.n]||article;
    goTo(el,place.fraction*el.offsetHeight);
  } else goTo(article);
  update();
}
function visit(i, place) {
  setMenu(false);
  restore(i,place);
  if(place)pages.focus({preventScroll:true});
  else items[i].querySelector('h1').focus({preventScroll:true});
}
function openBook(i, resume=false) {
  if(!Number.isInteger(i))return;
  shell.hidden=false;
  document.body.classList.add('in-book');
  bg.forEach(el=>el.inert=true);
  let place;
  if(resume)try{place=JSON.parse(read('continuous'))}catch{}
  visit(i,place);
}
function leave(){
  if(shell.hidden)return;
  save();
  clearTimeout(saving);
  setMenu(false);
  anchors[current]?.removeAttribute('aria-current');
  current=-1;
  shell.hidden=true;
  document.body.classList.remove('in-book');
  bg.forEach(el=>el.inert=false);
  document.title=title;
  resumeLink();
  (trigger?.hidden || !trigger?previous:trigger).focus({preventScroll:true});
}
function exit(){
  if(history.state?.fromBookSite)history.back();
  else {
    history.replaceState(null,'','#livro');
    leave();
    window.scrollTo({top:0,behavior:'instant'});
  }
}
function sync(){
  const i=index();
  if(location.hash.startsWith('#ler/') && Number.isInteger(i)){
    if(shell.hidden || current!==i)openBook(i,true);
  }else leave();
}
window.addEventListener('popstate',sync);
window.addEventListener('hashchange',sync);
window.addEventListener('pageshow',()=>{resumeLink();sync()});
window.addEventListener('pagehide',save);
pages.addEventListener('scroll',()=>{
  if(frame || shell.hidden)return;
  frame=requestAnimationFrame(()=>{frame=0;update();clearTimeout(saving);saving=setTimeout(save,150)});
},{passive:true});

document.addEventListener('click',e=>{
  if(!normal(e))return;
  const offer=e.target.closest('a[data-offer]');
  if(offer && one('.print-dialog')){
    e.preventDefault();
    const dialog=one('.print-dialog');
    dialog.addEventListener('close',()=>offer.focus({preventScroll:true}),{once:true});
    dialog.showModal();
    return;
  }
  const jump=e.target.closest('[data-jump]');
  if(jump){
    e.preventDefault();
    visit(byId.get(jump.dataset.jump));
    return;
  }
  const link=e.target.closest('[data-open]');
  if(!link || !byId.has(link.dataset.open))return;
  e.preventDefault();
  trigger=link;
  const i=byId.get(link.dataset.open);
  history.pushState({fromBookSite:true},'',route(i));
  openBook(i,link===previous);
});
one('.reader-back').addEventListener('click',e=>{if(normal(e)){e.preventDefault();exit()}});
toggle.addEventListener('click',()=>setMenu(!shell.classList.contains('outlined')));
small.addEventListener('change',()=>setMenu(false));
for(const el of shell.querySelectorAll('.shade,.dismiss')){
  el.addEventListener('click',()=>{setMenu(false);toggle.focus()});
}
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||shell.hidden||one('dialog[open]'))return;
  if(shell.classList.contains('outlined')){setMenu(false);toggle.focus()}
  else if(!e.target.matches('input'))exit();
});

search.addEventListener('input',()=>{
  contents ||= items.map(el=>fold(el.textContent));
  const query=fold(search.value.trim());
  let count=0;
  anchors.forEach((a,i)=>{
    const offset=contents[i].indexOf(query);
    a.parentElement.hidden=offset<0;
    if(offset<0)return;
    count++;
    a.textContent=names[i];
    if(query){
      const snippet=document.createElement('small');
      snippet.textContent=(offset>35?'…':'')+items[i].textContent.slice(Math.max(0,offset-35),offset+80)+'…';
      a.append(snippet);
    }
  });
  one('#find-status').textContent=query?(pt?'Seções encontradas · ':'Sections found · ')+count:'';
  outline.scrollTop=0;
});
search.addEventListener('keydown',e=>{
  if(e.key==='Enter')anchors.find(a=>!a.parentElement.hidden)?.click();
});
const filePanel=one('#formats');
filePanel.addEventListener('click',e=>{
  if(normal(e)&&e.target.closest('[data-download]'))filePanel.close();
},true);
one('dialog.file-gate').addEventListener('close',()=>{
  if(!shell.hidden)one('#get-file').focus({preventScroll:true});
});
for(const [button,id] of [['#get-coffee','#coffee'],['#get-file','#formats'],['#type-button','#preferences']]){
  const dialog=one(id);
  if(!dialog)continue;
  one(button).addEventListener('click',()=>{
    setMenu(false);
    dialog.showModal();
  });
  dialog.addEventListener('click',e=>{
    if(e.target===dialog||e.target.closest('.dismiss'))dialog.close();
  });
}

let size=Number(read('size')) || (small.matches?19:20);
let dark=read('theme')?read('theme')==='dark':matchMedia('(prefers-color-scheme:dark)').matches;
function preferences(){
  const place=mark();
  size=Math.min(28,Math.max(size,16));
  shell.style.setProperty('--measure',size+'px');
  shell.classList.toggle('night',dark);
  one('#size').textContent=size+' px';
  one('#night').setAttribute('aria-pressed',String(dark));
  one('#reduce').disabled=size===16;
  one('#increase').disabled=size===28;
  if(place)restore(current,place);
}
for(const [name,step] of [['#reduce',-1],['#increase',1]]){
  one(name).addEventListener('click',()=>{size+=step;preferences();store('size',String(size))});
}
one('#night').addEventListener('click',()=>{dark=!dark;preferences();store('theme',dark?'dark':'light')});
const zoom=one('#figure-dialog');
const zoomed=one('#zoomed-image');
let factor=1;
function scale(){zoomed.style.width=(factor*100)+'%'}
pages.addEventListener('click',e=>{
  const button=e.target.closest('.figure-open');
  if(!button)return;
  const img=button.querySelector('img');
  zoomed.src=img.src;
  zoomed.alt=img.alt;
  one('#diagram-description').textContent=img.alt;
  factor=1;
  scale();
  zoom.showModal();
});
one('#close-figure').addEventListener('click',()=>zoom.close());
one('#zoom-in').addEventListener('click',()=>{factor=Math.min(4,factor+.5);scale()});
one('#zoom-out').addEventListener('click',()=>{factor=Math.max(.5,factor-.5);scale()});
preferences();
resumeLink();
if(document.readyState==='complete')sync();
else window.addEventListener('load',sync,{once:true});
