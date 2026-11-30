(() => {
  'use strict';
  const main = document.getElementById('main');
  const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const normalize = value => String(value).normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f’'’]/g,'').replace(/[^a-z0-9\u0370-\u03ff]+/g,' ').trim();
  const groups = [
    {name:'Foundations',ids:['01','02','03','04'],color:'#e1e9d8',pen:'#426448',copy:'Units, process variables, pressure and the first material balance.'},
    {name:'Material balances',ids:['05','06','07'],color:'#f0e1ce',pen:'#855934',copy:'Trace recycle streams, track reactions and interpret flue gas.'},
    {name:'Gases & phase equilibrium',ids:['08','09','10'],color:'#dde9e7',pen:'#3c6768',copy:'Predict how a stream occupies volume and separates into phases.'},
    {name:'Energy balances',ids:['11','12','13'],color:'#e8e2d3',pen:'#716144',copy:'Account for work, enthalpy, phase changes and heat of reaction.'},
    {name:'Unsteady-state balances',ids:['14','15'],color:'#e7e3ed',pen:'#6e617c',copy:'Follow changing inventories, concentrations and temperatures.'},
    {name:'Engineering practice',ids:['16','17'],color:'#e9e7d7',pen:'#6d6b42',copy:'Connect units, audit a calculation and explain an engineering decision.'}
  ];
  const chapters = Object.fromEntries(ATLAS.map(c => [c.id,c]));
  const groupFor = id => groups.find(g => g.ids.includes(id));
  const paths={
    book:'<path d="M3 4.5c3-1 6-1 9 1.2 3-2.2 6-2.2 9-1.2V19c-3-1-6-1-9 1.2-3-2.2-6-2.2-9-1.2z"/><path d="M12 5.7v14"/>',
    labs:'<path d="M8 3h8m-6 0v6.2L4.4 18a2 2 0 0 0 1.7 3h11.8a2 2 0 0 0 1.7-3L14 9.2V3M7 15h10"/><path d="M10 17.5h.1m3.4 1h.1"/>',
    pencil:'<path d="m4 15 11-11 5 5-11 11-6 1zM13 6l5 5M4 15l5 5"/>',
    layers:'<path d="m3 7 9-5 9 5-9 5zM3 12l9 5 9-5M3 17l9 5 9-5"/>',
    list:'<path d="M8 5h13M8 12h13M8 19h13"/><circle cx="3" cy="5" r=".7"/><circle cx="3" cy="12" r=".7"/><circle cx="3" cy="19" r=".7"/>',
    formula:'<path d="M18 3H6l7 9-7 9h12"/>',
    target:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".7"/>'
  };
  const icon = (key,size=19) => '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+paths[key]+'</svg>';
  const plates=[
    '<path d="M15 80h136M27 88V20m33 60V51m-6 29V51m-5 0h16m-9-5h8m23 31V35m-4 45V35m-5 0h14m-12-5h11m24 50V21m-5 59V21m-6 0h17m-14-5h12"/><path d="M18 83h119m-98 3v3m10-3v3m10-3v3m10-3v3m10-3v3m10-3v3m10-3v3m10-3v3m10-3v3"/><ellipse cx="59" cy="55" rx="5" ry="2"/><ellipse cx="85" cy="40" rx="4" ry="2"/><ellipse cx="110" cy="26" rx="4" ry="2"/>',
    '<path d="M10 59h27m52 0h43m-63-24V22h51v24m-3-5 3 5 3-5m-91 9 5 4-5 4m94-8 5 4-5 4"/><path d="m39 46 28-10 25 8v26L65 82l-26-9zM39 46l27 10 26-12M66 56v26"/><path d="m44 68 15 5m-15-9 15 5"/>',
    '<path d="M22 17v66h116M23 77q52-9 107-52M23 77q61 0 107-52" stroke-width="2.4"/><path d="M25 59h86m-60 0v25m49-25v25" stroke-dasharray="4 4"/><circle cx="70" cy="59" r="3" fill="currentColor"/><path d="M16 27h6m-6 15h6m-6 15h6m-6 15h6m20 11v4m20-4v4m20-4v4m20-4v4m20-4v4"/>',
    '<path d="M12 41h20m83 0h23M11 68h21m84 0h23"/><path d="M43 34h60c11 0 16 7 16 20s-7 21-16 21H43c-10 0-15-9-15-21s5-20 15-20z"/><ellipse cx="44" cy="54" rx="13" ry="20"/><ellipse cx="103" cy="54" rx="13" ry="20"/><path d="m42 42 64 1-60 9 60 1-60 10 59 1m-67 9-3 9h10l3-7m44 0 4 7h10l-4-9"/>',
    '<path d="M20 17v65h119M21 76c12-23 21-40 41-49 21-8 42-10 71-10M20 17c13 27 30 47 54 53 18 5 39 7 60 7"/><path d="M20 17h119m-65 9v57" stroke-dasharray="3 4"/><circle cx="74" cy="24" r="3" fill="currentColor"/><circle cx="74" cy="70" r="3" fill="currentColor"/>',
    '<path d="m22 63 32-34 38 16 37-24m-107 42 31 9 39-27M51 71l2-42"/><circle cx="22" cy="63" r="6"/><rect x="47" y="23" width="12" height="12"/><circle cx="53" cy="72" r="6"/><rect x="86" y="39" width="12" height="12"/><circle cx="129" cy="21" r="6"/><path d="M12 18h121v66H12z" stroke-dasharray="5 4" stroke-opacity=".5"/>'
  ];
  const thumb = i => '<svg aria-hidden="true" viewBox="0 0 155 102" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">'+plates[i]+'</svg>';
  const homeCrumb = '<a href="#home">Atlas</a><span aria-hidden="true">/</span>';
  const crumbs = tail => '<div class="crumb">'+homeCrumb+tail+'</div>';
  const allProblems=ATLAS.reduce((n,c)=>n+c.problems.length,0);
  const allEquations=ATLAS.flatMap(c=>c.lessons.flatMap((l,idx)=>l.equations.map(eq=>({c,l,idx,eq}))));
  const opt = (val,label,selected) => '<option value="'+esc(val)+'"'+(val===selected?' selected':'')+'>'+esc(label)+'</option>';
  const groupOpts = selected => opt('all','All topics',selected)+groups.map((g,i)=>opt(String(i),g.name,selected)).join('');
  const chapOpts = selected => opt('all','All chapters',selected)+ATLAS.map(c=>opt(c.id,c.id+' · '+c.short,selected)).join('');
  const aliases={'03':'differential pressure U tube hydrostatics','04':'DOF BFD PFD mass balances','05':'BFD tear streams recycle ratio bypass purge','06':'stoichiometry species ledger','07':'combustion dry basis flue gas oxygen air','08':'PVT EOS ideal gases','09':'VLE vapor liquid equilibria vapor pressure t-x-y p-x-y txy pxy bubble dew Raoult','10':'humidity psychrometrics LLE solid liquid equilibrium','11':'first law control volume Bernoulli','12':'steam table heat capacity latent heat','13':'Hess heat of combustion HHV LHV adiabatic flame temperature','14':'transient non steady state mixing tank ODE CSTR','15':'transient non steady state energy ODE','16':'Excel Goal Seek flowsheet'};
  const topicText = c => normalize([c.title,c.short,c.summary,aliases[c.id]||'',...c.goals,...c.lessons.flatMap(l=>[l.title,...l.equations.map(q=>q.name)]),window.labSnapshots[c.id]?.title].join(' '));
  const matches=(hay,query)=>normalize(query).split(' ').filter(Boolean).every(word=>hay.includes(word));
  const chapterLink = (c,part='notes') => '#chapter/'+c.id+(part==='notes'?'':'/'+part);
  function home(){
    const card = (g,i)=>'<a class="unit-card" href="#contents/'+i+'" style="--tone:'+g.color+';--pen:'+g.pen+'"><div class="card-picture"><span class="unit-range">CH. '+g.ids[0]+'–'+g.ids[g.ids.length-1]+'</span>'+thumb(i)+'</div><div class="card-info"><h3>'+esc(g.name)+'</h3><p>'+esc(g.copy)+'</p></div></a>';
    const stats = [['book',ATLAS.length,'chapters'],['labs',Object.keys(window.labSnapshots).length,'visual labs'],['pencil',allProblems,'practice problems']];
    main.innerHTML='<div class="frame"><section class="hero"><div><p class="kicker">ECH 3023 · Course handbook</p><h1>Material &amp; Energy<br><em>Balances</em></h1><p class="lede">Follow matter and energy through a process. Explore the equations, experiment with visual models, and test your reasoning one balance at a time.</p><div class="actions"><a class="btn primary" href="#contents">'+icon('book')+'Explore chapters</a><a class="btn" href="#practice">'+icon('pencil')+'Practice problems</a></div></div><div class="plate"><div class="plate-top"><span><i></i>Process sketchbook</span><small>CV–01</small></div>'+document.getElementById('hero-art').innerHTML+'<div class="plate-caption"><span>Continuous stirred tank</span><a href="#chapter/14/lab">Explore the model</a></div></div></section><div class="stats">'+stats.map(([k,n,s])=>'<span class="stat">'+icon(k)+'<span><strong>'+n+'</strong> '+s+'</span></span>').join('')+'<a class="edition download-doc" href="ECH3023_Study_Guide.docx" download="ECH3023_Study_Guide.docx">Download Word edition</a></div><section class="home-section"><div class="heading-row"><h2>Browse by topic</h2><a class="small-link" href="#contents">'+icon('list',17)+'Chapter directory</a></div><p class="minor">Follow the semester in order, or open the topic you want to revisit.</p><div class="collections">'+groups.map(card).join('')+'</div></section></div>';
  }
  function head(title,info){return '<div class="page-head">'+crumbs(esc(title))+'<h1 class="page-title">'+esc(title)+'</h1><p class="minor">'+esc(info)+'</p></div>';}
  function entry(c){return '<a class="chapter-entry" href="'+chapterLink(c)+'"><span class="chapter-no">'+c.id+'</span><div><strong>'+esc(c.title)+'</strong><small>'+esc(c.summary)+'</small></div></a>';}
  function contents(raw){
    const chosen=/^[0-5]$/.test(raw)?raw:'all';
    main.innerHTML='<div class="frame browser-page">'+head('Chapter directory','Find a topic by name or browse the chapters in course order.')+'<div class="controls"><label class="sr" for="chapter-filter">Filter chapters</label><input id="chapter-filter" class="field" type="search" placeholder="Find a chapter or topic…"><label class="sr" for="group-filter">Choose a topic</label><select class="select" id="group-filter">'+groupOpts(chosen)+'</select></div><div id="chapter-results"></div></div>';
    const field=document.getElementById('chapter-filter'),select=document.getElementById('group-filter');
    function update(){
      const selected=select.value;
      const html=groups.map((g,i)=>{
        if(selected!=='all' && selected!==String(i))return '';
        const items=g.ids.map(id=>chapters[id]).filter(c=>matches(topicText(c)+' '+normalize(g.name),field.value));
        return items.length?'<h2 class="group-label">'+esc(g.name)+'</h2><div class="chapter-list">'+items.map(entry).join('')+'</div>':'';
      }).join('');
      document.getElementById('chapter-results').innerHTML=html||'<p class="empty" role="status">No matching chapters. Try another term or choose all topics.</p>';
    }
    field.addEventListener('input',update);select.addEventListener('change',update);update();
  }
  function equation(eq){return '<div class="equation"><div class="equation-name">'+esc(eq.name)+'</div><div class="formula">'+eq.html+'</div><div class="eq-meaning">'+esc(eq.meaning)+'</div></div>';}
  const ordered = steps => '<ol>'+steps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol>';
  const answer = s => '<p class="answer"><strong>Result</strong> '+esc(s)+'</p>';
  function question(c,p,i){return '<div id="p'+(i+1)+'" class="question"><span class="micro">Problem '+c.id+'.'+(i+1)+'</span><h3>'+esc(p.title)+'</h3><p>'+esc(p.prompt)+'</p><details><summary><span class="show-label">Show worked solution</span><span class="hide-label">Hide worked solution</span></summary>'+ordered(p.steps)+answer(p.answer)+'</details></div>';}
  const sections=[['notes','book','Study notes'],['lab','labs','Visual lab'],['example','layers','Worked example'],['practice','pencil','Practice']];
  function extraFigure(key){
    const f=FIGURES[key];
    if(!f)return '';
    return '<figure class="extra-figure"><h3>'+esc(f.title)+'</h3><div class="diagram-scroll" tabindex="0" aria-label="'+esc(f.title)+'">'+f.svg+'</div><figcaption>'+esc(f.caption)+'</figcaption></figure>';
  }
  function sidebar(c){return '<aside class="side" aria-label="Chapter navigation"><span class="aside-label">Chapter directory</span>'+groups.map(g=>'<div class="grouping">'+esc(g.name)+'</div>'+g.ids.map(id=>'<a '+(c.id===id?'class="active" aria-current="page"':'')+' href="'+chapterLink(chapters[id])+'"><span>'+id+'</span>'+esc(chapters[id].short)+'</a>').join('')).join('')+'</aside>';}
  function notes(c){
    return '<div class="goals"><strong>After this chapter, you can</strong><ul>'+c.goals.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul></div><section class="body-sect"><h2>Study notes</h2>'+c.lessons.map((l,i)=>'<section class="lesson" id="lesson-'+(i+1)+'"><h3>'+esc(l.title)+'</h3>'+l.body.map(p=>'<p>'+esc(p)+'</p>').join('')+l.equations.map(equation).join('')+(c.id==='09' && /tie line|diagram/i.test(l.title)?extraFigure('vle'):'')+'</section>').join('')+'<div class="mistakes"><h3>Common pitfalls</h3><ul>'+c.pitfalls.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul></div></section>';
  }
  function example(c){
    const x=c.example;
    return '<section class="body-sect"><h2>Worked example</h2><div class="case"><span class="micro">Chapter '+c.id+'</span><h3>'+esc(x.title)+'</h3><p>'+esc(x.prompt)+'</p>'+(c.id==='16'?extraFigure('capstone'):'')+ordered(x.steps)+answer(x.answer)+'</div></section>';
  }
  function read(c,requested,anchor){
    const part=sections.some(([s])=>s===requested)?requested:'notes';
    const g=groupFor(c.id),ix=ATLAS.indexOf(c);
    const prev=ATLAS[ix-1],next=ATLAS[ix+1];
    const panes={notes:()=>notes(c),lab:()=>'<section class="body-sect"><h2>Visual lab</h2><div class="lab-container" id="lab-host"></div></section>',example:()=>example(c),practice:()=>'<section class="body-sect"><h2>Practice problems</h2><p class="minor">Sketch a boundary and solve on paper before opening each solution.</p>'+c.problems.map((p,i)=>question(c,p,i)).join('')+'</section>'};
    main.innerHTML='<div class="frame reader">'+crumbs('<a href="#contents">Chapters</a><span aria-hidden="true">/</span>'+esc(g.name))+'<div class="reader-grid">'+sidebar(c)+'<article><div class="unit-tag">'+icon('book',16)+'Chapter '+c.id+' · '+esc(g.name)+'</div><h1>'+esc(c.title)+'</h1><p class="intro">'+esc(c.summary)+'</p><nav class="reader-tabs" aria-label="Chapter sections">'+sections.map(([s,k,name])=>'<a '+(part===s?'class="selected" aria-current="page"':'')+' href="'+chapterLink(c,s)+'">'+icon(k,15)+esc(name)+'</a>').join('')+'</nav>'+panes[part]()+'<nav class="passage-nav" aria-label="Adjacent chapters">'+(prev?'<a href="'+chapterLink(prev)+'"><small>Previous chapter</small>'+esc(prev.short)+'</a>':'<span></span>')+(next?'<a href="'+chapterLink(next)+'"><small>Next chapter</small>'+esc(next.short)+'</a>':'<a href="#contents"><small>Return to</small>Chapter directory</a>')+'</nav></article></div></div>';
    if(part==='lab')window.renderLab(c.id,document.getElementById('lab-host'));
    if(anchor && /^(lesson-[1-9]|p[1-3])$/.test(anchor)) requestAnimationFrame(()=>document.getElementById(anchor)?.scrollIntoView({block:'start',behavior:'instant'}));
  }
  function practice(id){
    const chosen=chapters[id]?id:'all';
    main.innerHTML='<div class="frame browser-page">'+head('Practice problems','Work a problem on paper, then open its solution to compare your setup, units and result.')+'<div class="controls"><label class="sr" for="practice-chapter">Filter by chapter</label><select id="practice-chapter" class="select">'+chapOpts(chosen)+'</select><button class="btn" id="pick-problem">'+icon('target',17)+'Pick a problem for me</button></div><div class="practice-list" id="practice-list"></div></div>';
    const filter=document.getElementById('practice-chapter');
    function draw(){
      const eligible=filter.value==='all'?ATLAS:[chapters[filter.value]];
      document.getElementById('practice-list').innerHTML=eligible.map(c=>'<section><h2 class="group-label">Chapter '+c.id+' · '+esc(c.short)+'</h2>'+c.problems.map((p,i)=>question(c,p,i).replace('id="p'+(i+1)+'"','id="q-'+c.id+'-'+(i+1)+'"')).join('')+'<a class="chapter-jump" href="'+chapterLink(c)+'">Review chapter notes</a></section>').join('');
    }
    document.getElementById('pick-problem').onclick=()=>{const nodes=Array.from(document.querySelectorAll('.practice-list .question'));const target=nodes[Math.floor(Math.random()*nodes.length)];if(!target)return;target.querySelector('details').open=false;target.setAttribute('tabindex','-1');target.focus({preventScroll:true});target.scrollIntoView({block:'start'});};
    filter.addEventListener('change',draw);draw();
  }
  function equations(){
    main.innerHTML='<div class="frame browser-page">'+head('Equation index','Look up a relationship, read its assumptions, and open the lesson that derives or applies it.')+'<div class="controls"><label for="eq-query" class="sr">Search equations and meanings</label><input type="search" class="field" id="eq-query" placeholder="Search equations and meanings…"><label for="eq-chapter" class="sr">Filter by chapter</label><select id="eq-chapter" class="select">'+chapOpts('all')+'</select></div><div class="sr-status" id="eq-count" aria-live="polite"></div><div class="eq-list" id="eq-list"></div></div>';
    const q=document.getElementById('eq-query'),sel=document.getElementById('eq-chapter');
    function draw(){
      const rows=allEquations.filter(({c,l,eq})=>(sel.value==='all'||c.id===sel.value)&&matches(normalize([c.title,l.title,eq.name,eq.expr,eq.meaning].join(' ')),q.value));
      document.getElementById('eq-count').textContent=rows.length+' equation '+(rows.length===1?'entry':'entries');
      let last;document.getElementById('eq-list').innerHTML=rows.map(({c,l,idx,eq})=>{const h=last!==c.id?'<h2 class="group-label">'+c.id+' · '+esc(c.short)+'</h2>':'';last=c.id;return h+'<div class="equation"><div class="equation-name">'+esc(eq.name)+'</div><div class="formula">'+eq.html+'</div><p class="eq-meaning">'+esc(eq.meaning)+'</p><a href="#chapter/'+c.id+'/notes/lesson-'+(idx+1)+'">'+esc(l.title)+'</a></div>'}).join('')||'<p class="empty">No matching equations. Try a broader term or choose all chapters.</p>';
    }
    sel.onchange=draw;q.oninput=draw;draw();
  }
  function refs(){main.innerHTML='<div class="frame browser-page">'+head('References & reading','Course notes and problems are organized around the Fall 2026 ECH 3023 syllabus. Practice statements supply the data and model assumptions needed for a solution.')+'<div class="references">'+SOURCES.map(s=>'<section><h3><a href="'+esc(s.url)+'" target="_blank" rel="noopener">'+esc(s.title)+'</a></h3><p>'+esc(s.note)+'</p></section>').join('')+'</div></div>';}
  const dialog=document.getElementById('search-dialog'),input=document.getElementById('global-search'),results=document.getElementById('results');
  const indexed=ATLAS.flatMap(c=>[
    {title:c.title,kind:'Chapter '+c.id,route:chapterLink(c),terms:topicText(c),type:'chapter'},
    ...c.lessons.map((l,i)=>({title:l.title,kind:'Chapter '+c.id+' · Study notes',route:'#chapter/'+c.id+'/notes/lesson-'+(i+1),terms:normalize([c.title,l.title,...l.body,...l.equations.flatMap(e=>[e.name,e.expr,e.meaning])].join(' '))})),
    {title:window.labSnapshots[c.id].title,kind:'Chapter '+c.id+' · Visual lab',route:chapterLink(c,'lab'),terms:normalize(window.labSnapshots[c.id].setup+' '+c.title)},
    {title:c.example.title,kind:'Chapter '+c.id+' · Worked example',route:chapterLink(c,'example'),terms:normalize(c.title+' '+c.example.prompt)},
    ...c.problems.map((p,i)=>({title:p.title,kind:'Problem '+c.id+'.'+(i+1),route:chapterLink(c,'practice')+'/p'+(i+1),terms:normalize(c.title+' '+p.prompt)}))
  ]);
  function search(){
    const q=normalize(input.value),words=q.split(' ').filter(Boolean);
    let list;
    if(!q)list=indexed.filter(r=>r.type==='chapter');
    else list=indexed.map(r=>{const title=normalize(r.title),hay=title+' '+r.terms;
      if(!words.every(w=>hay.includes(w)))return null;
      const rank=(title.includes(q)?12:0)+words.filter(w=>title.includes(w)).length*3+(r.type==='chapter'?1:0);
      return {r,rank};}).filter(Boolean).sort((a,b)=>b.rank-a.rank).map(x=>x.r);
    results.innerHTML=list.length?list.map(r=>'<a class="result" href="'+esc(r.route)+'"><small>'+esc(r.kind)+'</small><strong>'+esc(r.title)+'</strong></a>').join(''):'<p class="empty">No matches. Try a shorter term such as “pressure” or “energy”.</p>';
  }
  function openSearch(){if(dialog.open)return;input.value='';search();dialog.showModal();input.focus();}
  document.getElementById('search-open').onclick=openSearch;document.getElementById('search-close').onclick=()=>dialog.close();input.oninput=search;
  results.addEventListener('click',event=>{if(event.target.closest('a'))dialog.close();});
  dialog.addEventListener('click',e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();}});
  document.addEventListener('keydown',e=>{if((e.key==='/'&&!e.metaKey&&!e.ctrlKey&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName))||((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k')){e.preventDefault();openSearch();}});
  let wordURL;
  document.addEventListener('click', e=>{
    const link=e.target.closest('a.download-doc');
    if(!link)return;
    if(!wordURL){
      const bytes=Uint8Array.from(atob(WORD_EDITION),c=>c.charCodeAt(0));
      wordURL=URL.createObjectURL(new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}));
    }
    link.href=wordURL;
  });
  function route(){
    const [page='home',key,part,anchor]=location.hash.slice(1).split('/');
    const nav=page==='chapter'?'contents':page;
    document.querySelectorAll('[data-active]').forEach(a=>{const active=a.dataset.active===nav;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
    if(dialog.open)dialog.close();
    window.scrollTo({top:0,behavior:'instant'});
    if(page==='contents')contents(key);else if(page==='equations')equations();else if(page==='practice')practice(key);else if(page==='reference')refs();else if(page==='chapter'&&Object.prototype.hasOwnProperty.call(chapters,key))read(chapters[key],part,anchor);else home();
    document.title=(main.querySelector('h1')?.innerText.replace(/\s+/g,' ')||'Material & Energy Balances')+' · The Balance Atlas';
  }
  window.addEventListener('hashchange',()=>{route();main.focus({preventScroll:true});});route();
})();
