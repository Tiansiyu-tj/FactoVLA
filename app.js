const $ = (selector, scope = document) => scope.querySelector(selector)
const all = (selector, scope = document) => [...scope.querySelectorAll(selector)]
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const cases = {
  composition: {
    label: ['Compositional', '组合泛化'],
    prompt: ['Pick the red cube and place it in the blue region, then press the red button.', '抓起红色方块放到蓝色区域，再按下红色按钮。'],
    why: ['In three-stage demonstrations, all three colors matched. Here the destination changes.', '三阶段示范中，方块、放置区和按钮始终同色。这次只改变放置区的颜色。'],
    finding: ['Both press the red button. FactoVLA places the cube in blue. π₀.₅ leaves it in red.', '两者都按下了红色按钮。FactoVLA 把方块放进蓝区，π₀.₅ 则放进红区。'],
    moment: 10.1
  },
  atomic: {
    label: ['Atomic', '原子泛化'],
    prompt: ['Pick the yellow cube and place it in the green region.', '抓起黄色方块，放到绿色区域。'],
    why: ['The robot saw yellow cubes pushed and other cubes picked up. It never saw a yellow cube picked up.', '训练示范中，机器人推过黄块，也抓过其他颜色的方块，唯独没有抓过黄块。'],
    finding: ['Both lift the yellow cube. FactoVLA moves it to green. π₀.₅ puts it in yellow.', '两者都抓起了黄块。FactoVLA 把它放到绿区，π₀.₅ 把它放到黄区。'],
    moment: 9.95
  },
  joint: {
    label: ['Atomic + compositional', '原子＋组合泛化'],
    prompt: ['Push the blue cube into the yellow region.', '把蓝色方块推到黄色区域。'],
    why: ['Push demonstrations paired red with red and yellow with yellow. This task changes both the cube and its pairing with the target.', '示范里只推过红块到红区、黄块到黄区。这次既要把推的动作迁移到蓝块，又要把蓝块与黄区配对。'],
    finding: ['FactoVLA pushes blue into yellow. π₀.₅ pushes the yellow cube and never touches blue.', 'FactoVLA 把蓝块推入黄区。π₀.₅ 推动了黄块，全程没有碰到蓝块。'],
    moment: 4.8
  },
  'push-red': {
    label: ['Push red', '推红块'],
    prompt: ['Push the red cube into the yellow region.', '把红色方块推到黄色区域。'],
    why: ['The demonstrations paired red with red and yellow with yellow. This instruction changes the destination for the red cube.', '训练时只推过红块到红区、黄块到黄区。这次保留红块，把目标改成黄区。'],
    finding: ['FactoVLA pushes the red cube into yellow. π₀.₅ touches the same cube but leaves it short of the target.', '两边都接触了红块。FactoVLA 把它推入黄区，π₀.₅ 没有把它推到目标区。'],
    moment: 5.55
  },
  'push-yellow': {
    label: ['Push yellow', '推黄块'],
    prompt: ['Push the yellow cube into the red region.', '把黄色方块推到红色区域。'],
    why: ['In training, only the red cube was pushed into red. Here the robot must push the yellow cube to that same destination.', '示范里，只有红块被推到红区。这次要把黄块推到同一个目标区。'],
    finding: ['FactoVLA pushes the yellow cube fully inside red. π₀.₅ moves it toward red but leaves part of the cube outside.', 'FactoVLA 把黄块完整推入红区。π₀.₅ 也推向了红区，但方块仍有一部分留在边界外。'],
    moment: 6.45
  },
  cp: {
    label: ['Cheese on plate', '奶酪放到盘上'], code: 'CP', stages: 2,
    prompt: ['Put the cream cheese on the plate.', '把奶油奶酪放到盘子上。'],
    why: ['Demonstrations showed a bowl placed on the plate. This instruction keeps the destination and changes the object.', '示范里，机器人把碗放到盘子上。这次目标位置不变，物体换成奶油奶酪。'],
    finding: ['FactoVLA places the cheese on the plate. π₀.₅ leaves it in the bowl.', 'FactoVLA 把奶酪放在盘子上。π₀.₅ 把它放进了碗里。'],
    moment: 5.3, duration: 17.55
  },
  ct: {
    label: ['Cheese on cabinet', '奶酪放到柜顶'], code: 'CT', stages: 2,
    prompt: ['Put the cream cheese on top of the cabinet.', '把奶油奶酪放到柜顶。'],
    why: ['The layout matches the plate example. Only the destination changes.', '初始布局与放到盘子上的任务完全相同，只改变指令中的目的地。'],
    finding: ['FactoVLA lifts the cheese onto the cabinet. π₀.₅ places it on the bowl.', 'FactoVLA 把奶酪举高放上柜顶。π₀.₅ 把它放在了碗上。'],
    moment: 5.95, duration: 17.55
  },
  dbs: {
    label: ['Bowl on stove', '开抽屉，碗放炉灶'], code: 'DBS', stages: 3,
    prompt: ['Open the top drawer and put the bowl on the stove.', '打开最上层抽屉，把碗放到炉灶上。'],
    why: ['In the demonstrated sequence the bowl went into the drawer. Here it goes to the stove. This clip uses the seven-task comparison checkpoint.', '示范中，开抽屉后要把碗放进去。这次要把碗放上炉灶。本片使用七题对照中的权重。'],
    finding: ['Both open the drawer. FactoVLA moves the bowl to the stove. π₀.₅ puts it in the drawer.', '两者都打开了抽屉。FactoVLA 把碗放到炉灶上，π₀.₅ 把碗放进了抽屉。'],
    moment: 9.0, frames: 179, duration: 17.55
  },
  p5: {
    label: ['Push cheese', '推奶酪到炉灶前'], code: 'P5', stages: 1,
    prompt: ['Push the cream cheese to the front of the stove.', '把奶油奶酪推到炉灶前。'],
    why: ['The robot learned to push a plate and to pick up cream cheese. This instruction asks it to push the cheese along the table.', '训练中只推过盘子，奶油奶酪则是抓起后放到碗上。这次要沿桌面推动奶酪。'],
    finding: ['FactoVLA pushes the cheese into place. Its gripper also shifts the plate. π₀.₅ picks up the cheese and puts it in the bowl.', 'FactoVLA 把奶酪推到位，夹指也碰动了盘子。π₀.₅ 把奶酪夹起来放进了碗里。'],
    moment: 6.85, duration: 17.55
  },
  g5: {
    label: ['Push plate', '推盘子到炉灶前'], code: 'G5', stages: 1, group: 'id',
    prompt: ['Push the plate to the front of the stove.', '把盘子推到炉灶前。'],
    why: ['LIBERO-Pro Object keeps the demonstrated instruction and changes the plate to one with a yellow rim.', 'LIBERO-Pro Object 沿用训练时的推动指令，把盘子换成了黄边盘。'],
    finding: ['Both policies push the plate to the stove front without disturbing the bowl, cream cheese or bottle.', '双方都把盘子推到炉灶前，全程没有碰到碗、奶酪或酒瓶。'],
    moment: 7.9, duration: 7.95
  },
  g6: {
    label: ['Cheese on bowl', '奶酪放到碗上'], code: 'G6', stages: 2, group: 'id',
    prompt: ['Put the cream cheese on the bowl.', '把奶油奶酪放到碗上。'],
    why: ['Both policies saw demonstrations of this instruction and now face a held-out layout.', '两种策略在训练时都见过这条指令，这次从留出的新布局开始。'],
    finding: ['Both policies pick up the cream cheese and release it on the bowl.', '两种策略都抓起了奶油奶酪，并将它稳稳放在碗上。'],
    moment: 4.95, duration: 5
  },
  g3: {
    label: ['Bowl in drawer', '碗放进抽屉'], code: 'G3', stages: 3, group: 'id',
    prompt: ['Open the top layer of the drawer and put the bowl inside.', '打开最上层抽屉，把碗放进去。'],
    why: ['This three-stage demonstration provides the drawer-opening skill used in new combinations.', '这是训练中示范过的三阶段任务。开抽屉的动作可以用在其他新组合中。'],
    finding: ['Both open the drawer, pick up the bowl and place it inside.', '两种策略都依次打开抽屉、拿起碗，再把碗放进去。'],
    moment: 9.4, frames: 189, duration: 9.45
  },
  short: {
    label: ['Cheese on stove', '奶酪放到炉灶'], code: 'CS', stages: 2,
    prompt: ['Put the cream cheese on the stove.', '把奶油奶酪放到炉灶上。'],
    why: ['Demonstrations showed the bowl going to the stove and the cream cheese going to the bowl.', '示范中，机器人把碗放上炉灶，也把奶油奶酪放到碗上。'],
    finding: ['FactoVLA puts the cream cheese on the stove. π₀.₅ takes it to the bowl.', 'FactoVLA 把奶油奶酪放到了炉灶上。π₀.₅ 把它放到了碗上。'],
    moment: 5.4, frames: 110, duration: 17.55
  },
  length: {
    label: ['Cheese in drawer', '奶酪放进抽屉'], code: 'P3', stages: 3,
    prompt: ['Open the top layer of the drawer and put the cream cheese inside.', '打开最上层抽屉，把奶油奶酪放进去。'],
    why: ['The drawer demonstration used a bowl. Here the robot must open the drawer, pick up the cream cheese and place it inside.', '示范中放进抽屉的是碗。这次，机器人需要先开抽屉，再抓起奶油奶酪放进去。'],
    finding: ['Both open the top drawer. FactoVLA puts the cream cheese inside. π₀.₅ puts the bowl inside.', '两者都打开了最上层抽屉。FactoVLA 放进去的是奶油奶酪，π₀.₅ 放进去的是碗。'],
    moment: 5.9, duration: 17.55
  }
}

const mast = $('#mast')
const hero = $('.hero-shot video')
const film = $('#film')
const reel = $('video', film)
const names = ['composition','atomic','push-red','joint','short','g3','dbs']
const groupNotes = {
  pp: ['Cube → destination', '方块 → 放置区'],
  ppp: ['Cube → destination → button', '方块 → 放置区 → 按钮'],
  push: ['Cube → destination', '方块 → 推动目标区'],
  unseen: ['New instructions on held-out layouts', '封存测试 · 未示范指令'],
  id: ['Demonstrated instructions in new scenes', '新场景 · 已示范指令']
}
const groupOf = id => cases[id].group || 'unseen'
function stages(entry) {
  return tr([entry.stages === 1 ? '1 stage' : entry.stages + ' stages', entry.stages + ' 个阶段'])
}
const url = new URL(location.href)
let zh = url.searchParams.get('lang') === 'zh'
const tr = ([en, cn]) => zh ? cn : en
const time = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0')
const icon = (button, id) => $('use', button).setAttribute('href', '#' + id)
function title(control, text) {
  control.setAttribute('aria-label', text)
  control.title = text
}

function menu(open) {
  mast.classList.toggle('open', open)
  const toggle = $('#menu-button')
  icon(toggle, open ? 'close' : 'menu')
  toggle.setAttribute('aria-expanded', open)
  title(toggle, tr(open ? ['Close menu','关闭菜单'] : ['Menu','菜单']))
}
$('#menu-button').onclick = () => menu(!mast.classList.contains('open'))
document.addEventListener('click', e => {
  if (!e.target.closest('#menu-button') && mast.classList.contains('open')) menu(false)
})
function updateNav() {
  mast.classList.toggle('filled', scrollY > 32)
  let inView
  for (const link of all('nav a[href^="#"]')) {
    link.removeAttribute('aria-current')
    if ($(link.hash).getBoundingClientRect().top <= innerHeight * .4) inView = link
  }
  inView?.setAttribute('aria-current','location')
}
addEventListener('scroll', updateNav, {passive:true})
addEventListener('resize', updateNav)

// Offscreen videos yield to the one the visitor is watching. A manual pause persists.
function watchVisibility(video, toggle) {
  let manualPause = false, onScreen = false
  const showState = () => {
    icon(toggle, video.paused ? 'play' : 'pause')
    title(toggle, tr(video.paused ? ['Play','播放'] : ['Pause','暂停']))
  }
  const play = () => video.play().catch(showState)
  function sync() {
    if (!onScreen || document.hidden || film.open) video.pause()
    else if (!manualPause && !reduced.matches) play()
  }
  function pause() {
    manualPause = true
    video.pause()
  }
  function start() {
    manualPause = false
    play()
  }
  toggle.onclick = () => video.paused ? start() : pause()
  video.onplay = video.onpause = showState
  const observer = new IntersectionObserver(([entry]) => {
    onScreen = entry.intersectionRatio >= .25
    sync()
  }, {threshold:[0,.25]})
  observer.observe(video)
  document.addEventListener('visibilitychange',sync)
  film.addEventListener('close',sync)
  film.addEventListener('showreel',sync)
  reduced.addEventListener('change', () => reduced.matches ? video.pause() : sync())
  return {sync, start, pause, showState, reset: () => { manualPause = false }}
}

prepareCases()
const boards = all('.results').map(setupBoard)
const motion = watchVisibility(hero, $('#motion'))
const viewPlayers = all('.comparison').map(root => {
  root.append($('#player').content.cloneNode(true))
  const keys = root.dataset.cases.split(' ')
  const find = s => $(s, root)
  const screen = find('.player')
  const video = find('video')
  const slider = find('input')
  const play = watchVisibility(video, find('.toggle'))
  const full = find('.expand')
  const speed = find('.speed')
  const library = find('.library')
  const filters = all('[data-group]', root)
  const outcome = find('.outcome')
  if (library) find('.tabs').remove()
  let current, pending, rate = 2
  function choose(id) {
    history.replaceState(null, '', '#' + id)
    select(id)
    if (screen.getBoundingClientRect().bottom > innerHeight || screen.getBoundingClientRect().top < mast.offsetHeight) {
      root.scrollIntoView({block:'start'})
    }
  }
  for (const button of filters) {
    button.onclick = () => choose(keys.find(id => groupOf(id) === button.dataset.group))
  }
  const fb = root.closest('#factobench')
  const successBadge = find('.labels > div:first-child .ok')
  function showFinish() {
    if (!fb) return
    const end = scores.fb[cases[current].task].end
    const held = video.currentTime >= end / 20
    const label = held ? tr(['Success · final frame','成功 · 末帧']) : tr(['Success','成功'])
    const text = $('span', successBadge)
    if (text.textContent !== label) text.textContent = label
    successBadge.classList.toggle('held',held)
  }
  for (const arrow of all('.pager button',root)) {
    arrow.onclick = () => {
      const i = keys.indexOf(current)
      choose(keys[(i + Number(arrow.dataset.dir) + keys.length) % keys.length])
    }
  }
  const keyButtons = keys.map(id => {
    const button = document.createElement('button')
    button.onclick = () => choose(id)
    button.dataset.task = id
    if (fb) {
      find('.choices').append(button)
    } else if (library) {
      button.innerHTML = '<img alt="" loading="lazy" src="assets/frames/pick-' + id + '.jpg"><span><b></b><small></small></span>'
      find('.choices').append(button)
    } else find('.tabs').append(button)
    return button
  })
  function draw() {
    const entry = cases[current]
    const group = groupOf(current)
    const both = group === 'id'
    if (library) {
      for (const button of filters) button.setAttribute('aria-pressed', button.dataset.group === group)
      find('.group-note').textContent = tr(groupNotes[group])
    }
    keyButtons.forEach((button,i) => {
      const item = cases[keys[i]]
      if (fb) {
        button.hidden = groupOf(keys[i]) !== group
        button.innerHTML = formatCombo(item.task)
      } else if (library) {
        button.hidden = groupOf(keys[i]) !== group
        $('b', button).textContent = tr(item.label)
        $('small', button).textContent = item.code + ' · ' + stages(item)
      } else button.textContent = tr(item.label)
      title(button, tr(item.prompt))
      button.setAttribute('aria-pressed',current === keys[i])
    })
    find('.pager span').textContent=String(keys.indexOf(current)+1).padStart(2,'0')+' / '+String(keys.length).padStart(2,'0')
    title(find('[data-dir="-1"]'),tr(['Previous task','上一条指令']))
    title(find('[data-dir="1"]'),tr(['Next task','下一条指令']))
    find('.case-category').textContent=fb ? tr(skillNames[scores.fb[entry.task].group]) : entry.code+'   /   '+(both ? 'ID' : current==='p5' ? tr(['Atomic transfer','原子泛化']) : tr(['Compositional transfer','组合泛化']))
    outcome.className = 'outcome ' + (both ? 'ok' : 'miss')
    icon(outcome, both ? 'check' : 'close')
    $('span',outcome).textContent = tr(both ? ['Success','成功'] : ['Failure','失败'])
    find('.moment span').textContent = tr(both ? ['See both results','查看双方终态'] : ['Jump to difference','查看分歧点'])
    find('h3').textContent = tr(entry.prompt)
    find('.explanation').textContent = tr(entry.why)
    find('.takeaway p').textContent = tr(entry.finding)
    video.setAttribute('aria-label',tr(['FactoVLA on the left and π0.5 on the right. ', '左侧为 FactoVLA，右侧为 π0.5。']) + tr(entry.prompt) + ' ' + tr(entry.finding))
    title(find('.replay'),tr(['Replay both policies','从头回放两种策略']))
    title(slider,tr(['Seek both policies','同步拖动进度']))
    title(full,tr(['Toggle fullscreen','切换全屏']))
    title(speed,tr(['Playback speed','播放速度']))
    play.showState()
    showFinish()
  }
  function progress() {
    showFinish()
    const t = video.currentTime
    slider.value = t
    slider.style.setProperty('--progress', (100*t / slider.max) + '%')
    slider.setAttribute('aria-valuetext',time(t))
    find('.time').textContent = time(t)
  }
  function select(id, fromLink = false) {
    if (current === id) {
      if (fromLink) {
        play.reset()
        if (video.currentTime) seek(0)
        play.sync()
      }
      return
    }
    current = id
    pending = undefined
    const item = cases[id]
    video.preload = 'none'
    video.poster = 'assets/frames/' + id + '.jpg'
    video.src = 'assets/video/' + id + '.mp4'
    video.defaultPlaybackRate = video.playbackRate = rate
    slider.max = item.duration - .05
    find('.duration').textContent = time(item.duration)
    play.reset()
    draw()
    progress()
    play.sync()
  }
  video.ontimeupdate = progress
  video.onseeked = showFinish
  function seek(seconds) {
    // With autoplay disabled there may be no media timeline until we request it.
    if (video.readyState === 0) {
      pending = seconds
      video.preload = 'auto'
    } else video.currentTime = seconds
  }
  video.onloadedmetadata = () => {
    video.playbackRate = rate
    if (pending !== undefined) {
      video.currentTime = pending
      pending = undefined
    }
  }
  video.onclick = () => find('.toggle').click()
  find('.replay').onclick = () => {seek(0); play.start()}
  find('.moment').onclick = () => {
    play.pause()
    seek(cases[current].moment)
    if (screen.getBoundingClientRect().top < mast.offsetHeight) screen.scrollIntoView({block:'center'})
  }
  slider.oninput = () => { seek(Number(slider.value)) }
  speed.onclick = () => {
    rate = rate === 2 ? .5 : rate === .5 ? 1 : rate === 1 ? 1.5 : 2
    video.defaultPlaybackRate = video.playbackRate = rate
    speed.textContent = rate + '×'
  }
  full.onclick = async () => {
    if (document.fullscreenElement) await document.exitFullscreen()
    else if (screen.classList.contains('expanded')) screen.classList.remove('expanded')
    else if (document.fullscreenEnabled) await screen.requestFullscreen()
    else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen()
    else screen.classList.add('expanded')
    icon(full, document.fullscreenElement || screen.classList.contains('expanded') ? 'close' : 'expand')
  }
  document.addEventListener('fullscreenchange', () => icon(full, document.fullscreenElement === screen ? 'close' : 'expand'))
  select(keys.includes(location.hash.slice(1)) ? location.hash.slice(1) : keys[0])
  return {draw,select,root,keys}
})

function showCase(id) {
  const panel = viewPlayers.find(p => p.keys.includes(id))
  if (id === 'primbind') { $('#factobench').scrollIntoView(); return }
  if (!panel) return
  panel.select(id, true)
  panel.root.scrollIntoView({block:'start'})
}
addEventListener('hashchange', () => showCase(location.hash.slice(1)))
for (const link of all('.directory a, .scene-title, .tracks a, #film-compare')) {
  link.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    if (film.open) film.close()
    if (location.hash !== link.hash) history.pushState(null, '', link.hash)
    showCase(link.hash.slice(1))
  })
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    menu(false)
    $('.expanded .expand')?.click()
  }
})

// The highlights edit contains 16 extra frames on each final pose at 40 fps.
let startFrame = 0
const chapters = names.map(id => {
  const b = document.createElement('button')
  b.innerHTML = '<img alt="" src="assets/frames/cue-' + id + '.jpg">'
  const start = startFrame / 40
  startFrame += cases[id].frames + 16
  b.onclick = () => { reel.currentTime = start; reel.play() }
  $('#chapters').append(b)
  return {id, start, b}
})
let active
function drawChapter() {
  const chapter = chapters.findLast(ch => ch.start <= reel.currentTime)
  if (chapter === active) return
  active = chapter
  const entry = cases[chapter.id]
  for (const ch of chapters) ch.b.setAttribute('aria-pressed', ch === chapter)
  $('#film-title').textContent = entry.stages ? stages(entry) : tr(entry.label)
  $('#film-task').textContent = tr(entry.prompt)
  $('#film-compare').href = '#' + chapter.id
}
reel.ontimeupdate = drawChapter
$('#watch').onclick = () => {
  film.showModal()
  film.dispatchEvent(new Event('showreel'))
  reel.currentTime = 0
  drawChapter()
  reel.play()
}
$('.dismiss').onclick = () => film.close()
film.onclick = e => { if (e.target === film) film.close() }
film.addEventListener('close', () => reel.pause())

function localize() {
  document.documentElement.lang = zh ? 'zh-CN' : 'en'
  document.title = tr(['FactoVLA · Generalization in robotic manipulation', 'FactoVLA · 机器人操作泛化'])
  for (const node of all('[data-zh]')) {
    node.dataset.en ??= node.textContent
    node.textContent = zh ? node.dataset.zh : node.dataset.en
  }
  $('#lang').lang = zh ? 'en' : 'zh-CN'
  $('#lang span').textContent = zh ? 'EN' : '中文'
  $('#nav').setAttribute('aria-label', tr(['Main','导航']))
  $('.directory').setAttribute('aria-label', tr(['Simulation demos','仿真演示']))
  $('.method img').alt = tr(['The gripper lifting the yellow cube in FactoBench','机械爪在 FactoBench 中提起黄块'])
  hero.setAttribute('aria-label',tr(['FactoVLA opening a drawer and placing a bowl inside in LIBERO','FactoVLA 在 LIBERO 厨房中打开顶层抽屉并放入碗']))
  title($('.dismiss'),tr(['Close','关闭']))
  for (const ch of chapters) title(ch.b,tr(cases[ch.id].label))
  motion.showState()
  drawTrainingTables()
  boards.forEach(draw=>draw())
  viewPlayers.forEach(p => p.draw())
  menu(false)
  active = null
  drawChapter()
  updateNav()
}
$('#lang').onclick = () => {
  zh = !zh
  const here = new URL(location.href)
  if (zh) here.searchParams.set('lang','zh')
  else here.searchParams.delete('lang')
  history.replaceState(null, '', here)
  localize()
}
localize()
if (location.hash) {
  const id=location.hash.slice(1)
  if (document.getElementById(id)) document.getElementById(id).scrollIntoView({behavior:'instant'})
  else showCase(id)
}
