{
const get=k=>{try{return localStorage.getItem('homenet:'+k)}catch{return null}},put=(k,v)=>{try{localStorage.setItem('homenet:'+k,v)}catch{}};
window.store={get,put};
// Step pages: add a tick box to each step and keep the progress bar current.
const steps=[...document.querySelectorAll('.steps>li')];
const show=()=>{for(const g of document.querySelectorAll('.guide')){const l=[...g.querySelectorAll('.steps>li')],d=l.filter(s=>s.classList.contains('done')).length,t=g.querySelector('.toc');if(!l.length)continue;t.querySelector('.bar i').style.width=100*d/l.length+'%';t.querySelector('.n').textContent=d+'/'+l.length;t.querySelector('p').textContent=d===l.length?'All steps done':'steps done'}};
for(const s of steps){
  const l=document.createElement('label'),c=document.createElement('input');
  c.type='checkbox';c.id='t-'+s.id;c.setAttribute('aria-label','Done: '+s.querySelector('h3').textContent);c.checked=get(s.id)==='1';
  s.classList.toggle('done',c.checked);
  c.onchange=()=>{put(s.id,c.checked?'1':'0');s.classList.toggle('done',c.checked);show()};
  l.append(c);s.prepend(l);
}
if(steps.length)show();
}
