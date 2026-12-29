{
const get=k=>{try{return localStorage.getItem('homenet:'+k)}catch{return null}},put=(k,v)=>{try{localStorage.setItem('homenet:'+k,v)}catch{}};
window.store={get,put};
// Step pages: add a tick box to each step and keep the progress bar current.
const steps=[...document.querySelectorAll('.steps>li')],bar=document.querySelector('#prog i'),txt=document.querySelector('#progt');
const show=()=>{const d=steps.filter(s=>s.classList.contains('done')).length;if(bar)bar.style.width=100*d/steps.length+'%';const n=document.querySelector('#progn');if(n)n.textContent=d+'/'+steps.length;if(txt)txt.textContent=d===steps.length?'All steps done':'steps done'};
for(const s of steps){
  const l=document.createElement('label'),c=document.createElement('input');
  c.type='checkbox';c.id='t-'+s.id;c.setAttribute('aria-label','Done: '+s.querySelector('h3').textContent);c.checked=get(s.id)==='1';
  s.classList.toggle('done',c.checked);
  c.onchange=()=>{put(s.id,c.checked?'1':'0');s.classList.toggle('done',c.checked);show()};
  l.append(c);s.prepend(l);
}
if(steps.length)show();
}
