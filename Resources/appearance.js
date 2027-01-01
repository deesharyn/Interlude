(() => {
  const root = document.getElementById('shixidesk');
  const q = s => root.querySelector(s);
  // Dialogue excerpts in the language spoken on screen. Titles stay in Chinese.
  const films = [
    ['我觉得，我也老了。','一一',2000,'zh-Hans'],
    ['不如我们从头再来吧。','春光乍泄',1997,'zh-Hans'],
    ['我是假霸王，你是真虞姬。','霸王别姬',1993,'zh-Hans'],
    ['我就像这个世界一样！','牯岭街少年杀人事件',1991,'zh-Hans'],
    ['张慧科，你跑到哪儿去了？','一个都不能少',1999,'zh-Hans'],
    ['お元気ですか。私は元気です。','情书',1995,'ja'],
    ['君の名前は？','你的名字。',2016,'ja'],
    ['一度あったことは忘れないものさ。思い出せないだけで。','千与千寻',2001,'ja'],
    ['Tu n’as rien vu à Hiroshima.','广岛之恋',1959,'fr'],
    ['Retourne-toi.','燃烧女子的肖像',2019,'fr'],
    ['T’as de beaux yeux, tu sais.','雾码头',1938,'fr'],
    ['Baby, you are gonna miss that plane.','爱在日落黄昏时',2004,'en'],
    ['Meet me in Montauk.','暖暖内含光',2004,'en'],
    ['We’ll always have Paris.','卡萨布兰卡',1942,'en'],
    ['I just don’t know what I’m supposed to be.','迷失东京',2003,'en'],
    ['I wish I knew how to quit you.','断背山',2005,'en'],
    ['I wanted it to be you.','电子情书',1998,'en'],
    ['Rome. By all means, Rome.','罗马假日',1953,'en']
  ];
const trans=['','','','','','你好吗？我很好。','你叫什么名字？','发生过的事不会忘，只是暂时想不起来。','你在广岛什么也没看见。','回头看看。','你眼睛真好看，知道吗？','亲爱的，你要赶不上飞机了。','来蒙托克找我。','我们总还有巴黎。','我只是不知道，自己该成为什么样的人。','要是我知道怎么才能放下你就好了。','我一直盼着那个人是你。','罗马。当然是罗马。']
  const presets = {
    original:['system','song','normal','classic'],
    paper:['paper','song','fine','fade'],
    night:['night','kai','normal','fade'],
    clean:['clean','sans','bold','slide']
  };
  let settings = JSON.parse(prompt('visualLoad','') || '{}');
  if(settings.collection !== 'original-1'){
    settings.collection='original-1';
    settings.pool=[];
    delete settings.last;
  }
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
    const [text,film,year,lang]=films[index];
    q('.filmline').lang=lang;
    q('.filmline').textContent=text;
    q('.filmline').classList.toggle('long',text.length>(['en','fr'].includes(lang) ? 32 : 17));
    q('.credit').textContent='《'+film+'》 · '+year;
    q('.translation').textContent=trans[index];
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
