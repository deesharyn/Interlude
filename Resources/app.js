
(() => {
  const root = document.getElementById('shixidesk'),
        q = s => root.querySelector(s),
        h = v => String(v ?? '').replace(
            /[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const paths = {
    house: 'M3 10l9-7 9 7v10h-6v-7H9v7H3Z',
    all: 'M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z',
    list: 'M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11',
    star:
        'M12 3l2.9 5.9 6.5 1-4.7 4.6 1.1 6.4-5.8-3-5.8 3 1.1-6.4-4.7-4.6 6.5-1Z',
    inbox: 'M3 14L6 5h12l3 9v5H3zM3 14h5l2 3h4l2-3h5',
    folder: 'M3 5h7l2 3h9v12H3z',
    plus: 'M5 12h14M12 5v14',
    close: 'M5 5l14 14M19 5L5 19',
    pen: 'M4 16L16 4l4 4L8 20H4zM13 7l4 4',
    search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
    random:
        'M3 6h3q3 0 6 6t6 6h3m-3-3 3 3-3 3M3 18h3q2 0 4-3M14 9q2-3 4-3h3m-3-3 3 3-3 3',
    spark: 'M10 4q0 8 8 9-8 0-8 8 0-8-8-8 8-1 8-9ZM19 2v6M16 5h6',
    book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
    down: 'M6 9l6 6 6-6',
    pin:
        'M12 21Q4 13 4 9a8 8 0 0 1 16 0Q20 13 12 21M15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0'
  };
  const ic = k =>
      '<svg class="ic" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="' +
      paths[k] + '"/></svg>';
  const types = ['对白', '人物', '动作', '场景', '事件', '念头'],
        colors =
            ['#63977c', '#c18b53', '#998bb9', '#628fa8', '#bc7264', '#b2a04c'];
  let data = [], projects = [], view = '全部素材', selected = 0, list = false,
      asc = false, search = q('.search input'), timer;
  const item = id => data.find(x => x.id === Number(id)),
        btn = (a, label, body, cls = '', id = '') =>
            '<button type="button" data-a="' + a + '" data-id="' + h(id) +
      '" title="' + h(label) + '" aria-label="' + h(label) + '" class="' + cls +
      '">' + body + '</button>',
        dot = t =>
            '<span class="dot" style="--cat:' + colors[types.indexOf(t)%colors.length] +
      '"></span>',
        star = x =>
            btn('star', x.star ? '取消收藏' : '收藏', ic('star'),
                'star ' + (x.star ? 'marked' : ''), x.id),
        tags = x => '<div class="tags">' +
      x.tags.map((t, i) => btn('tag', t, '# ' + h(t), '', x.id + '-' + i))
          .join('') +
      '</div>';
  const label = v => v.startsWith('@') ? projects[+v.slice(1)] : v;
  const match = (x, v) => v === '全部素材' || x.type === v ||
      v === '我的收藏' && x.star || v === '待整理' && !x.beat ||
      v.startsWith('@') && x.projects.includes(+v.slice(1));
  function filtered() {
    let terms = search.value.toLowerCase().trim().split(/\s+/);
    let arr = data.filter(
        x => match(x, view) &&
            terms.every(
                t => [x.raw, x.title, x.tags.join(' '), x.type, x.place, x.beat,
                      x.scene]
                         .join(' ')
                         .toLowerCase()
                         .includes(t)));
    return asc ? arr.reverse() : arr;
  }
  q('.search').insertAdjacentHTML('afterbegin', ic('search'));
  q('[data-a=random]').innerHTML =
      ic('random') + '<span class="hideSmall">抽一条</span>';
  q('[data-a=new]').innerHTML = ic('plus') + '收集';
  let home = true, limit = 3;
  const draft = q('.compose textarea'), tagin = q('.tagin'),
        choice = q('.compose select');
  q('.today').textContent =
      new Date()
          .toLocaleDateString(
              'zh-CN', {month: 'long', day: 'numeric', weekday: 'long'})
          .replace('星期', '　星期');
  q('[data-a=find]').innerHTML = ic('search');
  q('[data-a=prefs]').innerHTML =
      '<svg class="ic" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" fill="none"><path d="M3 7h4m5 0h9M3 17h9m5 0h4"/><circle cx="9.5" cy="7" r="2.5"/><circle cx="14.5" cy="17" r="2.5"/></svg>';
  q('.shortcuts').innerHTML =
      btn('library', '素材仓库', ic('book') + '素材仓库') +
      btn('mix', '灵感碰撞', ic('spark') + '灵感碰撞') +
      btn('projects', '剧本项目', ic('folder') + '剧本项目');
const land=q('.landing'),zone=q('.stringZone'),gallery=q('.galleryView'),finder=q('.finder input')
const pics=[
 [0,4,18,-10,-7,'车窗上的雨',''],
 [4,19,15.4,5,8,'院门没关',''],
 [1,36,12,-6,-4,'剩下的半块',''],
 [3,57.5,14.5,4,4,'散场以后',''],
 [5,81.8,18.8,-4,-8,'海边的风',''],
 [2,97,14,8,9,'阳台，下午','']
]
let showing=0
const pos=n=>[0.5,50,99.5][n%3]+'% '+(n<3?1:99)+'%'
pics.forEach(([n,x,w,angle,tilt,cn,en],i)=>{
 const p=document.createElement('button'),t=(x+1)/102
 p.className='print '+([1,4].includes(i)?'distant':[2,3].includes(i)?'far':'')
 p.dataset.photo=i;p.setAttribute('aria-label','查看照片 · '+cn)
 p.style.cssText='--x:'+x+'%;--y:'+(10*(1-t)**2+282*t*(1-t)+3*t*t)+'px;--angle:'+angle+'deg;--tilt:'+tilt+'deg;--w:'+w+'%;--pin:'+(-angle*.6)+'deg;--pos:'+pos(n)
 p.innerHTML='<span class="photo"></span><i>'+en+'</i><span class="peg"></span>'
 zone.append(p)
})
const weights=[1.32,.88,.69,.94,1.28,.76]
const cards=Array.from(zone.querySelectorAll('.print'))
const motions=cards.map(()=>({a:0,v:0}))
let tick=0,previous=0,swing=1
function drift(now){
 const dt=Math.min(.032,(now-previous)/1000||.016)
 previous=now
 let moving=false
 motions.forEach((m,j)=>{
   const omega=8.7/Math.sqrt(weights[j])
   m.v+=(-omega*omega*m.a-4.1*m.v)*dt
   m.a+=m.v*dt
   if(Math.abs(m.a)+Math.abs(m.v)>.04)moving=true
   else m.a=m.v=0
   cards[j].style.rotate=m.a+'deg'
 })
 tick=moving?requestAnimationFrame(drift):0
}
cards.forEach((p,i)=>{
 p.style.setProperty('--axis',[46,57,42,48,54,47][i]+'%')
 p.addEventListener('pointerenter',e=>{
  if(root.dataset.motion==='none'||matchMedia('(prefers-reduced-motion:reduce)').matches||e.pointerType!=='mouse')return
  const impulse=(e.movementX<0?-1:1)*swing*28
  motions.forEach((m,j)=>{if(Math.abs(i-j)<=1)m.v=Math.min(54,Math.max(-54,m.v+impulse*(i===j?1:.18)/weights[j]))})
  if(!tick)tick=requestAnimationFrame(drift)
 })
})

const original=pics.map(([n,,,,,title])=>({n,title}))
let album=original.slice()
function paint(el,p){
 el.style.backgroundImage=p.src?'url('+p.src+')':'var(--film)'
 el.style.backgroundSize=p.src?'cover':''
 el.style.backgroundPosition=p.src?'center':pos(p.n??0)
}
function refreshPhotos(){
 zone.querySelectorAll('.print').forEach((el,i)=>{
 paint(el.querySelector('.photo'),album[i])
 el.setAttribute('aria-label','查看照片 · '+album[i].title)
 })
 choose(showing)
}
function manage(){
 let edits=album.map(p=>({...p})),i=showing
 modal('管理照片',`<div class="frames"></div>
 <div class="row arrange"><span class="slot"></span><button class="push leftward" type="button">← 左移</button><button class="rightward" type="button">右移 →</button></div>
 <label>照片说明<input maxlength="10" class="legend" placeholder="写下一句话"></label>
 <div class="row arrange"><button class="outline replace" type="button">从本机换图</button><button type="button" class="undoPic muted push">恢复示例</button></div>
 <input hidden type="file" class="localPic" accept="image/png,image/jpeg,image/webp,image/avif">
 <small role="status" class="photoTip">保存后，照片会随本机素材库一起备份。</small>`,'保存照片墙',()=>{
 if(q('.modal .primary').disabled)return false;album=edits;showing=i;refreshPhotos();notify('照片墙已更新')
 })
 const grid=q('.frames'),legend=q('.legend'),file=q('.localPic'),tip=q('.photoTip')
 function draw(){
 grid.innerHTML=''
 edits.forEach((p,j)=>{
 const tile=document.createElement('button')
 tile.type='button';tile.setAttribute('aria-label','照片 '+(j+1)+' '+p.title)
 tile.setAttribute('aria-pressed',String(i===j));tile.textContent='0'+(j+1)
 paint(tile,p);tile.onclick=()=>{i=j;draw()};grid.append(tile)
 })
 q('.slot').textContent='第 '+(i+1)+' 张'
 legend.value=edits[i].title
 q('.leftward').disabled=i===0;q('.rightward').disabled=i===5
 }
 function move(k){const j=i+k;if(j<0||j>5)return;[edits[i],edits[j]]=[edits[j],edits[i]];i=j;draw()}
 q('.leftward').onclick=()=>move(-1);q('.rightward').onclick=()=>move(1)
 legend.oninput=()=>edits[i].title=legend.value
 q('.undoPic').onclick=()=>{edits[i]={...original[i]};draw()}
 q('.replace').onclick=()=>file.click()
 file.onchange=()=>{
 const f=file.files[0];if(!f)return
 file.value=''
 if(!/^image\/(jpeg|png|webp|avif)$/.test(f.type)||f.size>20*1024*1024){tip.textContent='请选用 20 MB 以内的 JPG、PNG、WebP 或 AVIF 图片。';return}
 const reader=new FileReader(),img=new Image(),index=i,save=q('.modal .primary')
 const done=msg=>{tip.textContent=msg;save.disabled=false;grid.inert=false;q('.arrange').inert=false;q('.replace').disabled=false}
 save.disabled=true;grid.inert=true;q('.arrange').inert=true;q('.replace').disabled=true
 tip.textContent='正在读取照片…'
 reader.onerror=img.onerror=()=>{if(grid.isConnected)done('无法读取这张照片，请换一张试试。')}
 reader.onload=()=>img.src=reader.result
 img.onload=()=>{
 if(!grid.isConnected)return
 const c=document.createElement('canvas'),s=Math.min(950/img.width,950/img.height,1)
 c.width=Math.max(1,Math.round(img.width*s));c.height=Math.max(1,Math.round(img.height*s))
 c.getContext('2d').drawImage(img,0,0,c.width,c.height)
 edits[index]={src:c.toDataURL('image/jpeg',.89),title:f.name.replace(/\.[^.]*$/,'').slice(0,10)}
 draw();done('保存后，照片会随本机素材库一起备份。')
 }
 reader.readAsDataURL(f)
 }
 draw()
}
q('.manage').onclick=manage
function choose(i){
 showing=(i+pics.length)%pics.length
 const {title:cn}=album[showing]
 zone.querySelectorAll('.print').forEach((p,j)=>p.setAttribute('aria-pressed',String(showing===j)))
 q('.number').textContent='0'+(showing+1)+'  /  06'
 paint(q('.largePrint .photo'),album[showing])
 q('.caption').innerHTML='<span>'+h(cn)+'</span>'
 if(root.dataset.motion!=='none'&&!matchMedia('(prefers-reduced-motion:reduce)').matches)q('.largePrint').animate([{opacity:.2,transform:'translateY(9px) rotate(1deg)'},{opacity:1,transform:'rotate(-1deg)'}],{duration:330,easing:'ease-out'})
}
function wall(on,i){
 land.classList.remove('peeking')
 land.classList.toggle('entered',on)
 gallery.inert=!on;q('.desk').inert=on;q('.navline').inert=on
 if(on){land.scrollTop=0;choose(i);q('.backDesk').focus({preventScroll:true})}
 else zone.querySelectorAll('.print').forEach(p=>p.removeAttribute('aria-pressed'))
}
zone.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!land.classList.contains('entered'))land.classList.add('peeking')})
zone.addEventListener('pointerleave',()=>land.classList.remove('peeking'))
zone.addEventListener('click',e=>{const p=e.target.closest('.print');wall(true,p?+p.dataset.photo:showing)})
q('.backDesk').onclick=()=>wall(false)
q('.last').onclick=()=>choose(showing-1)
q('.following').onclick=()=>choose(showing+1)
root.addEventListener('keydown',e=>{
 if(q('.modal')||!land.classList.contains('entered'))return
 if(e.key==='Escape'){wall(false);q('.print').focus({preventScroll:true})}
 else if(e.key==='ArrowLeft')choose(showing-1)
 else if(e.key==='ArrowRight')choose(showing+1)
 else return
 e.preventDefault();e.stopImmediatePropagation()
},true)
root.addEventListener('click',e=>{if(e.target.closest('.rail')&&land.classList.contains('entered'))wall(false)},true)
finder.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)q('[data-a=find]').click()}

let current=-1
const screen=q('.cinema')
function showFrame(first){
 const texts=data.filter(x=>x.type==='对白')
 if(!texts.length){notify('先收集一条对白');return}
 const sequence=[3,0,1,5,2,4]
 current=first?0:(current+1)%sequence.length
 paint(q('.still'),album[sequence[current]])
 q('.subtitle').textContent=texts[current%texts.length].raw
 q('.sceneNum').textContent='第 0'+(current+1)+' 幕　/　06'
 if(root.dataset.motion!=='none'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  q('.shot').animate([{opacity:.12},{opacity:1}],{duration:750})
 }
 root.classList.add('screening')
 screen.inert=false
 q('.frame').inert=true
 q('.again').focus({preventScroll:true})
}
function exitScreen(){
 root.classList.remove('screening')
 screen.inert=true
 q('.frame').inert=false
 q('.cinemaBtn').focus({preventScroll:true})
}
q('.cinemaBtn').onclick=()=>showFrame(true)
q('.again').onclick=()=>showFrame(false)
q('.endShow').onclick=exitScreen
root.addEventListener('keydown',e=>{
 if(!screen.inert){
 if(e.key==='Escape')exitScreen()
 if(e.key==='ArrowRight')showFrame(false)
 if(e.key==='ArrowLeft'){current=(current+4)%6;showFrame(false)}
 e.stopImmediatePropagation()
 }
},true)
zone.addEventListener('pointermove',e=>{
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||root.dataset.motion==='none')return
 const r=zone.getBoundingClientRect()
 zone.querySelectorAll('.print').forEach((p,i)=>p.style.setProperty('--sway',((e.clientX-r.left)/r.width-.5)*(i===0||i===5?11:5)+'px'))
})
zone.addEventListener('pointerleave',()=>zone.querySelectorAll('.print').forEach(p=>p.style.removeProperty('--sway')))

  function landing() {
    q('.today').textContent = new Date().toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'long'}).replace('星期','　星期');
    q('.area').hidden = home;
    q('.landing').hidden = !home;
    window.landingChange();
    q('.recent').innerHTML =
        data.slice(0, limit)
            .map(
                x =>
                    btn('read', x.raw,
                        dot(x.type) + '<small>' + h(x.type) +
                            '</small><span class="lineTitle">' +
                            h(x.type === '对白' ? x.raw : x.title) +
                            '</span><small>' + h(x.date) + '</small>',
                        '', x.id))
            .join('') ||
        '<p>写下第一条素材，它会出现在这里。</p>';
  }
  function mix() {
    let pool = [...data], parts = [];
    while (pool.length && parts.length < 3) {
      const x = pool[Math.floor(Math.random() * pool.length)];
      parts.push(x);
      pool = pool.filter(y => y.type !== x.type);
    }
    modal(
        '灵感碰撞',
        parts.map(
                 x => btn(
                     'read', x.title,
                     dot(x.type) + '<small>' + h(x.type) +
                         '</small><span style="flex:1">' + h(x.raw) + '</span>',
                     'pick', x.id))
                .join('') +
            '<p>试着用这些素材写一场戏，让其中一个人隐瞒一件事。</p>' +
            btn('mix', '换一组', ic('random') + '换一组', 'outline'),
        '去写一笔', () => {
          home = true;
          setTimeout(() => draft.focus(), 0);
        });
  }
  function room() {
    q('.layer').innerHTML = '';
    home = false;
    selected = 0;
    view = '全部素材';
    search.value = '';
    q('.wall').scrollTop = 0;
  }
function sourceFor(x){ return x?.type==='场景' ? x.art||'' : '' }
function commitCover(x,src){x.art=x.type==='场景'?src:''}
function scenePicture(src){
 return src.startsWith('data:image/jpeg;base64,')?'<img class="art" alt="场景配图" src="'+h(src)+'">':picture(src)
}
function attachCover(host,select,submit,initial=''){
 const get=s=>host.querySelector(s)
 let src=initial,busy=false
 const pick=get('.chooseCover'),remove=get('.clearCover'),input=get('.coverFile'),tip=get('.coverTip')
 function draw(){
 host.hidden=select.value!=='场景'
 get('.coverPreview').innerHTML=scenePicture(src)
 remove.hidden=!src
 pick.textContent=src?'更换配图':'＋ 上传配图'
 tip.textContent=src?'保存后，配图会随素材一起备份':'可选 · JPG、PNG、WebP，最大 20 MB'
 }
 select.onchange=draw
 function lock(value){
 busy=value
 submit.disabled=pick.disabled=remove.disabled=select.disabled=value
 }
 async function read(file){
 if(!file||busy||host.hidden)return
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>20971520){tip.textContent='请选择 20 MB 以内的 JPG、PNG 或 WebP 图片';return}
 lock(true);tip.textContent='正在读取…'
 try{
 const img=new Image()
 img.src=await new Promise((resolve,reject)=>{const r=new FileReader();r.onerror=reject;r.onload=()=>resolve(r.result);r.readAsDataURL(file)})
 await img.decode()
 const c=document.createElement('canvas'),s=Math.min(1,1440/Math.max(img.width,img.height))
 c.width=Math.max(1,Math.round(img.width*s));c.height=Math.max(1,Math.round(img.height*s))
 const ctx=c.getContext('2d');ctx.fillStyle='#fffdf6';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height)
 src=c.toDataURL('image/jpeg',.9);draw()
 }catch{tip.textContent='无法读取图片，请换一张试试。'}finally{lock(false)}
 }
 pick.onclick=()=>input.click()
 input.onchange=()=>{read(input.files[0]);input.value=''}
 remove.onclick=()=>{src='';draw()}
 host.ondragover=e=>{e.preventDefault();host.classList.add('over')}
 host.ondragleave=()=>host.classList.remove('over')
 host.ondrop=e=>{e.preventDefault();host.classList.remove('over');read(e.dataTransfer.files[0])}
 draw()
 return {draw,save(x){commitCover(x,src)},reset(){src='';draw()},pending:()=>busy}
}
const fastCover=attachCover(q('.compose .sceneCover'),choice,q('[data-a=capture]'))
  function quick() {
    if(fastCover.pending())return;
    if (!draft.value.trim()) {
      draft.focus();
      return notify('先写下一句话吧');
    }
    const raw = draft.value.trim(), id = nextID();

    data.unshift({
      id,
      type: choice.value,
      title: raw.slice(0, 20),
      raw,
      place: '',
      tags: [...new Set(tagin.value.split(/[＃#\s,，、]+/).filter(Boolean))],
      beat: '',
      scene: '',
      star: 0,
      projects: [],
      date: stamp()
    });
    fastCover.save(data[0]);
    if (persist()) {
      fastCover.reset();
      draft.value = tagin.value = '';
      render();
      notify('已收集 · ' + choice.value);
    }
  }
  draft.addEventListener('keydown', e => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && !e.isComposing) {
      e.preventDefault();
      quick();
    }
  });

const scoped=()=>types.includes(view)||view.startsWith('@')
function render(){
const current=choice.value
choice.innerHTML=types.map(t=>'<option '+(current===t?'selected':'')+'>'+h(t)+'</option>').join('')
q('[data-a=new]').innerHTML=ic('plus')+(scoped()?'新增卡片':'收集')

    fastCover.draw();
    landing();
    const nav = (v, i) => btn(
        'go', label(v),
        i + '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' +
            h(label(v)) + '</span><small>' +
            data.filter(x => match(x, v)).length + '</small>',
        !home && view === v ? 'on' : '', v);
    q('.rail').innerHTML =
        '<div class="brand row"><svg width="32" height="34" viewBox="0 0 32 34"><rect y="2" width="31" height="31" rx="8" fill="#275944"/><path stroke="#f6efdc" fill="none" stroke-width="1.8" d="M6 13l19-5M7 17h17v10H7zM9 9l3 3m4-5 3 3M12 17v10"/><circle cx="20" cy="22" r="2" fill="#efb16d"/></svg><span>幕间<small>INTERLUDE</small></span></div>' +
        btn('home', '首页', ic('house') + '首页', home ? 'on' : '') +
        nav('全部素材', ic('all')) + nav('我的收藏', ic('star')) +
        nav('待整理', ic('inbox')) + '<div class="group row">素材分类'+btn('category','新建分类',ic('plus'),'push')+'</div>' +
        types.map((t,i)=>nav(t,'<span class="indexno">'+String(i+1).padStart(2,'0')+'</span>')).join('') +
        '<div class="group row">剧本项目' +
        btn('project', '新建项目', ic('plus'), 'push') + '</div>' +
        projects.map((p, i) => nav('@' + i, ic('folder'))).join('') +
        '<div class="foot">' +
        btn('bin', '回收站',
            ic('inbox') + '回收站<small>' + trash.length + '</small>',
            'muted') +
        '</div>';
    if (home) return;
    const arr = filtered();
    if (!arr.some(x => x.id === selected)) selected = 0;
    q('.tools').innerHTML = '<h2 style="overflow-wrap:anywhere">' +
        h(search.value ? '搜索结果' : label(view)) + '</h2><small>' +
        arr.length + ' 条</small>' +
        btn('sort', '切换排序', (asc ? '最早' : '最新') + ic('down'),
            'push muted') +
        '<div class="switch">' +
        btn('grid', '卡片视图', ic('all'), list ? '' : 'on') +
        btn('list', '列表视图', ic('list'), list ? 'on' : '') + '</div>';
    q('.results').className = 'results ' + (list ? 'list' : 'grid');
q('.results').innerHTML=arr.map(x=>`<article class="tile ${selected===x.id?'sel':''}" data-a="open" data-id="${x.id}" tabindex="0" aria-label="${h(x.title)}">${scenePicture(sourceFor(x))}<div class="inside"><div class="row kind">${dot(x.type)}${h(x.type)}<small class="push">${h(x.date)}</small>${star(x)}</div><div class="${sourceFor(x)?'':'quote'}"><div class="excerpt">${h(sourceFor(x)?x.title:x.raw)}</div></div>${tags(x)}</div></article>`).join('')||(scoped()&&!search.value?'<div class="blank"><p>这里还没有卡片</p>'+btn('new','新增卡片',ic('plus')+'新增卡片','outline')+'</div>':'<div class="blank"><p>这里还没有匹配的素材</p>'+btn('go','全部素材','返回全部素材','outline','全部素材')+'</div>')
const x=item(selected)
q('.detail').innerHTML=x?`<div class="row"><small>素材详情　№ ${String(x.id).padStart(3,'0')}</small><span class="push"></span>${star(x)}${btn('edit','编辑素材',ic('pen'))}${btn('close','收起详情',ic('close'))}</div>${scenePicture(sourceFor(x))}${x.type==='场景'?btn('cover','编辑场景配图',sourceFor(x)?'更换或移除配图':'＋ 上传配图','editCover'):''}<h3>${h(x.title)}</h3><div class="meta row">${h(x.type)} · ${h(x.date)} · ${h(x.place||'地点未记')}</div><h4>原始记录</h4><p>${h(x.raw)}</p>${tags(x)}<div class="note"><h4 class="row">${ic('spark')} 戏眼分析</h4><p>${h(x.beat||'待整理，可在编辑中补充分析。')}</p><h4 class="row">${ic('book')} 试写方向</h4><p>${h(x.scene||'还没有试写方向')}</p></div>${btn('assign','选择剧本项目',ic('folder')+(x.projects.length?'管理所属项目':'加入剧本项目')+ic('down'),'outline')}<div class="tags">${x.projects.map(i=>btn('go',projects[i],h(projects[i]),'','@'+i)).join('')}</div><div style="margin-top:16px">${btn('remove','移除素材','移除素材','muted')}</div>`:''
}
  function notify(s) {
    q('.toast').textContent = s;
    clearTimeout(timer);
    timer = setTimeout(() => q('.toast').textContent = '', 2000);
  }
  function modal(title, content, save, fn) {
    q('.layer').innerHTML =
        '<div class="shade"><form role="dialog" aria-modal="true" class="modal" aria-label="' +
        title + '"><div class="row"><h2>' + title + '</h2>' +
        btn('cancel', '关闭', ic('close'), 'push') + '</div>' + content +
        '<div class="row" style="margin-top:20px">' +
        btn('cancel', '取消', '取消', 'push') +
        '<button class="primary" type="submit">' + save +
        '</button></div></form></div>';
    const f = q('form');
    f.onsubmit = f.querySelector('button.primary').onclick = e => {
      if (!f.reportValidity()) return;
      e.preventDefault();
      if (fn(new FormData(f)) === false) return;
      if (!persist()) { q('.layer').innerHTML='';return; }
      q('.layer').innerHTML = '';
      render();
    };
    f.querySelector('textarea,input,button.primary').focus();
  }
let serial=0
function picture(which){
if(!which)return ''
const id='deskart'+serial++,many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
let art=which==='sea'? `<circle cx="298" cy="69" r="32" fill="#fff6bf"/><path fill="#45616b" d="M0 97l45-18 17 4 27-11 53 16 25-5 68 14 77 3 88-17v100H0Z"/><path fill="#749191" d="M0 102h400v78H0Z"/>${many(26,i=>'<path stroke="#ffdea0" opacity=".7" d="M'+(268+i*17%42)+' '+(102+i*2)+'h'+(i*13%42)+'"/>')}<path d="M0 143L400 120V190H0Z" fill="#273837"/><path d="M0 13L400 37M0 56L400 19M47 0V157M210 0V140M39 23H77M196 41h55" stroke="#243436" stroke-width="2"/><g transform="translate(-10 90) skewY(-3)"><rect y="-9" width="251" height="56" rx="9" fill="#233a3e"/><rect y="-5" width="248" height="40" rx="5" fill="#e2c8a0"/><path stroke="#914536" stroke-width="5" d="M0 28H248"/>${many(12,i=>'<rect x="'+(i*20+4)+'" width="16" height="21" rx="2" fill="'+(i%3?'#455554':'#af8764')+'"/>')}<path d="M80-8l21-15 22 13M101-23h22" stroke="#253533" fill="none" stroke-width="3"/></g><path d="M0 162L400 131M0 175L400 141" stroke="#ba9170" stroke-width="2"/><path d="M350 0v180M0 180l88-20 24 20" stroke="#172d2d" stroke-width="7"/>`:
which==='shop'?`<path fill="#132831" d="M0 0H400V180H0Z"/><path fill="#b4cab3" d="M48 42H348V147H48Z"/><path fill="#e2b080" d="M45 14H352V37H45Z"/><text x="200" y="30" font-size="13" letter-spacing="6" fill="#36291a" text-anchor="middle">自助洗衣</text>${many(5,i=>'<g transform="translate('+(91+i*53)+' 110)"><rect x="-25" y="-34" width="50" height="61" fill="#93a39c" stroke="#304042"/><circle r="19" fill="#172c32" stroke="#ebe2c7" stroke-width="4"/></g>')}<path d="M76 51H168M215 51H320" stroke="#faffde" stroke-width="5"/><path stroke="#162c30" stroke-width="7" d="M53 40v109m112-109v109m53-109v109m121-109v109"/><path d="M50 153h300l50 27H0Z" opacity=".3" fill="#ffbe7a"/>`:
`<path d="M30 0H370L310 180H83Z" fill="#374340"/><path fill="#192828" d="M77 7H323V179H77Z"/><path fill="#ac9477" d="M96 19H304V169H96Z"/><path fill="#f5d6a1" d="M133 23h130l-12 8H145Z"/><path fill="#424d48" d="M110 41H290V169H110Z"/><path d="M110 121H290M110 47H290" stroke="#202e30" stroke-width="5"/><path d="M85 12H156V172H85ZM240 12H316V172H240Z" fill="#786957"/><path d="M94 13H146V171H94ZM250 13H307V171H250Z" fill="#9f9077"/><circle cx="203" cy="80" r="13" fill="#1b2524"/><path d="M178 172l5-69q20-22 40 0l7 69" fill="#172322"/><path stroke="#e39951" stroke-width="4" d="M61 83v7"/>`
return `<svg class="art" viewBox="0 0 400 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="#7a9eac"/><stop offset=".48" stop-color="#fbb883"/><stop offset="1" stop-color="#ffe6b1"/></linearGradient><filter id="${id}n"><feTurbulence type="fractalNoise" baseFrequency=".62" numOctaves="3"/></filter></defs><path fill="url(#${id})" d="M0 0H400V180H0Z"/>${art}<path filter="url(#${id}n)" opacity=".14" d="M0 0H400V180H0Z"/></svg>`
}
function editor(x){
let covers
modal(x?'编辑素材':scoped()?'新增卡片':'快速收集',`${!x&&scoped()?'<div class="destination">'+(view.startsWith('@')?'剧本项目':'素材分类')+'　/　'+h(label(view))+'</div>':''}<label>原始记录<textarea name="raw" required maxlength="20000" rows="3" placeholder="刚才听到了什么？">${h(x?.raw)}</textarea></label><div class="row"><label style="flex:1">分类<select name="type">${types.map(t=>'<option '+(t===(x?.type??view)?'selected':'')+'>'+h(t)+'</option>').join('')}</select></label><label style="flex:2">标题<input maxlength="32" name="title" placeholder="默认取原文开头" value="${h(x?.title)}"></label></div><div class="sceneCover" hidden>
<div class="coverPreview"></div>
<div class="row"><button class="chooseCover" type="button">＋ 上传配图</button><button class="clearCover push muted" type="button">移除</button></div>
<small class="coverTip" role="status"></small>
<input hidden class="coverFile" type="file" accept="image/jpeg,image/png,image/webp" aria-label="选择场景配图">
</div>
<label>现场 / 来源<input maxlength="45" name="place" placeholder="例如，回家路上的公交车" value="${h(x?.place)}"></label><label>标签<input maxlength="55" name="tags" placeholder="用空格分隔" value="${h(x?.tags.join(' '))}"></label><details ${x&&x.type!=='场景'?'open':''}><summary style="cursor:pointer;margin-top:12px">编剧分析（选填）</summary><label>戏眼分析<textarea name="beat" maxlength="5000">${h(x?.beat)}</textarea></label><label>试写方向<textarea name="scene" maxlength="5000">${h(x?.scene)}</textarea></label></details><small>原始记录和分析分开保存，可稍后补充。</small>`,x?'保存修改':scoped()?'保存卡片':'收进素材库',f=>{
if(covers.pending())return false;const v=Object.fromEntries(f);if(!v.raw.trim()){notify('请写下原始记录');return false}
v.tags=[...new Set(v.tags.split(/[\s,，#、]+/).filter(Boolean))];v.title=v.title.trim()||v.raw.trim().slice(0,14)
if(x){x=item(x.id);if(!x)return false;Object.assign(x,v)}else{x={...v,id:nextID(),date:stamp(),projects:view.startsWith('@')?[+view.slice(1)]:[],star:0};data.unshift(x)}
covers.save(x);selected=x.id;if(!match(x,view))view=types.includes(view)?x.type:'全部素材';search.value='';asc=false;q('.wall').scrollTop=0;q('.detail').scrollTop=0;notify(scoped()?'已保存到「'+label(view)+'」':'已保存到本机')})
covers=attachCover(q('.modal .sceneCover'),q('.modal select[name=type]'),q('.modal button.primary'),sourceFor(x))
}
  let revision = 0, trash = [], last = '';
  function snapshot() {
    return JSON.stringify({
      version: 1, categories: types.slice(6), album,
      revision,
      data: [...data, ...trash],
      projects,
      limit,
      list
    });
  }
  function reload(force = false) {
    const json = prompt('load', force ? '' : String(revision));
    if(json==='unchanged')return;
    if (!json) throw Error('无法读取素材库');
    const s = JSON.parse(json);
    if (!force && s.revision === revision) return;
    revision = s.revision;
    data = s.data.filter(x => !x.deleted);
    trash = s.data.filter(x => x.deleted);
    projects = s.projects;
    types.splice(6,Infinity,...(s.categories||[]));
    album=s.album||original.slice();
    refreshPhotos();
    if(!view.startsWith('@')&&![...types,'全部素材','我的收藏','待整理'].includes(view))view='全部素材';
    list = s.list;
    limit = s.limit;
    if (view.startsWith('@') && !projects[+view.slice(1)]) view = '全部素材';
    last = snapshot();
    render();
  }
  function persist() {
    const current = snapshot();
    if (current === last) return true;
    const r = prompt('save', current);
    if (!r) {
      reload(true);
      notify('保存失败，请重试');
      return false;
    }
    revision = Number(r);
    last = snapshot();
    return true;
  }
  window.refreshLibrary = () => {
    if (!q('.modal')) reload();
  };
  window.command = a => {
    if (q('.modal')) return;
    if(!screen.inert)exitScreen();
    if(land.classList.contains('entered'))wall(false);
    if (a === 'new') {
      home = true;
      render();
      draft.focus();
      return;
    }
    q('[data-a="' + a + '"]')?.click();
  };
  function nextID() {
    return [...data, ...trash].reduce((n, x) => Math.max(n, x.id), 0) + 1;
  }
  function stamp() {
    const t = new Date();
    return [
      t.getFullYear(), String(t.getMonth() + 1).padStart(2, '0'),
      String(t.getDate()).padStart(2, '0')
    ].join('.');
  }
  function bin() {
    modal(
        '回收站',
        trash.map(
                 x =>
                     btn('recover', '恢复素材',
                         h(x.title) + '<small class="push">恢复</small>',
                         'pick', x.id))
                .join('') ||
            '<p>回收站为空</p>',
        '完成', () => {});
  }
  search.oninput = () => {
    selected = 0;
    q('.wall').scrollTop = 0;
    render();
  };
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'), rail = q('.rail');
    if (rail.classList.contains('open') && !rail.contains(e.target)) {
      rail.classList.remove('open');
      return;
    }
    if (e.target.classList.contains('shade')) q('.layer').innerHTML = '';
    if (!b) return;
    const {a, id} = b.dataset, x = item(selected);
    if (a === 'capture') return quick();
    if (a === 'home') {
      rail.classList.remove('open');
      home = true;
      render();
      return;
    }
    if (a === 'library' || a === 'find' || a === 'read') {
      room();
      if(a==='find'){search.value=finder.value;finder.value=''}
      if (a === 'read') selected = Number(id);
      render();
      if (a === 'read') q('.detail').scrollTop = 0;
      if (a === 'find') search.focus();
      return;
    }
    if (a === 'prefs')
      return modal(
          '偏好设置',
          '<label>首页最近拾取<select name="limit">' +
              [1, 3, 5]
                  .map(
                      n => '<option ' + (n === limit ? 'selected' : '') +
                          ' value="' + n + '">' + n + ' 条</option>')
                  .join('') +
              '</select></label><label>素材仓库视图<select name="list"><option value="1">列表</option><option value="0" ' +
              (!list ? 'selected' : '') +
              '>卡片</option></select></label><p>本机存储 · 每日首次修改前备份已有数据，保留最近 30 份。导出包含回收站。</p><div class="row">' +
              btn('export', '导出备份', '导出备份', 'outline') +
              btn('restore', '恢复备份', '恢复备份', 'outline') +
              btn('folder', '打开库目录', '打开库目录', 'outline') + '</div>',
          '保存', f => {
            limit = +f.get('limit');
            list = !!+f.get('list');
          });
    if (a === 'projects')
      return modal(
          '剧本项目',
          projects.map(
                      (p, i) => btn(
                          'go', p,
                          ic('folder') + h(p) + '<small class="push">' +
                              data.filter(x => x.projects.includes(i)).length +
                              ' 条　→</small>',
                          'pick', '@' + i))
                  .join('') +
              btn('project', '新建项目', ic('plus') + '新建项目', 'outline'),
          '返回首页', () => {});
    if (a === 'mix') {
      if (!data.length) return notify('请先收集一些素材');
      return mix();
    }
    if (a === 'go') {
      q('.layer').innerHTML = '';
      home = false;
    }

    if (a === 'menu') {
      rail.classList.toggle('open');
      return;
    }
    rail.classList.remove('open');
    if (a === 'cancel') {
      q('.layer').innerHTML = '';
      return;
    }
if(a==='cover'&&x?.type==='场景'){editor(x);if(!sourceFor(x))q('.modal .chooseCover').click();else q('.modal .chooseCover').focus();return}
    if (a === 'new' || a === 'edit') return editor(a === 'edit' ? x : null);
if(a==='category')return modal('新建素材分类','<label>分类名称<input required maxlength="12" name="category" placeholder="例如，声音、梦境、道具"></label>','创建分类',f=>{
 const name=f.get('category').trim()
 if(!name||name.startsWith('@')||[...types,'首页','待整理','全部素材','我的收藏'].includes(name)){notify('名称为空、重复或以 @ 开头，请重新填写');return false}
 types.push(name);room();view=name;notify('已创建分类 · '+name)
})
    if (a === 'project')
      return modal(
          '新建剧本项目',
          '<label>项目名称<input required maxlength="22" name="p" placeholder="例如，期末短片"></label>',
          '创建项目', f => {
            let p = f.get('p').trim();
            if (!p || projects.includes(p)) {
              notify('请填写未使用的项目名');
              return false;
            }
            home = false;
            projects.push(p);
            view = '@' + (projects.length - 1);
            selected = 0;
            search.value = '';
            notify('已创建项目，可以新增卡片了');
          });
    if (a === 'assign' && !projects.length)
      return modal(
          '新建并加入项目',
          '<label>项目名称<input required maxlength="40" name="p"></label>',
          '创建并加入', f => {
            const p = f.get('p').trim();
            if (!p) return false;
            item(x.id).projects.push(projects.push(p) - 1);
          });
    if (a === 'assign')
      return modal(
          '加入剧本项目',
          projects
              .map(
                  (p, i) =>
                      '<label style="font-size:15px"><input style="width:auto;margin-right:10px" name="p" type="checkbox" value="' +
                      i + '" ' + (x.projects.includes(i) ? 'checked' : '') +
                      '>' + h(p) + '</label>')
              .join(''),
          '完成', f => {
            item(x.id).projects = f.getAll('p').map(Number);
            notify('已更新所属项目');
          });
    if (a === 'remove')
      return modal(
          '移除这条素材？', '<p>移入回收站后可以恢复，项目关联会保留。</p>',
          '移除', () => {
            trash.unshift({...item(x.id), deleted: true});
            data = data.filter(y => y.id !== x.id);
            selected = 0;
          });
    if (a === 'bin') return bin();
    if (a === 'recover') {
      const rec = trash.find(t => t.id === Number(id));
      rec.deleted = false;
      data.push(rec);
      data.sort((a, b) => b.id - a.id);
      trash = trash.filter(t => t !== rec);
      if (persist()) {
        q('.layer').innerHTML = '';
        render();
        notify('已恢复');
      }
      return;
    }
    if (['export', 'restore', 'folder'].includes(a)) {
      if (prompt(a, '') === 'ok') {
        if (a === 'restore') {
          q('.layer').innerHTML = '';
          home = true;
          reload(true);
          notify('已恢复备份');
        }
        if (a === 'export') notify('已导出完整备份');
      }
      return;
    }
    if (a === 'star') {
      let y = item(id);
      y.star = +!y.star;
      notify(y.star ? '已加入收藏' : '已取消收藏');
    }
    if (a === 'go' || a === 'tag') {
      view = a === 'go' ? id : '全部素材';
      search.value =
          a === 'tag' ? item(id.split('-')[0]).tags[id.split('-')[1]] : '';
      selected = 0;
      q('.wall').scrollTop = 0;
    }
    if (a === 'sort') asc = !asc;
    if (a === 'grid' || a === 'list') list = a === 'list';
    if (a === 'close') selected = 0;
    if (a === 'open') selected = +id;
    if (a === 'random') {
      let arr = filtered();
      if (!arr.length) return notify('当前没有可抽取的素材');
      if (arr.length > 1) arr = arr.filter(y => y.id !== selected);
      selected = arr[Math.floor(Math.random() * arr.length)].id;
    }
    render();
    if(['star','grid','list'].includes(a)) persist();
    if (['open', 'random', 'go', 'tag'].includes(a)) q('.detail').scrollTop = 0;
    if (a === 'random') {
      let t = q('.sel');
      if (t)
        q('.wall').scrollTop += t.getBoundingClientRect().top -
            q('.wall').getBoundingClientRect().top - 16;
    }
  });
  root.onkeydown = e => {
    if (e.key === 'Escape') {
      if (q('.modal'))
        q('.layer').innerHTML = '';
      else {
        selected = 0;
        q('.rail').classList.remove('open');
        render();
      }
    }
    if (e.target.matches('.tile') && ['Enter', ' '].includes(e.key)) {
      e.preventDefault();
      e.target.click();
    }
  };
  reload(true);
})();
