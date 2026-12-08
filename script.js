(function(){
  var $=function(s,r){return (r||document).querySelector(s)};
  var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var nav=$('.nav'),burger=$('.burger'),menu=$('#menu');
  function setMenu(o){nav.classList.toggle('open',o);burger.setAttribute('aria-expanded',String(o))}
  burger.addEventListener('click',function(){setMenu(!nav.classList.contains('open'))});
  $$('a',menu).forEach(function(a){a.addEventListener('click',function(){setMenu(false)})});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')setMenu(false)});
  function onScroll(){nav.classList.toggle('stuck',window.scrollY>8)}
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();

  var links=$$('a',menu);
  if('IntersectionObserver' in window){
    var active={};
    var spy=new IntersectionObserver(function(es){
      es.forEach(function(e){active[e.target.id]=e.isIntersecting});
      var cur=null;
      links.forEach(function(a){var id=a.getAttribute('href').slice(1);if(active[id])cur=id});
      links.forEach(function(a){
        if(cur&&a.getAttribute('href')==='#'+cur)a.setAttribute('aria-current','true');
        else a.removeAttribute('aria-current');
      });
    },{rootMargin:'-45% 0px -50% 0px'});
    links.forEach(function(a){var s=document.getElementById(a.getAttribute('href').slice(1));if(s)spy.observe(s)});

    var hio=new IntersectionObserver(function(es){
      es.forEach(function(e){if(e.isIntersecting){e.target.classList.remove('armed');hio.unobserve(e.target)}});
    },{threshold:.3});
    $$('.hl').forEach(function(h){
      if(h.getBoundingClientRect().top>window.innerHeight){h.classList.add('armed');hio.observe(h)}
    });
  }

  var tag=$('#tag');
  function kick(){if(reduce||tag.classList.contains('kick'))return;tag.classList.add('kick')}
  tag.addEventListener('pointerenter',kick);
  tag.addEventListener('click',function(){tag.classList.remove('kick');void tag.offsetWidth;kick()});
  tag.addEventListener('animationend',function(e){if(e.animationName==='kick')tag.classList.remove('kick')});

  var tabs=$$('[role="tab"]'),panels=$$('[role="tabpanel"]');
  function selectTab(t,focus){
    tabs.forEach(function(x){var on=x===t;x.setAttribute('aria-selected',String(on));x.tabIndex=on?0:-1});
    panels.forEach(function(p){p.hidden=p.id!==t.getAttribute('aria-controls')});
    if(focus)t.focus();
  }
  tabs.forEach(function(t,i){
    t.addEventListener('click',function(){selectTab(t)});
    t.addEventListener('keydown',function(e){
      var k=e.key,j=null,n=tabs.length;
      if(k==='ArrowDown'||k==='ArrowRight')j=(i+1)%n;
      else if(k==='ArrowUp'||k==='ArrowLeft')j=(i-1+n)%n;
      else if(k==='Home')j=0;else if(k==='End')j=n-1;
      if(j!==null){e.preventDefault();selectTab(tabs[j],true)}
    });
  });

  var chips=$$('.fchip'),cards=$$('#grid .card[data-for]'),count=$('#count');
  var who={artists:'artists',students:'students',crafters:'crafters',parents:'parents'};
  function setFilter(f){
    var n=0;
    chips.forEach(function(c){c.setAttribute('aria-pressed',String(c.dataset.f===f))});
    cards.forEach(function(c){
      var show=f==='all'||c.dataset.for.split(' ').indexOf(f)>-1;
      c.hidden=!show;if(show)n++;
    });
    count.textContent=f==='all'?'Showing all '+n+' supplies':'Showing '+n+' of '+cards.length+' supplies for '+who[f];
  }
  chips.forEach(function(c){c.addEventListener('click',function(){setFilter(c.dataset.f)})});
  $$('[data-filter]').forEach(function(b){
    b.addEventListener('click',function(){
      setFilter(b.dataset.filter);
      var s=document.getElementById('products');
      if(s)s.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});
    });
  });

  var input=$('#q'),out=$('#result'),shelvesWrap=$('#shelves'),shelves=$$('.shelf',shelvesWrap);
  var DEFAULT='Type an item, or tap one of the examples above, to see which section it lives in.';
  function esc(s){return s.replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function run(){
    var q=input.value.toLowerCase().replace(/\s+/g,' ').trim();
    shelves.forEach(function(s){s.classList.remove('match')});
    if(!q){shelvesWrap.classList.remove('q');out.textContent=DEFAULT;return}
    var hits=shelves.filter(function(s){
      return s.dataset.k.split('|').some(function(k){return q.indexOf(k)>-1||(q.length>2&&k.indexOf(q)>-1)});
    });
    shelvesWrap.classList.add('q');
    hits.forEach(function(s){s.classList.add('match')});
    if(hits.length){
      var names=hits.map(function(h){return '<strong>'+h.dataset.name+'</strong>'});
      var list=names.length>1?names.slice(0,-1).join(', ')+' or '+names[names.length-1]:names[0];
      out.innerHTML='Head to '+list+'. Not sure where on the shelf? Any member of our staff will take you there.';
    }else{
      out.innerHTML='We couldn’t match “'+esc(q)+'” to a section, which doesn’t mean we don’t have it. Ask our staff, or browse the <a href="#products">product list</a>.';
    }
  }
  input.addEventListener('input',run);
  $$('.chip').forEach(function(c){c.addEventListener('click',function(){input.value=c.dataset.q;run();input.focus({preventScroll:true})})});
})();
