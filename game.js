{
/* ================= настройки ================= */
const CATS={cnt:['Страны','Какая это страна?'],cap:['Столицы','Назови столицу'],flg:['Флаги','Чей это флаг?'],sea:['Моря','Какое это море?','моря'],mnt:['Горы','Какие это горы?','горы'],riv:['Реки','Какая это река?','реку'],lak:['Озёра','Какое это озеро?','озеро'],isl:['Острова','Какой это остров?','остров'],des:['Пустыни','Какая это пустыня?','пустыню']};
const ISC=c=>c==='cnt'||c==='cap'||c==='flg';
const MODES={find:'Найди',name:'Выбери',type:'Напиши',study:'Изучай'};
const REG={w:'весь мир',eu:'Европа',as:'Азия',af:'Африка',na:'Сев. Америка',sa:'Юж. Америка',oc:'Океания'};
const PAL=['#f2e0b0','#f7c95c','#ef8a5b','#8cc27a','#ec86a4','#a898dc','#62bdb5','#f3b0a0'];
const FILL={sea:'rgba(255,255,255,.2)',mnt:'rgba(92,62,170,.62)',riv:'#0b4f82',lak:'#0f5fa8',isl:'rgba(224,90,50,.66)',des:'rgba(214,82,40,.6)'};
const MK={ok:'#1e7d46',bad:'#bf2f2f',hot:'#e0246e',way:'#2b1a12'};
const PRICE={hint:15,skip:25},SKINS={paper:['Бумага',0],satellite:['Спутник',0],night:['Ночь',150]};
const RANKS=['Турист','Путник','Следопыт','Штурман','Картограф','Исследователь','Капитан','Адмирал','Магеллан'];

/* ================= сохранение ================= */
const M0={xp:0,coins:30,str:{},t:{},n:0,best:{},run:{},pref:{},wr:[],days:0,last:'',daily:'',b:{hint:3,skip:2},ach:{},q:0,ok:0,rounds:0,perfect:0,combo:0,typed:0,ways:0,wbest:0,seen:{},been:[],skin:'paper',skins:['paper','satellite']};
// берём из сохранения только известные поля правильного типа: битая запись не ломает игру и не стирает остальное
const plain=o=>o&&typeof o==='object'&&!Array.isArray(o),nums=o=>Object.fromEntries(Object.entries(o).filter(e=>Number.isFinite(e[1])));
function clean(o){const m=structuredClone(M0);if(!plain(o))return m;for(const k in M0){const d=M0[k],v=o[k];if(typeof d==='number'){if(Number.isFinite(v))m[k]=Math.max(0,Math.floor(v))}else if(typeof d==='string'){if(typeof v==='string')m[k]=v}else if(Array.isArray(d)){if(Array.isArray(v))m[k]=[...new Set(v.filter(a=>typeof a==='string'))]}else if(plain(v))m[k]=k==='run'||k==='pref'?v:{...d,...nums(v)}}
 if(!SKINS[m.skin])m.skin='paper';m.skins=[...new Set([...M0.skins,...m.skins.filter(k=>SKINS[k])])];return m}
let M=clean(),canSave=true;
try{const o=JSON.parse(localStorage.getItem('geo-v1'));if(o)M=clean(o);else{const d=JSON.parse(localStorage.getItem('deserts-best'));if(d)for(const m in d)M.best['des:'+m]=d[m]}}catch{}
const save=()=>{try{localStorage.setItem('geo-v1',JSON.stringify(M));canSave=true}catch{canSave=false}};
const day=(k=0)=>{const d=new Date;d.setDate(d.getDate()+k);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const lvl=x=>{let l=1;while(x>=50*l*(l+1))l++;return l},need=l=>50*l*(l+1),rank=l=>RANKS[Math.min(RANKS.length-1,(l-1)/2|0)];
const streak=()=>M.last===day()||M.last===day(-1)?M.days:0;

/* ================= данные ================= */
let topo,cobj,CN={},PL={},FLAG={},NB={},lines={},ready=false;
const I={},pools={};// все объекты по ключу
const mix=a=>{a=a.slice();for(let i=a.length;i-->1;){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const pl=(n,a,b,c)=>n+' '+(n%10===1&&n%100!==11?a:n%10>1&&n%10<5&&(n%100<10||n%100>20)?b:c);
const lite=(l,m)=>{const o=[l[0]];for(let i=1;i<l.length-1;i++){const p=l[i],q=o[o.length-1];if(Math.abs(p[0]-q[0])*Math.cos(p[1]*.01745)+Math.abs(p[1]-q[1])>m)o.push(p)}if(l.length>1)o.push(l[l.length-1]);return o};
const two=m=>({hi:m,lo:{type:'MultiLineString',coordinates:m.coordinates.map(l=>lite(l,.7)).filter(l=>l.length>2||l.length===2)}});
function prep(){cobj=topo.objects.c;const f=topojson.feature(topo,cobj).features;
 for(const a of f)CN[a.id]={id:a.id,k:'cnt',g:a.geometry,...a.properties};
 const nb=topojson.neighbors(cobj.geometries);cobj.geometries.forEach((g,i)=>{if(CN[g.id].q)NB[g.id]=nb[i].map(j=>cobj.geometries[j].id).filter(j=>CN[j].q)});
 lines.coast=two(topojson.mesh(topo,cobj,(a,b)=>a===b));lines.now=two(borders(2026));G.land={type:'GeometryCollection',geometries:f.map(a=>a.geometry)};
 const byFame=Object.values(CN).filter(a=>a.q).sort((a,b)=>a.rk-b.rk||b.pop-a.pop);
 pools.cnt=byFame;pools.cap=byFame.filter(a=>a.cap);pools.flg=byFame.filter(a=>FLAG[a.iso]);
 for(const p of PL){p.id=p.n;(pools[p.k]??=[]).push(p)}
 for(const c in CATS)for(const it of pools[c])I[c+':'+it.id]=it}
function groupOf(y){const m={},nm=HIST.names(y);for(const id in CN)m[id]={ids:[id],n:nm[id]||(id==='HKG'||id==='MAC'?CN[id].n+' (КНР)':CN[id].n),note:HIST.notes[id]};
 for(const g of HIST.groups(y))for(const id of g.ids)m[id]=g;return m}
function borders(y){const m=groupOf(y);return topojson.mesh(topo,cobj,(a,b)=>a!==b&&m[a.id]!==m[b.id])}
/* политическая раскраска: рисуется один раз в плоскую текстуру */
let polC,polY;function political(y){if(polY===y)return;polY=y;polC??=Object.assign(document.createElement('canvas'),{width:4096,height:2048});const c=polC.getContext('2d');c.clearRect(0,0,4096,2048);
 const pr=d3.geoEquirectangular().scale(4096/2/Math.PI).translate([2048,1024]).precision(.3),pa=d3.geoPath(pr,c),m=groupOf(y);
 for(const id in CN){if(id==='ATA')continue;const a=CN[id];c.beginPath();pa(a.g);c.fillStyle=c.strokeStyle=PAL[CN[m[id].ids[0]].col]||PAL[0];c.lineWidth=1.5;c.fill();c.stroke()}
 G.tex(1,polC)}

/* ================= состояние ================= */
const S0={v:3,scr:'home',c:'cnt',m:'find',set:'l:w',list:[],i:0,ok:0,miss:[],tries:0,done:false,opts:[],cut:[],pick:null,over:false,combo:0,xp:0,co:0,hint:'',txt:'',yi:0,ev:null,sel:null,way:null,news:'',rep:false};
let S={...S0};
const cur=()=>I[S.c+':'+S.list[S.i]],get=id=>I[S.c+':'+id];
const reg=()=>S.set.split(':')[1],cnt=()=>S.set.split(':')[0],inReg=(c,r)=>r==='w'||!ISC(c)?pools[c]:pools[c].filter(a=>a.reg===r);
const str=(c,id)=>M.str[c+':'+id]||0,learned=c=>pools[c].reduce((n,a)=>n+(str(c,a.id)>=1),0);
const asked=(c,id)=>M.t[c+':'+id]||(c+':'+id in M.str?1:0),fresh=(c,r)=>inReg(c,r).filter(a=>!asked(c,a.id));
const nameOf=it=>S.c==='cap'?it.cap[0]:it.n;
function info(a){if(a.k!=='cnt')return a.f;const y=a.pop?`Население около ${a.pop>=1e6?(a.pop/1e6).toFixed(a.pop<1e7?1:0).replace('.',',')+' млн':Math.max(1,Math.round(a.pop/1e3))+' тыс.'} (${a.py}).`:'';return(a.cap&&S.c!=='cap'?`Столица ${a.cap[0]}. `:S.c==='cap'?`Столица страны ${a.n}. `:'')+y+(HIST.notes[a.id]&&a.id!=='CRI_'?' '+HIST.notes[a.id]:'')}
const zoomFor=a=>Math.max(1.25,Math.min(9,26/Math.max(a.r,2.2)));

/* ================= экраны ================= */
const btn=(t,fn,cls='')=>{const b=document.createElement('button');b.textContent=t;b.className='st '+cls;if(fn)b.onclick=fn;else b.disabled=true;return b};
const acts=l=>$('acts').replaceChildren(...l.filter(Boolean));
function say(stub,q,t){$('stub').innerHTML=stub;$('q').textContent=q;$('t').textContent=t||''}
let mt;function msg(t){$('msg').innerHTML=`<span>${esc(t)}</span>`;clearTimeout(mt);mt=setTimeout(()=>$('msg').replaceChildren(),2600)}
const wallet=()=>$('wallet').innerHTML=`<span aria-label="Серия дней">${ICO.fire}${streak()}</span><span aria-label="Монеты">${ICO.coin}${M.coins}</span>`;
function go(scr,c){$('msg').replaceChildren();S={...S0,scr,c:c||'cnt'};if(scr==='game'){const p=M.pref[S.c]||{};S.m=MODES[p.m]?p.m:'find';S.set=goodSet(p.set);enter()}else if(scr==='way')newWay();else if(scr==='his'){G.goTo([45,48],1.3)}else if(scr==='home')G.goTo([20,25],1);show()}
function frame(){// шапка и общий вид
 const s=S.scr,g=s==='game';document.documentElement.dataset.c=s==='home'?'home':s==='way'?'path':s==='his'?'his':S.c;
 $('back').hidden=s==='home';$('title').textContent=s==='home'?'Где это?':s==='way'?'Маршрут':s==='his'?'Машина времени':CATS[S.c][0];
 $('set').hidden=!g||S.m==='study';$('reg').hidden=$('set').hidden||!ISC(S.c);$('wallet').hidden=!$('set').hidden||s==='his';$('tabs').hidden=!g;$('bar').hidden=!g||S.m==='study';$('tools').hidden=s==='home';
 $('home').hidden=s!=='home';$('game').hidden=!g&&s!=='way';$('his').hidden=s!=='his';wallet();G.setSpin(s==='home');
 $('ov').tabIndex=s==='home'?-1:0;const pol=s==='way'||s==='his'||(g&&ISC(S.c));G.mix=pol?.8:0;if(pol)political(s==='his'?HIST.years[S.yi]:2026)}
function show(){if(!ready)return;keep();frame();({home,game,way,his})[S.scr]();G.paint()}
function home(){const h=$('home');const claim=M.daily!==day(),n=Math.min(7,M.last===day()?M.days:streak()+1);
 h.innerHTML=(claim?`<button class="tk" id="gift"><span class="stub">${ICO.coin.replace('<svg','<svg width="44"')}</span><span class="in"><b class="big">Награда дня</b><span>${n*10} монет${n%3===0?' и подсказка':''}. Играй каждый день, и она растёт.</span></span></button>`:'')+
 `<div id="tiles">${Object.keys(CATS).map(c=>`<button data-c="${c}">${art(c)}${CATS[c][0]}<small>${learned(c)} из ${pools[c].length}</small>${runOf(c)}</button>`).join('')}<button data-w="way">${art('path')}Маршрут<small>${M.ways?'пройдено '+M.ways:'через границы'}</small></button><button data-w="his">${art('his')}Машина времени<small>1990–2025</small></button></div>`;
 h.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>go('game',b.dataset.c));h.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>go(b.dataset.w));
 if(claim)$('gift').onclick=()=>{M.daily=day();M.coins+=n*10;if(n%3===0)M.b.hint++;save();msg(`+${n*10} монет`);show()}}

/* ================= викторина ================= */
const goodSet=v=>{const[n,r]=String(v||'').split(':');return(COUNTS[n]?n:n==='t'?'10':'l')+':'+(REG[r]&&ISC(S.c)?r:'w')};
/* начатый раунд хранится отдельно для каждого раздела и режима */
const runKey=()=>S.c+':'+S.m;
function keep(){if(S.scr!=='game')return;M.pref[S.c]={m:S.m,set:S.set};if(S.m!=='study'){if(S.over)delete M.run[runKey()];else if(S.i||S.done||S.tries||S.hint||S.cut.length)M.run[runKey()]={...S,txt:''}}save()}
const okRun=(o,c)=>plain(o)&&Array.isArray(o.list)&&o.list.length>0&&o.list.every(id=>I[c+':'+id])&&o.i>=0&&o.i<o.list.length&&Array.isArray(o.opts)&&o.opts.every(id=>I[c+':'+id])&&Array.isArray(o.miss)&&o.miss.every(id=>I[c+':'+id])&&(!o.pick||I[c+':'+o.pick]);
const runOf=c=>{const m=M.pref[c]?.m,o=M.run[c+':'+m];return MODES[m]&&okRun(o,c)?`<small>раунд: ${Math.floor(o.i)+1} из ${o.list.length}</small>`:''};
function enter(){const o=M.run[runKey()];if(S.m!=='study'&&okRun(o,S.c)&&o.set===S.set){S={...S0,...o,v:3,scr:'game',c:S.c,m:S.m,set:S.set};look();msg(`Продолжаем: вопрос ${S.i+1} из ${S.list.length}`)}else start()}
function start(){const c=S.c,p=inReg(c,reg()),t=cnt();let l;
 S={...S0,scr:'game',c,m:S.m,set:S.set};delete M.run[runKey()];if(S.m==='study'){G.goTo([20,25],1);return}
 const old=a=>asked(c,a.id),byAge=l=>mix(l).sort((a,b)=>old(a)-old(b));
 if(t==='l'){// урок: до 3 прошлых ошибок, остальное новое; когда новое кончилось, самое давнее
  const bad=byAge(p.filter(a=>old(a)&&!str(c,a.id))).slice(0,3),nw=fresh(c,reg()).slice(0,10-bad.length);l=[...bad,...nw];if(l.length<10)l.push(...byAge(p.filter(a=>!l.includes(a))).slice(0,10-l.length))}
 else l=t==='a'?p:byAge(p).slice(0,+t);// сначала то, чего ещё не было
 S.list=mix(l).map(a=>a.id);ask()}
function ask(){S.tries=0;S.done=false;S.pick=null;S.cut=[];S.hint='';S.txt='';const a=cur();
 if(S.m==='name'){const o=pools[S.c].filter(b=>b.id!==a.id&&nameOf(b)!==nameOf(a)).sort((b,c)=>d3.geoDistance(a.c,b.c)-d3.geoDistance(a.c,c.c));S.opts=mix([a.id,...mix(o.slice(0,8)).slice(0,3).map(b=>b.id)])}
 look()}
function look(){const a=cur();if(S.done)G.goTo(a.c,Math.min(zoomFor(a),4));else if((S.m==='name'||S.m==='type')&&S.c!=='flg')G.goTo(a.c,zoomFor(a)*.8);else if(S.m==='find'&&S.i===0&&reg()!=='w'){const p=inReg(S.c,reg());G.goTo(d3.geoCentroid({type:'MultiPoint',coordinates:p.map(b=>b.c)}),reg()==='eu'?2.6:1.5)}}
const flag=a=>`<img alt="Флаг" src="data:image/svg+xml,${encodeURIComponent(FLAG[a.iso])}">`;
const COUNTS={l:'Урок',10:'10 штук',20:'20 штук',50:'50 штук',a:'Все'};
function sets(){const n=inReg(S.c,reg()).length,op=(k,t)=>`<option value="${k}">${t}</option>`;$('reg').innerHTML=Object.keys(REG).map(k=>op(k,REG[k][0].toUpperCase()+REG[k].slice(1))).join('');$('reg').value=reg();
 $('set').innerHTML=['l','10','20','50','a'].filter(k=>!(+k>=n)||k===cnt()).map(k=>op(k,k==='a'?`Все, ${n}`:COUNTS[k])).join('');$('set').value=cnt()}
function boost(k,label,fn){const n=M.b[k];return btn(n?`${label} ×${n}`:`${label}, ${PRICE[k]} монет`,n||M.coins>=PRICE[k]?()=>{if(n)M.b[k]--;else M.coins-=PRICE[k];save();fn();show()}:null,'q')}
function game(){sets();$('tabs').innerHTML=Object.entries(MODES).map(([m,n])=>`<button data-m="${m}" aria-pressed="${m===S.m}">${n}</button>`).join('');
 $('tabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(S.m===b.dataset.m)return;S.m=b.dataset.m;S.over=false;enter();show()});
 $('bar').firstChild.style.width=100*(S.over?1:(S.i+(S.done?1:0))/Math.max(1,S.list.length))+'%';
 if(S.m==='study')return study();if(S.over)return result();
 const a=cur(),st=S.c==='flg'?flag(a):art(S.c),last=S.i+1>=S.list.length;
 if(S.done){say(ISC(S.c)&&FLAG[a.iso]?flag(a):st,(S.res==='ok'?'Верно! ':S.res==='two'?'Со второй попытки: ':S.res==='skip'?'Пропуск: ':'Это ')+nameOf(a),info(a));
  const b=btn(last?'Результат':'Дальше',()=>{if(last)end();else{S.i++;ask()}show()},'go w');acts([b]);if(S.m==='type')b.focus({preventScroll:true});return}
 const skip=boost('skip','Пропустить',()=>finish('skip'));
 if(S.m==='find'){const w=S.pick&&get(S.pick);say(st,S.c==='flg'?'Чей это флаг?':nameOf(a),w?`Ты нажал: ${w.n}. Ещё одна попытка.`:S.hint?'Ищи внутри круга.':S.c==='cap'?'Чья это столица? Найди страну на карте.':ISC(S.c)?'Найди страну на карте и нажми.':`Найди ${CATS[S.c][2]} на карте и нажми.`);
  acts([boost('hint','Подсказка',()=>{S.hint='1';const j=()=>(Math.random()-.5)*8;S.hc=[a.c[0]+j(),Math.max(-80,Math.min(80,a.c[1]+j()))];G.goTo(S.hc,Math.max(1.5,Math.min(3,18/Math.max(a.r,6))))}),skip]);if(S.hint)acts([skip])}
 else if(S.m==='name'){say(st,CATS[S.c][1],S.c==='flg'?'Выбери страну.':S.c==='cap'?a.n+'.':'Объект подсвечен на глобусе.');
  acts([...S.opts.map(o=>btn(nameOf(get(o)),S.cut.includes(o)?null:()=>{S.pick=o;finish(o===a.id?'ok':'bad')})),S.cut.length?null:boost('hint','50 на 50',()=>{S.cut=mix(S.opts.filter(o=>o!==a.id)).slice(0,2)}),skip])}
 else{const nm=nameOf(a);say(st,CATS[S.c][1],S.hint?`Начинается на «${nm.slice(0,Math.min(3,+S.hint))}», букв: ${nm.replace(/[^а-яёa-z]/gi,'').length}.`:S.tries?`«${S.last}» не подходит. Ещё одна попытка.`:S.c==='cap'?a.n+'.':'Напиши название.');
  const f=document.createElement('form');f.innerHTML='<input id="ans" class="st" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Ответ" aria-label="Ответ"><button class="st">Ответить</button>';f.firstChild.value=S.txt;f.firstChild.oninput=e=>S.txt=e.target.value;
  f.onsubmit=e=>{e.preventDefault();const v=S.txt.trim();if(!v)return;if(same(v,nm)||(a.id==='TLS'&&S.c!=='cap'&&same(v,'Тимор-Лесте'))){M.typed++;return finish(S.tries?'two':'ok')}if(S.tries)return finish('bad');S.tries=1;S.last=v;S.txt='';show()};
  acts([f,S.hint==='3'?null:boost('hint','Буквы',()=>{S.hint='3'}),skip]);$('ans').focus({preventScroll:true})}}
const norm=s=>s.toLowerCase().replace(/ё/g,'е').split(/[^а-яa-z]+/).filter(w=>w&&!/^(море|океан|залив|пролив|пустыня|горы|хребет|озеро|остров|острова|река|республика|нагорье)$/.test(w)).join('');
function lev(a,b){let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=q}return p[b.length]}
function same(v,n){const u=norm(v)||v.toLowerCase(),own=pools[S.c].map(nameOf);if(norm(n)!==u&&own.some(o=>o!==n&&norm(o)===u))return false;return[n,...n.split(/[()]/)].map(t=>norm(t)||t.trim().toLowerCase()).filter(t=>t.length>1).some(t=>{const d=lev(u,t);return d===0||(t.length>4&&d<=1)||(t.length>8&&d<=2)})}
function finish(res){const a=cur(),k=S.c+':'+a.id;if(S.done)return;S.done=true;S.res=res;let xp=0;M.t[k]=M.n=Math.max(2,M.n+1);daily();
 if(res!=='skip'){M.q++;if(res==='ok'){S.ok++;S.combo++;M.ok++;M.combo=Math.max(M.combo,S.combo);xp=(S.m==='type'?15:10)+(S.combo>=3?5:0);S.co++;M.coins++;M.str[k]=Math.min(3,str(S.c,a.id)+1);if(S.combo>=3)msg(`${S.combo} подряд! +${xp} опыта`);else msg(`+${xp} опыта`)}
  else{S.combo=0;S.miss.push(a.id);if(res==='two')xp=4;else M.str[k]=Math.max(0,str(S.c,a.id)-1)}}
 const l=lvl(M.xp);M.xp+=xp;S.xp+=xp;if(lvl(M.xp)>l){M.coins+=25;setTimeout(()=>msg(`Уровень ${lvl(M.xp)}! +25 монет`),900)}
 save();G.goTo(a.c,Math.min(zoomFor(a),S.m==='find'?4:9));show()}
function daily(){if(M.last!==day()){M.days=M.last===day(-1)?M.days+1:1;M.last=day()}}
function end(){S.over=true;const n=S.list.length,b=S.c+':'+S.m,full=S.ok===n;M.rounds++;M.seen[S.c]=1;daily();if(full&&!S.rep){M.perfect++;S.co+=10;M.coins+=10}if(n===10&&!S.rep)M.best[b]=Math.max(M.best[b]||0,S.ok);
 S.news=cnt()==='l'?fresh(S.c,reg()).slice(0,5).map(nameOf).join(', '):'';save();G.goTo([20,25],1)}
function result(){const n=S.list.length,m=[...new Set(S.miss)].map(id=>nameOf(get(id)));
 say(`<b class="big" style="font-size:30px">${S.ok}/${n}</b>`,S.ok===n?'Идеально!':S.ok*2>=n?'Хороший раунд':'Стоит повторить',`+${S.xp} опыта, +${S.co} монет. `+(m.length?`Повтори: ${m.slice(0,4).join(', ')}${m.length>4?` и ещё ${m.length-4}`:''}. `:'')+(S.news?`В следующем уроке: ${S.news}.`:''));
 acts([S.miss.length?btn('Повторить ошибки',()=>{const l=mix([...new Set(S.miss)]);S={...S0,scr:'game',c:S.c,m:S.m,set:S.set,rep:true,list:l};ask();show()}):null,btn(cnt()==='l'?'Следующий урок':'Ещё раунд',()=>{start();show()},S.miss.length?'go':'go w')])}
const shown={};
function study(){const a=S.sel&&get(S.sel);const f=document.createElement('form');f.innerHTML=`<input id="look" class="st" list="names" autocomplete="off" placeholder="Найти по названию" aria-label="Найти по названию"><datalist id="names">${pools[S.c].map(b=>`<option value="${esc(nameOf(b))}">`).join('')}</datalist><button class="st">Найти</button>`;f.firstChild.value=S.txt;f.firstChild.oninput=e=>S.txt=e.target.value;
 f.onsubmit=e=>{e.preventDefault();const v=S.txt.trim(),b=v&&(pools[S.c].find(b=>nameOf(b).toLowerCase()===v.toLowerCase())||pools[S.c].find(b=>same(v,nameOf(b))||same(v,b.n)));if(b){S.txt='';choose(b)}else if(v)msg('Такого названия нет')};
 if(a){const s=str(S.c,a.id);say(ISC(S.c)&&FLAG[a.iso]?flag(a):art(S.c),S.c==='cap'?`${a.cap[0]}, ${a.n}`:a.n,info(a)+(s?` Верных ответов: ${s} из 3.`:''))}
 else say(art(S.c),'Нажми на карту',`Здесь ${pools[S.c].length} названий. Приблизь, чтобы увидеть подписи.`);
 const v=a&&M.been.includes(a.id),rnd=()=>{const h=shown[S.c]??=new Set;if(a)h.add(a.id);let l=pools[S.c].filter(b=>!h.has(b.id));if(!l.length){h.clear();l=pools[S.c].filter(b=>b!==a)}choose(mix(l)[0])};acts([f,a&&ISC(S.c)?btn(v?'Был здесь ✓':'Я здесь был',()=>{M.been=v?M.been.filter(b=>b!==a.id):[...M.been,a.id];save();show()}):null,btn('Случайное место',rnd,a&&ISC(S.c)?'':'w')])}
function choose(b){S.sel=b.id;G.goTo(b.c,zoomFor(b)*.8);show()}

/* ================= маршрут ================= */
function bfs(a){const d={[a]:null},q=[a];for(const u of q)for(const v of NB[u])if(!(v in d)){d[v]=u;q.push(v)}const dist={};for(const v of q)dist[v]=d[v]===null?0:dist[d[v]]+1;return{prev:d,dist}}
const wayTo=(a,b)=>{const{prev}=bfs(b),l=[a];while(l[l.length-1]!==b)l.push(prev[l[l.length-1]]);return l};
function newWay(){const want=Math.min(8,3+(M.ways/3|0)),ids=pools.cnt.filter(a=>a.r>1.2&&NB[a.id].length).map(a=>a.id);const nw=ids.filter(id=>!M.wr.includes(id));let a,t=[],k=0;while(!t.length){a=mix(k++<40?nw:ids)[0];const{dist}=bfs(a);t=(k<40?nw:ids).filter(b=>dist[b]===want)}
 const b=mix(t)[0];M.wr=[...M.wr.filter(id=>id!==a&&id!==b),a,b].slice(-24);save();S={...S0,scr:'way',c:'cnt',way:{a,b,l:[a],bad:0,best:want,end:'',no:null,tip:null}};fitWay()}
function fitWay(){const{a,b}=S.way,p=d3.geoInterpolate(CN[a].c,CN[b].c)(.5),d=d3.geoDistance(CN[a].c,CN[b].c)*57.3;G.goTo(p,Math.max(1,Math.min(4,75/Math.max(d,12))))}
function way(){const w=S.way,n=id=>CN[id].n,e=w.l[w.l.length-1];
 if(w.end){const sh=wayTo(w.a,w.b);say(art('path'),w.end==='win'?(w.l.length-1===w.best?'Кратчайший путь!':'Дошли!'):'Вот один из путей',(w.end==='win'?`Границ пересечено: ${w.l.length-1}, минимум: ${w.best}. +${w.xp} опыта, +${w.co} монет.`:'')+(w.end==='win'&&w.l.length-1===w.best?'':' '+sh.map(n).join(' → ')+'.'));acts([btn('Новый маршрут',()=>{newWay();show()},'go w')]);return}
 say(art('path'),`${n(w.a)} → ${n(w.b)}`,w.no?`${n(w.no)} не граничит с тобой. Ошибок: ${w.bad} из 5. Ты здесь: ${n(e)}.`:w.l.length>1?`Ты здесь: ${n(e)}. Нажми на следующего соседа.`:'Доберись по суше: нажимай на соседние страны.');
 acts([boost('hint','Подсказка',()=>{w.tip=wayTo(e,w.b)[1];G.goTo(CN[w.tip].c,zoomFor(CN[w.tip])*.6)}),w.l.length>1?btn('Шаг назад',()=>{w.l.pop();w.no=w.tip=null;show()},'q'):btn('Весь путь на экране',fitWay,'q'),btn('Показать ответ',()=>{w.end='lose';w.l=wayTo(w.a,w.b);fitWay();show()},'q w')])}
function stepWay(id){const w=S.way;if(w.end||!CN[id].q)return;const e=w.l[w.l.length-1];if(w.l.includes(id)){if(id===w.l[w.l.length-2]){w.l.pop();w.no=null;show()}return}
 if(!NB[e].includes(id)){w.no=id;w.bad++;if(w.bad>=5){w.end='lose';w.l=wayTo(w.a,w.b);fitWay()}return show()}
 w.l.push(id);w.no=w.tip=null;if(id===w.b||(NB[id].includes(w.b)&&w.l.push(w.b))){w.end='win';const top=w.l.length-1===w.best;w.xp=w.best*8+(top?20:0);w.co=5+(top?5:0);M.xp+=w.xp;M.coins+=w.co;M.ways++;if(top)M.wbest++;daily();save();fitWay()}show()}

/* ================= машина времени ================= */
let hb={},hg;
function his(){const y=HIST.years[S.yi],ev=HIST.events[y];hg=groupOf(y);hb[y]??=two(borders(y));M.seen['y'+y]=1;save();
 $('year').value=S.yi;$('yr').textContent=y;$('yrs').innerHTML=HIST.years.map(v=>`<span${v===y?' class="on"':''}>${v}</span>`).join('');
 const s=S.sel&&hg[S.sel],e=S.ev!=null&&ev[S.ev];$('hq').textContent=s?s.n:e?e[0]:`Мир в ${y} году`;$('ht').textContent=s?s.note||(s.ids.length<2&&CN[S.sel].cap?`Сегодняшняя столица: ${CN[S.sel].cap[0]}.`:''):e?e[1]:'Карта на конец года. Двигай ползунок, нажимай на страны. Штриховкой отмечены спорные территории.';
 $('evs').innerHTML=ev.map((e,i)=>`<button class="st" data-i="${i}" aria-pressed="${i===S.ev}">${e[5]}</button>`).join('');$('evs').querySelectorAll('button').forEach(b=>b.onclick=()=>{const k=$('evs').scrollLeft;S.ev=+b.dataset.i;S.sel=null;G.goTo(ev[S.ev][2],ev[S.ev][3]);show();$('evs').scrollLeft=k})}
$('year').oninput=e=>{S.yi=+e.target.value;S.ev=null;S.sel=null;show()};

/* ================= прогресс ================= */
const sum=()=>Object.keys(CATS).reduce((n,c)=>n+learned(c),0);
const ACH=[['r1','Первый штамп','Заверши первый раунд',1,()=>M.rounds,10],['c10','Без остановки','10 верных ответов подряд',10,()=>M.combo,25],['p3','Чистая работа','3 раунда без ошибок',3,()=>M.perfect,25],['d3','Три дня в пути','Играй 3 дня подряд',3,streak,20],['d7','Неделя в пути','Играй 7 дней подряд',7,streak,60],['s25','Память путешественника','Выучи 25 объектов',25,sum,30],['s100','Ходячий атлас','Выучи 100 объектов',100,sum,100],['all','Всего понемногу','Сыграй во всех 9 разделах',9,()=>Object.keys(CATS).filter(c=>M.seen[c]).length,40],['des','Хозяин песков','Выучи все пустыни',23,()=>learned('des'),60],['w5','Штурман','Найди 5 кратчайших маршрутов',5,()=>M.wbest,40],['t20','Грамотей','Напиши 20 верных ответов',20,()=>M.typed,40],['h8','Хронист','Посмотри все 8 карт машины времени',8,()=>HIST.years.filter(y=>M.seen['y'+y]).length,30],['b10','Паспорт в штампах','Отметь 10 стран, где ты был',10,()=>M.been.length,20]];
function me(open=true){const e=$('me');e.hidden=!open;if(!open){S.scr==='home'&&show();wallet();return $('wallet').focus()}
 const l=lvl(M.xp),a=l>1?need(l-1):0,b=need(l);
 const pr=(v,g)=>`<div class="pb"><i style="width:${Math.min(100,100*v/g)}%"></i></div>`;
 e.innerHTML=`<div><div class="row"><button id="mb" class="st" style="width:44px;font-size:22px" aria-label="Закрыть">←</button><h1>Мой прогресс</h1></div>
 <div id="rank" class="st"><b class="big">${rank(l)}</b><span>Уровень ${l}. До следующего ${b-M.xp} опыта.</span>${pr(M.xp-a,b-a)}</div>
 <div id="nums"><p><b class="big">${streak()}</b>${pl(streak(),'день','дня','дней').replace(/^\d+ /,'')} подряд</p><p><b class="big">${M.coins}</b>${pl(M.coins,'монета','монеты','монет').replace(/^\d+ /,'')}</p><p><b class="big">${M.q?Math.round(100*M.ok/M.q):0}%</b>верно с первого раза</p><p><b class="big">${M.been.length}</b>${pl(M.been.length,'страна','страны','стран').replace(/^\d+ /,'')}, где ты был</p></div>
 <h2>Выучено</h2>${Object.keys(CATS).map(c=>`<div class="ln"><span>${CATS[c][0]}</span>${pr(learned(c),pools[c].length)}<span>${learned(c)}/${pools[c].length}</span></div>`).join('')}
 <h2>Достижения</h2><div id="ach">${ACH.map(([id,n,d,g,f,r],i)=>`<div class="st"><p><b>${n}</b><small>${d}</small></p>${M.ach[id]?'<button disabled>Получено</button>':f()>=g?`<button data-a="${i}">+${r} монет</button>`:`<button disabled>${Math.min(g,f())}/${g}</button>`}</div>`).join('')}</div>
 <h2>Лавка</h2><div id="shop">${[['hint','Подсказка','Сейчас '+M.b.hint],['skip','Пропуск вопроса','Сейчас '+M.b.skip]].map(([k,n,d])=>`<div class="st"><p><b>${n}</b><small>${d}</small></p><button data-b="${k}" ${M.coins<PRICE[k]?'disabled':''}>${PRICE[k]} монет</button></div>`).join('')}${Object.entries(SKINS).map(([k,[n,c]])=>`<div class="st"><p><b>Карта «${n}»</b><small>${k===M.skin?'Сейчас на глобусе':M.skins.includes(k)?'Доступна':'Огни ночных городов'}</small></p>${M.skins.includes(k)?`<button data-s="${k}" ${k===M.skin?'disabled':''}>${k===M.skin?'Выбрана':'Выбрать'}</button>`:`<button data-s="${k}" ${M.coins<c?'disabled':''}>${c} монет</button>`}</div>`).join('')}</div>
 <h2>Перенос прогресса</h2><p>Скопируй код и вставь его в игру на другом устройстве.</p><div id="mv"><button id="cp" class="st">Скопировать код</button><form><input id="code" class="st" autocomplete="off" placeholder="Вставь код" aria-label="Код прогресса"><button class="st">Загрузить</button></form><p id="mvt" role="status"></p></div>
 <p style="margin-top:24px;font-size:14px">${canSave?'Прогресс сам сохраняется в этом браузере после каждого ответа.':'<b>Браузер не даёт сохранять прогресс.</b> Выйди из приватного режима или разреши сайту хранить данные.'} Карты: Natural Earth, NASA. Население по оценкам Natural Earth.</p></div>`;
 const note=t=>$('mvt').textContent=t;$('cp').onclick=async()=>{const c=btoa(unescape(encodeURIComponent(JSON.stringify({...M,run:{}}))));try{await navigator.clipboard.writeText(c);note('Код скопирован.')}catch{$('code').value=c;$('code').select();note('Скопируй код из поля вручную.')}};
 $('mv').querySelector('form').onsubmit=ev=>{ev.preventDefault();try{const o=JSON.parse(decodeURIComponent(escape(atob($('code').value.trim()))));if(!plain(o)||!Number.isFinite(o.xp))throw 0;const nw=clean(o);if(M.xp>nw.xp&&!ev.target.dataset.ok){ev.target.dataset.ok=1;return note(`Здесь опыта больше (${M.xp}), чем в коде (${nw.xp}). Нажми «Загрузить» ещё раз, чтобы заменить.`)}M=nw;tidy();save();me();$('mvt').textContent='Прогресс загружен.'}catch{note('Код не подошёл. Скопируй его целиком.')}};
 $('mb').onclick=()=>me(false);const on=(q,f)=>e.querySelectorAll(q).forEach(b=>b.onclick=()=>{const y=e.scrollTop;f(b.dataset);save();me();e.scrollTop=y});
 on('[data-a]',d=>{const a=ACH[d.a];M.ach[a[0]]=1;M.coins+=a[5]});on('[data-b]',d=>{M.coins-=PRICE[d.b];M.b[d.b]++});on('[data-s]',d=>{if(!M.skins.includes(d.s)){M.coins-=SKINS[d.s][1];M.skins.push(d.s)}setSkin(d.s)})}
$('wallet').onclick=()=>ready&&(me(),$('mb').focus());$('back').onclick=()=>go('home');
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('me').hidden)me(false)});
$('set').onchange=e=>{S.set=e.target.value+':'+reg();start();show()};$('reg').onchange=e=>{S.set=cnt()+':'+e.target.value;start();show()};
const tidy=()=>{M.been=M.been.filter(id=>CN[id]?.q);M.wr=M.wr.filter(id=>CN[id]?.q)};
// игра открыта в двух вкладках: берём более свежее сохранение
addEventListener('storage',e=>{if(e.key==='geo-v1'&&e.newValue)try{M=clean(JSON.parse(e.newValue));if(ready){tidy();if(S.scr==='home')show()}}catch{}});

/* ================= слой поверх глобуса ================= */
const wc=new Map;const hat=(()=>{const c=document.createElement('canvas');c.width=c.height=8;const q=c.getContext('2d');q.strokeStyle='rgba(43,26,18,.6)';q.lineWidth=2;q.beginPath();for(const k of[-8,0,8]){q.moveTo(k-1,9);q.lineTo(k+9,-1)}q.stroke();return q.createPattern(c,'repeat')})();
G.layer=v=>{if(!ready||S.scr==='home')return;const{x,path,proj,r,moving,near,W}=v,ctry=S.scr!=='game'||ISC(S.c),px=a=>a.r*r/57.3,line=(g,c,w)=>{x.beginPath();path(g);x.strokeStyle=c;x.lineWidth=w;x.stroke()},q=moving||v.z<1.4?'lo':'hi';
 x.lineJoin=x.lineCap='round';const mk={};// отметки: id -> цвет
 let set=[];if(S.scr==='game'){set=pools[S.c];const a=S.list.length&&cur();if(S.m==='study'){if(S.sel)mk[S.sel]='hot'}else if(S.over)S.miss.forEach(id=>mk[id]='bad');else if(S.done){if(S.pick&&S.pick!==a.id)mk[S.pick]='bad';mk[a.id]='ok'}else if(S.m==='find'){if(S.pick)mk[S.pick]='bad'}else if(S.c!=='flg')mk[a.id]='hot'}
 else if(S.scr==='way'){set=pools.cnt;const w=S.way;w.l.forEach(id=>mk[id]='way');if(w.no)mk[w.no]='bad';if(w.tip)mk[w.tip]='hot';mk[w.a]='ok';mk[w.b]=w.end==='win'?'ok':'hot'}
 else{set=Object.values(CN);if(S.sel)hg[S.sel].ids.forEach(id=>mk[id]='hot');else if(S.ev!=null)HIST.events[HIST.years[S.yi]][S.ev][4].forEach(id=>mk[id]='hot')}
 if(ctry){line((S.scr==='his'?hb[HIST.years[S.yi]]:lines.now)[q],'rgba(255,253,248,.95)',v.z>3?2:1.3);line(lines.coast[q],'rgba(43,26,18,.45)',.8)}
 if(ctry)for(const id of HIST.hatch(S.scr==='his'?HIST.years[S.yi]:2026)){const a=CN[id];if(near(a.c)<1.6){x.beginPath();path(a.g);x.fillStyle=hat;x.fill()}}
 else for(const a of set){if(mk[a.id])continue;const far=near(a.c)>1.57+a.r/57.3;if(far)continue;if(S.c==='riv'){line(a.g,'rgba(255,255,255,.75)',v.z>2?5.5:4);line(a.g,FILL.riv,v.z>2?3:2)}else{x.beginPath();path(a.g);x.fillStyle=FILL[S.c];x.fill();x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=1;x.stroke()}}
 for(const id in mk){const a=S.scr==='game'?get(id):CN[id];if(!a||near(a.c)>1.57+a.r/57.3)continue;x.beginPath();path(a.g);if(S.c==='riv'&&S.scr==='game'){line(a.g,'#fff',8);line(a.g,MK[mk[id]],5)}else{x.globalAlpha=S.scr==='his'?.35:.88;x.fillStyle=MK[mk[id]];x.fill();x.globalAlpha=1;x.strokeStyle='#fff';x.lineWidth=2.5;x.stroke()}}
 const vis=a=>near(a.c)<1.45;
 for(const a of set)if(vis(a)&&(mk[a.id]||ctry&&a.dot||S.c==='isl')&&px(a)<8){const p=proj(a.c);x.beginPath();x.arc(p[0],p[1],mk[a.id]?9:v.z>2?6:3.5,0,7);x.fillStyle=mk[a.id]?MK[mk[a.id]]:'rgba(255,253,248,.35)';x.fill();x.strokeStyle='#fff';x.lineWidth=mk[a.id]?3:1.8;x.stroke()}
 if(S.scr==='game'&&S.m==='find'&&S.hint&&!S.done&&S.hc){const c=d3.geoCircle().center(S.hc).radius(Math.max(14,Math.min(40,cur().r+9)))();line(c,'#fff',6);line(c,MK.hot,3)}
 if(S.scr==='game'&&ISC(S.c)&&S.m==='study')for(const id of M.been){const a=CN[id];if(a&&vis(a)){const p=proj(a.cap?a.cap[1]:a.c);x.beginPath();x.arc(p[0],p[1]-9,6,0,7);x.fillStyle='#e0403a';x.fill();x.strokeStyle='#fff';x.lineWidth=2;x.stroke();x.beginPath();x.moveTo(p[0]-4,p[1]-5);x.lineTo(p[0],p[1]);x.lineTo(p[0]+4,p[1]-5);x.fillStyle='#e0403a';x.fill()}}
 x.textAlign='center';x.textBaseline='middle';const boxes=[];const tw=(t,f)=>{const k=f+t;if(!wc.has(k)){x.font=f;wc.set(k,x.measureText(t).width)}return wc.get(k)};const free=b=>boxes.every(c=>b[0]>c[2]||b[2]<c[0]||b[1]>c[3]||b[3]<c[1]);
 // подписи отмеченных объектов
 const pill=(t,c)=>{const f='600 14px Golos,system-ui,sans-serif',w=tw(t,f)+18,p=proj(c),X=Math.max(w/2+6,Math.min(W-w/2-6,p[0])),Y=p[1]-26;x.beginPath();x.roundRect(X-w/2,Y-14,w,28,10);x.fillStyle='#fffdf8';x.fill();x.font=f;x.fillStyle='#2b1a12';x.fillText(t,X,Y+1);boxes.push([X-w/2,Y-14,X+w/2,Y+14])};
 if(S.scr==='game'&&!S.over){for(const id in mk){const a=get(id);if(mk[id]!=='hot'||S.m==='study')if(vis(a))pill(S.c==='cap'?`${a.cap[0]}, ${a.n}`:a.n,a.c)}}
 else if(S.scr==='way'){for(const id of new Set([S.way.a,S.way.b,S.way.l[S.way.l.length-1]]))if(vis(CN[id]))pill(CN[id].n,CN[id].c)}
 // обычные подписи карты
 if(S.scr==='his'||S.scr==='way'&&S.way.end||S.scr==='game'&&S.m==='study'){const f='600 13px Golos,system-ui,sans-serif',done=new Set;x.lineWidth=3.5;
  const L=(S.scr==='his'?set.map(a=>{const g=hg[a.id];if(g.ids[0]!==a.id)return null;return{n:g.n,c:g.n==='СССР'?[90,60]:g.n==='Югославия'?[18.5,44]:a.c,r:g.n==='Югославия'?4:a.r,m:mk[a.id]}}):set.map(a=>({n:nameOf(a),c:S.c==='cap'&&S.scr==='game'?a.cap[1]:a.c,r:a.r,m:mk[a.id]&&S.scr==='game'}))).filter(a=>a&&!(a.m&&S.scr==='game')).sort((a,b)=>b.r-a.r);
  for(const a of L){if(near(a.c)>1.15)continue;const w=tw(a.n,f),s=a.r*r/57.3;if(s*2.6<w&&!(S.scr==='his'&&a.m)&&!(v.z>=7&&s*2.6<16))continue;const p=proj(a.c),b=[p[0]-w/2-3,p[1]-9,p[0]+w/2+3,p[1]+9];if(b[2]<0||b[0]>W||!free(b))continue;boxes.push(b);x.font=f;x.strokeStyle='rgba(255,253,248,.92)';x.strokeText(a.n,p[0],p[1]);x.fillStyle='#2b1a12';x.fillText(a.n,p[0],p[1])}}};

/* ================= нажатие на карту ================= */
function hit(px,py){const ctry=S.scr!=='game'||ISC(S.c),set=S.scr==='game'?pools[S.c]:S.scr==='way'?pools.cnt:Object.values(CN).filter(a=>a.id!=='ATA'),r=G.R(),g0=G.inv(px,py);if(!g0)return null;
 const dst=c=>{if(d3.geoDistance(c,g0)>1)return 1e9;const p=G.proj(c);return Math.hypot(p[0]-px,p[1]-py)};
 if(S.scr==='game'&&S.c==='riv'){let b=null,bd=18;for(const a of set){if(d3.geoDistance(a.c,g0)*57.3>a.r+4)continue;for(const l of a.g.coordinates){let q=null;for(const c of l){const p=G.proj(c);if(q){const dx=p[0]-q[0],dy=p[1]-q[1],t=Math.max(0,Math.min(1,((px-q[0])*dx+(py-q[1])*dy)/(dx*dx+dy*dy||1))),d=Math.hypot(q[0]+t*dx-px,q[1]+t*dy-py);if(d<bd)bd=d,b=a}q=p}}}return b}
  const inn=g=>{let best=null;for(const a of set)if((a.R?a.R:a.r+2)*1.05+1>d3.geoDistance(a.c,g)*57.3&&d3.geoContains(a.g,g)&&(!best||a.r<best.r))best=a;return best};
 // точное попадание важнее; к точке маленькой страны притягиваем, только если палец прямо на ней
 const near=m=>{let b=null,bd=m;for(const a of set)if(a.r*r/57.3<8&&(m>9||a.dot)){const d=dst(a.c);if(d<bd)bd=d,b=a}return b};
 let h=near(9)||inn(g0);if(!h&&ctry){const c=inC(g0);if(c)h=S.scr==='game'||S.scr==='way'?CN.UKR:CN.CRI_}
 if(!h)h=near(16);if(!h)for(const k of[6,12]){for(let i=0;i<8&&!h;i++){const g=G.inv(px+k*Math.cos(i*.785),py+k*Math.sin(i*.785));if(g)h=inn(g)}}return h}
// под пальцем несколько мелких объектов: сначала приближаем, попытку не тратим
function crowded(px,py){if(S.c==='riv'||G.view.z>=6)return false;const r=G.R(),g=G.inv(px,py);if(!g)return false;const l=pools[S.c].filter(a=>{if(d3.geoDistance(a.c,g)*57.3>(a.R||a.r)+5)return false;const p=G.proj(a.c);if(Math.hypot(p[0]-px,p[1]-py)<12)return true;for(let i=0;i<6;i++){const q=G.inv(px+9*Math.cos(i*1.047),py+9*Math.sin(i*1.047));if(q&&d3.geoContains(a.g,q))return true}return false});
 if(l.length<2||!l.some(a=>a.r*r/57.3<9))return false;G.goTo(g,Math.min(7,G.view.z*2.4));msg('Приблизил, теперь нажми точнее');return true}
const inC=g=>d3.geoContains(CN.CRI_.g,g);
G.onTap=(px,py)=>{if(!ready)return;if(S.scr==='home')return;if(S.scr==='game'&&S.m==='find'&&!S.done&&!S.over&&crowded(px,py))return;const a=hit(px,py);if(!a)return;
 if(S.scr==='way')return stepWay(a.id);if(S.scr==='his'){S.sel=a.id;S.ev=null;return show()}
 if(S.m==='study'){S.sel=a.id;return show()}if(S.m!=='find'||S.done||S.over)return;const c=cur();if(a.id===S.pick)return;S.pick=a.id;if(a.id===c.id)return finish(S.tries?'two':'ok');if(S.tries)return finish('bad');S.tries=1;S.combo=0;show()};

/* ================= загрузка ================= */
const imgs={};async function setSkin(k,buf){M.skin=k;if(!buf)save();if(!imgs[k]){if(!buf)msg('Меняю карту…');const im=new Image;im.src=buf?URL.createObjectURL(new Blob([buf],{type:'image/jpeg'})):`maps/${k}.jpg`;await im.decode();imgs[k]=im}if(M.skin===k)G.tex(0,imgs[k])}
$('skin').onclick=()=>{const l=Object.keys(SKINS).filter(k=>M.skins.includes(k)),k=l[(l.indexOf(M.skin)+1)%l.length];setSkin(k).then(()=>msg(`Карта «${SKINS[k][0]}»`)).catch(()=>msg('Карта не загрузилась'))};
let got=0;async function load(u){const r=await fetch(u);if(!r.ok)throw Error(u);const rd=r.body.getReader(),parts=[];for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);got+=value.length;$('load').textContent=`Вырезаю материки… ${(got/1048576).toFixed(1).replace('.',',')} МБ`}return new Blob(parts)}
async function boot(old){try{const J=async u=>JSON.parse(await(await load(u)).text());
  const sk=SKINS[M.skin]?M.skin:'paper';const[a,b,c,d]=await Promise.all([J('countries.json'),J('places.json'),J('flags.json'),load(`maps/${sk}.jpg`)]);
  topo=a;PL=b;FLAG=c;prep();tidy();G.start();await setSkin(sk,d);await Promise.all(['800 20px Shantell','600 14px Golos'].map(f=>document.fonts.load(f,'Аб'))).catch(()=>{});$('load').remove();ready=true;
  if(old?.S?.v>=2&&(old.S.scr!=='game'||okRun(old.S,old.S.c)||old.S.m==='study')){S={...S0,...old.S,v:3};if(S.scr==='game')S.set=goodSet(S.set);G.view=old.view;show()}else go('home');navigator.storage?.persist?.().catch(()=>{})}catch(e){console.error(e);$('load').textContent='Карта не загрузилась. Проверь интернет и обнови страницу.'}}
const hot=window.claude?.hot;hot?.snapshot?.(()=>({S,view:G.view}));hot?.ready?hot.ready(boot):boot(hot?.data);
if('serviceWorker'in navigator&&document.querySelector('link[rel=manifest]'))navigator.serviceWorker.register('sw.js').catch(()=>{});
}
