{
const $=s=>document.querySelector(s), app=$('#app');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS={get(k,d){try{const v=localStorage.getItem('amn_'+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem('amn_'+k,JSON.stringify(v))}catch(e){}}};
const fmt=s=>{s=Math.round(s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=String(s%60).padStart(2,'0');return h?`${h}:${String(m).padStart(2,'0')}:${x}`:`${m}:${x}`};
const ltr=s=>String(s).replace(/(\d{1,2}:\d{2}(?::\d{2})?)\s*[–-]\s*(\d{1,2}:\d{2}(?::\d{2})?)/g,'\u2066$1–$2\u2069');
const hash=s=>{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))|0;return 'q'+(h>>>0).toString(36)};
const byId=Object.fromEntries(PARTS.map(p=>[p.id,p]));
const PNAME={p1:'חלק 1 · מבוא למודיעין',p2:'חלק 2 · מבנה אמ"ן',p3:'חלק 3 · זירות',p4a:'4א · מבואות',p4b:'4ב · מלחמה ושלום',p4c:'4ג · ג\'יהאד ו-7.10',p4d:'4ד · שיעה ואיראן'};
const QS=Q.map(([p,q,o,a,x])=>({id:hash(q),p,q,o,a,x}));
const EXAM=new Date('2026-12-06T08:00:00+02:00');
const NAV=[['home','בית'],['p1','1 · מבוא למודיעין'],['p2','2 · מבנה אמ"ן'],['p3','3 · זירות'],['p4a','4 · אסלאם'],['videos','סרטונים'],['quiz','תרגול'],['cards','כרטיסיות']];

const readSet=()=>new Set(LS.get('read',[]));
const partProg=id=>{const p=byId[id],r=readSet();const n=p.sections.length;let d=0;p.sections.forEach((s,i)=>{if(r.has(id+':'+i))d++});return [d,n]};

function clipLabel(id){const c=CLIPS[id];if(!c)return '';if(!c.e)return 'צפה בהרצאה המלאה';return ltr(`צפה בקטע · ${fmt(c.s)}–${fmt(c.e)}`)+` (${fmt(c.e-c.s)})`}
function embed(v,s,e,auto){let u=`https://www.youtube-nocookie.com/embed/${v}?rel=0&modestbranding=1&hl=he&cc_load_policy=0`;if(s)u+=`&start=${s}`;if(e)u+=`&end=${e}`;if(auto)u+='&autoplay=1';return `<iframe src="${u}" title="נגן וידאו" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`}
function openClip(id){const c=CLIPS[id];if(!c)return;const v=VIDEOS[c.v];$('#mt').textContent=c.e?`${v.by}: ${c.t}`:`${v.by}: ${v.title}`;$('#mp').innerHTML=embed(v.id,c.s,c.e,1);$('#modal').classList.add('on');$('#mx').focus()}
function closeClip(){$('#modal').classList.remove('on');$('#mp').innerHTML=''}
$('#mx').onclick=closeClip;$('#modal').onclick=e=>{if(e.target.id==='modal')closeClip()};
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeClip()});
function wireClips(root){root.querySelectorAll('.clip[data-clip]').forEach(b=>{b.textContent=clipLabel(b.dataset.clip);b.title=CLIPS[b.dataset.clip]?.t||'';b.onclick=()=>openClip(b.dataset.clip)})}

function renderNav(r){const cur=r.startsWith('p4')?'p4a':r;$('#nav').innerHTML=NAV.map(([h,t])=>`<a href="#${h}" class="${cur===h?'on':''}">${t}</a>`).join('')}

function home(){
 const days=Math.max(0,Math.ceil((EXAM-new Date())/864e5));
 const wrong=LS.get('wrong',{}),st=LS.get('stats',{a:0,c:0});
 const card=(id,label,extra='')=>{const [d,n]=partProg(id);const p=byId[id];return `<a class="pc" href="#${id}"><span class="n">${p.num}</span><b>${label||p.title}</b><small>${esc(p.sub)}</small>${extra}<small>${d}/${n} יחידות נקראו</small><span class="bar"><i style="width:${n?d/n*100:0}%"></i></span></a>`};
 const p4=['p4a','p4b','p4c','p4d'];let d4=0,n4=0;p4.forEach(i=>{const [a,b]=partProg(i);d4+=a;n4+=b});
 app.innerHTML=`<section class="hero"><div><h1>כל חומר המכינה, בגרסה שאפשר ללמוד ממנה</h1><p class="lead">סיכומים לפי סדר המקורות, קטעי וידאו מתוזמנים מתוך ההרצאות, ${QS.length} שאלות תרגול עם הסברים ו-${TERMS.length} כרטיסיות מושגים.</p>
 <div class="chips" style="margin-top:14px"><a class="btn" href="#quiz" style="text-decoration:none">למבחן תרגול</a><a class="btn ghost" href="#videos" style="text-decoration:none">לקטעי הווידאו</a></div></div>
 <div><div class="count">${days}<span>ימים למבחן (יום ראשון, 6.12)</span></div>
 <p class="mn" style="margin-top:14px">${st.a?`ענית עד עכשיו על ${st.a} שאלות, ${Math.round(st.c/st.a*100)}% נכון · ${Object.keys(wrong).length} שאלות ממתינות לתיקון`:'ההתקדמות נשמרת בדפדפן הזה.'}</p></div></section>
 <div class="map">${card('p1')}${card('p2')}${card('p3')}
 <div class="pc"><span class="n">4</span><b><a href="#p4a" style="color:inherit">אסלאם</a></b><small>ארבעה תתי־פרקים, כמו בפורטל</small><span class="sub4">${p4.map(i=>`<a href="#${i}">${esc(byId[i].title.replace('אסלאם: ',''))}</a>`).join('')}</span><small>${d4}/${n4} יחידות נקראו</small><span class="bar"><i style="width:${n4?d4/n4*100:0}%"></i></span></div></div>
 <div class="note"><b>ההנחיה מהפורטל לגבי האסלאם:</b> "השקיעו בלימוד האידיאולוגיה עצמה, מושגי היסוד, שמות דמויות המפתח ותפיסותיהם, הגנאולוגיה של התפתחות תפיסותיהם של אויבנו. מנגד, הימנעו מלימוד שנים ספציפיות, ציטוטים, או אירועים היסטוריים נקודתיים." החומרים מתמקדים באידיאולוגיה של האויב ואינם משקפים את האסלאם ככלל.</div>`;
}

function part(id){
 const p=byId[id],r=readSet();
 const sub=id.startsWith('p4')?`<div class="chips" style="margin-bottom:14px">${['p4a','p4b','p4c','p4d'].map(i=>`<a class="chip ${i===id?'on':''}" href="#${i}" style="text-decoration:none">${esc(PNAME[i])}</a>`).join('')}</div>`:'';
 app.innerHTML=`<div class="col">${sub}<div class="ph"><div class="num">חלק ${esc(p.num)}</div><h1>${esc(p.title)}</h1><p class="lead">${p.intro}</p>
 ${p.req?`<div class="req"><b>חומרי החובה לפי הפורטל:</b><ul>${p.req.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}</div>
 <div class="toc">${p.sections.map((s,i)=>`<button data-i="${i}" class="${r.has(id+':'+i)?'done':''}">${esc(s.h)}</button>`).join('')}</div>
 ${p.sections.map((s,i)=>`<article class="card" id="s${i}"><div class="hd"><h2>${esc(s.h)}</h2>${s.src?`<span class="src">${ltr(esc(s.src))}</span>`:''}</div>${s.clip?`<p style="margin:0 0 6px"><button class="clip" data-clip="${s.clip}"></button></p>`:''}${s.html}
 <button class="read ${r.has(id+':'+i)?'on':''}" data-k="${id}:${i}"><span class="bx">✓</span>${r.has(id+':'+i)?'סימנתי שקראתי':'סמן כנקרא'}</button></article>`).join('')}
 <div class="chips"><button class="btn" id="go">תרגל את ${esc(PNAME[id]||p.title)}</button></div></div>`;
 app.querySelectorAll('.toc button').forEach(b=>b.onclick=()=>document.getElementById('s'+b.dataset.i).scrollIntoView({behavior:'smooth'}));
 app.querySelectorAll('.read').forEach(b=>b.onclick=()=>{const s=readSet();s.has(b.dataset.k)?s.delete(b.dataset.k):s.add(b.dataset.k);LS.set('read',[...s]);const y=scrollY;part(id);scrollTo(0,y)});
 $('#go').onclick=()=>{LS.set('qparts',[id]);location.hash='quiz'};
 wireClips(app);
}

let vSel=null;
function videos(){
 const lists=[['shavit','פרופ\' אוריה שביט: השורשים האידאולוגיים של אלקאעדה ודאע"ש','4ג'],['polka','ד"ר שגיא פולקה: פסיקתו של אלקרדאוי בסוגיית השלום','4ב']];
 const cl=v=>Object.entries(CLIPS).filter(([k,c])=>c.v===v&&c.e);
 const first=vSel||'sh1';const c0=CLIPS[first],v0=VIDEOS[c0.v];
 app.innerHTML=`<div class="col"><div class="ph"><h1>סרטונים וקטעים</h1><p class="lead">ההרצאות מהפורטל, חתוכות לקטעים של עד כ-7 דקות לפי נושא, לפי התמלולים. כל קטע מתחיל ונעצר בדיוק בזמן הנכון.</p></div>
 <div class="player" id="vp">${embed(v0.id,c0.s,c0.e,0)}</div><p id="vt" style="font-weight:700;margin:8px 0 18px">${esc(c0.t)}</p>
 ${lists.map(([v,t,pp])=>`<h2 style="margin-top:22px">${esc(t)}</h2><p class="mn">שייך לחלק ${pp} · ${cl(v).length} קטעים מתוך הרצאה של ${VIDEOS[v].len}</p><div class="vlist">${cl(v).map(([k,c])=>`<button class="vrow ${k===first?'on':''}" data-k="${k}"><span class="tm">${fmt(c.s)}–${fmt(c.e)}</span><span>${esc(c.t)}</span></button>`).join('')}</div>`).join('')}
 <h2 style="margin-top:28px">הרצאות מלאות, לפי הפורטל</h2><p class="mn">לפודקאסטים של הולצמן ושל אבו ראס עוד אין תמלול מדויק, אז הם מוטמעים במלואם. בהאזנה מומלץ להאיץ ל-1.5x.</p>
 <div class="vgrid">${Object.entries(VIDEOS).map(([k,v])=>`<button class="vcard" data-v="${k}"><img loading="lazy" alt="" src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg"><div><b>${esc(v.title)}</b>${esc(v.by)} · ${v.len} · ${esc(PNAME[v.part])}</div></button>`).join('')}</div></div>`;
 app.querySelectorAll('.vrow').forEach(b=>b.onclick=()=>{vSel=b.dataset.k;const c=CLIPS[vSel];$('#vp').innerHTML=embed(VIDEOS[c.v].id,c.s,c.e,1);$('#vt').textContent=c.t;app.querySelectorAll('.vrow').forEach(x=>x.classList.toggle('on',x===b));$('#vp').scrollIntoView({behavior:'smooth',block:'center'})});
 app.querySelectorAll('.vcard').forEach(b=>b.onclick=()=>{const v=VIDEOS[b.dataset.v];$('#vp').innerHTML=embed(v.id,0,0,1);$('#vt').textContent=`${v.by}: ${v.title}`;app.querySelectorAll('.vrow').forEach(x=>x.classList.remove('on'));$('#vp').scrollIntoView({behavior:'smooth',block:'center'})});
}

// ---------- quiz ----------
let QZ=null;
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function quizSetup(){
 const sel=new Set(LS.get('qparts',Object.keys(PNAME)));let n=LS.get('qn',20),mode=LS.get('qmode','practice'),only=false;
 const wrong=LS.get('wrong',{});
 const draw=()=>{const pool=QS.filter(q=>sel.has(q.p)&&(!only||wrong[q.id]));
 app.innerHTML=`<div class="col"><div class="ph"><h1>תרגול</h1><p class="lead">${QS.length} שאלות לפי המקורות, וכל אחת עם הסבר. טעות נשמרת לחזרה עד שעונים עליה נכון.</p></div>
 <div class="card qset"><div><h3>חלקים</h3><div class="chips" id="cp">${Object.entries(PNAME).map(([k,t])=>`<button class="chip ${sel.has(k)?'on':''}" data-k="${k}">${esc(t)} <small>(${QS.filter(q=>q.p===k).length})</small></button>`).join('')}</div></div>
 <div><h3>כמה שאלות</h3><div class="chips" id="cn">${[10,20,40,0].map(x=>`<button class="chip ${n===x?'on':''}" data-n="${x}">${x||'כולן'}</button>`).join('')}</div></div>
 <div><h3>מצב</h3><div class="chips" id="cm"><button class="chip ${mode==='practice'?'on':''}" data-m="practice">תרגול: משוב אחרי כל שאלה</button><button class="chip ${mode==='exam'?'on':''}" data-m="exam">מבחן: ציון בסוף, עם שעון</button></div></div>
 <div><button class="chip ${only?'on':''}" id="co">רק שאלות שטעיתי בהן (${Object.keys(wrong).length})</button></div>
 <div><button class="btn" id="st" ${pool.length?'':'disabled'}>התחל · ${n?Math.min(n,pool.length):pool.length} שאלות</button></div></div></div>`;
 app.querySelectorAll('#cp .chip').forEach(b=>b.onclick=()=>{sel.has(b.dataset.k)?sel.delete(b.dataset.k):sel.add(b.dataset.k);LS.set('qparts',[...sel]);draw()});
 app.querySelectorAll('#cn .chip').forEach(b=>b.onclick=()=>{n=+b.dataset.n;LS.set('qn',n);draw()});
 app.querySelectorAll('#cm .chip').forEach(b=>b.onclick=()=>{mode=b.dataset.m;LS.set('qmode',mode);draw()});
 $('#co').onclick=()=>{only=!only;draw()};
 $('#st').onclick=()=>{let qs=shuf(pool);if(n)qs=qs.slice(0,n);QZ={qs:qs.map(q=>{const ord=q.o.length===2?[0,1]:shuf(q.o.map((_,i)=>i));return {...q,ord}}),i:0,ans:[],mode,t0:Date.now()};quizQ()}};
 draw();
}
let timer=null;
function quizQ(){
 clearInterval(timer);const z=QZ,q=z.qs[z.i];
 app.innerHTML=`<div class="col"><div class="card qbox"><div class="prog"><i style="width:${z.i/z.qs.length*100}%"></i></div>
 <div class="meta"><span>שאלה ${z.i+1} מתוך ${z.qs.length} · ${esc(PNAME[q.p])}</span>${z.mode==='exam'?'<span id="tm"></span>':''}</div>
 <div class="qq">${esc(q.q)}</div><div id="ops">${q.ord.map(k=>`<button class="opt" data-k="${k}">${esc(q.o[k])}</button>`).join('')}</div><div id="fb"></div>
 <div class="chips" style="justify-content:space-between;margin-top:14px"><button class="btn ghost" id="qx">יציאה</button><button class="btn" id="nx" style="display:none">${z.i+1<z.qs.length?'הבא':'לתוצאות'}</button></div></div></div>`;
 if(z.mode==='exam'){const tick=()=>{const e=$('#tm');if(e)e.textContent='זמן: '+fmt((Date.now()-z.t0)/1000)};tick();timer=setInterval(tick,1000)}
 $('#qx').onclick=()=>{clearInterval(timer);QZ=null;quizSetup()};
 app.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{
  const k=+b.dataset.k,ok=k===q.a;z.ans[z.i]=k;record(q,ok);
  app.querySelectorAll('.opt').forEach(o=>o.disabled=true);
  if(z.mode==='practice'){app.querySelectorAll('.opt').forEach(o=>{if(+o.dataset.k===q.a)o.classList.add('ok')});if(!ok)b.classList.add('no');
   $('#fb').innerHTML=`<div class="exp"><b>${ok?'נכון.':'לא נכון.'}</b> ${ltr(esc(q.x))}</div>`;$('#nx').style.display='';$('#nx').focus()}
  else{b.classList.add('pick');setTimeout(next,250)}});
 $('#nx').onclick=next;
}
function next(){QZ.i++;QZ.i<QZ.qs.length?quizQ():quizEnd()}
function record(q,ok){const w=LS.get('wrong',{}),st=LS.get('stats',{a:0,c:0});st.a++;if(ok){st.c++;delete w[q.id]}else w[q.id]=(w[q.id]||0)+1;LS.set('wrong',w);LS.set('stats',st)}
function quizEnd(){
 clearInterval(timer);const z=QZ;const c=z.qs.filter((q,i)=>z.ans[i]===q.a).length;
 const byP={};z.qs.forEach((q,i)=>{byP[q.p]=byP[q.p]||[0,0];byP[q.p][1]++;if(z.ans[i]===q.a)byP[q.p][0]++});
 const bad=z.qs.map((q,i)=>[q,i]).filter(([q,i])=>z.ans[i]!==q.a);
 app.innerHTML=`<div class="col"><div class="card"><div class="score">${Math.round(c/z.qs.length*100)}%</div><p class="lead">${c} מתוך ${z.qs.length} נכון${z.mode==='exam'?` · ${fmt((Date.now()-z.t0)/1000)}`:''}</p>
 <table class="t"><tr><th>חלק</th><th>תוצאה</th></tr>${Object.entries(byP).map(([p,[a,b]])=>`<tr><td>${esc(PNAME[p])}</td><td>${a}/${b}</td></tr>`).join('')}</table>
 <div class="chips"><button class="btn" id="ag">מבחן נוסף</button></div></div>
 ${bad.length?`<div class="card"><h2>מה לחזור עליו</h2>${bad.map(([q,i])=>`<div class="rev"><b>${esc(q.q)}</b><p style="margin:4px 0"><span class="warn">ענית: ${esc(q.o[z.ans[i]]??'-')}</span></p><p style="margin:4px 0">נכון: <b>${esc(q.o[q.a])}</b></p><p class="mn" style="margin:0">${ltr(esc(q.x))}</p></div>`).join('')}</div>`:''}</div>`;
 $('#ag').onclick=()=>{QZ=null;quizSetup()};
}

function cards(){
 let f='all',term='';const fl=new Set();
 const draw=()=>{const list=TERMS.filter(([a,b,p])=>(f==='all'||p===f)&&(!term||(a+b).includes(term)));
 const g=app.querySelector('.fgrid');g.innerHTML=list.length?list.map(([a,b],i)=>`<button class="fc ${fl.has(a)?'flip':''}" data-a="${esc(a)}" aria-label="${esc(a)}"><span class="in"><span class="f">${esc(a)}</span><span class="b">${esc(b)}</span></span></button>`).join(''):'<p class="mn">לא נמצא מושג.</p>';
 g.querySelectorAll('.fc').forEach(b=>b.onclick=()=>{const a=b.dataset.a;fl.has(a)?fl.delete(a):fl.add(a);b.classList.toggle('flip')})};
 app.innerHTML=`<div class="col"><div class="ph"><h1>כרטיסיות מושגים</h1><p class="lead">${TERMS.length} מושגים: ראשי תיבות אמ"ן, מונחי הזירות ומונחי האסלאם. לחיצה הופכת את הכרטיס.</p></div>
 <input class="search" id="se" type="search" placeholder="חיפוש מושג או הגדרה…" aria-label="חיפוש">
 <div class="chips" id="cf" style="margin:12px 0">${[['all','הכל'],...Object.entries(PNAME)].map(([k,t])=>`<button class="chip ${k===f?'on':''}" data-k="${k}">${esc(t)}</button>`).join('')}<button class="chip" id="fa">הפוך הכל</button></div><div class="fgrid"></div></div>`;
 $('#se').oninput=e=>{term=e.target.value.trim();draw()};
 app.querySelectorAll('#cf .chip[data-k]').forEach(b=>b.onclick=()=>{f=b.dataset.k;app.querySelectorAll('#cf .chip[data-k]').forEach(x=>x.classList.toggle('on',x===b));draw()});
 $('#fa').onclick=()=>{const all=[...app.querySelectorAll('.fc')];const any=all.some(x=>!x.classList.contains('flip'));all.forEach(x=>{x.classList.toggle('flip',any);any?fl.add(x.dataset.a):fl.delete(x.dataset.a)})};
 draw();
}

function route(){
 closeClip();clearInterval(timer);
 const r=(location.hash||'#home').slice(1);renderNav(r);
 if(byId[r])part(r);else if(r==='videos')videos();else if(r==='quiz')quizSetup();else if(r==='cards')cards();else home();
 scrollTo(0,0);
}
addEventListener('hashchange',route);route();
}
