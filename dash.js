{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
/* tabs: #extra-detail and any link into a tab opens that tab */
const tab=(k,save)=>{for(const p of $$('[data-tab]'))p.hidden=p.dataset.tab!==k;for(const b of $$('[data-go]'))b.setAttribute('aria-selected',b.dataset.go===k),b.setAttribute('aria-pressed',b.dataset.go===k);if(save)history.replaceState(null,'','#'+k)};
const route=()=>{const h=decodeURIComponent(location.hash.slice(1)),t=h?document.getElementById(h):null,p=t?.closest('[data-tab]');if(h==='extra-detail'||h==='set-up')return tab(h);if(p){tab(p.dataset.tab);t.scrollIntoView()}else tab('set-up')};
for(const b of $$('[data-go]'))b.onclick=()=>tab(b.dataset.go,1);$('#more').onclick=e=>{e.preventDefault();tab('extra-detail',1);scrollTo(0,0)};addEventListener('hashchange',route);route();

/* ---- mock-up, with sample readings ---- */
const POS={"ground": {"living": [33.7, 60.1], "strip": [47.1, 56.9], "kitchen": [61.2, 19.5], "hall": [51, 70.9], "lock": [47.8, 74.1], "roomba": [40.3, 44.3], "temp": [77.1, 27.4]}, "upstairs": {"bed1": [35.2, 61.4], "bed2": [73.5, 25], "office3": [60.4, 10.9], "office4": [47.4, 74.7], "landing": [65.5, 40.6]}};
const I={bulb:'<path d="M9 18h6M10 21h4M8.5 14.5a6 6 0 1 1 7 0c-.6.6-1 1.300-1 2h-5c0-.7-.4-1.400-1-2z"/>',strip:'<path d="M4 8c5-5 11 5 16 0M4 16c5-5 11 5 16 0"/><path d="M8 11.500v1M12 11.500v1M16 11.500v1"/>',lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',open:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.500-2"/>',vac:'<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="9" r="2"/><path d="M5 15h14"/>',plug:'<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4"/>',car:'<path d="M4 16v-4l2-5h12l2 5v4zM4 12h16"/><circle cx="8" cy="17" r="1.500"/><circle cx="16" cy="17" r="1.500"/>',tv:'<rect x="3" y="5" width="18" height="12" rx="1.500"/><path d="M8 21h8"/>',spk:'<rect x="7" y="3" width="10" height="18" rx="3"/><circle cx="12" cy="14" r="3"/><path d="M12 7v.01"/>',play:'<path d="M8 5l11 7-11 7z"/>',pause:'<path d="M8 5v14M16 5v14"/>',next:'<path d="M6 5l9 7-9 7zM18 5v14"/>'};
const ic=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
const L={ground:{living:'Living room',strip:'TV strip light',kitchen:'Kitchen',hall:'Hall'},upstairs:{landing:'Landing',bed1:'Bedroom one',bed2:'Bedroom two',office3:'Office one',office4:'Office two'}};
const st={view:'home',floor:'ground',on:{living:1,strip:1,kitchen:1,hall:0,landing:1,bed1:1,bed2:0,office3:0,office4:1},lock:1,ask:0,vac:0,plug:1,cl:{ev5:0,byd:0},play:{sonos:1,homepod:0,atv:1,lg:1},vol:{sonos:28,homepod:35,atv:0,lg:18}};
const cars={ev5:{n:'Kia EV5',img:'car-suv',b:74,r:'358 km',c:'Not plugged in',o:'12,480 km',t:'14 minutes ago'},byd:{n:'BYD Dolphin Surf',img:'car-hatch',b:42,r:'129 km',c:'Charging, done at 04:30',o:'6,215 km',t:'6 minutes ago'}};
const spark=a=>{const mn=Math.min(...a),mx=Math.max(...a);return`<svg viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><path d="M${a.map((v,i)=>`${(i*100/(a.length-1)).toFixed(1)} ${(26-(v-mn)/(mx-mn)*22).toFixed(1)}`).join('L')}" fill="none" stroke="#f2bd78" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`};
const tile=(a,k,i,n,s,x='',e='')=>`<button class="ti ${k} ${x}" ${a?`data-a="${a}"`:''}><span class="ic">${ic(i)}</span><span><b>${n}</b><small>${s}</small></span>${e}</button>`;
const bar=b=>`<div class="gb"><i class="${b<50?'lo':''}" style="width:${b}%"></i></div>`;
const home=()=>{const n=Object.values(st.on).filter(Boolean).length;return`<div class="dg"><div class="dc fp"><div class="im" id="im"></div><div class="fl"><button data-f="ground">Downstairs</button><button data-f="upstairs">Upstairs</button></div></div>
<div class="dr">${st.ask?`<div class="dc sp"><b>Unlock the front door?</b><div class="sc" style="margin-top:12px;grid-template-columns:1fr 1fr"><button data-a="unlock">Unlock</button><button data-a="noask">Keep locked</button></div></div>`:tile('lock',st.lock?'ok':'al',st.lock?'lock':'open','Front door',st.lock?'Locked':'Unlocked. Tap to lock','sp')}
<div class="dc sp cl"><div><b>20.6°</b><small>Kitchen, 48%</small>${spark([19,18.6,18.4,19.2,20.4,20.8,20.1,20.6])}</div><div><b>19.2°</b><small>Bedroom, 52%</small>${spark([19.6,19,18.6,18.3,18.8,19.4,19.1,19.2])}</div><div><b>21.4°</b><small>Office, 44%</small>${spark([18.2,18,18.4,19.6,20.9,21.6,21.2,21.4])}</div></div>
${tile('vac',st.vac?'on':'','vac','Roomba',st.vac?'Cleaning':'Docked, 100%')}${tile('plug',st.plug?'on':'','plug','Desk plug',st.plug?'On, 86 W':'Off')}
<div class="dc sp sc"><button data-s="leave">Leaving</button><button data-s="film">Film night</button><button data-s="night">Goodnight</button></div>
${Object.entries(cars).map(([k,c])=>`<button class="ti sp" data-v="cars"><span class="ic">${ic('car')}</span><span><b>${c.n}</b><small>${c.r}. ${c.c}</small></span><b>${c.b}%</b></button>`).join('')}
<p class="sp" style="color:var(--s)" role="status">${n?`${n} light${n>1?'s':''} on`:'All lights off'}${st.lock?'':', front door unlocked'}</p></div></div>`};
const carsV=()=>`<div class="cs">${Object.entries(cars).map(([k,c])=>`<section class="dc car"><h2>${c.n}</h2><img src="img/${c.img}.webp" alt="" width="1200" height="600"><div style="display:flex;justify-content:space-between;align-items:end"><div class="big">${c.b}%</div><div style="text-align:right"><b>${c.r}</b><br><small style="color:var(--s)">range left</small></div></div>${bar(c.b)}<dl><div><dt>Charging</dt><dd>${c.c}</dd></div><div><dt>Doors</dt><dd>Locked</dd></div><div><dt>Odometer</dt><dd>${c.o}</dd></div><div><dt>Last update</dt><dd>${c.t}</dd></div></dl><div class="bt"><button data-c="${k}" aria-pressed="${!!st.cl[k]}">${st.cl[k]?'Warming the cabin':'Warm the cabin'}</button></div></section>`).join('')}</div>`;
const M={sonos:['spk','Sonos One','Evening radio','Kitchen'],homepod:['spk','HomePod','Nothing playing','Bedroom one'],atv:['tv','Apple TV','A film, 41 minutes left','Living room'],lg:['tv','LG OLED','Showing Apple TV','Living room']};
const media=()=>`<div class="ms">${Object.entries(M).map(([k,m])=>`<section class="dc md"><div class="nw"><span class="ic">${ic(m[0])}</span><div><h2>${m[1]}</h2><p>${st.play[k]?m[2]:k==='lg'?'Off':'Paused'}</p><small>${m[3]}</small></div></div><div class="bt"><button data-p="${k}" aria-label="${st.play[k]?'Pause':'Play'} ${m[1]}">${ic(st.play[k]?'pause':'play')}</button>${k==='sonos'||k==='atv'?`<button aria-label="Next on ${m[1]}">${ic('next')}</button>`:''}${k==='atv'?'<small>Volume follows the TV</small>':`<input type="range" id="vol-${k}" min="0" max="100" value="${st.vol[k]}" aria-label="${m[1]} volume">`}</div></section>`).join('')}</div>`;
const plan=()=>{const im=$('#im');if(!im)return;const f=st.floor;if(im.dataset.f!==f){im.dataset.f=f;im.innerHTML=`<img src="img/plan-${f}.webp" alt="3D floor plan, ${f==='ground'?'downstairs':'upstairs'}">`+Object.keys(L[f]).map(k=>`<img src="img/lit-${k}.webp" data-l="${k}" alt="">`).join('')+Object.entries(L[f]).map(([k,n])=>`<button class="mk ${k==='strip'?'v':''}" data-t="${k}" aria-label="${n}" title="${n}" style="left:${POS[f][k][0]}%;top:${POS[f][k][1]}%">${ic(k==='strip'?'strip':'bulb')}</button>`).join('')+(f==='ground'?`<span class="mk tp" style="left:${POS.ground.temp[0]}%;top:${POS.ground.temp[1]}%">20.6°</span>`:'')}
 for(const i of $$('[data-l]',im))i.style.opacity=st.on[i.dataset.l]?1:0;for(const b of $$('[data-t]',im))b.setAttribute('aria-pressed',!!st.on[b.dataset.t]);for(const b of $$('[data-f]'))if(b.tagName==='BUTTON')b.setAttribute('aria-pressed',b.dataset.f===f)};
const D=$('#dash'),body=$('#dv');let last='';
const draw=()=>{const f=$('#im'),keep=st.view==='home'&&last==='home'?f:null;const act=document.activeElement?.dataset;body.innerHTML={home,cars:carsV,media}[st.view]();if(keep)$('#im').replaceWith(keep);last=st.view;plan();for(const b of $$('.nv button',D))b.setAttribute('aria-pressed',b.dataset.v===st.view);
 if(act&&D.contains(document.activeElement)===false)for(const k of['a','s','p','c','v'])if(act[k]){$(`#dv [data-${k}="${act[k]}"]`)?.focus({preventScroll:true});break}};
D.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.v)st.view=d.v;else if(d.f&&b.closest('.fl'))st.floor=d.f;else if(d.t)st.on[d.t]=st.on[d.t]?0:1;else if(d.p)st.play[d.p]^=1;else if(d.c)st.cl[d.c]^=1;
 else if(d.a==='lock'){if(st.lock)st.ask=1;else st.lock=1}else if(d.a==='unlock'){st.lock=0;st.ask=0}else if(d.a==='noask')st.ask=0;else if(d.a)st[d.a]^=1;
 else if(d.s){st.ask=0;const all=v=>{for(const k in st.on)st.on[k]=v};if(d.s==='film'){for(const k in L.ground)st.on[k]=0;st.on.strip=1;st.floor='ground';st.play.atv=st.play.lg=1;st.play.sonos=0}else{all(0);st.lock=1;for(const k in st.play)st.play[k]=0;if(d.s==='leave'){st.vac=1;st.plug=0}else{st.on.landing=1;st.floor='upstairs'}}}else return;draw()};
D.oninput=e=>{if(e.target.id.startsWith('vol-'))st.vol[e.target.id.slice(4)]=+e.target.value};
const clock=()=>{const n=new Date();$('#ck').textContent=n.toLocaleTimeString('en-IE',{hour:'2-digit',minute:'2-digit',hour12:false});$('#cd').textContent=n.toLocaleDateString('en-IE',{weekday:'long',day:'numeric',month:'long'})};clock();setInterval(clock,10000);draw();

/* ---- YAML, rebuilt from the entity names typed in ---- */
const E=[['living','Living room light','light.living_room'],['strip','TV strip light','light.tv_strip'],['kitchen','Kitchen light','light.kitchen'],['hall','Hall light','light.hall'],['landing','Landing light','light.landing'],['bed1','Bedroom one light','light.bedroom_one'],['bed2','Bedroom two light','light.bedroom_two'],['office3','Office one light','light.office_one'],['office4','Office two light','light.office_two'],['lock','Front door lock','lock.front_door'],['plug','Smart plug','switch.desk_plug'],['t1','Kitchen temperature','sensor.kitchen_temperature'],['h1','Kitchen humidity','sensor.kitchen_humidity'],['t2','Bedroom temperature','sensor.bedroom_temperature'],['h2','Bedroom humidity','sensor.bedroom_humidity'],['vac','Roomba','vacuum.roomba'],['sonos','Sonos One','media_player.sonos_one'],['homepod','HomePod','media_player.homepod'],['atv','Apple TV','media_player.apple_tv'],['lg','LG OLED','media_player.lg_oled'],['k_b','Kia battery','sensor.ev5_ev_battery_level'],['k_r','Kia range','sensor.ev5_ev_range'],['k_l','Kia door lock','lock.ev5_door_lock'],['k_o','Kia odometer','sensor.ev5_odometer'],['b_b','BYD battery','sensor.byd_dolphin_surf_battery'],['b_r','BYD range','sensor.byd_dolphin_surf_range'],['b_l','BYD door lock','lock.byd_dolphin_surf_lock'],['b_o','BYD odometer','sensor.byd_dolphin_surf_odometer']];
const val=k=>{const e=E.find(e=>e[0]===k);return(store.get('ent-'+k)||'').trim()||e[2]},P='/local/home-network/img/';
const pic=f=>{const im=Object.keys(L[f]).map(k=>`              - type: image
                entity: ${val(k)}
                image: ${P}lit-${k}.webp
                state_filter:
                  "on": opacity(1)
                  "off": opacity(0)
                  unavailable: opacity(0)
                style: {left: 50%, top: 50%, width: 100%, pointer-events: none}`),ic2=Object.keys(L[f]).map(k=>`              - type: state-icon
                entity: ${val(k)}
                tap_action: {action: toggle}
                style: {left: ${POS[f][k][0]}%, top: ${POS[f][k][1]}%}`);
 if(f==='ground')ic2.push(`              - type: state-label
                entity: ${val('t1')}
                style: {left: ${POS.ground.temp[0]}%, top: ${POS.ground.temp[1]}%}`);
 return`      - type: grid
        column_span: 2
        cards:
          - type: heading
            heading: ${f==='ground'?'Downstairs':'Upstairs'}
          - type: picture-elements
            image: ${P}plan-${f}.webp
            grid_options: {columns: full}
            elements:
${[...im,...ic2].join('\n')}`};
const T=(k,n,x='')=>`          - type: tile
            entity: ${val(k)}
            name: ${n}${x}`,feat=(...f)=>`\n            features:\n${f.map(l=>'              - '+l).join('\n')}`;
const carY=(p,n,img)=>`      - type: grid
        column_span: 2
        cards:
          - type: heading
            heading: ${n}
          - type: picture
            image: ${P}${img}.webp
            grid_options: {columns: full}
${T(p+'_b','Battery',`
            grid_options: {columns: full}`+feat('type: bar-gauge'))}
${T(p+'_r','Range left')}
${T(p+'_o','Odometer')}
${T(p+'_l','Doors')}`;
const scene=(n,i,s)=>`          - type: button
            name: ${n}
            icon: ${i}
            tap_action:
              action: perform-action
              perform_action: scene.turn_on
              target: {entity_id: scene.${s}}`;
const yaml=()=>`title: Home
views:
  - title: Home
    path: home
    icon: mdi:home
    type: sections
    max_columns: 4
    sections:
${pic('ground')}
${pic('upstairs')}
      - type: grid
        cards:
          - type: heading
            heading: Front door
${T('lock','Front door',`
            grid_options: {columns: full}`+feat('type: lock-commands'))}
${scene('Film night','mdi:movie-open','film_night')}
${scene('Goodnight','mdi:weather-night','goodnight')}
      - type: grid
        cards:
          - type: heading
            heading: Climate
${T('t1','Kitchen',feat('type: trend-graph'))}
${T('t2','Bedroom',feat('type: trend-graph'))}
${T('h1','Kitchen humidity')}
${T('h2','Bedroom humidity')}
      - type: grid
        cards:
          - type: heading
            heading: Around the house
${T('vac','Roomba',`
            grid_options: {columns: full}`+feat('type: vacuum-commands\n                commands: [start_pause, return_home, locate]'))}
${T('plug','Smart plug',feat('type: toggle'))}
      - type: grid
        cards:
          - type: heading
            heading: Cars
${T('k_b','Kia EV5',feat('type: bar-gauge'))}
${T('b_b','BYD Dolphin Surf',feat('type: bar-gauge'))}
  - title: Cars
    path: cars
    icon: mdi:car-electric
    type: sections
    max_columns: 4
    sections:
${carY('k','Kia EV5','car-suv')}
${carY('b','BYD Dolphin Surf','car-hatch')}
  - title: Media
    path: media
    icon: mdi:speaker
    type: sections
    max_columns: 4
    sections:
      - type: grid
        column_span: 2
        cards:
          - type: heading
            heading: Music and TV
${[['sonos','Sonos One'],['homepod','HomePod'],['atv','Apple TV'],['lg','LG OLED']].map(([k,n])=>T(k,n,`
            grid_options: {columns: full}`+feat('type: media-player-playback','type: media-player-volume-slider'))).join('\n')}
`;
$('#ent').innerHTML=E.map(([k,n,d])=>`<div><label for="e-${k}">${n}</label><input id="e-${k}" placeholder="${d}" autocomplete="off" autocapitalize="off" spellcheck="false"></div>`).join('');
const show=()=>$('#yaml').textContent=yaml();
for(const[k]of E){const i=$('#e-'+k);i.value=store.get('ent-'+k)||'';i.oninput=()=>{store.put('ent-'+k,i.value.replace(/[^\w.]/g,''));show()}}show();
for(const c of $$('.code')){const b=document.createElement('button');b.textContent='Copy';b.onclick=async()=>{try{await navigator.clipboard.writeText($('pre',c).textContent);b.textContent='Copied'}catch{b.textContent='Select and copy'}setTimeout(()=>b.textContent='Copy',2000)};c.append(b)}
}
