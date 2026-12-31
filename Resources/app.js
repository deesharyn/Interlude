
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
            '<button type="button" data-a="' + a + '" data-id="' + id +
      '" title="' + h(label) + '" aria-label="' + h(label) + '" class="' + cls +
      '">' + body + '</button>',
        dot = t =>
            '<span class="dot" style="--cat:' + colors[types.indexOf(t)] +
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
                        dot(x.type) + '<small>' + x.type +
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
                     dot(x.type) + '<small>' + x.type +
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
  function quick() {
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
    if (persist()) {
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

  function render() {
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
        nav('待整理', ic('inbox')) + '<div class="group">素材分类</div>' +
        types.map(t => nav(t, dot(t))).join('') +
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
    q('.results').innerHTML =
        arr.map(
               x => `<article class="tile ${
                   selected === x.id ? 'sel' : ''}" data-a="open" data-id="${
                   x.id}" tabindex="0" aria-label="${
                   h(x.title)}">${picture(x.art)}<div class="inside"><div class="row kind">${
                   dot(x.type)}${x.type}<small class="push">${
                   h(x.date)}</small>${star(x)}</div><div class="${
                                              'quote'}"><div class="excerpt">${
                   h(x.art ? x.title : x.raw)}</div></div>${tags(x)}</div></article>`)
            .join('') ||
        '<div style="text-align:center;padding:60px 0"><p>这里还没有匹配的素材</p>' +
            btn('go', '全部素材', '返回全部素材', 'outline', '全部素材') +
            '</div>';
    const x = item(selected);
    q('.detail').innerHTML = x ?
        `<div class="row"><small>素材详情　№ ${
            String(x.id).padStart(
                3, '0')}</small><span class="push"></span>${star(x)}${
            btn('edit', '编辑素材',
                ic('pen'))}${btn('close', '收起详情', ic('close'))}</div>${picture(x.art)}<h3>${
            h(x.title)}</h3><div class="meta row">${x.type} · ${h(x.date)} · ${
            h(x.place || '地点未记')}</div><h4>原始记录</h4><p>${h(x.raw)}</p>${
            tags(x)}<div class="note"><h4 class="row">${
            ic('spark')} 戏眼分析</h4><p>${
            h(x.beat || '待整理，可在编辑中补充分析。')}</p><h4 class="row">${
            ic('book')} 试写方向</h4><p>${
            h(x.scene || '还没有试写方向')}</p></div>${
            btn('assign', '选择剧本项目',
                ic('folder') +
                    (x.projects.length ? '管理所属项目' : '加入剧本项目') +
                    ic('down'),
                'outline')}<div class="tags">${
            x.projects
                .map(i => btn('go', projects[i], h(projects[i]), '', '@' + i))
                .join('')}</div><div style="margin-top:16px">${
            btn('remove', '移除素材', '移除素材', 'muted')}</div>` :
        '';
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
      if (fn(new FormData(f)) === false || !persist()) return;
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
  function editor(x) {
    modal(
        x ? '编辑素材' : '快速收集',
        `<label>原始记录<textarea name="raw" required maxlength="20000" rows="3" placeholder="刚才听到了什么？">${
            h(x?.raw)}</textarea></label><div class="row"><label style="flex:1">分类<select name="type">${
            types
                .map(
                    t => '<option ' + (t === x?.type ? 'selected' : '') + '>' +
                        t + '</option>')
                .join(
                    '')}</select></label><label style="flex:2">标题<input maxlength="32" name="title" placeholder="默认取原文开头" value="${
            h(x?.title)}"></label></div><label>现场 / 来源<input maxlength="45" name="place" placeholder="例如，回家路上的公交车" value="${
            h(x?.place)}"></label><label>标签<input maxlength="55" name="tags" placeholder="用空格分隔" value="${
            h(x?.tags.join(' '))}"></label><label>卡片插画<select name="art">${Object.entries({"":"无插画",sea:"海边电车",shop:"深夜洗衣房",lift:"电梯间"}).map(([key,title])=>`<option value="${key}" ${x?.art===key?"selected":""}>${title}</option>`).join("")}</select></label><details ${
            x ? 'open' :
                ''}><summary style="cursor:pointer;margin-top:12px">编剧分析（选填）</summary><label>戏眼分析<textarea name="beat" maxlength="5000">${
            h(x?.beat)}</textarea></label><label>试写方向<textarea name="scene" maxlength="5000">${
            h(x?.scene)}</textarea></label></details><small>原始记录和分析分开保存，可稍后补充。</small>`,
        x ? '保存修改' : '收进素材库', f => {
          const v = Object.fromEntries(f);
          if (!v.raw.trim()) {
            notify('请写下原始记录');
            return false;
          }
          v.tags = [...new Set(v.tags.split(/[\s,，#、]+/).filter(Boolean))];
          v.title = v.title.trim() || v.raw.trim().slice(0, 14);
          if (x)
            Object.assign(item(x.id), v);
          else {
            x = {
              ...v,
              id: nextID(),
              date: stamp(),
              projects: view.startsWith('@') ? [+view.slice(1)] : [],
              star: 0
            };
            data.unshift(x);
          }
          selected = x.id;
          view = '全部素材';
          search.value = '';
          asc = false;
          q('.wall').scrollTop = 0;
          notify('已保存到本机');
        });
  }
  let revision = 0, trash = [], last = '';
  function snapshot() {
    return JSON.stringify({
      version: 1,
      revision,
      data: [...data, ...trash],
      projects,
      limit,
      list
    });
  }
  function reload(force = false) {
    const json = prompt('load', '');
    if (!json) throw Error('无法读取素材库');
    const s = JSON.parse(json);
    if (!force && s.revision === revision) return;
    revision = s.revision;
    data = s.data.filter(x => !x.deleted);
    trash = s.data.filter(x => x.deleted);
    projects = s.projects;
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
    if (a === 'new' || a === 'edit') return editor(a === 'edit' ? x : null);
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
            notify('已创建，可从素材详情加入项目');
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
    persist();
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
