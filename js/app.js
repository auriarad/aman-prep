{
const $=s=>document.querySelector(s), app=$('#app');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ltr=s=>String(s).replace(/(\d{1,2}:\d{2}(?::\d{2})?)\s*[–-]\s*(\d{1,2}:\d{2}(?::\d{2})?)/g,'⁦$1–$2⁩');
const fmt=s=>{s=Math.round(s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=String(s%60).padStart(2,'0');return h?`${h}:${String(m).padStart(2,'0')}:${x}`:`${m}:${x}`};
const hash=s=>{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))|0;return 'q'+(h>>>0).toString(36)};
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- state ---------- */
const KEY='amn2';
const S0={read:{},ex:{},clips:{},cp:{},wrong:{},stats:{a:0,c:0},last:null,visits:{}};
let S;try{S=Object.assign({},S0,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){S={...S0}}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};

/* ---------- data ---------- */
const byPart=Object.fromEntries(PARTS.map(p=>[p.id,p]));
const QS=Q.map(([p,q,o,a,x],i)=>({id:hash(q),p,q,o,a,x,st:QST[i],src:'site'}));
// מאגר נוסף: שאלות סיכום אסלאם, קמנ"ים 201. רק במבחן ובתיק הטעויות, לא במחסומים
const QK=(typeof Q201!=='undefined'?Q201:[]).map(([st,q,o,a,x])=>({id:hash('k201:'+q),p:'k201',q,o,a,x,st,src:'k201'}));
// מאגר מסכם: שאלות שלא מופיעות במחסומים
const QM=(typeof QSUM!=='undefined'?QSUM:[]).map(([st,q,o,a,x])=>({id:hash('sum:'+q),p:'sum',q,o,a,x,st,src:'sum'}));
const ALLQ=QS.concat(QM,QK);
const BANKS=[['sum','שאלות מסכמות',QM.length],['site','שאלות המחסומים',QS.length],['k201','סיכום אסלאם, קמנ"ים 201',QK.length]];
const SI=Object.fromEntries(ST.map((s,i)=>[s.id,i]));
const legOf=id=>LEGS.find(l=>l.id===id);
const SHORT={L1:'מבוא',L2:'מבנה אמ"ן',L3:'זירות',L4:'אסלאם'};
const wrap=(t,n)=>{const w=t.split(' '),L=[''];w.forEach(x=>{if((L[L.length-1]+' '+x).trim().length>n&&L[L.length-1])L.push(x);else L[L.length-1]=(L[L.length-1]+' '+x).trim()});return L};
const stQs=id=>QS.filter(q=>q.st===id);
const steps=s=>['brief','ex',...(s.clips?['clips']:[]),'cp'];
const STEPNAME={brief:'תדריך',ex:'תרגיל',clips:'צפייה',cp:'מחסום'};
function stepDone(s,k){if(k==='brief')return !!S.read[s.id];if(k==='ex')return S.ex[s.id]!=null;if(k==='clips')return s.clips.filter(c=>CLIPS[c].e).every(c=>S.clips[c]);if(k==='cp')return (S.cp[s.id]||0)>=80}
const stDone=s=>(S.cp[s.id]||0)>=80;
const stStarted=s=>!!(S.read[s.id]||S.ex[s.id]!=null||S.cp[s.id]!=null);
const nextSt=()=>ST.find(s=>!stDone(s))||ST[ST.length-1];
const EXAM=new Date('2026-12-06T08:00:00+02:00');

/* ---------- seeded random for the map ---------- */
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646};
function blob(cx,cy,r,ph){const pts=[];for(let k=0;k<36;k++){const t=k/36*Math.PI*2;const rr=r*(1+.16*Math.sin(3*t+ph[0])+.09*Math.sin(5*t+ph[1])+.05*Math.sin(8*t+ph[2]));pts.push([cx+rr*Math.cos(t),cy+rr*.78*Math.sin(t)])}
 let d=`M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;for(let i=0;i<pts.length;i++){const p0=pts[(i-1+36)%36],p1=pts[i],p2=pts[(i+1)%36],p3=pts[(i+2)%36];
 d+=`C${(p1[0]+(p2[0]-p0[0])/6).toFixed(1)},${(p1[1]+(p2[1]-p0[1])/6).toFixed(1)} ${(p2[0]-(p3[0]-p1[0])/6).toFixed(1)},${(p2[1]-(p3[1]-p1[1])/6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`}return d+'Z'}
function smooth(P){if(P.length<2)return '';let d=`M${P[0][0]},${P[0][1]}`;for(let i=0;i<P.length-1;i++){const p0=P[i-1]||P[i],p1=P[i],p2=P[i+1],p3=P[i+2]||p2;d+=`C${(p1[0]+(p2[0]-p0[0])/6).toFixed(1)},${(p1[1]+(p2[1]-p0[1])/6).toFixed(1)} ${(p2[0]-(p3[0]-p1[0])/6).toFixed(1)},${(p2[1]-(p3[1]-p1[1])/6).toFixed(1)} ${p2[0]},${p2[1]}`}return d}

function mapSVG(portrait){
 seed=11;
 const legs=LEGS.map(l=>ST.filter(s=>s.leg===l.id));
 let W,H,pos={},zones=[];
 if(!portrait){W=1200;H=800;const bw=(W-90)/4;
  legs.forEach((arr,li)=>{const x1=W-45-bw*li,x0=x1-bw;zones.push({x0,x1,y0:40,y1:H-40,li});
   const n=arr.length,top=178,bot=H-100;arr.forEach((s,i)=>{const t=n>1?i/(n-1):0;const y=li%2?bot-(bot-top)*t:top+(bot-top)*t;pos[s.id]=[Math.round(x1-40+(i%2?-10:8)),Math.round(y)]})})}
 else{W=600;let y=40;
  legs.forEach((arr,li)=>{const hh=arr.length*64+165;zones.push({x0:24,x1:W-24,y0:y,y1:y+hh,li});arr.forEach((s,i)=>{pos[s.id]=[W-92+(i%2?-26:14),Math.round(y+152+i*64)]});y+=hh});H=y+30}
 // terrain
 let terr='';const peaks=portrait?9:8;
 for(let k=0;k<peaks;k++){const cx=40+rnd()*(W-80),cy=40+rnd()*(H-80),R=60+rnd()*(portrait?110:150),n=5+Math.floor(rnd()*5),ph=[rnd()*6,rnd()*6,rnd()*6];
  for(let i=n;i>=1;i--)terr+=`<path d="${blob(cx,cy,R*i/n,[ph[0]+i*.3,ph[1]-i*.2,ph[2]])}" fill="none" stroke="var(--contour)" stroke-width="${i%4===0?1.6:.8}" opacity="${i%4===0?.6:.42}"/>`}
 const rv=[];for(let i=0;i<=8;i++){rv.push([Math.round(portrait?60+(i%2?90:0)+rnd()*60:W*(i/8)),Math.round(portrait?H*(i/8):H*.86-(i%2?60:0)-rnd()*40)])}
 terr+=`<path d="${smooth(rv)}" fill="none" stroke="var(--water)" stroke-width="3" opacity=".55"/>`;
 // grid
 let grid='';const step=100;
 for(let x=step;x<W;x+=step)grid+=`<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="var(--grid)"/><text x="${x+3}" y="16" font-size="12" fill="var(--soft)" direction="ltr" font-family="Frank Ruhl Libre">${170+x/step}</text>`;
 for(let y=step;y<H;y+=step)grid+=`<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="var(--grid)"/><text x="4" y="${y-4}" font-size="12" fill="var(--soft)" direction="ltr" font-family="Frank Ruhl Libre">${640-y/step}</text>`;
 // zones
 let zn='';zones.forEach(z=>{const l=LEGS[z.li],arr=legs[z.li],d=arr.filter(stDone).length;
  zn+=`<rect x="${z.x0+6}" y="${z.y0+6}" width="${z.x1-z.x0-12}" height="${z.y1-z.y0-12}" fill="var(--veg)" opacity=".35" stroke="var(--ink)" stroke-dasharray="2 6" stroke-opacity=".35"/>`;
  zn+=`<text x="${z.x1-20}" y="${z.y0+62}" direction="rtl" font-family="Karantina" font-weight="700" font-size="${portrait?50:46}" fill="var(--ink)">${esc(SHORT[l.id])}</text>`;
  zn+=`<text x="${z.x1-20}" y="${z.y0+88}" direction="rtl" font-size="15" fill="var(--soft)" font-family="Frank Ruhl Libre">${d} מתוך ${arr.length} תחנות</text>`;
  if(d===arr.length){const cx=(z.x0+z.x1)/2-(portrait?60:20),cy=z.y1-(portrait?50:90);zn+=`<g transform="translate(${cx} ${cy}) rotate(-12)" opacity=".85"><rect x="-70" y="-28" width="140" height="56" rx="6" fill="none" stroke="var(--over)" stroke-width="4"/><text x="0" y="12" text-anchor="middle" font-family="Karantina" font-weight="700" font-size="36" fill="var(--over)">הוסמך</text></g>`}});
 // route
 const P=ST.map(s=>pos[s.id]);let route='';
 for(let i=0;i<P.length-1;i++){const done=stDone(ST[i]),cross=ST[i].leg!==ST[i+1].leg,[a,b]=[P[i],P[i+1]];const dy=portrait?0:(a[1]>H/2?70:-70),dx=portrait?60:0;const dd=cross?`M${a[0]},${a[1]}C${a[0]+dx},${a[1]+dy} ${b[0]+dx},${b[1]+dy} ${b[0]},${b[1]}`:`M${a[0]},${a[1]}L${b[0]},${b[1]}`;route+=`<path d="${dd}" fill="none" stroke="var(--over)" stroke-width="${done?4:2.5}" ${done?'':'stroke-dasharray="7 7"'} stroke-linecap="round"/>`}
 const nx=nextSt();
 const dots=ST.map((s,i)=>{const [x,y]=pos[s.id],d=stDone(s),p=!d&&stStarted(s),cur=s===nx;
  return `<g class="stn" role="link" tabindex="0" data-s="${s.id}" aria-label="תחנה ${i+1}: ${esc(s.t)}">
  ${cur&&!reduce?`<circle class="ping" cx="${x}" cy="${y}" r="15" fill="none" stroke="var(--over)" stroke-width="3"/>`:''}
  <circle class="dot" cx="${x}" cy="${y}" r="15" fill="${d?'var(--over)':'var(--paper)'}" stroke="${d||p||cur?'var(--over)':'var(--ink)'}" stroke-width="${cur?4:2.5}"/>
  ${p?`<path d="M${x},${y-15} A15,15 0 0 0 ${x},${y+15} Z" fill="var(--over)"/>`:''}
  <text x="${x}" y="${y+6}" text-anchor="middle" font-family="Frank Ruhl Libre" font-weight="700" font-size="17" fill="${d?'#fff':'var(--ink)'}">${i+1}</text>
  ${(()=>{const L=wrap(s.t,portrait?30:17),fs=portrait?17:15;return `<text class="lbl" x="${x-24}" y="${y+6-(L.length-1)*fs*.55}" direction="rtl" font-family="Frank Ruhl Libre" font-size="${fs}" fill="var(--ink)" paint-order="stroke" stroke="var(--sheet)" stroke-width="5" stroke-linejoin="round">${L.map((l,j)=>`<tspan x="${x-24}" dy="${j?fs*1.1:0}">${esc(l)}</tspan>`).join('')}</text>`})()}</g>`}).join('');
 return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="מפת המסלול: ${ST.length} תחנות ב-4 קטעים"><rect width="${W}" height="${H}" fill="var(--sheet)"/>${terr}${grid}${zn}${route}${dots}</svg>`;
}

/* ---------- top bar & drawer ---------- */
function links(r){const w=Object.keys(S.wrong).length;
 $('#links').innerHTML=[['map','מפה'],['index','כל התחנות'],['review',`תיק טעויות${w?`<span class="n">${w}</span>`:''}`],['exam','מבחן הסמכה'],['cards','כרטיסיות'],['night','לילה לפני']].map(([h,t])=>h==='index'?`<a href="#" data-drawer>${t}</a>`:`<a href="#${h}" class="${r===h?'on':''}">${t}</a>`).join('');
 $('#links').querySelector('[data-drawer]').onclick=e=>{e.preventDefault();drawer(true)}}
function drawer(on){const d=$('#drawer');if(on){d.innerHTML=`<button class="x" aria-label="סגירה">×</button><h2 style="font-size:40px">כל התחנות</h2><p class="mn">אפשר לקפוץ לכל תחנה, בכל סדר.</p>
 <p><a href="#map">מפה</a><a href="#review">תיק טעויות</a><a href="#exam">מבחן הסמכה</a><a href="#cards">כרטיסיות</a><a href="#night">לילה לפני</a><a href="#sync">העברת התקדמות בין מכשירים</a></p>
 ${LEGS.map(l=>`<h3>${esc(l.name)}</h3>${ST.filter(s=>s.leg===l.id).map(s=>`<a href="#st/${s.id}" class="${stDone(s)?'done':''}"><span class="k">${SI[s.id]+1}</span>${esc(s.t)}</a>`).join('')}`).join('')}`;
 d.querySelector('.x').onclick=()=>drawer(false);d.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>drawer(false)))}
 d.classList.toggle('on',on);$('#menu').setAttribute('aria-expanded',on)}
$('#menu').onclick=()=>drawer(!$('#drawer').classList.contains('on'));

/* ---------- HOME / MAP ---------- */
function home(){
 const nx=nextSt(),done=ST.filter(stDone).length,days=Math.max(0,Math.ceil((EXAM-new Date())/864e5));
 const port=matchMedia('(max-width:980px)').matches;
 app.innerHTML=`<div class="home"><div class="sheet" id="sheet">${mapSVG(port)}</div>
 <div class="legend lt"><div><h1>מסלול ההכנה</h1><p class="sub">25 תחנות בארבעה קטעים, לפי חומרי המכינה. כל תחנה היא תדריך, תרגיל, ולפעמים קטע וידאו, ונגמרת במחסום של כמה שאלות.</p></div>
 <a class="go" href="#st/${nx.id}">${done?'ממשיכים':'מתחילים'} בתחנה ${SI[nx.id]+1}<b>${esc(nx.t)}</b></a>
 <div class="tally"><div><b>${done}</b><span>תחנות עברו</span></div><div><b>${S.stats.a?Math.round(S.stats.c/S.stats.a*100)+'%':'-'}</b><span>תשובות נכונות</span></div><div><b>${days}</b><span>ימים למבחן</span></div></div>
 </div><div class="legend lb"><div class="keymap"><span><i></i>טרם התחלת</span><span><i class="p"></i>בתהליך</span><span><i class="d"></i>עברת את המחסום</span><span>הקו המקווקו מראה את המשך המסלול. אפשר ללחוץ על כל תחנה.</span></div>
 <div class="tools"><a href="#review">תיק טעויות <small>${Object.keys(S.wrong).length} שאלות</small></a><a href="#exam">מבחן הסמכה <small>${ALLQ.length} שאלות</small></a><a href="#exam/k201">סיכום אסלאם 201 <small>${QK.length} שאלות</small></a><a href="#cards">כרטיסיות <small>${TERMS.length} מושגים</small></a><a href="#night">לילה לפני <small>כל העיקר בעמוד אחד</small></a></div></div></div>`;
 app.querySelectorAll('.stn').forEach(g=>{const go=()=>location.hash='st/'+g.dataset.s;g.onclick=go;g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}});
}

/* ---------- STATION ---------- */
let YTP=null,ytReady=null;
function loadYT(){if(ytReady)return ytReady;ytReady=new Promise(res=>{if(window.YT&&YT.Player)return res();window.onYouTubeIframeAPIReady=res;const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=()=>res('fail');document.head.appendChild(s)});return ytReady}

function station(id,step){
 const s=ST.find(x=>x.id===id);if(!s)return home();
 S.last=id;S.visits[id]=(S.visits[id]||0)+1;save();
 const stp=steps(s);step=stp.includes(step)?step:stp[0];
 const i=SI[id],leg=legOf(s.leg),prev=ST[i-1],next=ST[i+1];
 app.innerHTML=`<div class="wrap"><div class="crumb"><a href="#map">מפה</a><span>/</span><span>${esc(leg.name)}</span><span>/</span><span>תחנה ${i+1} מתוך ${ST.length}</span></div>
 <div class="sthead">${stDone(s)?`<div class="passed" id="stamp">עבר</div>`:''}<h1>${esc(s.t)}</h1><div class="src">מקורות: ${s.sec.map(([p,k])=>ltr(esc(byPart[p].sections[k].src||''))).filter((v,j,a)=>a.indexOf(v)===j).join('; ')}</div></div>
 <nav class="rail" style="--n:${stp.length}" aria-label="שלבי התחנה">${stp.map(k=>`<button data-k="${k}" class="${k===step?'on':''} ${stepDone(s,k)?'ok':''}" aria-current="${k===step}">${STEPNAME[k]}</button>`).join('')}</nav>
 <div id="panel" class="panel"></div>
 <div class="next">${prev?`<a class="ghost" href="#st/${prev.id}" style="text-decoration:none;color:var(--ink)">תחנה קודמת</a>`:'<span></span>'}${next?`<a class="ghost" href="#st/${next.id}" style="text-decoration:none;color:var(--ink)">לתחנה הבאה: ${esc(next.t)}</a>`:`<a class="ghost" href="#exam" style="text-decoration:none;color:var(--ink)">למבחן ההסמכה</a>`}</div></div>`;
 app.querySelectorAll('.rail button').forEach(b=>b.onclick=()=>{history.replaceState(null,'',`#st/${id}/${b.dataset.k}`);station(id,b.dataset.k);$('.rail').scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'})});
 const P=$('#panel');const advance=()=>{const k=stp[stp.indexOf(step)+1];if(k){history.replaceState(null,'',`#st/${id}/${k}`);station(id,k);$('.rail').scrollIntoView({block:'start'})}};
 if(step==='brief')brief(s,P,advance);else if(step==='ex')exercise(s,P,advance);else if(step==='clips')clips(s,P,advance);else checkpoint(s,P);
}

function brief(s,P,advance){
 let recall=S.read[s.id]?true:false;
 const draw=()=>{P.innerHTML=`<div class="modebar"><div class="seg" role="group" aria-label="מצב תדריך"><button data-m="0" class="${recall?'':'on'}">קריאה</button><button data-m="1" class="${recall?'on':''}">שינון</button></div>
 <span class="mn">${recall?'המונחים מושחרים. נסה לשחזר כל אחד, ורק אז לחץ כדי לחשוף.':'קרא את התדריך. אחר כך עבור לשינון: המונחים יושחרו.'}</span>${recall?'<button class="ghost" id="all">חשוף הכל</button>':''}</div>
 <div class="${recall?'recall':''}">${s.sec.map(([p,k])=>{const x=byPart[p].sections[k];return `<article class="brief"><div class="from">${ltr(esc(x.src||''))}</div><h2>${esc(x.h)}</h2>${x.html}</article>`}).join('')}</div>
 <div class="next"><span></span><button class="primary" id="adv">קראתי, לתרגיל</button></div>`;
 P.querySelectorAll('.seg button').forEach(b=>b.onclick=()=>{recall=b.dataset.m==='1';draw()});
 if(recall){P.querySelectorAll('.brief b,.brief strong').forEach(b=>{if(b.closest('th'))return;b.tabIndex=0;b.setAttribute('role','button');const rv=()=>{b.classList.add('rv');b.removeAttribute('role');b.tabIndex=-1};b.onclick=rv;b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();rv()}}});$('#all').onclick=()=>P.querySelectorAll('.brief b,.brief strong').forEach(b=>b.classList.add('rv'))}
 P.querySelectorAll('.clip[data-clip]').forEach(b=>{const c=CLIPS[b.dataset.clip];b.textContent=c&&c.e?ltr(`קטע וידאו ${fmt(c.s)}–${fmt(c.e)}`):'הרצאה מלאה';b.onclick=()=>{history.replaceState(null,'',`#st/${s.id}/clips`);station(s.id,'clips');pendingClip=b.dataset.clip}});
 $('#adv').onclick=()=>{S.read[s.id]=1;save();advance()}};
 draw();
}

/* ---------- exercises ---------- */
function finishEx(s,P,score,total,advance){S.ex[s.id]=Math.round(score/total*100);save();
 const r=document.createElement('div');r.className='res'+(score/total<.7?' badr':'');r.innerHTML=`<b>${score} מתוך ${total}.</b> ${score===total?'מדויק.':'הפריטים המסומנים באדום שגויים, והתשובה הנכונה מופיעה לידם.'}`;
 const n=document.createElement('div');n.className='next';n.innerHTML=`<button class="ghost" id="again">שוב מההתחלה</button><button class="primary" id="adv2">המשך</button>`;
 P.querySelector('.ex').append(r,n);$('#again').onclick=()=>exercise(s,P,advance);$('#adv2').onclick=advance;
 P.querySelector('.rail')}
function exercise(s,P,advance){
 const e=s.ex;const head=`<div class="ex"><div class="pr">${esc(e.prompt)}</div>`;
 if(e.type==='sort'){
  let sel=null;const place={};const items=shuf(e.items.map((it,i)=>({t:it[0],b:it[1],i})));
  const draw=()=>{P.innerHTML=`${head}<p class="hint">בחר פריט, ואז לחץ על העמודה שאליה הוא שייך.</p><div class="pool">${items.filter(x=>place[x.i]==null).map(x=>`<button class="tag ${sel===x.i?'sel':''}" data-i="${x.i}">${esc(x.t)}</button>`).join('')||'<span class="mn">כל הפריטים שובצו.</span>'}</div>
   <div class="buckets">${e.buckets.map((b,bi)=>`<div class="bucket ${sel!=null?'hot':''}" data-b="${bi}" role="button" tabindex="0"><h4>${esc(b)}</h4>${items.filter(x=>place[x.i]===bi).map(x=>`<button class="tag" data-back="${x.i}">${esc(x.t)}</button>`).join('')}</div>`).join('')}</div>
   <div class="next"><span></span><button class="primary" id="chk" ${Object.keys(place).length<items.length?'disabled':''}>בדוק</button></div></div>`;
   P.querySelectorAll('.pool .tag').forEach(b=>b.onclick=()=>{sel=+b.dataset.i;draw()});
   P.querySelectorAll('.bucket').forEach(b=>{const put=()=>{if(sel==null)return;place[sel]=+b.dataset.b;sel=null;draw()};b.onclick=ev=>{if(ev.target.dataset.back!=null)return;put()};b.onkeydown=ev=>{if(ev.key==='Enter')put()}});
   P.querySelectorAll('[data-back]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();if(sel!=null){place[sel]=+b.closest('.bucket').dataset.b;sel=null}else delete place[b.dataset.back];draw()});
   const c=$('#chk');if(c)c.onclick=()=>{let ok=0;P.querySelectorAll('[data-back]').forEach(b=>{const x=items.find(y=>y.i==b.dataset.back);if(place[x.i]===x.b){ok++;b.classList.add('good')}else{b.classList.add('bad');b.insertAdjacentHTML('beforeend',` ← ${esc(e.buckets[x.b])}`)}b.disabled=true});c.remove();P.querySelectorAll('.bucket').forEach(b=>b.classList.remove('hot'));finishEx(s,P,ok,items.length,advance)}};
  draw();return}
 if(e.type==='match'){
  const L=shuf(e.pairs.map((p,i)=>({t:p[0],i}))),R=shuf(e.pairs.map((p,i)=>({t:p[1],i})));let a=null,ok=0,miss=0;const done=new Set();
  const draw=()=>{P.innerHTML=`${head}<p class="hint">בחר פריט בעמודה הימנית ואת ההתאמה שלו בשמאלית.</p><div class="mcols"><div class="col">${L.map(x=>`<button class="tag ${a===x.i?'sel':''} ${done.has(x.i)?'good pairdone':''}" data-l="${x.i}" ${done.has(x.i)?'disabled':''}>${esc(x.t)}</button>`).join('')}</div>
   <div class="col">${R.map(x=>`<button class="tag ${done.has(x.i)?'good pairdone':''}" data-r="${x.i}" ${done.has(x.i)?'disabled':''}>${esc(x.t)}</button>`).join('')}</div></div><div id="mfb" class="mn" style="margin-top:10px">טעויות: ${miss}</div></div>`;
   P.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{a=+b.dataset.l;draw()});
   P.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{if(a==null)return;if(+b.dataset.r===a){done.add(a);ok++;a=null;draw();if(done.size===L.length)finishEx(s,P,Math.max(0,L.length-miss),L.length,advance)}else{miss++;b.classList.add('bad');setTimeout(()=>{a=null;draw()},500)}})};
  draw();return}
 if(e.type==='order'){
  let arr=shuf(e.items.map((t,i)=>({t,i})));if(arr.every((x,k)=>x.i===k))arr.reverse();
  const draw=(checked)=>{P.innerHTML=`${head}<p class="hint">הזז כל שורה עם החצים עד שהסדר נכון.</p><div class="ord">${arr.map((x,k)=>`<div class="ordrow ${checked?(x.i===k?'good':'bad'):''}"><span>${esc(x.t)}</span>${checked?'':`<button class="mv" data-k="${k}" data-d="-1" aria-label="הזז למעלה" ${k?'':'disabled'}>▲</button><button class="mv" data-k="${k}" data-d="1" aria-label="הזז למטה" ${k<arr.length-1?'':'disabled'}>▼</button>`}</div>`).join('')}</div>
   ${checked?`<div class="mn" style="margin-top:8px">הסדר הנכון: ${e.items.map((t,k)=>`${k+1}. ${esc(t)}`).join(' &nbsp; ')}</div>`:`<div class="next"><span></span><button class="primary" id="chk">בדוק</button></div>`}</div>`;
   P.querySelectorAll('.mv').forEach(b=>b.onclick=()=>{const k=+b.dataset.k,d=+b.dataset.d;[arr[k],arr[k+d]]=[arr[k+d],arr[k]];draw();P.querySelectorAll('.mv')[Math.min(arr.length*2-1,Math.max(0,(k+d)*2+(d>0?1:0)))]?.focus()});
   const c=$('#chk');if(c)c.onclick=()=>{draw(true);finishEx(s,P,arr.filter((x,k)=>x.i===k).length,arr.length,advance)}};
  draw();return}
 if(e.type==='tf'||e.type==='decode'){
  const items=e.type==='tf'?e.items.map(([t,v,x])=>({cue:t,o:['אמת','שקר'],a:v?0:1,x})):e.items;let ok=0,n=0;
  P.innerHTML=`${head}${items.map((it,k)=>`<div class="${e.type==='decode'?'decode':'tfrow'}" data-k="${k}">${e.type==='decode'?`<div class="cue">${esc(it.cue)}</div>`:`<p>${esc(it.cue)}</p>`}<div class="btns" style="display:flex;gap:8px;flex-wrap:wrap">${it.o.map((o,j)=>`<button class="${e.type==='decode'?'opt':''}" data-j="${j}" style="${e.type==='decode'?'width:auto;margin:0':''}">${esc(o)}</button>`).join('')}</div><div class="fb"></div></div>`).join('')}</div>`;
  P.querySelectorAll('[data-k]').forEach(row=>{const it=items[+row.dataset.k];row.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{const j=+b.dataset.j,good=j===it.a;n++;if(good)ok++;
   row.querySelectorAll('[data-j]').forEach(x=>{x.disabled=true;if(+x.dataset.j===it.a)x.classList.add(e.type==='decode'?'ok':'good')});if(!good)b.classList.add(e.type==='decode'?'no':'bad');
   row.querySelector('.fb').innerHTML=`<div class="exp">${good?'נכון. ':'לא. '}${esc(it.x)}</div>`;if(n===items.length)finishEx(s,P,ok,items.length,advance)})});
  return}
}

/* ---------- clips ---------- */
let pendingClip=null;
function clips(s,P,advance){
 const list=s.clips.filter(c=>CLIPS[c]);let cur=pendingClip&&list.includes(pendingClip)?pendingClip:(list.find(c=>!S.clips[c])||list[0]);pendingClip=null;
 const v=c=>VIDEOS[CLIPS[c].v];
 const yturl=c=>`https://www.youtube.com/watch?v=${v(c).id}&t=${CLIPS[c].s}s`;
 P.innerHTML=`<div class="player" id="pl"><div id="ytp"></div></div><p id="nowt" style="font-weight:700;margin:10px 0 0"></p><a class="openyt" id="oy" target="_blank" rel="noopener">פתח ביוטיוב</a>
 <div class="cliplist">${list.map(c=>{const k=CLIPS[c];return `<button class="cl" data-c="${c}"><span class="tm">${k.e?`${fmt(k.s)}–${fmt(k.e)}`:VIDEOS[k.v].len}</span><span>${esc(k.t)}<br><small class="mn">${esc(v(c).by)}</small></span><span class="w ${S.clips[c]?'y':''}">${S.clips[c]?'נצפה':k.e?fmt(k.e-k.s):'מלאה'}</span></button>`}).join('')}</div>
 <p class="mn">קטע מסומן כ"נצפה" כשהוא מסתיים. אפשר גם לסמן ידנית.</p>
 <div class="next"><button class="ghost" id="mark">סמן את הקטע כנצפה</button><button class="primary" id="adv">למחסום</button></div>`;
 const setNow=()=>{const k=CLIPS[cur];$('#nowt').textContent=k.t;$('#oy').href=yturl(cur);$('#oy').textContent=k.e?ltr(`פתח ביוטיוב מ-${fmt(k.s)}`):'פתח ביוטיוב';P.querySelectorAll('.cl').forEach(b=>b.classList.toggle('on',b.dataset.c===cur))};
 const watched=c=>{S.clips[c]=1;save();const w=P.querySelector(`.cl[data-c="${c}"] .w`);if(w){w.textContent='נצפה';w.classList.add('y')};const rb=document.querySelector('.rail button[data-k="clips"]');if(rb&&stepDone(s,'clips'))rb.classList.add('ok')};
 const fail=()=>{if(!$('#pl'))return;$('#pl').innerHTML=`<div class="fallback"><div><p>הנגן לא נטען כאן.</p><a class="primary" style="text-decoration:none;display:inline-block" href="${yturl(cur)}" target="_blank" rel="noopener">${ltr(`צפה ביוטיוב מ-${fmt(CLIPS[cur].s)}`)}</a></div></div>`};
 const play=(auto)=>{setNow();const k=CLIPS[cur];
  loadYT().then(r=>{if(!$('#pl'))return;if(r==='fail'||!window.YT){fail();return}
   if(!$('#ytp')){$('#pl').innerHTML='<div id="ytp"></div>'}
   try{YTP&&YTP.destroy&&YTP.destroy()}catch(e){}
   YTP=new YT.Player('ytp',{videoId:v(cur).id,host:'https://www.youtube-nocookie.com',playerVars:{start:k.s||0,...(k.e?{end:k.e}:{}),rel:0,modestbranding:1,hl:'he',autoplay:auto?1:0,playsinline:1},
    events:{onStateChange:ev=>{if(ev.data===0)watched(cur)},onError:()=>fail()}})})};
 P.querySelectorAll('.cl').forEach(b=>b.onclick=()=>{cur=b.dataset.c;play(true)});
 $('#mark').onclick=()=>watched(cur);$('#adv').onclick=advance;
 play(false);
}

/* ---------- quiz core ---------- */
function record(q,ok){S.stats.a++;if(ok){S.stats.c++;delete S.wrong[q.id]}else S.wrong[q.id]=(S.wrong[q.id]||0)+1;save()}
const prep=q=>({...q,ord:q.o.length===2?[0,1]:shuf(q.o.map((_,i)=>i))});
function runQuiz(P,qs,{mode='practice',title='',onEnd}){
 let i=0;const ans=[];const t0=Date.now();qs=qs.map(prep);
 const show=()=>{const q=qs[i];P.innerHTML=`<div class="q"><div class="pbar"><i style="width:${i/qs.length*100}%"></i></div><div class="meta"><span>${esc(title)} שאלה ${i+1} מתוך ${qs.length}</span><span>${q.src==='k201'?'מאגר קמנ"ים 201':esc(LEGS.find(l=>l.id===ST[SI[q.st]].leg).name)+(q.src==='sum'?', שאלה מסכמת':'')}</span></div>
  <div class="qq">${esc(q.q)}</div>${q.ord.map(k=>`<button class="opt" data-k="${k}">${esc(q.o[k])}</button>`).join('')}<div id="fb"></div>
  <div class="next"><span></span><button class="primary" id="nx" hidden>${i+1<qs.length?'הבאה':'סיום'}</button></div></div>`;
  P.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const k=+b.dataset.k,ok=k===q.a;ans[i]=k;record(q,ok);P.querySelectorAll('.opt').forEach(o=>o.disabled=true);
   if(mode==='practice'){P.querySelectorAll('.opt').forEach(o=>{if(+o.dataset.k===q.a)o.classList.add('ok')});if(!ok)b.classList.add('no');$('#fb').innerHTML=`<div class="exp"><b>${ok?'נכון.':'לא נכון.'}</b> ${ltr(esc(q.x||(ok?'':'התשובה הנכונה: '+q.o[q.a]+'.')))} <a href="#st/${q.st}">לתחנה</a></div>`;$('#nx').hidden=false;$('#nx').focus()}
   else{b.classList.add('pick');setTimeout(nxt,220)}});$('#nx').onclick=nxt};
 const nxt=()=>{i++;i<qs.length?show():end()};
 const end=()=>{const c=qs.filter((q,k)=>ans[k]===q.a).length,pct=Math.round(c/qs.length*100);const bad=qs.map((q,k)=>[q,k]).filter(([q,k])=>ans[k]!==q.a);
  P.innerHTML=`<div class="q"><div class="score">${pct}%</div><p style="font-size:20px;margin:4px 0 12px">${c} מתוך ${qs.length} נכונות${mode==='exam'?`, בזמן ${fmt((Date.now()-t0)/1000)}`:''}.</p><div id="after"></div></div>
  ${bad.length?`<div class="q"><h2 style="font-size:40px">מה לחזור עליו</h2>${bad.map(([q,k])=>`<div style="border-top:1px solid var(--grid);padding:10px 0"><b>${esc(q.q)}</b><br><span class="warn">ענית: ${esc(q.o[ans[k]]??'-')}</span><br>נכון: <b>${esc(q.o[q.a])}</b><div class="mn">${ltr(esc(q.x||''))} <a href="#st/${q.st}">לתחנה ${SI[q.st]+1}</a></div></div>`).join('')}</div>`:''}`;
  onEnd&&onEnd(pct,$('#after'))};
 show();
}
function checkpoint(s,P){
 const pool=shuf(stQs(s.id)).slice(0,6);
 P.innerHTML=`<p class="mn">${pool.length} שאלות. 80% ומעלה מסמנים את התחנה כ"עברה" על המפה. אפשר לחזור על המחסום כמה שרוצים.</p><div id="cpq"></div>`;
 runQuiz($('#cpq'),pool,{title:'מחסום.',onEnd:(pct,el)=>{const was=stDone(s);S.cp[s.id]=Math.max(S.cp[s.id]||0,pct);save();const i=SI[s.id],nx=ST[i+1];
  el.innerHTML=pct>=80?`<p>${was?'שיפרת את התוצאה.':'התחנה סומנה כעברה על המפה.'}</p><div class="next"><a class="ghost" href="#map" style="text-decoration:none;color:var(--ink)">למפה</a>${nx?`<a class="primary" href="#st/${nx.id}" style="text-decoration:none">לתחנה ${i+2}</a>`:'<a class="primary" href="#exam" style="text-decoration:none">למבחן ההסמכה</a>'}</div>`:`<p>צריך 80%. כדאי לעבור שוב על התדריך במצב שינון ולנסות שוב.</p><div class="next"><button class="ghost" id="rb">לתדריך</button><button class="primary" id="ra">נסה שוב</button></div>`;
  if(pct>=80&&!was){const h=$('.sthead');h.insertAdjacentHTML('afterbegin',`<div class="passed anim">עבר</div>`);document.querySelector('.rail button[data-k="cp"]').classList.add('ok')}
  const rb=$('#rb');if(rb){rb.onclick=()=>{history.replaceState(null,'',`#st/${s.id}/brief`);station(s.id,'brief')};$('#ra').onclick=()=>checkpoint(s,P)}}});
}

/* ---------- pages ---------- */
function page(h,lead,body){app.innerHTML=`<div class="wrap page"><h1>${h}</h1><p class="lead">${lead}</p>${body}</div>`}
function exam(){
 const sel=new Set(LEGS.map(l=>l.id));const bk=new Set(['sum','site']);let n=40,mode='exam';
 const fromHash=(location.hash.split('/')[1]||'');if(fromHash==='k201'){bk.clear();bk.add('k201');sel.clear();sel.add('L4')}
 const draw=()=>{const pool=ALLQ.filter(q=>bk.has(q.src)&&sel.has(ST[SI[q.st]].leg));
  page('מבחן הסמכה','שאלות מכל המסלול, בלי משוב עד הסוף ועם שעון. בסיום תקבל ציון ורשימה של מה לחזור עליו.',`<div class="q"><h3 style="font-size:28px">מאגר</h3><div class="chips" id="bk">${BANKS.map(([k,t,c])=>`<button class="chip ${bk.has(k)?'on':''}" data-b="${k}">${esc(t)} <small>(${c})</small></button>`).join('')}</div>
  <p class="mn" style="margin:6px 0 0">השאלות המסכמות לא מופיעות במחסומים של התחנות. מאגר קמנ"ים 201 עוסק רק באסלאם. אפשר לבחור כמה מאגרים יחד.</p>
  <h3 style="font-size:28px;margin-top:14px">קטעים</h3><div class="chips" id="lg">${LEGS.map(l=>`<button class="chip ${sel.has(l.id)?'on':''}" data-l="${l.id}">${esc(l.name)}</button>`).join('')}</div>
  <h3 style="font-size:28px;margin-top:14px">אורך</h3><div class="chips" id="ln">${[20,40,80].map(x=>`<button class="chip ${n===x?'on':''}" data-n="${x}">${x} שאלות</button>`).join('')}</div>
  <h3 style="font-size:28px;margin-top:14px">משוב</h3><div class="chips" id="md"><button class="chip ${mode==='exam'?'on':''}" data-m="exam">רק בסוף</button><button class="chip ${mode==='practice'?'on':''}" data-m="practice">אחרי כל שאלה</button></div>
  <div class="next"><span></span><button class="primary" id="go" ${pool.length?'':'disabled'}>התחל ${Math.min(n,pool.length)} שאלות</button></div></div><div id="ex"></div>`);
  app.querySelectorAll('#bk .chip').forEach(b=>b.onclick=()=>{bk.has(b.dataset.b)?bk.delete(b.dataset.b):bk.add(b.dataset.b);draw()});
  app.querySelectorAll('#lg .chip').forEach(b=>b.onclick=()=>{sel.has(b.dataset.l)?sel.delete(b.dataset.l):sel.add(b.dataset.l);draw()});
  app.querySelectorAll('#ln .chip').forEach(b=>b.onclick=()=>{n=+b.dataset.n;draw()});
  app.querySelectorAll('#md .chip').forEach(b=>b.onclick=()=>{mode=b.dataset.m;draw()});
  $('#go').onclick=()=>{const qs=shuf(pool).slice(0,n);app.querySelector('.q').remove();runQuiz($('#ex'),qs,{mode,onEnd:(p,el)=>{el.innerHTML=`<div class="next"><a class="ghost" href="#map" style="text-decoration:none;color:var(--ink)">למפה</a><button class="primary" id="ag">מבחן נוסף</button></div>`;$('#ag').onclick=draw}})}};
 draw();
}
function review(){
 const qs=ALLQ.filter(q=>S.wrong[q.id]).sort((a,b)=>S.wrong[b.id]-S.wrong[a.id]);
 page('תיק טעויות',qs.length?`${qs.length} שאלות שטעית בהן. תשובה נכונה מוציאה את השאלה מהתיק.`:'התיק ריק. כל טעות במחסום או במבחן נכנסת לכאן, עד שעונים עליה נכון.',qs.length?`<div id="rv"></div>`:`<a class="primary" href="#st/${nextSt().id}" style="text-decoration:none;display:inline-block">לתחנה הבאה במסלול</a>`);
 if(qs.length)runQuiz($('#rv'),qs.slice(0,15),{title:'תיק טעויות.',onEnd:(p,el)=>{el.innerHTML=`<div class="next"><span></span><button class="primary" id="ag">סבב נוסף</button></div>`;$('#ag').onclick=review}});
}
function cards(){
 let f='all',term='';const fl=new Set();
 page('כרטיסיות',`${TERMS.length} מושגים מכל המסלול. לחיצה הופכת כרטיס.`,`<input class="search" id="se" type="search" placeholder="חיפוש מושג או הגדרה" aria-label="חיפוש"><div class="chips" id="cf" style="margin:12px 0">${[['all','הכל'],...LEGS.map(l=>[l.id,l.name])].map(([k,t])=>`<button class="chip ${k===f?'on':''}" data-k="${k}">${esc(t)}</button>`).join('')}</div><div class="fgrid" id="fg"></div>`);
 const legP={p1:'L1',p2:'L2',p3:'L3',p4a:'L4',p4b:'L4',p4c:'L4',p4d:'L4'};
 const draw=()=>{const list=TERMS.filter(([a,b,p])=>(f==='all'||legP[p]===f)&&(!term||(a+b).includes(term)));
  $('#fg').innerHTML=list.length?list.map(([a,b])=>`<button class="fc ${fl.has(a)?'flip':''}" data-a="${esc(a)}"><span class="in"><span class="f">${esc(a)}</span><span class="b">${esc(b)}</span></span></button>`).join(''):'<p class="mn">לא נמצא מושג. נסה מילה אחרת.</p>';
  app.querySelectorAll('.fc').forEach(b=>b.onclick=()=>{const a=b.dataset.a;fl.has(a)?fl.delete(a):fl.add(a);b.classList.toggle('flip')})};
 $('#se').oninput=e=>{term=e.target.value.trim();draw()};
 app.querySelectorAll('#cf .chip').forEach(b=>b.onclick=()=>{f=b.dataset.k;app.querySelectorAll('#cf .chip').forEach(x=>x.classList.toggle('on',x===b));draw()});draw();
}
function night(){
 const tmp=document.createElement('div');
 const body=LEGS.map(l=>`<section><h2>${esc(l.name)}</h2>${ST.filter(s=>s.leg===l.id).map(s=>{const blocks=s.sec.map(([p,k])=>{tmp.innerHTML=byPart[p].sections[k].html;return [...tmp.querySelectorAll('.key,.t')].slice(0,2).map(n=>n.outerHTML).join('')}).join('');return blocks?`<h3 style="font-size:30px;margin:16px 0 4px"><a href="#st/${s.id}" style="color:inherit">${SI[s.id]+1}. ${esc(s.t)}</a></h3>${blocks}`:''}).join('')}</section>`).join('');
 page('לילה לפני','העיקר מכל תחנה בעמוד אחד: הטבלאות והמסגרות המרכזיות, לפי סדר המסלול.',`<div class="night">${body}</div>`);
}
function sync(){
 const code=btoa(unescape(encodeURIComponent(JSON.stringify(S))));
 page('העברת התקדמות','ההתקדמות נשמרת בדפדפן. כדי להמשיך במכשיר אחר, העתק את הקוד והדבק אותו שם.',`<div class="q"><h3 style="font-size:28px">הקוד שלך</h3><textarea rows="4" readonly id="c1">${code}</textarea><div class="next"><span id="cpm" class="mn"></span><button class="primary" id="cp">העתק קוד</button></div></div>
 <div class="q"><h3 style="font-size:28px">טעינת קוד ממכשיר אחר</h3><textarea rows="4" id="c2" placeholder="הדבק כאן את הקוד"></textarea><div class="next"><span id="ldm" class="mn"></span><button class="primary" id="ld">טען התקדמות</button></div></div>`);
 $('#cp').onclick=()=>{navigator.clipboard?.writeText(code).then(()=>$('#cpm').textContent='הקוד הועתק.',()=>{$('#c1').select();$('#cpm').textContent='סמן והעתק ידנית.'})};
 $('#ld').onclick=()=>{try{const v=JSON.parse(decodeURIComponent(escape(atob($('#c2').value.trim()))));S=Object.assign({},S0,v);save();$('#ldm').textContent='ההתקדמות נטענה.'}catch(e){$('#ldm').textContent='הקוד לא תקין. ודא שהעתקת את כולו.'}};
}

/* ---------- router ---------- */
let lastPort=null;
function route(){
 drawer(false);try{YTP&&YTP.destroy&&YTP.destroy()}catch(e){}YTP=null;
 const r=(location.hash||'#map').slice(1);const [a,b,c]=r.split('/');
 links(a||'map');
 if(a==='st')station(b,c);else if(a==='exam')exam();else if(a==='review')review();else if(a==='cards')cards();else if(a==='night')night();else if(a==='sync')sync();else home();
 window.scrollTo(0,0);
}
addEventListener('hashchange',route);
addEventListener('resize',()=>{const p=matchMedia('(max-width:980px)').matches;if(lastPort!==null&&p!==lastPort&&$('#sheet'))home();lastPort=p});
lastPort=matchMedia('(max-width:980px)').matches;
route();
}

/* ---------- ראשי תיבות ומושגים: הסבר בריחוף/הקשה ----------
   ראשי תיבות (ABBR): קו מנוקד, בכל מופע.
   מושגים חוזרים (CONCEPTS): קו מקווקו, רק במופע הראשון בכל קטע, עם קישור לתחנה שמסבירה אותם במלואם.
   לא מסמנים במקומות שבהם ההסבר יסגיר תשובה: שאלה שלא נענתה, תרגיל, כרטיסייה. */
(()=>{
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const HEB='\\u05D0-\\u05EA';
 const rxEsc=k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/"/g,'["״]').replace(/'/g,"['׳]");
 const build=keys=>{const alt=keys.sort((a,b)=>b.length-a.length).map(rxEsc).join('|');
  return new RegExp(`(?<![${HEB}])(?:(${alt})|([והבלמשכ]{1,3}?)(${alt}))(?![${HEB}])`,'g')};
 const norm=k=>k.replace(/״/g,'"').replace(/׳/g,"'");
 const AB=new Map(ABBR);
 const CN=new Map();CONCEPTS.forEach(([forms,def,home],id)=>forms.forEach(f=>CN.set(f,{id,def,home})));
 const RXA=build([...AB.keys()]),RXC=build([...CN.keys()]);
 const SKIP='script,style,textarea,input,svg,code,.ab,.cn,.tip,header.bar,h1,.fc,.qq,.opt';
 const skip=el=>!el||el.closest(SKIP)||(el.closest('.ex')&&!el.closest('.res,.x'));
 const curSt=()=>(location.hash.match(/^#st\/(s\d+)/)||[])[1];
 let seen=new WeakMap();
 const scope=el=>el.closest('.exp,.q,.drawer,.page')||el.closest('article')?.parentElement||el.closest('main')||document.body;
 function textNodes(root,test){
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>test.test(n.data)&&!skip(n.parentElement)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT});
  const L=[];while(w.nextNode())L.push(w.currentNode);return L}
 function wrap(n,RX,make){const t=n.data;RX.lastIndex=0;let m,last=0,frag=null;
  while((m=RX.exec(t))){const key=m[1]||m[3],pre=m[1]?'':m[2];const el=make(norm(key),key,n);if(!el)continue;
   frag=frag||document.createDocumentFragment();frag.append(t.slice(last,m.index)+pre,el);last=m.index+m[0].length}
  if(frag){frag.append(t.slice(last));n.replaceWith(frag)}}
 function scan(root){
  if(!root||root.nodeType!==1||skip(root)&&root!==document.body)return;
  const here=curSt();
  // מושגים קודם (ביטויים ארוכים), ורק במופע הראשון בכל קטע
  textNodes(root,/[\u05D0-\u05EA]/).forEach(n=>wrap(n,RXC,(k,raw,node)=>{const c=CN.get(k);if(!c||c.home===here)return null;
   const sc=scope(node.parentElement);let set=seen.get(sc);if(!set){set=new Set();seen.set(sc,set)}
   if(set.has(c.id))return null;set.add(c.id);
   const a=document.createElement('span');a.className='cn';a.dataset.c=c.id;a.textContent=raw;a.tabIndex=0;a.setAttribute('role','button');a.setAttribute('aria-label',`${raw}: ${c.def}`);return a}));
  textNodes(root,/["״]/).forEach(n=>wrap(n,RXA,(k,raw)=>{const d=AB.get(k);if(!d)return null;
   const a=document.createElement('abbr');a.className='ab';a.dataset.t=d;a.textContent=raw;a.tabIndex=0;a.setAttribute('aria-label',`${raw}: ${d}`);return a}));
 }
 let q=new Set(),raf=0;
 const flush=()=>{raf=0;const s=[...q];q.clear();s.forEach(scan)};
 new MutationObserver(ms=>{ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType===1)q.add(n);else if(n.nodeType===3&&n.parentElement)q.add(n.parentElement)}));if(q.size&&!raf)raf=requestAnimationFrame(flush)})
  .observe(document.body,{childList:true,subtree:true});
 scan(document.body);

 // tooltip אחד צף. למושגים יש בו קישור, ולכן אפשר להעביר אליו את העכבר
 const tip=document.createElement('div');tip.className='tip';tip.setAttribute('role','tooltip');tip.hidden=true;document.body.append(tip);
 let cur=null,hideT=0;
 const hidden=a=>{const b=a.closest('.recall b,.recall strong');return b&&!b.classList.contains('rv')};
 function show(a){if(hidden(a))return;clearTimeout(hideT);cur=a;
  if(a.classList.contains('cn')){const [forms,def,home]=CONCEPTS[+a.dataset.c];const i=ST.findIndex(x=>x.id===home);
   tip.innerHTML=`<b>${esc(a.textContent)}</b> ${esc(def)}<a class="more" href="#st/${home}/brief">בהרחבה: תחנה ${i+1}, ${esc(ST[i].t)}</a>`}
  else tip.innerHTML=`<b>${esc(a.textContent)}</b> ${esc(a.dataset.t)}`;
  tip.hidden=false;
  const r=a.getBoundingClientRect(),tw=Math.min(320,innerWidth-24);tip.style.maxWidth=tw+'px';
  const th=tip.offsetHeight,tw2=tip.offsetWidth;
  let x=r.left+r.width/2-tw2/2;x=Math.max(12,Math.min(x,innerWidth-tw2-12));
  let y=r.top-th-8;const below=y<8;if(below)y=r.bottom+8;
  tip.style.left=x+scrollX+'px';tip.style.top=y+scrollY+'px';tip.classList.toggle('below',below)}
 function hide(){clearTimeout(hideT);cur=null;tip.hidden=true}
 const later=()=>{clearTimeout(hideT);hideT=setTimeout(hide,250)};
 const fine=matchMedia('(hover:hover) and (pointer:fine)');
 const T='.ab,.cn';
 document.addEventListener('mouseover',e=>{if(!fine.matches)return;const a=e.target.closest?.(T);
  if(a){a!==cur?show(a):clearTimeout(hideT)}else if(e.target.closest?.('.tip'))clearTimeout(hideT);else if(cur)later()});
 document.addEventListener('focusin',e=>{const a=e.target.closest?.(T);if(a){if(a.matches(':focus-visible'))show(a)}else if(cur&&!e.target.closest?.('.tip'))hide()});
 // במגע: הקשה פותחת/סוגרת. בתוך כפתור או קישור ההקשה נשארת של הכפתור
 document.addEventListener('click',e=>{const a=e.target.closest?.(T);
  if(a&&!a.closest('a,button,label,.tag,.opt,[role=button]:not(.cn)')&&!hidden(a)&&(!fine.matches||a.classList.contains('cn'))){e.preventDefault();cur===a?hide():show(a);return}
  if(!a&&cur&&!e.target.closest?.('.tip'))hide()},true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')hide();else if(e.key==='Enter'&&e.target.classList?.contains('cn'))show(e.target)});
 addEventListener('scroll',()=>{if(!cur)return;fine.matches?hide():show(cur)},{passive:true});
 addEventListener('hashchange',()=>{hide();seen=new WeakMap()});
})();
