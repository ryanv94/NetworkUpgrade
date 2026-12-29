// The 3D house. Dimensions follow the plans, in metres: x from the shared wall, z from the back wall.
window.House=(el,{onselect,onview}={})=>{
const{T,std,M,add,box,rbox,cyl,P}=Models,V=(x,y,z)=>new T.Vector3(x,y,z),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const canvas=el.querySelector('canvas'),R=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.98;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.localClippingEnabled=true;
const S=new T.Scene(),pm=new T.PMREMGenerator(R);S.environment=pm.fromScene(new T.RoomEnvironment(),.04).texture;S.environmentIntensity=.42;
const cam=new T.PerspectiveCamera(24,1,1,200);
S.add(new T.HemisphereLight('#dfeaf4','#a5997f',.75));
const sun=new T.DirectionalLight('#fff0d8',3.1);sun.position.set(9,17,13);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-15,right:15,top:17,bottom:-13,near:1,far:55});sun.shadow.bias=-.0004;sun.shadow.normalBias=.035;sun.shadow.radius=5;S.add(sun);
const root=new T.Group();root.position.set(-3.17,0,-6.5);S.add(root);

/* textures */
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const tex=(w,h,mx,my,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1/mx,1/my);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const bricks=(col,mortar)=>(g,w,h)=>{g.fillStyle=mortar;g.fillRect(0,0,w,h);const n=24,m=8,bh=h/n,bw=w/m;for(let r=0;r<n;r++)for(let i=-1;i<m;i++){const x=(i+(r%2)/2)*bw,c=i<0||i===m-1&&r%2?col[(r*5)%col.length]:col[rnd()*col.length|0];g.fillStyle=c;g.fillRect(x+1.5,r*bh+1.5,bw-3,bh-3);g.fillStyle='rgba(255,235,215,'+rnd()*.1+')';g.fillRect(x+2,r*bh+2,bw-4,2);g.fillStyle='rgba(0,0,0,'+rnd()*.16+')';g.fillRect(x+rnd()*bw*.6,r*bh+3,bw*.35,bh-6)}};
const brickT=tex(1024,1024,1.8,1.8,bricks(['#7c4236','#86493a','#6f3a31','#8d5442','#613730','#77493a','#51403c','#7f4d40','#684840','#8f5d49','#5a4a46'],'#857a6d'));
const soldT=tex(512,64,1.6,.24,(g,w,h)=>{g.fillStyle='#8d867d';g.fillRect(0,0,w,h);for(let i=0;i<21;i++){g.fillStyle=['#4b4a4b','#555253','#5d5856','#434345'][rnd()*4|0];g.fillRect(i*w/21+1.5,2,w/21-3,h-4)}});
const roofT=tex(512,512,1.8,2.2,(g,w,h)=>{for(let r=0;r<8;r++)for(let i=-1;i<6;i++){const v=20+rnd()*9|0;g.fillStyle=`rgb(${v},${v+2},${v+5})`;const x=(i+r%2/2)*w/6;g.fillRect(x,r*h/8,w/6,h/8);g.fillStyle='#14161a';g.fillRect(x,r*h/8,2,h/8);g.fillStyle='rgba(0,0,0,.55)';g.fillRect(x,(r+1)*h/8-6,w/6,6);g.fillStyle='rgba(255,255,255,.07)';g.fillRect(x,r*h/8,w/6,3)}});
const woodT=tex(512,512,1.6,1.6,(g,w,h)=>{for(let i=0;i<9;i++){let y=-rnd()*200;while(y<h){const l=170+rnd()*160;g.fillStyle=['#c3a27a','#b8966d','#cbab84','#bd9c74','#c7a67d'][rnd()*5|0];g.fillRect(i*w/9,y,w/9,l);g.fillStyle='rgba(70,45,20,.32)';g.fillRect(i*w/9,y,1.5,l);g.fillRect(i*w/9,y,w/9,1.5);for(let k=0;k<4;k++){g.fillStyle='rgba(90,60,30,.09)';g.fillRect(i*w/9+rnd()*w/9,y,1.5,l)}y+=l}}});
const speck=(base,a,b,n)=>(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<n;i++){g.fillStyle=rnd()>.5?a:b;g.fillRect(rnd()*w,rnd()*h,1+rnd()*2.5,1+rnd()*2.5)}};
const tarT=tex(512,512,2.5,2.5,speck('#292b2d','#37393b','#1d1e20',14000)),grassT=tex(512,512,2,2,speck('#4d5f38','#5b6e44','#41522e',22000)),carpT=tex(256,256,1,1,speck('#aba497','#b9b2a6','#9a9386',9000)),tileT=tex(256,256,1.2,1.2,(g,w,h)=>{g.fillStyle='#b9b9b4';g.fillRect(0,0,w,h);for(let i=0;i<2;i++)for(let j=0;j<2;j++){g.fillStyle=['#dcdcd7','#e3e3de'][(i+j)%2];g.fillRect(i*w/2+1.5,j*h/2+1.5,w/2-3,h/2-3)}});
const m=(map,r=.85)=>std('#fff',r,0,{map});
const brick=m(brickT,.92),wood=m(woodT,.6),tile=m(tileT,.4),carpet=m(carpT,1),plaster=std('#efece5',.95),cap=std('#33383a',.8),stone=std('#c2beb1',.9),anth=std('#373b3e',.5,.15),sage=std('#7c8872',.55);
const linen=std('#e8e4da',1),duvet=std('#8b9a88',1),oak=std('#b48b5e',.6),char=std('#4a4f52',.95),unit=std('#dfe0da',.5);
/* a box whose texture is scaled in metres */
const mb=(g,w,h,d,mat,x,y,z)=>{const b=new T.BoxGeometry(w,h,d),u=b.attributes.uv,s=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let f=0;f<6;f++)for(let i=0;i<4;i++)u.setXY(f*4+i,u.getX(f*4+i)*s[f][0],u.getY(f*4+i)*s[f][1]);return add(g,b,mat,x,y,z)};

/* site */
const site=new T.Group();root.add(site);
rbox(site,11.4,.35,19.2,.17,std('#c8c4b8',.9),3.9,-.33,6.3);
mb(site,11,.06,2,m(tarT),3.9,-.115,14.75);mb(site,11,.07,4.4,m(grassT,1),3.9,-.125,-1.0-.0);
mb(site,11,.08,2.2,stone,3.9,-.12,12.65);mb(site,1.5,.08,12.4,stone,7.1,-.12,5.35);mb(site,1.55,.075,12.4,m(grassT,1),8.625,-.12,5.35);mb(site,6.2,.09,1.9,stone,3.2,-.115,-.95);
for(let i=0;i<30;i++)box(site,.05,1.55+(i%2)*.02,.38,std(['#b98f5c','#c39a67','#ad8453'][i%3],.9),7.98,.68,.2+i*.4);
const ground=new T.Mesh(new T.PlaneGeometry(80,80),new T.ShadowMaterial({opacity:.24}));ground.rotation.x=-Math.PI/2;ground.position.y=-.5;ground.receiveShadow=true;S.add(ground);

/* outside: solid shell that is cut away by a moving plane */
const shell=new T.Group();root.add(shell);const cut=new T.Plane(V(0,-1,0),20),clip=[];
const C=x=>{const c=x.clone();c.clippingPlanes=[cut];c.side=T.DoubleSide;c.clipShadows=true;clip.push(c);return c};
const cb=C(brick),cr=C(std('#d8d6cf',.95)),cs=C(m(soldT)),co=C(std('#fff',.8,0,{map:roofT})),ca=C(anth),cst=C(stone),csg=C(sage),cw=C(plaster),cbl=C(std('#1d2022',.6,.1));
const cg=new T.MeshPhysicalMaterial({color:'#53666f',roughness:.04,metalness:.55,envMapIntensity:1.6,transparent:true,opacity:.86,clippingPlanes:[cut]}),frost=C(std('#a9b5b1',.55,.1));
const wall=(pts,holes,mat,t,pos,ry)=>{const s=new T.Shape(pts.map(p=>new T.Vector2(...p)));for(const[a,b,c,d]of holes){const h=new T.Path();h.moveTo(a,b);h.lineTo(a,d);h.lineTo(c,d);h.lineTo(c,b);s.holes.push(h)}const w=add(shell,new T.ExtrudeGeometry(s,{depth:t,bevelEnabled:false}),mat,...pos);w.rotation.y=ry;return w};
const F=13.052,E=12.489,Wd=6.341,Bx=3.866,RH=5.5;
wall([[0,0],[Bx,0],[Bx,RH],[Bx/2,7.86],[0,RH]],[[.9,.42,2.82,2.42],[.9,3.72,2.82,5.12]],cb,.35,[0,0,F-.35],0);
wall([[Bx,0],[4.32,0],[4.32,2.32],[5.89,2.32],[5.89,0],[Wd,0],[Wd,RH],[Bx,RH]],[[4.66,3.72,5.56,5.12]],cb,.35,[0,0,E-.35],0);
box(shell,.35,RH,.62,cb,Bx-.175,RH/2,E+.0-.09);
for(const x of[4.32-.06,5.89+.06])mb(shell,.12,2.4,.75,cb,x,1.2,11.82);box(shell,1.7,.06,.8,cw,5.1,2.35,11.8);
wall([[.36,0],[E-.36,0],[E-.36,RH+.15],[E/2,9.06],[.36,RH+.15]],[[5.03,3.95,5.67,5.05]],cr,.35,[Wd,0,0],-Math.PI/2);
wall([[.36,0],[F-.36,0],[F-.36,RH-.15],[E-.36,RH+.1],[E/2,9.06],[.36,RH+.15]],[],cw,.12,[.12,0,0],-Math.PI/2);
wall([[0,0],[Wd,0],[Wd,RH],[0,RH]],[[.84,1.05,2.4,2.2],[3.44,.02,5.4,2.2],[.73,3.8,2.34,5.1],[3.9,3.8,4.77,5.1]],cr,.35,[0,0,0],0);
mb(shell,Bx+.02,.24,.02,cs,Bx/2,2.98,F+.004);mb(shell,Wd-Bx,.24,.02,cs,(Bx+Wd)/2,2.98,E+.004);
const win=(x1,y1,x2,y2,z,n,s=1,tr)=>{const w=x2-x1,h=y2-y1,x=(x1+x2)/2,y=(y1+y2)/2,f=.065;for(const v of[y1+f/2,y2-f/2])box(shell,w,f,.09,ca,x,v,z);for(let i=0;i<=n;i++)box(shell,f*(i%n?1.25:1),h,.09,ca,x1+f/2+(w-f)*i/n,y,z);if(tr)box(shell,w,f*1.2,.09,ca,x,y1+tr,z);const g=box(shell,w-.04,h-.04,.02,cg,x,y,z);g.castShadow=false;box(shell,w+.26,.09,.2,cst,x,y1-.045,z+s*.13)};
win(.9,.42,2.82,2.42,F-.12,3,1,.52);win(.9,3.72,2.82,5.12,F-.12,3);win(4.66,3.72,5.56,5.12,E-.12,1);win(.84,1.05,2.4,2.2,.12,2,-1);win(3.44,.05,5.4,2.2,.12,2,-1);win(.73,3.8,2.34,5.1,.12,2,-1);win(3.9,3.8,4.77,5.1,.12,1,-1);
{const g=box(shell,.02,1.1,.64,cg,Wd-.1,4.5,5.35);g.castShadow=false;for(const y of[3.98,5.02])box(shell,.09,.06,.64,ca,Wd-.12,y,5.35);for(const z of[5.06,5.64])box(shell,.09,1.1,.06,ca,Wd-.12,4.5,z)}
/* front door, frosted side light, doorbell */
const dz=11.5;box(shell,1.6,.08,.12,csg,5.1,2.25,dz);for(const x of[4.36,5.36,5.84])box(shell,.08,2.24,.12,csg,x,1.12,dz);box(shell,.92,2.14,.07,csg,4.86,1.1,dz);box(shell,.42,2.1,.03,frost,5.6,1.16,dz);box(shell,.17,1.62,.075,frost,4.98,1.18,dz+.002);for(let i=0;i<6;i++)box(shell,.5,.006,.074,ca,4.62,.35+i*.33,dz);box(shell,.24,.045,.08,cst,4.62,.9,dz);box(shell,.03,.24,.06,ca,5.26,1.08,dz+.06);
/* roof */
const slab=(w,l,mat,x,y,z,rx,rz)=>{const g=mb(shell,w,.12,l,mat,x,y,z);g.rotation.set(rx,0,rz);return g};
const an=Math.PI/6,rl=E/2/Math.cos(an)+.38,mid=(l)=>[9.12-l/2*Math.sin(an),l/2*Math.cos(an)];
{const[y,d]=mid(rl);slab(Wd-Bx+.32,rl,co,(Bx+Wd)/2+.16,y,E/2+d,an,0);slab(Wd+.32,rl,co,Wd/2+.16,y,E/2-d,-an,0);const l2=rl-.55,[y2,d2]=mid(l2);slab(Bx,l2,co,Bx/2,y2,E/2+d2,an,0);
 for(const s of[-1,1]){const b=box(shell,.05,.2,rl,ca,Wd+.33,y-.05,E/2+s*d);b.rotation.x=s*an}}
box(shell,Wd+.34,.09,.2,co,Wd/2+.17,9.17,E/2);
const ga=Math.atan2(2.36,Bx/2),gl=Math.hypot(2.36,Bx/2)+.34,gz0=6.9,gz=F+.28;
for(const s of[-1,1]){const x=Bx/2+s*gl/2*Math.cos(ga),y=7.96-gl/2*Math.sin(ga);const r=mb(shell,gl,.12,gz-gz0,co,x,y,(gz+gz0)/2);r.rotation.z=-s*ga;const f=box(shell,gl+.05,.26,.07,ca,x,y-.05,gz+.02);f.rotation.z=-s*ga;const f2=box(shell,gl,.05,.34,ca,x-s*.05,y-.13,gz-.16);f2.rotation.z=-s*ga}
box(shell,.2,.08,gz-gz0,co,Bx/2,8.03,(gz+gz0)/2);
const gut=(x,y,z,l,ry=0)=>{const g=cyl(shell,.06,l,cbl,x,y,z);g.rotation.z=Math.PI/2;return g};gut((Bx+Wd)/2+.2,5.36,E+.42,Wd-Bx+.3);gut(Wd/2,5.36,-.42,Wd+.3);box(shell,Wd-Bx+.3,.2,.04,ca,(Bx+Wd)/2+.2,5.36,E+.34);
for(const[x,z]of[[.14,F+.06],[6.24,E+.06]]){cyl(shell,.035,5.1,cbl,x,2.65,z);const e=cyl(shell,.035,.45,cbl,x,5.26,z+.17);e.rotation.x=.9}

/* inside: two floors with walls cut at waist height */
const K=.98,fl=[new T.Group(),new T.Group()];fl.forEach(f=>root.add(f));
const slabs=(g,rects,h)=>{for(const[x1,z1,x2,z2,mat]of rects)mb(g,x2-x1,h,z2-z1,mat,(x1+x2)/2,-h/2+.02,(z1+z2)/2)};
const wl=(g,x1,z1,x2,z2,h=K,mat=plaster)=>{const w=x2-x1,d=z2-z1;mb(g,w,h,d,mat,(x1+x2)/2,h/2,(z1+z2)/2);box(g,w+.004,.02,d+.004,cap,(x1+x2)/2,h+.01,(z1+z2)/2)};
const ext=(g,x1,z1,x2,z2,mat,sides)=>{wl(g,x1,z1,x2,z2);const t=.012;for(const side of sides){const[a,b,c,d]=side==='f'?[x1,z2,x2,z2+t]:side==='r'?[x2,z1,x2+t,z2]:side==='b'?[x1,z1-t,x2,z1]:[x1-t,z1,x1,z2];mb(g,c-a,K,d-b,mat,(a+c)/2,K/2,(b+d)/2)}};
const rend=std('#d8d6cf',.95),q=.02;
const env=(g,up)=>{ext(g,q,q,Wd-q,.36,rend,'b');ext(g,Wd-.36,.36,Wd-q,E-.36,rend,'r');wl(g,q,.36,.14,F-.36);ext(g,q,F-.36,Bx-q,F-q,brick,'frl');ext(g,Bx-.3,E-.3,Bx-q,F-.36,brick,'r');
 if(up)ext(g,Bx-.3,E-.36,Wd-q,E-q,brick,'fr');else{ext(g,Bx-.3,E-.36,4.3,E-q,brick,'f');ext(g,5.9,E-.36,Wd-q,E-q,brick,'fr');wl(g,4.06,11.45,4.3,E-.36);wl(g,5.9,11.45,Wd-.36,E-.36)}};
/* ground */
const g0=fl[0],g1=fl[1];
slabs(g0,[[.05,.05,6.3,4.94,wood],[.05,4.94,2.4,6.7,tile],[2.4,4.94,4,6.7,tile],[.05,6.7,4,F-.05,wood],[4,4.94,6.3,11.5,wood],[3.8,11.5,6.3,E-.05,stone]],.12);
env(g0);wl(g0,.14,4.9,.9,5);wl(g0,1.72,4.9,4.1,5);wl(g0,4.95,4.9,5.98,5);wl(g0,1.8,4.902,2.42,4.998,2.15);wl(g0,2.34,5,2.45,6.7);wl(g0,.14,6.64,4.06,6.76);wl(g0,3.95,5,4.06,5.6);wl(g0,3.95,6.45,4.06,7.5);wl(g0,3.95,8.36,4.06,11.5);wl(g0,5.1,5.6,5.18,7.4);
const door=(g,x,z,w,a)=>{const d=new T.Group();d.position.set(x,0,z);d.rotation.y=a;box(d,w,K-.03,.04,oak,w/2,K/2,0);g.add(d)};
door(g0,.9,4.95,.8,.9);door(g0,4.1,4.95,.84,1.1);door(g0,4,6.45,.82,1.2);door(g0,4,8.36,.84,2.3);door(g0,4.42,11.5,.86,1.15);
{const s=box(g0,.44,K,.03,frost.clone(),5.62,K/2,11.5);s.material.clippingPlanes=null;box(g0,.09,K,.1,sage,5.35,K/2,11.5);box(g0,.09,1.36,.1,sage,5.85,.68,11.5)}
/* kitchen */
box(g0,.6,.86,4.3,unit,.45,.43,2.55);box(g0,.62,.04,4.3,char,.46,.88,2.55);box(g0,1.7,.86,.6,unit,1.6,.43,.68);box(g0,1.7,.04,.62,char,1.6,.88,.69);rbox(g0,.55,.02,.38,.01,M.steel,1.35,.905,.68);box(g0,.5,.012,.55,M.black,.46,.906,2.3);
for(const[x,z]of[[.35,2.15],[.35,2.45],[.58,2.15],[.58,2.45]])cyl(g0,.075,.004,M.grey,x,.914,z);
rbox(g0,.95,.05,2,.02,oak,4.35,.75,2.3);for(const x of[3.95,4.75])for(const z of[1.4,3.2])cyl(g0,.03,.74,oak,x,.37,z);
const chair=(x,z,a)=>{const c=new T.Group();c.position.set(x,0,z);c.rotation.y=a;rbox(c,.42,.06,.42,.03,linen,0,.46,0);rbox(c,.42,.42,.05,.03,linen,0,.7,-.2);for(const i of[-1,1])for(const j of[-1,1])cyl(c,.014,.44,oak,i*.17,.22,j*.17);g0.add(c)};
for(const z of[1.7,2.3,2.9]){chair(3.66,z,Math.PI/2);chair(5.04,z,-Math.PI/2)}chair(4.35,1.05,0);chair(4.35,3.55,Math.PI);
/* utility, wc */
rbox(g0,.6,.85,.6,.03,M.white,.47,.43,5.4);cyl(g0,.19,.02,M.dark,.78,.45,5.4).rotation.z=Math.PI/2;rbox(g0,.6,1.45,.6,.03,M.white,.47,.73,6.2);
rbox(g0,.36,.4,.5,.12,M.white,2.8,.2,5.45);box(g0,.4,.75,.18,M.white,2.8,.38,5.1);rbox(g0,.45,.14,.36,.06,M.white,3.5,.76,5.2);
/* living */
const sofa=(g,x,z,w,a)=>{const s=new T.Group();s.position.set(x,0,z);s.rotation.y=a;rbox(s,w,.36,.9,.09,char,0,.24,0);rbox(s,w,.75,.24,.1,char,0,.43,-.36);for(const i of[-1,1])rbox(s,.2,.56,.9,.09,char,i*(w/2-.1),.32,0);const n=Math.round((w-.4)/.62);for(let i=0;i<n;i++)rbox(s,(w-.42)/n-.02,.16,.62,.06,std('#5b6164',1),-(w-.42)/2+(w-.42)/n*(i+.5),.47,.08);g.add(s)};
sofa(g0,1.95,12,2,Math.PI);sofa(g0,.75,9.3,1.5,Math.PI/2);const rug=box(g0,2,.02,2.5,std('#b9c0ae',1),2.15,.035,9.6);rbox(g0,.6,.05,1,.02,oak,2.15,.36,9.6);for(const x of[1.93,2.37])for(const z of[9.2,10])cyl(g0,.02,.34,oak,x,.18,z);
rbox(g0,.42,.42,1.9,.02,oak,3.7,.25,9.65);
/* stairs */
const stair=(g,z,n,y0,dir)=>{for(let i=0;i<n;i++){const h=y0+i*.196;box(g,.84,h,.235,oak,5.56,h/2,z+dir*i*.235)}};
stair(g0,9.2,8,.19,-1);
/* first floor */
slabs(g1,[[.05,.05,6.3,4.54,carpet],[.05,4.54,1.93,8.1,tile],[1.93,6.45,3.97,8.1,tile],[1.93,4.54,3.97,6.45,carpet],[3.97,4.54,5.06,8.6,carpet],[5.06,4.54,6.3,5.85,carpet],[.05,8.1,3.7,F-.05,carpet],[3.7,8.6,6.3,E-.05,carpet]],.26);
env(g1,1);wl(g1,2.95,.36,3.07,4.5);wl(g1,.14,4.47,2.12,4.58);wl(g1,2.9,4.47,3.12,4.58);wl(g1,3.9,4.47,5.98,4.58);wl(g1,1.87,4.58,1.98,4.7);wl(g1,1.87,5.55,1.98,8.1);wl(g1,1.98,5.58,3.98,5.68);wl(g1,1.98,6.3,3.98,6.42);wl(g1,3.87,5.68,3.98,8.1);wl(g1,.14,8,2,8.12);wl(g1,2.8,8,3.98,8.12);wl(g1,3.64,8.9,3.75,E-.3);wl(g1,4.65,8.55,5.98,8.65);wl(g1,5.02,5.85,5.08,8.55,.9);
door(g1,2.12,4.52,.78,.9);door(g1,3.12,4.52,.78,-1.2+Math.PI*0);door(g1,1.93,5.55,.82,1.9);door(g1,2,8.06,.8,-1);door(g1,3.7,8.9,.8,1.9);
for(let i=0;i<6;i++){box(g1,.84,.05,.235,oak,5.56,-.16-i*.0,5.98+i*.235)}
const bed=(x,z,w,a,col)=>{const b=new T.Group();b.position.set(x,0,z);b.rotation.y=a;rbox(b,w,.28,2,.04,oak,0,.18,0);rbox(b,w-.06,.24,1.94,.09,linen,0,.4,0);rbox(b,w+.02,.14,1.35,.06,col,0,.49,.31);rbox(b,w,.85,.08,.03,char,0,.45,-1.02);const n=w>1.2?2:1;for(let i=0;i<n;i++)rbox(b,.58,.13,.36,.06,M.white,n>1?(i-.5)*.66:0,.57,-.74);g1.add(b)};
bed(1.24,10.6,1.5,Math.PI/2,duvet);bed(4.88,2.1,1.35,-Math.PI/2,std('#a9674f',1));
/* bedrooms three and four are home offices */
const office=(x,z,a,w)=>{const o=new T.Group();o.position.set(x,0,z);o.rotation.y=a;rbox(o,w,.04,.7,.015,oak,0,.73,0);for(const i of[-1,1])for(const j of[-1,1])box(o,.045,.72,.045,anth,i*(w/2-.08),.36,j*.28);
 rbox(o,.72,.42,.03,.012,M.black,0,1.06,-.2);const sc=add(o,new T.PlaneGeometry(.68,.38),new T.MeshStandardMaterial({color:'#24435c',emissive:'#4f86b0',emissiveIntensity:.55,roughness:.2}),0,1.06,-.183);sc.castShadow=false;box(o,.05,.14,.05,M.dark,0,.81,-.22);rbox(o,.24,.012,.17,.005,M.dark,0,.756,-.2);rbox(o,.42,.014,.13,.005,M.white,0,.757,.12);rbox(o,.06,.02,.1,.01,M.black,.31,.76,.12);rbox(o,.3,.5,.45,.015,unit,w/2-.3,.26,.02);
 cyl(o,.045,.13,sage,-w/2+.18,.82,-.18);const lf=add(o,new T.SphereGeometry(.12,16,12),std('#55703f',1),-w/2+.18,.96,-.18);lf.scale.y=.9;
 const c=new T.Group();c.position.set(-.05,0,.72);c.rotation.y=.35;for(let i=0;i<5;i++){const l=box(c,.3,.03,.045,anth,0,.07,0);l.rotation.y=i*Math.PI*.4;l.position.set(Math.cos(i*Math.PI*.4)*.14,.07,-Math.sin(i*Math.PI*.4)*.14)}cyl(c,.025,.36,M.steel,0,.26,0);rbox(c,.5,.09,.48,.04,char,0,.47,0);rbox(c,.46,.58,.07,.035,char,0,.84,.23);for(const i of[-1,1])rbox(c,.05,.03,.28,.012,anth,i*.28,.68,.02);o.add(c);g1.add(o)};
office(1.5,.75,0,1.6);office(4.85,11.72,Math.PI,1.5);
const shelfU=(x,z,w,d)=>{const cols=['#8c3527','#7c8872','#c9a24b','#35505f','#d9d5c8','#4a4f52'],al=w>d;box(g1,w,.92,d,unit,x,.46,z);for(let r=0;r<2;r++){let q=-((al?w:d)/2-.06);while(q<(al?w:d)/2-.1){const t=.025+rnd()*.03,h=.22+rnd()*.08;const bx=box(g1,al?t:.02,h,al?.02:t,std(cols[rnd()*6|0],.9),al?x+q:x+(x>5?-1:1)*(w/2+.005),.12+r*.42+h/2,al?z-d/2-.005:z+q);bx.castShadow=false;q+=t+.006}}};
shelfU(.33,2.7,.36,1.5);shelfU(5.8,10.3,.32,1.2);box(g1,1.9,.02,1.5,std('#a3ab98',1),1.55,.035,2);box(g1,1.4,.02,1.3,std('#b59a86',1),4.85,.035,10.6);
box(g1,1.6,K,.55,unit,1,.5,4.15);box(g1,1.6,K,.55,unit,5.1,.5,4.15);
rbox(g1,1.65,.5,.72,.1,M.white,1,.27,7.6);rbox(g1,1.5,.04,.56,.02,std('#c9d6d8',.2),1,.505,7.6);rbox(g1,.36,.4,.5,.12,M.white,.6,.22,6.8);rbox(g1,.45,.14,.36,.06,M.white,1.65,.8,6);box(g1,.8,.06,.8,M.white,3.4,.05,6.85);box(g1,.02,1,.8,M.glass,2.98,.5,6.85);rbox(g1,.36,.4,.5,.12,M.white,2.3,.22,6.75);

/* network devices */
const dev={},bays=[];const put=(k,f,g,x,y,z,s=1,ry=0)=>{g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=ry;fl[f].add(g);dev[k]={g,f,p:V(x,y,z)};return g};
{const o=new T.Group();rbox(o,.05,.24,.19,.02,M.white);box(o,.004,.01,.05,M.led,.027,.07,0);put('fibre',0,o,4.09,.62,10.7,1.25)}
const cs2=1.5,cx=2.08,cy=1.16,cz=5.235;
const cabA=P.cabinet({fill:1}),cabB=P.cabinet({fill:2});for(const c of[cabA,cabB]){c.position.set(cx,cy,cz);c.scale.setScalar(cs2);g0.add(c)}
put('udr',0,P.udr(),cx,cy+.44*cs2,cz,1.9);dev.gateway={f:0,p:V(cx+.1,cy+.6,cz+.2)};dev.switch={f:0,p:V(cx-.05,cy+.49,cz+.2)};dev.lenovo={f:0,p:V(cx-.13,cy+.13,cz+.2)};
put('down',0,P.u6(),4.4,2.5,2.3,2.6);put('up',1,P.u6(),4.5,2.35,6.3,2.6);
put('flex',0,P.flex(),3.62,.47,9.05,1.7,-Math.PI/2);
{const a=new T.Group();rbox(a,.13,.045,.13,.02,M.black,0,.022,0);put('appletv',0,a,3.66,.47,10.4,1.2)}
{const t=new T.Group();rbox(t,.045,.72,1.25,.012,M.black,0,.44,0);const sc=tex(256,144,1,1,(g,w,h)=>{const r=g.createLinearGradient(0,0,w,h);r.addColorStop(0,'#2b5f8c');r.addColorStop(.5,'#c98a5a');r.addColorStop(1,'#33284f');g.fillStyle=r;g.fillRect(0,0,w,h)});const s=add(t,new T.PlaneGeometry(1.2,.67),new T.MeshBasicMaterial({map:sc}),-.026,.44,0);s.rotation.y=-Math.PI/2;rbox(t,.18,.02,.5,.01,M.black,0,.01,0);cyl(t,.02,.1,M.black,0,.05,0);put('tv',0,t,3.82,.47,9.72)}
{const p=new T.Group();rbox(p,.22,.46,.44,.015,M.black,0,.23,0);box(p,.004,.38,.36,new T.MeshStandardMaterial({color:'#20303a',roughness:.1,emissive:'#3b6fb5',emissiveIntensity:.5}),.112,.23,0);put('pc',0,p,3.68,.02,11,1.15)}
{const b=new T.Group();rbox(b,.05,.17,.03,.02,M.black,0,0,0);cyl(b,.014,.004,M.led,0,-.045,.016).rotation.x=Math.PI/2;b.position.set(5.85,1.22,11.575);b.scale.setScalar(1.35);root.add(b);dev.doorbell={g:b,f:0,p:b.position.clone()}}

/* cables: [floor,x,y,z] */
const Y=1.06,X0=cx,cb0=cy+.12;
const runs={
fibre:{m:'red',p:[[0,4.09,.76,10.7],[0,4.0,Y,10.7],[0,4.0,Y,6.74],[0,2.44,Y,6.74],[0,2.44,Y,5.4],[0,2.24,cb0,5.4]]},
living:{m:'yellow',p:[[0,2.24,cb0+.12,5.36],[0,2.36,Y,5.36],[0,2.36,Y,6.67],[0,3.9,Y,6.67],[0,3.9,Y,8.75],[0,3.9,.55,8.75],[0,3.66,.5,9]]},
down:{m:'blue',p:[[0,2.24,cb0+.3,5.2],[0,2.5,2.1,4.95],[0,2.5,Y,4.95],[0,6.13,Y,4.95],[0,6.13,Y,2.3],[0,6.13,2.62,2.3],[0,4.4,2.62,2.3],[0,4.4,2.53,2.3]]},
up:{m:'blue',p:[[0,2.02,cb0+.5,5.1],[0,2.02,2.9,5.1],[1,2.02,.0,5.1],[1,1.92,Y,5.6],[1,1.92,Y,8.06],[1,3.55,Y,8.06],[1,3.55,2.47,8.06],[1,4.5,2.47,8.06],[1,4.5,2.47,6.3],[1,4.5,2.4,6.3]]},
tv:{m:'yellow',thin:1,p:[[0,3.76,.5,9.1],[0,3.9,.52,9.3],[0,3.9,.6,9.72]]},appletv:{m:'yellow',thin:1,p:[[0,3.6,.5,9.12],[0,3.52,.49,9.5],[0,3.52,.49,10.2],[0,3.6,.49,10.32]]},pc:{m:'yellow',thin:1,p:[[0,3.7,.5,9.12],[0,3.92,.4,9.3],[0,3.92,.3,10.7],[0,3.8,.35,10.8]]}};
const cm={red:std('#e2371f',.4,0,{emissive:'#e2371f',emissiveIntensity:.6}),blue:std('#1f5ff0',.4,0,{emissive:'#1f5ff0',emissiveIntensity:.6}),yellow:std('#f0a916',.45,0,{emissive:'#f0a916',emissiveIntensity:.45})};
const pulseM={red:new T.MeshBasicMaterial({color:'#fff1ec'}),blue:new T.MeshBasicMaterial({color:'#eef4ff'}),yellow:new T.MeshBasicMaterial({color:'#fff9e8'})};
const net=new T.Group();root.add(net);
const path=pts=>{const c=new T.CurvePath();let a=pts[0];for(let i=1;i<pts.length;i++){const b=pts[i],n=pts[i+1];if(!n){c.add(new T.LineCurve3(a,b));break}const r=Math.min(.16,a.distanceTo(b)/2.2,b.distanceTo(n)/2.2),p=b.clone().lerp(a,r/b.distanceTo(a)),s=b.clone().lerp(n,r/b.distanceTo(n));c.add(new T.LineCurve3(a,p));c.add(new T.QuadraticBezierCurve3(p,b,s));a=s}return c};
let floorY=2.98,only=null,active=null;
const draw=()=>{for(const k in runs){const r=runs[k];let pts=r.p;if(only!==null)pts=pts.filter(p=>p[0]===only);pts=pts.map(p=>V(p[1],p[2]+(p[0]?floorY:0),p[3]));
 if(r.mesh){net.remove(r.mesh,r.ghost);r.mesh.geometry.dispose()}
 if(pts.length<2){r.mesh=null;r.curve=null;r.dots?.forEach(d=>d.visible=false);continue}
 r.curve=path(pts);r.len=r.curve.getLength();const rad=(r.thin?.018:.034)*(active===k?1.7:1),geo=new T.TubeGeometry(r.curve,Math.min(400,Math.ceil(r.len*14)),rad,8);
 r.mesh=new T.Mesh(geo,cm[r.m]);r.mesh.castShadow=true;r.ghost=new T.Mesh(geo,r.gm||(r.gm=new T.MeshBasicMaterial({color:cm[r.m].color,transparent:true,opacity:.2,depthTest:false,depthWrite:false})));net.add(r.mesh,r.ghost);
 if(!r.dots){r.dots=[];for(let i=0;i<(r.thin?1:4);i++){const d=new T.Mesh(new T.SphereGeometry(r.thin?.03:.055,12,8),pulseM[r.m]);net.add(d);r.dots.push(d)}}}};
/* wifi ripples */
const waves=[];const wave=(f,x,y,z,k)=>{for(let i=0;i<3;i++){const w=new T.Mesh(new T.RingGeometry(.965,1,96),new T.MeshBasicMaterial({color:'#2f6df5',transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false}));w.rotation.x=-Math.PI/2;w.position.set(x,y,z);fl[f].add(w);waves.push({w,o:i/3,k})}};
wave(0,4.4,2.5,2.3);wave(1,4.5,2.35,6.3);wave(0,cx,cy+.95,cz,'udr');
/* scanning edge */
const scanM=new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.9}),scan=new T.Group();for(const[w,d,x,z]of[[Wd+.1,.05,Wd/2,-.02],[.05,E,Wd+.03,E/2],[Bx+.06,.05,Bx/2,F+.03],[Wd-Bx,.05,(Wd+Bx)/2,E+.03],[.05,F,-.03,F/2]]){const b=new T.Mesh(new T.BoxGeometry(w,.035,d),scanM);b.position.set(x,0,z);scan.add(b)}root.add(scan);

/* camera */
const O=new T.OrbitControls(cam,canvas);O.enableZoom=false;O.enablePan=false;O.enableDamping=!calm;O.dampingFactor=.07;O.rotateSpeed=.6;O.minPolarAngle=.35;O.maxPolarAngle=1.5;canvas.style.touchAction='pan-y';
const gap=6.1,VW={outside:{az:.4,po:1.36,b:[[-.6,0,-.2],[6.9,9.35,14]]},open:{az:.62,po:1.06,b:[[-.4,-.1,0],[6.9,2.98+gap+1.5,13.6]]},ground:{az:.5,po:.8,b:[[-.1,0,0],[6.7,1.7,13.2]]},upstairs:{az:.5,po:.8,b:[[-.1,0,0],[6.7,1.7,13.2]]}};
let view='outside',W=1,H=1,zoom=1,tw=null,inset={l:0,r:0,t:0,b:0};const st={cut:10,fy:2.98,lift:0};
const corners=([a,b])=>{const o=[];for(const x of[a[0],b[0]])for(const y of[a[1],b[1]])for(const z of[a[2],b[2]])o.push(V(x-3.17,y,z-6.5));return o};
const pose=v=>{const w=VW[v],pts=corners(w.b),dir=V(Math.sin(w.po)*Math.sin(w.az),Math.cos(w.po),Math.sin(w.po)*Math.cos(w.az));
 const c=new T.PerspectiveCamera(cam.fov,W/H,1,200),fw=Math.max(.3,(W-inset.l-inset.r)/W),fh=Math.max(.3,(H-inset.t-inset.b)/H);let tgt=V(...[0,1,2].map(i=>(w.b[0][i]+w.b[1][i])/2)).sub(V(3.17,0,6.5)),lo=8,hi=130,d;
 for(let k=0;k<4;k++){lo=8;hi=130;let bx;for(let i=0;i<22;i++){d=(lo+hi)/2;c.position.copy(tgt).addScaledVector(dir,d);c.lookAt(tgt);c.updateMatrixWorld();bx=[9,-9,9,-9];for(const p of pts){const n=p.clone().project(c);bx=[Math.min(bx[0],n.x),Math.max(bx[1],n.x),Math.min(bx[2],n.y),Math.max(bx[3],n.y)]}if(bx[1]-bx[0]<2*fw&&bx[3]-bx[2]<2*fh)hi=d;else lo=d}
  const h=Math.tan(T.MathUtils.degToRad(cam.fov/2))*d,rt=V(1,0,0).applyQuaternion(c.quaternion),up=V(0,1,0).applyQuaternion(c.quaternion);tgt.addScaledVector(rt,(bx[0]+bx[1])/2*h*W/H).addScaledVector(up,(bx[2]+bx[3])/2*h)}
 return{t:tgt,p:tgt.clone().addScaledVector(dir,d/zoom)}};
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const apply=()=>{cut.constant=st.cut;scan.position.y=st.cut;scanM.opacity=st.cut>0&&st.cut<9?.95:0;scan.visible=scanM.opacity>0;shell.visible=st.cut>.02;const inside=st.cut<9.5;fl[0].visible=inside&&only!==1;fl[1].visible=inside&&only!==0;dev.doorbell.g.visible=only!==1;net.visible=st.cut<2.2;floorY=st.fy;fl[1].position.y=st.fy;draw();R.shadowMap.needsUpdate=true};
const go=(v,ms=1700)=>{const prev=view;view=v;const g=v==='ground',u=v==='upstairs';only=null;const end={cut:v==='outside'?10:0,fy:v==='open'?2.98+gap:u?0:g?2.98+gap*2.2:2.98};if(u||g)only=u?1:0;
 el.dataset.view=v;onview?.(v);const q=pose(v),from={...st,p:cam.position.clone(),t:O.target.clone()};if(calm||!ms){Object.assign(st,end);cam.position.copy(q.p);O.target.copy(q.t);apply();tw=null;return}
 if(prev==='outside'||v==='outside')ms*=1.35;const s=performance.now();tw=n=>{const t=Math.min(1,(n-s)/ms),e=ease(t);const k=v==='outside'||prev==='outside';
  st.cut=k?T.MathUtils.lerp(from.cut,end.cut,v==='outside'?ease(Math.max(0,(t-.3)/.7)):ease(Math.min(1,t/.75))):end.cut;st.fy=T.MathUtils.lerp(from.fy,end.fy,k?(v==='outside'?ease(Math.min(1,t/.5)):ease(Math.max(0,(t-.4)/.6))):e);
  cam.position.lerpVectors(from.p,q.p,e);const d=T.MathUtils.lerp(from.p.distanceTo(from.t),q.p.distanceTo(q.t),e);O.target.lerpVectors(from.t,q.t,e);cam.position.sub(O.target).setLength(d).add(O.target);apply();if(t>=1){tw=null;apply()}}};
/* labels */
const tags=[...el.querySelectorAll('[data-dev]')],lift={fibre:.25,udr:.42,gateway:.3,switch:0,lenovo:0,down:.2,up:.2,flex:.1,appletv:.12,tv:.85,pc:.62,doorbell:.16};
let stage=0;const place=()=>{const v=V(),left=[];for(const t of tags){const k=t.dataset.dev,d=dev[k];let ok=!tw&&d&&(k==='doorbell'||view!=='outside')&&(only===null||only===d.f)&&(k!=='udr'||!stage)&&(!['gateway','switch'].includes(k)||stage)&&(view!=='open'||!['tv','appletv','pc'].includes(k));t.classList.toggle('off',!ok);if(!ok)continue;v.copy(d.p);v.y+=lift[k]+(d.f&&k!=='doorbell'?st.fy:0);v.x-=3.17;v.z-=6.5;v.project(cam);const x=(v.x+1)/2*W,y=(1-v.y)/2*H;t.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;if(t.classList.contains('l'))left.push([t,y])}
 // spread the left-hand labels so they never overlap, keeping a line to each device
 const gapY=W<600?28:35;left.sort((a,b)=>a[1]-b[1]);const ys=left.map(l=>l[1]);for(let n=0;n<12;n++)for(let i=1;i<ys.length;i++){const o=gapY-(ys[i]-ys[i-1]);if(o>0){ys[i-1]-=o/2;ys[i]+=o/2}}
 left.forEach(([t,y],i)=>{const d=ys[i]-y;t.style.setProperty('--dy',d.toFixed(1)+'px');t.style.setProperty('--len',Math.hypot(31,d).toFixed(1)+'px');t.style.setProperty('--rot',(-Math.atan2(d,31)*57.3).toFixed(1)+'deg')})};
const setStage=s=>{stage=s?1:0;dev.udr.g.visible=!stage;cabA.visible=!stage;cabB.visible=!!stage;R.shadowMap.needsUpdate=true};
const link={fibre:'fibre',down:'down',up:'up',flex:'living',tv:'tv',appletv:'appletv',pc:'pc'};
const select=k=>{active=link[k]||null;for(const t of tags)t.setAttribute('aria-pressed',t.dataset.dev===k);for(const r in runs){const on=!active||r===active;if(runs[r].gm)runs[r].gm.opacity=on?(active?.55:.2):.06}draw();onselect?.(k)};
for(const t of tags)t.onclick=()=>select(t.getAttribute('aria-pressed')==='true'?null:t.dataset.dev);
/* loop */
let on=true;new IntersectionObserver(e=>on=e[0].isIntersecting).observe(el);
const size=()=>{W=el.clientWidth;H=el.clientHeight;const cs=getComputedStyle(el);for(const k of['l','r','t','b'])inset[k]=parseFloat(cs.getPropertyValue('--in-'+k))||0;R.setPixelRatio(Math.min(devicePixelRatio,2));R.setSize(W,H,false);cam.aspect=W/H;
 // shift the picture into the space the text leaves free
 cam.setViewOffset(W,H,-(inset.l-inset.r)/2,-(inset.t-inset.b)/2,W,H);cam.updateProjectionMatrix();if(!tw){const q=pose(view);cam.position.copy(q.p);O.target.copy(q.t)}};
R.shadowMap.autoUpdate=false;setStage(0);apply();size();new ResizeObserver(size).observe(el);
const frame=n=>{requestAnimationFrame(frame);if(!on||document.hidden)return;if(tw)tw(n);O.enabled=!tw;O.update();
 const t=calm?.35:n/1000;for(const k in runs){const r=runs[k];if(!r.dots||!r.curve)continue;r.dots.forEach((d,i)=>{d.visible=!calm&&net.visible;if(d.visible)r.curve.getPointAt((t*1.5/r.len+i/r.dots.length)%1,d.position)})}
 for(const w of waves){const u=(t*.32+w.o)%1;w.w.scale.setScalar(.25+u*2.3);w.w.material.opacity=(st.cut<.1&&(w.k!=='udr'||!stage))?.55*Math.pow(1-u,1.6):0}
 R.render(S,cam);place()};requestAnimationFrame(frame);
return{cam,O,go,setStage,select,zoom(f){zoom=Math.min(2.2,Math.max(.7,zoom*f));const o=cam.position.clone().sub(O.target);cam.position.copy(O.target).add(o.divideScalar(f))},turn(a){const o=cam.position.clone().sub(O.target).applyAxisAngle(V(0,1,0),a);cam.position.copy(O.target).add(o)},reset(){zoom=1;go(view,900)},get view(){return view},_:{st,apply,VW,S,R,sun,root,net,waves,fl,dev}};
};
