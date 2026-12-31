(() => {
  const root = document.getElementById('shixidesk');
  const q = s => root.querySelector(s);
  // Short Chinese excerpts and our own translations. Sources in README.md.
  const films = [
    ['念念不忘，必有回响。','一代宗师',2013],
    ['以前我没得选，现在我想做个好人。','无间道',2002],
    ['人生，除死，无大事。','人生大事',2022],
    ['做人如果没有梦想，和咸鱼有什么分别？','少林足球',2001],
    ['如果记忆是一个罐头的话，我希望这一个罐头不会过期。','重庆森林',1994],
    ['毕竟，明天又是新的一天！','乱世佳人',1939],
    ['哪里都不如家好。','绿野仙踪',1939],
    ['我们永远拥有巴黎。','卡萨布兰卡',1942],
    ['好吧，没人是完美的。','热情似火',1959],
    ['愿原力与你同在。','星球大战',1977],
    ['你得换条更大的船。','大白鲨',1975],
    ['我会回来的。','终结者',1984],
    ['抓住今天，孩子们。让你们的人生与众不同。','死亡诗社',1989],
    ['你永远不知道下一颗是什么味道。','阿甘正传',1994],
    ['我是世界之王！','泰坦尼克号',1997],
    ['好了，德米尔先生，我准备好拍特写了。','日落大道',1950],
    ['让我看到钱！','甜心先生',1996],
    ['一直往前游。','海底总动员',2003]
  ];
  const presets = {
    original:['system','song','normal','classic'],
    paper:['paper','song','fine','fade'],
    night:['night','kai','normal','fade'],
    clean:['clean','sans','bold','slide']
  };
  let settings = JSON.parse(prompt('visualLoad','') || '{}');
  const options = ['palette','font','stroke','motion'];
  function paint(p) {
    options.forEach((k,i) => {
      root.dataset[k]=p[i];
      q('#'+k).value=p[i];
    });
    q('.themes').querySelectorAll('button').forEach(b=>{
      b.setAttribute('aria-pressed', String(presets[b.value].every((v,i)=>p[i]===v)));
    });
  }
  let style = settings.style || presets.original;
  let pending = [...style];
  function save() {
    settings.style=style;
    prompt('visualSave',JSON.stringify(settings));
  }
  function animate(el) {
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const m=root.dataset.motion;
    if(m==='fade'||m==='slide') el.animate([
      {opacity:0.18,transform:m==='slide'?'translateY(6px)':'none'},
      {opacity:1,transform:'none'}
    ],{duration:m==='slide'?190:320,easing:'ease-out'});
  }
  function next(){
    let pool=settings.pool||[];
    if(!pool.length || pool.some(i=>!films[i]))pool=films.map((_,i)=>i);
    let candidates=pool.filter(i=>i!==settings.last);
    if(!candidates.length)candidates=films.map((_,i)=>i).filter(i=>i!==settings.last);
    const index=candidates[Math.floor(Math.random()*candidates.length)];
    settings.pool=pool.filter(i=>i!==index);
    settings.last=index;
    const [text,film,year]=films[index];
    q('.filmline').textContent=text;
    q('.filmline').classList.toggle('long',text.length>17);
    q('.credit').textContent='《'+film+'》 · '+year;
    animate(q('.filmline'));
    save();
  }
  const panel=q('.stylePanel');
  function close(){
    paint(style);
    pending=[...style];
    panel.hidden=true;
  }
  function preview(p) {
    pending=p;
    paint(p);
    animate(q('.filmline'));
    animate(q('.styleSample'));
  }
  q('.changeLine').onclick=next;
  q('.openStyle').onclick=()=>{
    if(!panel.hidden)return close();
    panel.hidden=false;
    paint(style);
    q('.styleClose').focus();
  };
  q('.styleClose').onclick=close;
  q('.styleApply').onclick=()=>{
    style=[...pending];save();close();
  };
  panel.querySelectorAll('.themes button').forEach(b=>b.onclick=()=>preview([...presets[b.value]]));
  panel.onchange=()=>preview(options.map(k=>q('#'+k).value));
  q('.playStyle').onclick=()=>preview(pending);
  root.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!panel.hidden){e.stopImmediatePropagation();close();}
  });
  root.addEventListener('click',e=>{
    if(!panel.hidden && !panel.contains(e.target) && !e.target.closest('.openStyle'))close();
  },true);
  let away=false;
  window.landingChange=()=>{
    if(!q('.landing').hidden && away)next();
    away=q('.landing').hidden;
  };
  window.enterInterlude=()=>{
    if(!q('.landing').hidden && !q('.modal') && panel.hidden)next();
  };
  paint(style);
  next();
})();
