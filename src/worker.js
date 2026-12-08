import ADMIN from './admin.html';
import CSS from './style.css';
const S=[
['skin','Skin Care','<path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/>'],
['hair','Hair Care','<rect x="3" y="7" width="18" height="5" rx="1.5"/><path d="M6 12v6M9.5 12v6M13 12v6M16.5 12v6"/>'],
['body','Body Care','<path d="M9 3h6v3H9zM8 6h8v3l1 2v8a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-8l1-2z"/><path d="M10 14h4"/>'],
['mind','Mental Health','<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 4 3 3 0 0 0 2 4 3 3 0 0 0 3 5 2 2 0 0 0 3-1V5a2 2 0 0 0-3-1z"/><path d="M15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 4 3 3 0 0 1-2 4 3 3 0 0 1-3 5 2 2 0 0 1-3-1"/>'],
['food','Food & Nutrition','<path d="M12 7c-2-2-7-1-7 5 0 4 3 9 5 9 1 0 1-.5 2-.5s1 .5 2 .5c2 0 5-5 5-9 0-6-5-7-7-5z"/><path d="M12 7c0-2 1-4 3-4"/>'],
['fitness','Fitness','<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>'],
['sleep','Sleep & Rest','<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/><path d="M17 4v3M15.5 5.5h3"/>'],
['fashion','Fashion & Style','<path d="M12 8a2.5 2.5 0 1 0-2.5-2.5"/><path d="M12 8v2L3 16a1.5 1.5 0 0 0 1 2.5h16a1.5 1.5 0 0 0 1-2.5l-9-6"/>'],
['men',"Men's Lifestyle",'<circle cx="10" cy="14" r="5"/><path d="M14 10l6-6M15 4h5v5"/>'],
['women',"Women's Lifestyle",'<circle cx="12" cy="9" r="5"/><path d="M12 14v8M9 18h6"/>']];
const E=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const J=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json'}});
const nm=k=>(S.find(x=>x[0]==k)||[0,k])[1];
const ic=k=>`<span class="ic"><svg class="si" viewBox="0 0 24 24">${(S.find(x=>x[0]==k)||[0,0,''])[2]}</svg></span>`;
const card=a=>`<a class="card" href="/a/${a.slug}"><img loading="lazy" src="${E(a.img||'/ph.svg')}" alt="${E(a.title)}"><div class="b"><span class="tag">${nm(a.sec)}</span><h3>${E(a.title)}</h3><p>${E((a.body||'').slice(0,110))}…</p></div></a>`;
const pcard=p=>`<div class="pc"><a class="pi" href="${E(p.link)}" target="_blank" rel="sponsored noopener"><img loading="lazy" src="${E(p.img||'/ph.svg')}" alt="${E(p.name)}"></a><div class="pb"><h4>${E(p.name)}</h4><div class="pp">${E(p.price)}</div><a class="buy" href="${E(p.link)}" target="_blank" rel="sponsored noopener">Buy Now</a></div></div>`;
const pager=(pg,tot,per,base)=>{const n=Math.ceil(tot/per);if(n<2)return'';return`<div class="pg">${Array.from({length:n},(_,i)=>`<a class="${i+1==pg?'on':''}" href="${base}?page=${i+1}">${i+1}</a>`).join('')}</div>`};
const tok=async env=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(env.ADMIN_PASSWORD+'|lz')))].map(b=>b.toString(16).padStart(2,'0')).join('');
const all=(env,q,...b)=>env.DB.prepare(q).bind(...b).all().then(r=>r.results);
let schemaEnv,schemaPromise;
function ensureSchema(env){if(schemaEnv===env&&schemaPromise)return schemaPromise;schemaEnv=env;schemaPromise=(async()=>{
 const migrate=async sql=>{try{await env.DB.prepare(sql).run()}catch{}};
 await env.DB.prepare('CREATE TABLE IF NOT EXISTS articles(id INTEGER PRIMARY KEY AUTOINCREMENT,slug TEXT UNIQUE,sec TEXT,title TEXT,img TEXT,body TEXT,faq TEXT,created INTEGER,subtopic_id INTEGER,images TEXT)').run();
 await env.DB.prepare('CREATE TABLE IF NOT EXISTS subtopics(id INTEGER PRIMARY KEY AUTOINCREMENT,sec TEXT,slug TEXT UNIQUE,title TEXT,img TEXT,description TEXT,created INTEGER)').run();
 await env.DB.prepare('CREATE TABLE IF NOT EXISTS products(id INTEGER PRIMARY KEY AUTOINCREMENT,sec TEXT,name TEXT,price TEXT,img TEXT,link TEXT,aid INTEGER)').run();
 await env.DB.prepare('CREATE TABLE IF NOT EXISTS settings(k TEXT PRIMARY KEY,v TEXT)').run();
 await migrate('ALTER TABLE articles ADD COLUMN subtopic_id INTEGER');
 await migrate('ALTER TABLE articles ADD COLUMN images TEXT');
 await migrate('ALTER TABLE products ADD COLUMN aid INTEGER');
 await env.DB.prepare('CREATE INDEX IF NOT EXISTS ix_articles_subtopic ON articles(subtopic_id)').run();
 await env.DB.prepare('CREATE INDEX IF NOT EXISTS ix_subtopics_section ON subtopics(sec)').run();
 })().catch(e=>{schemaPromise=null;throw e});return schemaPromise}
const slugify=t=>String(t||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60);
const imageList=a=>{try{const v=JSON.parse(a?.images||'[]');return Array.isArray(v)?v.filter(x=>typeof x==='string'&&x.trim()).slice(0,20):[]}catch{return[]}};
const cleanImages=v=>Array.isArray(v)?[...new Set(v.map(x=>String(x||'').trim()).filter(Boolean))].slice(0,20):[];

const PH='<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><defs><linearGradient id="g"><stop offset="0" stop-color="#046e5b"/><stop offset="1" stop-color="#3fbf9f"/></linearGradient></defs><rect width="600" height="400" fill="url(#g)"/><text x="300" y="215" font-size="44" fill="#fff" text-anchor="middle" font-family="Arial" font-weight="700">Lifeolozy</text></svg>';
const si=p=>`<svg class="si" viewBox="0 0 24 24">${p}</svg>`;
const SV={search:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',moon:'<path d="M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',home:'<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',ok:'<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>'};
const sp=k=>si((S.find(x=>x[0]==k)||[0,0,''])[2]);
const subtopicCard=s=>`<a class="card subcard" href="/c/${s.sec}/${E(s.slug)}"><img loading="lazy" src="${E(s.img||'/ph.svg')}" alt="${E(s.title)}"><div class="b"><span class="tag">${nm(s.sec)}</span><h3>${E(s.title)}</h3><p>${E(s.description||'Explore related content pages in this subtopic.')}</p><span class="subcount">${s.article_count||0} content page${(s.article_count||0)===1?'':'s'} →</span></div></a>`;
const contentGallery=a=>{const imgs=imageList(a);return imgs.length?`<div class="content-gallery" aria-label="Content images">${imgs.map((src,i)=>`<figure><img loading="lazy" src="${E(src)}" alt="${E(a.title)} image ${i+1}"></figure>`).join('')}</div>`:''};
const searchForm=(value='',id='site-search',cls='')=>`<form class="sf ${cls}" action="/search" method="get" role="search" data-search-form><div class="sf-in"><input name="q" type="search" value="${E(value)}" maxlength="80" placeholder="Search hair fall, skin care, sleep…" aria-label="Search Lifeolozy" autocomplete="off" spellcheck="false" aria-autocomplete="list" aria-controls="${id}-list" aria-expanded="false"><button class="sc" type="button" aria-label="Clear search" hidden>${si(SV.x)}</button><button class="sb" type="submit" aria-label="Search">${si(SV.search)}</button></div><div class="sg" id="${id}-list" role="listbox" aria-label="Matching content pages" hidden></div><span class="sl" role="status" aria-live="polite"></span></form>`;
async function view(env,u,o,body){
 const s=Object.fromEntries((await all(env,'SELECT k,v FROM settings')).map(x=>[x.k,x.v]));
 body=body.replace('<!--INART-->',s.inart||'');
 const html=`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${E(o.t)}</title><meta name="description" content="${E(o.d)}"><link rel="canonical" href="${u.origin}${o.c||u.pathname}"><meta property="og:title" content="${E(o.t)}"><meta property="og:description" content="${E(o.d)}"><meta property="og:type" content="website">${o.i?`<meta property="og:image" content="${E(o.i)}">`:''}${o.k?`<meta name="keywords" content="${E(o.k)}">`:''}${o.n?'<meta name="robots" content="noindex">':'<meta name="robots" content="index,follow,max-image-preview:large">'}<meta name="theme-color" content="#046e5b"><link rel="stylesheet" href="/style.css">${o.ld?`<script type="application/ld+json">${JSON.stringify(o.ld).replace(/</g,'\\u003c')}</script>`:''}${s.head||''}<script>document.documentElement.dataset.theme=localStorage.lzt||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light')</script></head><body>
<div class="top">Free expert lifestyle guides for men &amp; women · Updated daily</div>
<header><div class="w nav"><a href="/" class="logo">Life<b>olozy</b></a>${searchForm()}<div class="tools"><button class="ib" id="dm" aria-label="Dark mode">${si(SV.moon)}</button><button class="ib" id="ham" aria-label="Menu">${si(SV.menu)}</button></div></div>
<div class="cats"><div class="w">${S.map(x=>`<a href="/c/${x[0]}">${sp(x[0])}${x[1]}</a>`).join('')}</div></div></header>
<div id="ov"></div><aside id="dr"><div class="dh"><b>Menu</b><button class="ib" id="cl" aria-label="Close">${si(SV.x)}</button></div><a href="/">${si(SV.home)}Home</a>${S.map(x=>`<a href="/c/${x[0]}">${sp(x[0])}${x[1]}</a>`).join('')}</aside>
<div class="ad">${s.top||''}</div><main>${body}</main>
<footer><div class="w fg"><div><div class="logo">Life<b>olozy</b></div><p>Science-minded lifestyle guides for men and women, worldwide.</p></div><div><h4>Sections</h4>${S.map(x=>`<a href="/c/${x[0]}">${x[1]}</a>`).join('')}</div><div><h4>Company</h4><a href="/">About</a><a href="/">Privacy Policy</a><a href="/">Contact</a><a href="/">Disclaimer</a></div></div><p class="cp">© ${new Date().getFullYear()} Lifeolozy. Information only, not medical advice.</p></footer>
<script>dm.onclick=()=>{const t=document.documentElement.dataset.theme=='dark'?'light':'dark';document.documentElement.dataset.theme=t;localStorage.lzt=t};ham.onclick=()=>document.body.classList.add('mo');ov.onclick=cl.onclick=()=>document.body.classList.remove('mo');dr.onclick=e=>{if(e.target.closest('a'))document.body.classList.remove('mo')}
(function(){const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));document.querySelectorAll('[data-search-form]').forEach(form=>{const input=form.querySelector('input[name="q"]'),box=form.querySelector('.sg'),clear=form.querySelector('.sc'),live=form.querySelector('.sl');let timer,controller,options=[],active=-1,requestId=0;const close=()=>{++requestId;clearTimeout(timer);if(controller)controller.abort();box.hidden=true;box.innerHTML='';input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');options=[];active=-1};const status=text=>{box.innerHTML='<div class="sg-status">'+esc(text)+'</div>';box.hidden=false;input.setAttribute('aria-expanded','true')};const setActive=i=>{active=i;options.forEach((o,n)=>{o.classList.toggle('on',n===i);o.setAttribute('aria-selected',n===i?'true':'false')});if(options[i]){input.setAttribute('aria-activedescendant',options[i].id);options[i].scrollIntoView({block:'nearest'})}else input.removeAttribute('aria-activedescendant')};const render=data=>{let html='';(data.articles||[]).forEach(a=>{html+='<a class="sg-item sg-article" role="option" aria-selected="false" data-opt data-url="/a/'+encodeURIComponent(a.slug)+'" href="/a/'+encodeURIComponent(a.slug)+'"><img src="'+esc(a.img||'/ph.svg')+'" alt=""><span><b>'+esc(a.title)+'</b><small>'+esc(a.section)+'</small></span></a>'});if(!html)html='<div class="sg-status">No matching content pages found.</div>';const allUrl='/search?q='+encodeURIComponent(data.q||input.value);html+='<a class="sg-all" href="'+allUrl+'" tabindex="-1">See all matching content pages'+(data.total?' · '+data.total:'')+' <span aria-hidden="true">→</span></a>';box.innerHTML=html;box.hidden=false;input.setAttribute('aria-expanded','true');options=Array.from(box.querySelectorAll('[data-opt]'));options.forEach((o,i)=>o.id=box.id+'-opt-'+i);active=-1;live.textContent=(data.articles||[]).length+' matching content pages'};const run=async()=>{const q=input.value.trim();clear.hidden=!q;if(q.length<2){close();return}const id=++requestId;if(controller)controller.abort();controller=new AbortController();status('Searching content pages…');try{const r=await fetch('/api/search/suggest?q='+encodeURIComponent(q),{signal:controller.signal,headers:{accept:'application/json'}});if(!r.ok)throw new Error('Search unavailable');const data=await r.json();if(id!==requestId)return;render(data)}catch(e){if(e.name==='AbortError'||id!==requestId)return;close()}};input.addEventListener('input',()=>{clear.hidden=!input.value;close();if(input.value.trim().length>=2)timer=setTimeout(run,180)});input.addEventListener('focus',()=>{if(input.value.trim().length>=2&&box.hidden)run()});input.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){if(box.hidden){run();return}if(!options.length)return;e.preventDefault();setActive(e.key==='ArrowDown'?(active+1)%options.length:(active-1+options.length)%options.length)}else if(e.key==='Escape')close();else if(e.key==='Enter'&&active>=0&&!box.hidden){e.preventDefault();location.href=options[active].dataset.url}});clear.onclick=()=>{input.value='';clear.hidden=true;close();live.textContent='';input.focus()};form.addEventListener('submit',close);box.addEventListener('mouseover',e=>{const item=e.target.closest('[data-opt]');if(item)setActive(options.indexOf(item))});document.addEventListener('click',e=>{if(!form.contains(e.target))close()})});document.addEventListener('keydown',e=>{if(e.key==='/'&&!/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)){e.preventDefault();document.querySelector('[data-search-form] input').focus()}})})();
</script></body></html>`;
 return new Response(html,{headers:{'content-type':'text/html;charset=utf-8','cache-control':'public,max-age=60'}});
}
async function home(env,u){
 const pg=Math.max(1,+u.searchParams.get('page')||1),per=9;
 const tot=(await env.DB.prepare('SELECT COUNT(*) n FROM articles').first()).n;
 const L=await all(env,'SELECT * FROM articles ORDER BY created DESC LIMIT ? OFFSET ?',per,(pg-1)*per);
 let R=[],F=[],G=[],ST=[];
 if(pg==1){R=await all(env,'SELECT * FROM articles ORDER BY RANDOM() LIMIT 4');F=await all(env,'SELECT * FROM products ORDER BY id DESC LIMIT 10');G=await all(env,'SELECT * FROM articles ORDER BY created DESC LIMIT 80');ST=await all(env,'SELECT st.*,(SELECT COUNT(*) FROM articles a WHERE a.subtopic_id=st.id) article_count FROM subtopics st ORDER BY st.created DESC,st.id DESC LIMIT 10')}
 const blocks=['skin','hair','body','mind'].map(k=>{const x=G.filter(a=>a.sec==k).slice(0,4);return x.length?`<div class="bh"><h2 class="t">${nm(k)}</h2><a href="/c/${k}">See all ›</a></div><div class="grid">${x.map(card).join('')}</div>`:''}).join('');
 const tr=[['Expert Written','Reliable guides'],['Worldwide','US, Europe & more'],['Updated Daily','Fresh stories'],['Free to Read','No sign-up']].map(x=>`<div>${si(SV.ok)}<p style="margin:0">${x[0]}<span>${x[1]}</span></p></div>`).join('');
 return view(env,u,{t:'Lifeolozy – Skin, Hair, Body, Mind & Lifestyle Guides',d:'Expert lifestyle guides on skin, hair, body, mental health, fitness, food, sleep and fashion for men and women.',c:'/',ld:{'@context':'https://schema.org','@type':'WebSite',name:'Lifeolozy',url:u.origin}},
 `<div class="w"><div class="hg"><div class="hb"><span class="pill">Trusted by readers worldwide</span><h1>Live Better. Look Better.<br>Feel Better.</h1><p>Practical guides on skin, hair, body, mind and everyday lifestyle for men and women.</p><br><a class="btn big" href="#latest">Start Reading</a> <a class="btn ghost" href="/c/skin">Skin Care</a></div>
 <div class="hs"><a class="pr1" href="/c/skin">${ic('skin')}<b>Glow Guide</b><span>Skin care routines that work</span></a><a class="pr2" href="/c/mind">${ic('mind')}<b>Calm Mind</b><span>Mental wellness tips</span></a></div></div>
 <div class="trust">${tr}</div>
 <h2 class="t">Shop by Topic</h2><div class="tg">${S.map(x=>`<a href="/c/${x[0]}">${ic(x[0])}<span>${x[1]}</span></a>`).join('')}</div>
 ${ST.length?`<h2 class="t">Explore Subtopics</h2><div class="grid">${ST.map(subtopicCard).join('')}</div>`:''}
 ${R.length?`<h2 class="t">Trending Now</h2><div class="grid">${R.map(card).join('')}</div>`:''}
 ${F.length?`<h2 class="t">Featured Products</h2><div class="prow">${F.map(pcard).join('')}</div>`:''}
 <h2 class="t" id="latest">Latest Stories</h2><div class="grid">${L.map(card).join('')||'<p class="mu">No stories yet. Add content from /admin.</p>'}</div>${pager(pg,tot,per,'/')}
 ${blocks}${pg==1?`<div class="cta"><h2>New guides every day</h2><p>Explore all 10 sections and find what fits your lifestyle.</p><a class="btn big" href="/c/fitness">Explore Fitness</a></div>`:''}</div>`);
}
const SEARCH_STOP=new Set('a an the of to and or for in on with how what is are your you my best top tips guide why when do does can i it at by from as be this that'.split(' '));
const SEARCH_COMPOUND={hairfall:'hair fall',hairfal:'hair fall',hairfalling:'hair fall',hairfalled:'hair fall',hairloss:'hair loss',hairlos:'hair loss',haircare:'hair care',skincare:'skin care',dryskin:'dry skin',weightloss:'weight loss',mentalhealth:'mental health',hairgrowth:'hair growth',selfcare:'self care',fitnessworkout:'fitness workout'};
const SEARCH_POPULAR=['hair fall','skin care','weight loss','hair growth','mental health','sleep better','acne','fitness'];
function searchNorm(t){return String(t??'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()}
function searchWords(t){return searchNorm(t).split(' ').filter(w=>w&&!SEARCH_STOP.has(w))}
const SEARCH_COMMON=new Set(SEARCH_POPULAR.flatMap(searchWords));
function searchQuery(q){const raw=searchNorm(q).slice(0,80),expanded=raw.replace(/\b[a-z]+\b/g,w=>SEARCH_COMPOUND[w]||w).replace(/\s+/g,' ').trim();let tokens=searchWords(expanded);if(!tokens.length&&raw)tokens=raw.split(' ').slice(0,4);const extras=[];if(tokens.includes('hair')&&tokens.some(w=>['fall','loss','shedding'].includes(w)))extras.push('fall','loss','shedding');const terms=[...new Set([...tokens,...extras])].slice(0,16);return{raw,normalized:tokens.join(' '),phrase:expanded,tokens,terms}}
function editDistance(a,b){let prev=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const row=[i];for(let j=1;j<=b.length;j++)row[j]=Math.min(row[j-1]+1,prev[j]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));prev=row}return prev[b.length]}
function correctSearch(query,vocab){const vocabWords=[...new Set(vocab.flatMap(searchWords))],known=new Set([...vocabWords,...SEARCH_COMMON]);let changed=false;const tokens=query.tokens.map(t=>{if(t.length<4||known.has(t))return t;const max=t.length>=9?2:1;let best=t,dist=max+1;for(const v of vocabWords){if(Math.abs(v.length-t.length)>max)continue;const d=editDistance(t,v);if(d<dist){dist=d;best=v}}if(best!==t&&dist<=max){changed=true;return best}return t});if(!changed)return null;const text=tokens.join(' ');return{text,query:searchQuery(text)}}
async function searchVocabulary(env){let v=SEARCH_POPULAR.slice();try{v=v.concat((await all(env,'SELECT title FROM articles')).map(x=>x.title))}catch{}return v}
async function searchCandidates(env,terms){if(!terms.length)return[];const clauses=[],vals=[];for(const t of terms){const like='%'+t+'%';clauses.push('(a.title LIKE ? OR a.body LIKE ? OR a.faq LIKE ?)');vals.push(like,like,like)}return all(env,`SELECT a.*,st.title subtopic_title,st.slug subtopic_slug FROM articles a LEFT JOIN subtopics st ON st.id=a.subtopic_id WHERE ${clauses.join(' OR ')} ORDER BY a.created DESC`,...vals)}
function countTerm(text,term){if(!text||!term)return 0;let n=0;for(const w of String(text).split(' '))if(w===term||(term.length>=4&&w.startsWith(term)))n++;return n}
function searchFaq(a){try{const f=JSON.parse(a.faq||'[]');return Array.isArray(f)?f.map(x=>Array.isArray(x)?x.join(' '):'').join('. '):''}catch{return''}}
function sentenceScore(text,query){const n=searchNorm(text);let score=0;for(const t of query.terms)score+=countTerm(n,t)*3;if(query.phrase&&n.includes(query.phrase))score+=10;return score}
function bestSnippetText(text,query){const clean=String(text||'').replace(/\s+/g,' ').trim();if(!clean)return'';const parts=clean.split(/(?<=[.!?])\s+/);let best='',score=0;for(const p of parts){const s=sentenceScore(p,query);if(s>score){best=p;score=s}}if(best)return best.length>260?best.slice(0,257)+'…':best;return clean.length>260?clean.slice(0,257)+'…':clean}
function makeSnippet(a,query){const body=bestSnippetText(a.body,query),faq=bestSnippetText(searchFaq(a),query);if(body&&sentenceScore(body,query)>0)return{text:body,source:'Guide'};if(faq&&sentenceScore(faq,query)>0)return{text:faq,source:'FAQ'};return{text:body||faq||bestSnippetText(a.title,query),source:body?'Guide':faq?'FAQ':''}}
function rankArticle(a,query){const title=searchNorm(a.title),body=searchNorm(a.body),faq=searchNorm(searchFaq(a));let score=0;const matched=[];for(const t of query.terms){const ti=countTerm(title,t),bo=countTerm(body,t),fa=countTerm(faq,t);if(ti+bo+fa){matched.push(t);score+=10+Math.min(ti,4)*24+Math.min(bo,8)*2+Math.min(fa,4)*3}}if(!matched.length)return null;if(query.phrase){if(title.includes(query.phrase))score+=100;else if(body.includes(query.phrase)||faq.includes(query.phrase))score+=30}const coverage=matched.length/Math.max(1,query.terms.length);score+=coverage*50;if(coverage===1)score+=20;if(title===query.phrase)score+=80;return{...a,score,matched,snippet:makeSnippet(a,query),readTime:Math.max(1,Math.round(String(a.body||'').split(/\s+/).filter(Boolean).length/200))}}
function rankRows(rows,query){return rows.map(a=>rankArticle(a,query)).filter(Boolean).sort((a,b)=>b.score-a.score||(b.created||0)-(a.created||0))}
async function searchContent(env,q,limit=0){const original=searchQuery(q);if(!original.terms.length)return{query:original,corrected:'',terms:[],matches:[],results:[],total:0};let rows=await searchCandidates(env,original.terms),query=original,correction=null,matches=rankRows(rows,query);if(!matches.length){correction=correctSearch(original,await searchVocabulary(env));if(correction){query=correction.query;rows=await searchCandidates(env,query.terms);matches=rankRows(rows,query)}}return{query:original,corrected:correction?correction.text:'',terms:query.terms,matches,results:limit?matches.slice(0,limit):matches,total:matches.length}}
function highlightSearch(text,terms){const list=[...new Set(terms.filter(t=>t&&t.length>1))].sort((a,b)=>b.length-a.length);if(!list.length)return E(text);const pattern=list.map(t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),re=new RegExp('\\b((?:'+pattern+')(?:[a-z0-9]*))','gi');return String(text||'').split(re).map((part,i)=>i%2?`<mark>${E(part)}</mark>`:E(part)).join('')}
function searchPageUrl(q,sort,page){const p=new URLSearchParams({q});if(sort&&sort!=='relevance')p.set('sort',sort);if(page>1)p.set('page',page);return'/search?'+p.toString()}
function searchPager(pg,pages,make){if(pages<2)return'';const nums=[];let last=0;for(let i=1;i<=pages;i++){if(pages<=7||i===1||i===pages||Math.abs(i-pg)<=1){if(last&&i-last>1)nums.push('<span class="mu">…</span>');nums.push(`<a class="${i===pg?'on':''}" href="${make(i)}" aria-current="${i===pg?'page':'false'}">${i}</a>`);last=i}}return`<nav class="pg search-pg" aria-label="Search result pages">${pg>1?`<a href="${make(pg-1)}">‹ Prev</a>`:''}${nums.join('')}${pg<pages?`<a href="${make(pg+1)}">Next ›</a>`:''}</nav>`}
function searchCard(r,terms){return`<a class="card sr" href="/a/${E(r.slug)}"><img loading="lazy" src="${E(r.img||'/ph.svg')}" alt="${E(r.title)}"><div class="b"><div class="sr-meta"><span class="tag">${nm(r.sec)}</span><span>${r.readTime} min read</span></div><h3>${highlightSearch(r.title,terms)}</h3>${r.snippet.text?`<p class="sr-snippet">${highlightSearch(r.snippet.text,terms)}</p>`:''}<div class="sr-match"><span>Matched</span>${r.matched.slice(0,4).map(t=>`<b>${E(t)}</b>`).join('')}</div></div></a>`}
function searchJSON(o,status=200){return new Response(JSON.stringify(o),{status,headers:{'content-type':'application/json','cache-control':'public,max-age=60'}})}
async function search(env,u){const q=(u.searchParams.get('q')||'').trim().slice(0,80),sort=u.searchParams.get('sort')==='newest'?'newest':'relevance',requestedPage=Math.max(1,parseInt(u.searchParams.get('page'),10)||1),per=9;
 const bar=`<div class="search-page-bar">${searchForm(q,'page-search')}</div>`;
 if(!q)return view(env,u,{t:'Search Lifeolozy content',d:'Find matching Lifeolozy content pages by words in titles, articles and FAQs.',c:'/search'},`<div class="w search-page">${bar}<div class="search-empty"><span class="empty-ico">${si(SV.search)}</span><h2>Search content pages</h2><p>Type a word or phrase to find related articles, such as hair fall, skin care or sleep.</p></div></div>`);
 const data=await searchContent(env,q);let matches=data.matches.slice();if(sort==='newest')matches.sort((a,b)=>(b.created||0)-(a.created||0));const total=matches.length,pages=Math.ceil(total/per),pg=Math.min(requestedPage,pages||1),L=matches.slice((pg-1)*per,pg*per),make=p=>searchPageUrl(q,sort,p);
 const results=L.length?`<div class="grid search-results">${L.map(a=>searchCard(a,data.terms)).join('')}</div>`:`<div class="search-empty"><span class="empty-ico">${si(SV.search)}</span><h2>No matching content pages found</h2><p>Try a different word or a shorter phrase.</p></div>`;
 return view(env,u,{t:`Search: ${q} | Lifeolozy`,d:'Find matching Lifeolozy content pages by words in titles, articles and FAQs.',c:'/search'},`<div class="w search-page">${bar}<section class="search-content"><div class="search-head"><div><h2 class="t">Results for “${E(q)}”</h2><p class="mu">${total} matching content page${total===1?'':'s'} found in article titles, content and FAQs.</p></div><div class="search-sort" aria-label="Sort results"><a class="${sort==='relevance'?'on':''}" href="${searchPageUrl(q,'relevance',1)}">Most relevant</a><a class="${sort==='newest'?'on':''}" href="${searchPageUrl(q,'newest',1)}">Newest</a></div></div>${data.corrected?`<div class="search-correction">Showing content pages for <a href="/search?q=${encodeURIComponent(data.corrected)}">“${E(data.corrected)}”</a>. <a href="/search?q=${encodeURIComponent(q)}">Search the original spelling instead</a>.</div>`:''}${results}${searchPager(pg,pages,make)}</section></div>`);
}
async function cat(env,u,k,sub){
 if(!S.find(x=>x[0]===k))return new Response('Not found',{status:404});
 if(sub)return subtopic(env,u,k,sub);
 const pg=Math.max(1,+u.searchParams.get('page')||1),per=12;
 const tot=(await env.DB.prepare('SELECT COUNT(*) n FROM articles WHERE sec=? AND subtopic_id IS NULL').bind(k).first()).n;
 const L=await all(env,'SELECT * FROM articles WHERE sec=? AND subtopic_id IS NULL ORDER BY created DESC LIMIT ? OFFSET ?',k,per,(pg-1)*per);
 const ST=await all(env,'SELECT st.*,(SELECT COUNT(*) FROM articles a WHERE a.subtopic_id=st.id) article_count FROM subtopics st WHERE st.sec=? ORDER BY st.created DESC,st.id DESC',k);
 return view(env,u,{t:`${nm(k)} Tips & Guides | Lifeolozy`,d:`Expert ${nm(k).toLowerCase()} topics, tips and product picks for men and women.`},
 `<section class="hero sm"><div class="w">${ic(k)}<h1>${nm(k)}</h1><p>Explore subtopics and related content about ${nm(k).toLowerCase()}.</p></div></section><div class="w">${ST.length?`<h2 class="t">Subtopics</h2><div class="grid">${ST.map(subtopicCard).join('')}</div>`:''}<h2 class="t">${ST.length?'More content':'All content'}</h2><div class="grid">${L.map(card).join('')||(ST.length?'':'<p class="mu">No content yet. Add a subtopic or article from /admin.</p>')}</div>${pager(pg,tot,per,'/c/'+k)}</div>`);
}
async function subtopic(env,u,k,slug){
 const st=await env.DB.prepare('SELECT * FROM subtopics WHERE sec=? AND slug=?').bind(k,slug).first();
 if(!st)return new Response('Not found',{status:404});
 const pg=Math.max(1,+u.searchParams.get('page')||1),per=12;
 const tot=(await env.DB.prepare('SELECT COUNT(*) n FROM articles WHERE subtopic_id=?').bind(st.id).first()).n;
 const L=await all(env,'SELECT * FROM articles WHERE subtopic_id=? ORDER BY created DESC LIMIT ? OFFSET ?',st.id,per,(pg-1)*per);
 return view(env,u,{t:`${st.title} – ${nm(k)} | Lifeolozy`,d:st.description||`Related ${st.title.toLowerCase()} content, tips and guides in ${nm(k)}.`,i:st.img?new URL(st.img,u.origin).href:''},
 `<section class="hero sm"><div class="w">${ic(k)}<h1>${E(st.title)}</h1><p>${E(st.description||'Explore related content pages in this subtopic.')}</p></div></section><div class="w">${st.img?`<img class="subtopic-banner" src="${E(st.img)}" alt="${E(st.title)}">`:''}<nav class="bc"><a href="/">Home</a> › <a href="/c/${k}">${nm(k)}</a> › ${E(st.title)}</nav><div class="grid">${L.map(card).join('')||'<p class="mu">No content pages in this subtopic yet.</p>'}</div>${pager(pg,tot,per,'/c/'+k+'/'+st.slug)}</div>`);
}
const STOP=new Set('a an the of to and or for in on with how what is are your you my best top tips guide why when do does can i it at by from as be this that'.split(' '));
const words=t=>String(t).toLowerCase().replace(/[^a-z0-9\s]/g,' ').split(/\s+/).filter(w=>w&&!STOP.has(w));
const sents=b=>(String(b).replace(/\s+/g,' ').match(/[^.!?]+[.!?]/g)||[]).map(x=>x.trim());
const pick=(b,q,n=2)=>{const qs=new Set(words(q));return sents(b).map(s=>[s,words(s).filter(w=>qs.has(w)).length]).filter(x=>x[1]>0).sort((x,y)=>y[1]-x[1]).slice(0,n).map(x=>x[0]).join(' ')};
function kws(a){const w=words(a.title),b=w.join(' '),s=nm(a.sec).toLowerCase();return[...new Set([a.title.toLowerCase().replace(/\?$/,''),b,b+' tips',b+' at home','best '+b,'how to '+b,s+' tips',s,...w.filter(x=>x.length>3)])].filter(Boolean).slice(0,12)}
function autoFaq(a){const T=a.title.replace(/\?$/,''),h=a.sec!='fashion',B=a.body;
 return[[`What should I know about ${T}?`,sents(B).slice(0,2).join(' ')],
 [`How long does it take to see results with ${T}?`,pick(B,'results weeks days time long')||'Results vary from person to person. Most people notice changes after about 4 to 8 weeks of consistent habits.'],
 [`What are the most common mistakes with ${T}?`,pick(B,'mistakes avoid wrong')||'The most common mistakes are being inconsistent, copying trends without checking what suits you, and ignoring basics like sleep and water.'],
 [`Is ${T} safe for everyone?`,pick(B,'safe consult doctor allergy')||'This is general information. Check product labels and consult a qualified professional if you have a medical condition, allergies, or are pregnant.'],
 [h?`When should I see a doctor or specialist about ${T}?`:`Which products are best for ${T}?`,h?(pick(B,'doctor specialist professional severe')||'See a licensed professional if the problem is severe, sudden, painful or keeps getting worse despite a consistent routine.'):'Choose products that match your needs, budget and style. See the recommended products at the end of this page.']].filter(x=>x[1])}
async function art(env,u,slug){
 const a=await env.DB.prepare('SELECT a.*,st.title subtopic_title,st.slug subtopic_slug FROM articles a LEFT JOIN subtopics st ON st.id=a.subtopic_id WHERE a.slug=?').bind(slug).first();
 if(!a)return new Response('Not found',{status:404});
 const has=!!(a.body&&a.body.trim());
 let faq=[];try{faq=JSON.parse(a.faq||'[]')}catch{}
 if(!faq.length&&has)faq=autoFaq(a);
 let P=[];
 try{P=await all(env,'SELECT * FROM products WHERE aid=? ORDER BY id DESC LIMIT 10',a.id);
  if(P.length<10)P=P.concat(await all(env,'SELECT * FROM products WHERE sec=? AND (aid IS NULL OR aid!=?) ORDER BY id DESC LIMIT ?',a.sec,a.id,10-P.length))}
 catch{P=await all(env,'SELECT * FROM products WHERE sec=? ORDER BY id DESC LIMIT 10',a.sec)}
 let R=[];if(a.subtopic_id)R=await all(env,'SELECT * FROM articles WHERE subtopic_id=? AND id!=? ORDER BY created DESC LIMIT 3',a.subtopic_id,a.id);
 if(R.length<3)R=R.concat(await all(env,'SELECT * FROM articles WHERE sec=? AND id!=? AND (subtopic_id IS NULL OR subtopic_id!=?) ORDER BY created DESC LIMIT ?',a.sec,a.id,a.subtopic_id||0,3-R.length));
 const k=kws(a),T=a.title.length>58?a.title.slice(0,57)+'…':a.title;
 const d=has&&a.body.trim().length>=60?a.body.replace(/\s+/g,' ').slice(0,155):`Learn about ${a.title}: tips, expert guidance, FAQs and recommended products on Lifeolozy.`;
 const img=a.img?new URL(a.img,u.origin).href:undefined;
 const crumbs=[['Home','/'],[nm(a.sec),'/c/'+a.sec]];if(a.subtopic_slug)crumbs.push([a.subtopic_title,'/c/'+a.sec+'/'+a.subtopic_slug]);crumbs.push([a.title,u.pathname]);
 const ld=[{'@context':'https://schema.org','@type':'Article',headline:a.title,description:d,image:img,keywords:k.join(', '),articleSection:a.subtopic_title||nm(a.sec),wordCount:a.body?a.body.split(/\s+/).length:0,mainEntityOfPage:u.origin+u.pathname,datePublished:new Date(a.created).toISOString(),dateModified:new Date(a.created).toISOString(),author:{'@type':'Organization',name:'Lifeolozy'},publisher:{'@type':'Organization',name:'Lifeolozy'}},
  {'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:crumbs.map((x,i)=>({'@type':'ListItem',position:i+1,name:x[0],item:u.origin+x[1]}))}];
 if(faq.length)ld.push({'@context':'https://schema.org','@type':'FAQPage',mainEntity:faq.map(f=>({'@type':'Question',name:f[0],acceptedAnswer:{'@type':'Answer',text:f[1]}}))});
 const bc=crumbs.map((x,i)=>i===crumbs.length-1?E(x[0]):`<a href="${x[1]}">${E(x[0])}</a>`).join(' › ');
 return view(env,u,{t:T+' | Lifeolozy',d,i:img||'',ld,k:k.join(', '),n:!has},
 `<div class="w"><article class="art"><nav class="bc">${bc}</nav><h1>${E(a.title)}</h1><p class="mu">${new Date(a.created).toDateString()} · ${Math.max(1,Math.round((a.body||'').split(/\s+/).length/200))} min read</p>${a.subtopic_slug?`<p><a class="tag" href="/c/${a.sec}/${a.subtopic_slug}">${E(a.subtopic_title)}</a></p>`:''}<img class="hi" src="${E(a.img||'/ph.svg')}" alt="${E(a.title)}"><div class="ad"><!--INART--></div>
 <div class="txt">${has?a.body.split(/\n{2,}/).map(p=>`<p>${E(p)}</p>`).join(''):'<p class="mu">Detailed guide coming soon.</p>'}</div>
 ${contentGallery(a)}
 ${faq.length?`<h2 class="t">Frequently Asked Questions</h2>${faq.map(f=>`<details><summary>${E(f[0])}</summary><p>${E(f[1])}</p></details>`).join('')}`:''}
 <h2 class="t">Related Keywords</h2><div class="kw">${k.map(x=>`<a href="/search?q=${encodeURIComponent(x)}">${E(x)}</a>`).join('')}</div></article>
 ${R.length?`<h2 class="t">Related Reading</h2><div class="grid">${R.map(card).join('')}</div>`:''}
 ${P.length?`<h2 class="t">Recommended Products for ${E(a.title)}</h2><div class="prow">${P.map(pcard).join('')}</div>`:''}</div>`);
}
async function api(req,env,u){
 const p=u.pathname,m=req.method;
 if(p=='/api/search/suggest'&&m=='GET'){await ensureSchema(env);const q=(u.searchParams.get('q')||'').trim().slice(0,80);if(q.length<2)return searchJSON({q,total:0,articles:[]});const data=await searchContent(env,q,6);return searchJSON({q,total:data.total,articles:data.results.map(a=>({title:a.title,slug:a.slug,sec:a.sec,section:[nm(a.sec),a.subtopic_title].filter(Boolean).join(' · '),img:a.img||''}))})}
 if(!env.ADMIN_PASSWORD)return J({error:'ADMIN_PASSWORD secret not set'},500);
 if(p=='/api/login'&&m=='POST'){const b=await req.json();return b.password===env.ADMIN_PASSWORD?J({token:await tok(env)}):J({error:'Wrong password'},401)}
 if((req.headers.get('authorization')||'')!=='Bearer '+await tok(env))return J({error:'Unauthorized'},401);
 await ensureSchema(env);
 if(p=='/api/subtopic'&&m=='GET'){const r=await env.DB.prepare('SELECT * FROM subtopics WHERE id=?').bind(u.searchParams.get('id')).first();return J(r?{...r,article_count:(await env.DB.prepare('SELECT COUNT(*) n FROM articles WHERE subtopic_id=?').bind(r.id).first()).n}:null)}
 if(p=='/api/data'){const s=Object.fromEntries((await all(env,'SELECT k,v FROM settings')).map(x=>[x.k,x.v]));const arts=await all(env,'SELECT id,title,sec,slug,subtopic_id,images FROM articles ORDER BY created DESC LIMIT 500');return J({arts:arts.map(a=>({...a,images:imageList(a)})),subs:await all(env,'SELECT st.*,(SELECT COUNT(*) FROM articles a WHERE a.subtopic_id=st.id) article_count FROM subtopics st ORDER BY st.created DESC,st.id DESC'),prods:await all(env,'SELECT * FROM products ORDER BY id DESC LIMIT 200'),s,secs:S.map(x=>[x[0],x[1]])})}
 if(p=='/api/subtopic'&&m=='POST'){const b=await req.json();if(!b.title)return J({error:'Subtopic title required'},400);if(!S.some(x=>x[0]===b.sec))return J({error:'Valid section required'},400);const title=String(b.title).trim().slice(0,160),img=String(b.img||'').trim().slice(0,2000),description=String(b.description||'').trim().slice(0,500);
  if(b.id){await env.DB.prepare('UPDATE subtopics SET sec=?,title=?,img=?,description=? WHERE id=?').bind(b.sec,title,img,description,b.id).run();await env.DB.prepare('UPDATE articles SET sec=? WHERE subtopic_id=?').bind(b.sec,b.id).run();return J({ok:1})}
  const slug=slugify(title)+'-'+Date.now().toString(36);await env.DB.prepare('INSERT INTO subtopics(sec,slug,title,img,description,created) VALUES(?,?,?,?,?,?)').bind(b.sec,slug,title,img,description,Date.now()).run();return J({ok:1,slug})}
 if(p=='/api/subtopic'&&m=='DELETE'){const id=u.searchParams.get('id');await env.DB.prepare('UPDATE articles SET subtopic_id=NULL WHERE subtopic_id=?').bind(id).run();await env.DB.prepare('DELETE FROM subtopics WHERE id=?').bind(id).run();return J({ok:1})}
 if(p=='/api/article'&&m=='GET'){const r=await env.DB.prepare('SELECT * FROM articles WHERE id=?').bind(u.searchParams.get('id')).first();return J(r?{...r,images:imageList(r)}:null)}
 if(p=='/api/article'&&m=='POST'){const b=await req.json();if(!b.title)return J({error:'Title required'},400);let sec=b.sec;const sub=b.subtopic_id?+b.subtopic_id:null;if(sub){const st=await env.DB.prepare('SELECT * FROM subtopics WHERE id=?').bind(sub).first();if(!st)return J({error:'Subtopic not found'},400);sec=st.sec}if(!S.some(x=>x[0]===sec))return J({error:'Valid section required'},400);const images=JSON.stringify(cleanImages(b.images));
  if(b.id){await env.DB.prepare('UPDATE articles SET sec=?,subtopic_id=?,title=?,img=?,body=?,faq=?,images=? WHERE id=?').bind(sec,sub,b.title,b.img||'',b.body||'',JSON.stringify(b.faq||[]),images,b.id).run();return J({ok:1})}
  const slug=slugify(b.title)+'-'+Date.now().toString(36);await env.DB.prepare('INSERT INTO articles(slug,sec,subtopic_id,title,img,body,faq,images,created) VALUES(?,?,?,?,?,?,?,?,?)').bind(slug,sec,sub,b.title,b.img||'',b.body||'',JSON.stringify(b.faq||[]),images,Date.now()).run();return J({ok:1,slug})}
 if(p=='/api/article'&&m=='DELETE'){await env.DB.prepare('DELETE FROM articles WHERE id=?').bind(u.searchParams.get('id')).run();return J({ok:1})}
 if(p=='/api/product'&&m=='POST'){const b=await req.json();if(!b.name)return J({error:'Name required'},400);await env.DB.prepare('INSERT INTO products(sec,name,price,img,link,aid) VALUES(?,?,?,?,?,?)').bind(b.sec,b.name,b.price||'',b.img||'',b.link||'#',b.aid?+b.aid:null).run();return J({ok:1})}
 if(p=='/api/product'&&m=='DELETE'){await env.DB.prepare('DELETE FROM products WHERE id=?').bind(u.searchParams.get('id')).run();return J({ok:1})}
 if(p=='/api/settings'&&m=='POST'){const b=await req.json();for(const k of['head','top','inart','ads_txt'])await env.DB.prepare('INSERT OR REPLACE INTO settings(k,v) VALUES(?,?)').bind(k,b[k]||'').run();return J({ok:1})}
 if(p=='/api/upload'&&m=='POST'){const key=Date.now().toString(36)+Math.random().toString(36).slice(2,6);await env.BUCKET.put(key,req.body,{httpMetadata:{contentType:req.headers.get('content-type')||'image/jpeg'}});return J({url:'/img/'+key})}
 return J({error:'Not found'},404);
}
export default{async fetch(req,env){
 const u=new URL(req.url),p=u.pathname;let m;
 try{
  if(!p.startsWith('/api/')&&!p.startsWith('/img/')&&!['/style.css','/ph.svg','/admin','/admin/'].includes(p))await ensureSchema(env);
  if(p.startsWith('/api/'))return await api(req,env,u);
  if(p.startsWith('/img/')){const o=await env.BUCKET.get(p.slice(5));if(!o)return new Response('',{status:404});return new Response(o.body,{headers:{'content-type':o.httpMetadata?.contentType||'image/jpeg','cache-control':'public,max-age=31536000'}})}
  if(p=='/style.css')return new Response(CSS,{headers:{'content-type':'text/css;charset=utf-8','cache-control':'public,max-age=300'}});
  if(p=='/admin'||p=='/admin/')return new Response(ADMIN,{headers:{'content-type':'text/html;charset=utf-8'}});
  if(p=='/ph.svg')return new Response(PH,{headers:{'content-type':'image/svg+xml'}});
  if(p=='/ads.txt'){const r=await env.DB.prepare("SELECT v FROM settings WHERE k='ads_txt'").first();return new Response(r?.v||'',{headers:{'content-type':'text/plain'}})}
  if(p=='/search')return await search(env,u);
  if(p=='/robots.txt')return new Response(`User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${u.origin}/sitemap.xml`);
  if(p=='/sitemap.xml'){const A=await all(env,'SELECT slug,created FROM articles ORDER BY created DESC LIMIT 5000'),ST=await all(env,'SELECT sec,slug FROM subtopics ORDER BY created DESC LIMIT 5000');return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${u.origin}/</loc></url>${S.map(x=>`<url><loc>${u.origin}/c/${x[0]}</loc></url>`).join('')}${ST.map(s=>`<url><loc>${u.origin}/c/${s.sec}/${s.slug}</loc></url>`).join('')}${A.map(a=>`<url><loc>${u.origin}/a/${a.slug}</loc><lastmod>${new Date(a.created).toISOString().slice(0,10)}</lastmod></url>`).join('')}</urlset>`,{headers:{'content-type':'application/xml'}})}
  if(p=='/')return await home(env,u);
  if(m=p.match(/^\/c\/([\w-]+)(?:\/([\w-]+))?$/))return await cat(env,u,m[1],m[2]);
  if(m=p.match(/^\/a\/([\w-]+)$/))return await art(env,u,m[1]);
 }catch(x){return new Response('Server error: '+x.message,{status:500})}
 return new Response('Page not found',{status:404});
}};
