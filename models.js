// Shared 3D parts: materials, helpers and product models. Units are metres.
window.Models=(()=>{
const T=THREE;
const std=(c,r=.7,m=0,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o});
const M={white:std('#f4f4f1',.45),black:std('#17191a',.45,.2),dark:std('#2b2f31',.5,.4),steel:std('#8b9193',.35,.8),grey:std('#5a6062',.55,.3),hole:std('#060707',.9),
 glass:new T.MeshPhysicalMaterial({color:'#aebfc0',roughness:.05,metalness:0,transparent:true,opacity:.16,side:T.DoubleSide,depthWrite:false}),
 blue:std('#1c56d8',.45,0,{emissive:'#1c56d8',emissiveIntensity:.35}),red:std('#d3341f',.45,0,{emissive:'#d3341f',emissiveIntensity:.35}),
 led:new T.MeshBasicMaterial({color:'#4f8dff'}),green:std('#1f5c47',.5,.1),gold:std('#c9a24b',.3,.9)};
const add=(g,geo,mat,x=0,y=0,z=0)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m};
const box=(g,w,h,d,mat,x=0,y=0,z=0)=>add(g,new T.BoxGeometry(w,h,d),mat,x,y,z);
const rbox=(g,w,h,d,r,mat,x=0,y=0,z=0)=>add(g,new T.RoundedBoxGeometry(w,h,d,4,Math.min(r,w/2.01,h/2.01,d/2.01)),mat,x,y,z);
const cyl=(g,r,h,mat,x=0,y=0,z=0,r2=r)=>add(g,new T.CylinderGeometry(r2,r,h,48),mat,x,y,z);
const rj=(g,x,y,z,on)=>{box(g,.0135,.0115,.002,M.hole,x,y,z);if(on)box(g,.004,.0018,.0025,M.led,x-.003,y+.0085,z)};
const tube=(g,pts,r,mat)=>add(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),160,r,12),mat);

const P={
udr(){const g=new T.Group();add(g,new T.CapsuleGeometry(.055,.074,16,48),M.white,0,.092,0);cyl(g,.0555,.0015,M.steel,0,.125,0);rbox(g,.018,.018,.006,.004,M.black,0,.1,.0535);box(g,.007,.007,.001,M.led,0,.1,.057);return g},
u6(){const g=new T.Group();const d=add(g,new T.SphereGeometry(.08,64,32),M.white,0,0,0);d.scale.y=.24;cyl(g,.079,.012,M.white,0,.006,0);const r=add(g,new T.TorusGeometry(.031,.0016,12,64),M.led,0,-.0178,0);r.rotation.x=Math.PI/2;return g},
gateway(){const g=new T.Group();rbox(g,.2128,.03,.1276,.009,M.white,0,.015,0);rbox(g,.026,.014,.002,.002,M.black,-.082,.015,.0638);box(g,.012,.003,.0005,M.led,-.082,.015,.0652);for(let i=0;i<4;i++)rj(g,-.045+i*.018,.0135,.0634,i<2);rj(g,.034,.0135,.0634,1);for(const x of[.058,.082])box(g,.0155,.0105,.002,M.dark,x,.0145,.0634);return g},
sw(){const g=new T.Group();rbox(g,.1637,.0317,.0996,.007,M.white,0,.016,0);for(let i=0;i<8;i++)rj(g,-.062+i*.0176,.014,.0494,i<4);return g},
flex(){const g=new T.Group();rbox(g,.107,.0212,.0702,.006,M.white,0,.0106,0);for(let i=0;i<5;i++)rj(g,-.036+i*.018,.0098,.0347,i<4);return g},
lenovo(){const g=new T.Group();rbox(g,.0345,.183,.179,.003,M.black,0,.0915,0);const f=.0898;box(g,.027,.112,.001,M.dark,0,.112,f);for(let i=0;i<16;i++)box(g,.022,.0018,.0015,M.hole,0,.066+i*.006,f+.0004);box(g,.0345,.0022,.0012,M.red,0,.174,f);box(g,.005,.013,.002,M.hole,-.006,.036,f);box(g,.005,.013,.002,M.hole,.005,.036,f);cyl(g,.0045,.002,M.steel,0,.0165,f).rotation.x=Math.PI/2;return g},
shelf(){const g=new T.Group();box(g,.21,.0016,.15,M.dark,0,0,0);for(let i=0;i<7;i++)for(let j=0;j<3;j++)rbox(g,.02,.002,.034,.001,M.steel,-.078+i*.026,.0006,-.046+j*.046);for(const s of[-1,1]){box(g,.0016,.03,.13,M.dark,s*.105,.014,.008);box(g,.02,.044,.002,M.dark,s*.117,.02,.075);for(const y of[.007,.034])cyl(g,.0032,.003,M.hole,s*.119,y,.0755).rotation.x=Math.PI/2}box(g,.232,.011,.002,M.dark,0,.0045,.075);return g},
tray(){const g=new T.Group();box(g,.118,.003,.03,M.dark,0,.002,0);rbox(g,.008,.0112,.0311,.0015,M.white,-.061,.0056,0);for(const s of[-1,1])box(g,.115,.007,.0015,M.steel,.001,.0045,s*.0148);for(let i=0;i<4;i++)cyl(g,.0022,.003,M.steel,-.02+i*.022,.0045,0);return g},
ssd(){const g=new T.Group();box(g,.08,.001,.022,M.green,0,.003,0);for(const[x,w]of[[-.024,.016],[-.003,.014],[.017,.014]])rbox(g,w,.0016,.0145,.0004,M.black,x,.0043,0);box(g,.004,.0012,.0195,M.gold,.0385,.003,0);for(let i=0;i<9;i++)box(g,.0013,.0009,.0022,M.steel,-.012+i*.004,.0038,.0092);return g},
leads(){const g=new T.Group();const mk=(m,o,y)=>{const p=[];for(let i=0;i<=54;i++){const a=i/54*Math.PI*5.2;p.push([Math.cos(a+o)*(.05+.004*Math.sin(a*1.7)),y+.003*Math.sin(a*2.3)+i*.0002,Math.sin(a+o)*(.05+.004*Math.cos(a))])}const e=p[p.length-1];p.push([e[0]*1.35,y+.012,e[2]*1.35+.01],[e[0]*1.7,y+.012,e[2]*1.7+.018]);const s=p[0];p.unshift([s[0]*1.4,y+.004,s[2]*1.4+.02]);tube(g,p,.0027,m);const q=p[p.length-1];rbox(g,.0115,.009,.021,.0015,m,q[0],q[1],q[2]);rbox(g,.0105,.008,.012,.001,M.white,q[0],q[1],q[2]+.015)};mk(M.blue,0,.006);mk(M.red,2.1,.017);mk(M.dark,4.2,.028);return g},
strip(){const g=new T.Group();rbox(g,.3,.034,.062,.008,M.white,0,.017,0);for(let i=0;i<4;i++){const x=-.1+i*.067;rbox(g,.052,.002,.05,.001,std('#e3e3de',.5),x,.0345,0);box(g,.0045,.003,.009,M.hole,x,.0352,-.012);for(const s of[-1,1])box(g,.0075,.003,.0045,M.hole,x+s*.011,.0352,.008)}return g},
usb(){const g=new T.Group();rbox(g,.04,.009,.017,.002,M.black,0,.005,0);box(g,.014,.0045,.012,M.steel,.026,.005,0);return g},
bits(){const g=new T.Group();const l=P.leads(),s=P.strip(),u=P.usb();s.position.set(-.01,0,-.085);l.position.set(-.04,0,.045);u.position.set(.11,0,.04);u.rotation.y=.5;g.add(s,l,u);return g},
cabinet(o={}){const g=new T.Group(),W=.31,H=.44,D=.3,t=.008;
 box(g,W,t,D,M.dark,0,t/2,0);box(g,W,t,D,M.dark,0,H-t/2,0);box(g,W,H,t,M.dark,0,H/2,-D/2+t/2);for(const s of[-1,1]){box(g,t,H,D,M.dark,s*(W/2-t/2),H/2,0);for(let i=0;i<8;i++)box(g,.0015,.0035,.14,M.hole,s*W/2,H-.05-i*.011,0);box(g,.018,H-.02,.003,M.steel,s*.121,H/2,.1);for(let i=0;i<27;i++)box(g,.0065,.0065,.004,M.hole,s*.121,.035+i*.0142,.1005)}
 for(let i=0;i<9;i++)box(g,.0035,.0015,.1,M.hole,-.05+i*.0125,H,.02);
 const dr=new T.Group();dr.position.set(-W/2,0,D/2);dr.rotation.y=-(o.open||0);g.add(dr);const fr=.02;for(const y of[fr/2,H-fr/2])box(dr,W,fr,.012,M.dark,W/2,y,.006);for(const x of[fr/2,W-fr/2])box(dr,fr,H,.012,M.dark,x,H/2,.006);box(dr,W-2*fr,H-2*fr,.003,M.glass,W/2,H/2,.006).castShadow=false;cyl(dr,.006,.006,M.steel,W-fr/2,H/2,.014).rotation.x=Math.PI/2;
 const put=(k,x,y,z,r=0)=>{const m=P[k]();m.position.set(x,y,z);m.rotation.y=r;g.add(m);return m};
 if(o.fill){put('shelf',0,.374,.025);put('shelf',0,.313,.025);put('lenovo',-.085,.009,.02);if(o.fill>1){put('gateway',0,.3755,.03);put('sw',-.02,.3145,.045)}
 const cable=(m,p)=>tube(g,p,.003,m);
 if(o.fill>1){cable(M.blue,[[-.082,.327,.096],[-.082,.322,.125],[-.03,.29,.13],[.06,.2,.08],[.08,.12,-.05],[.08,.1,-.14]]);cable(M.blue,[[-.064,.327,.096],[-.06,.32,.128],[0,.28,.132],[.08,.2,.07],[.095,.12,-.05],[.095,.1,-.14]]);cable(M.red,[[.034,.388,.095],[.036,.383,.128],[.1,.34,.125],[.108,.2,.06],[.108,.12,-.14]]);cable(M.grey,[[-.045,.388,.095],[-.045,.37,.13],[-.012,.345,.13],[-.01,.327,.096]])}}
 return g}};
return{T,std,M,add,box,rbox,cyl,tube,P};
})();
