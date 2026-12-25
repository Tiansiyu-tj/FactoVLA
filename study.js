const colorNames = {red:['Red','红'],green:['Green','绿'],blue:['Blue','蓝'],yellow:['Yellow','黄']}
const skillNames = {
  compositional_only:['Compositional transfer','组合泛化'],
  atomic_pick:['Atomic pick','原子泛化 · 抓取'],
  atomic_push:['Atomic push','原子泛化 · 推动'],
  atomic_and_comp:['Atomic + compositional','原子＋组合泛化'],
  id_seen:['Demonstrated','训练中有示范']
}
const goalNames = {
  G0:['Open the middle drawer','打开中层抽屉'],
  G1:['Bowl on stove','把碗放到炉灶上'],
  G3:['Open top drawer, put bowl inside','开顶层抽屉放入碗'],
  G4:['Bowl on cabinet','把碗放到柜顶'],
  G5:['Push plate to stove front','把盘子推到炉灶前'],
  G6:['Cream cheese on bowl','把奶酪放到碗上'],
  G8:['Bowl on plate','把碗放到盘子上'],
  G9:['Wine bottle on rack','把酒瓶放上架子'],
  CP:['Cheese on plate','奶酪放到盘上'],CS:['Cheese on stove','奶酪放到炉灶'],
  CT:['Cheese on cabinet','奶酪放到柜顶'], P3:['Open top drawer, put cheese inside','开顶屉放入奶酪'],
  DBS:['Open drawer, bowl on stove','开顶屉后碗放炉灶'], P5:['Push cheese to stove front','把奶酪推到炉灶前'],
  PLT_S:['Plate on stove','盘子放到炉灶'], PLT_T:['Plate on cabinet','盘子放到柜顶'],
  CR:['Cheese on rack','奶酪放到酒架'], WP:['Bottle on plate','酒瓶放到盘子上'], WB:['Bottle in bowl','酒瓶放到碗里']
}
const liberoClips={G3:'g3',G6:'g6',CP:'cp',CS:'short',CT:'ct',P3:'length',P5:'p5',DBS:'dbs'}
const families={pp:['Pick & place','抓放'],ppp:['Pick, place & press','抓放再按键'],push:['Push','推动']}
function arrowIcon(){return '<svg><use href="#arrow"/></svg>'}

function prepareCases() {
  for(const [task,rec] of Object.entries(scores.fb)){
    if(!rec.clip) continue
    const [group,c,r,b]=task.split('_')
    if(cases[rec.clip]) {
      Object.assign(cases[rec.clip],{group,task,frames:rec.end+1,duration:rec.frames/20})
      continue
    }
    const cube=colorNames[c][1], region=colorNames[r][1]
    const prompt=group==='ppp'
     ? ['Pick the '+c+' cube and place it in the '+r+' region, then press the '+b+' button.', '抓起'+cube+'色方块放到'+region+'色区域，再按下'+colorNames[b][1]+'色按钮。']
     : group==='push'
      ? ['Push the '+c+' cube into the '+r+' region.', '把'+cube+'色方块推到'+region+'色区域。']
      : ['Pick the '+c+' cube and place it in the '+r+' region.', '抓起'+cube+'色方块，放到'+region+'色区域。']
    let why, finding
    if(group==='ppp'){
      why=['Training paired each cube with a matching region and button. Here the robot must track each color separately.', '示范中方块、放置区和按钮同色。这次机器人需要分别记住三个颜色要求。']
      finding=task==='ppp_blue_red_blue'
        ? ['Both press blue. FactoVLA puts the cube in red, while π₀.₅ puts it in blue.', '双方都按下蓝钮。FactoVLA 把蓝块放进红区，π₀.₅ 把它放回蓝区。']
        : ['Both reach the requested region. Only FactoVLA completes the sequence by pressing the '+b+' button.', '两边都把方块送到指定区域。只有 FactoVLA 最后按下了指定的'+colorNames[b][1]+'色按钮。']
      if(task==='ppp_red_red_blue'){
        finding=['Both press the blue button. FactoVLA first places the red cube in red. π₀.₅ leaves the red cube untouched.', '双方都按下蓝钮。FactoVLA 先把红块放进红区，π₀.₅ 没有碰到红块。']
      }
    }else if(group==='push'){
      why=['The '+c+' cube was only picked up during training. This task requires pushing it to a different color.', '训练时只抓过'+cube+'块。这一次要推着它移动，还要选对不同颜色的目标区。']
      finding=['FactoVLA pushes the cube into '+r+'. The cube remains outside the target with π₀.₅.', 'FactoVLA 把'+cube+'块推入'+region+'区，π₀.₅ 没有把方块推到位。']
    }else{
      why=c==='yellow'
        ? ['The only demonstrated action on yellow was a push. This instruction requires a grasp and lift.', '黄块在训练中只被推过。这条指令要求机器人先抓住它，再抬起来。']
        : ['Both picking '+c+' and placing in '+r+' were demonstrated, but never together.', '训练中抓过'+cube+'块，也把别的方块放到过'+region+'区。这两个要求从未一起出现。']
      const wrong={pp_blue_green:'blue',pp_green_blue:'yellow',pp_green_red:'green',pp_red_blue:'red',pp_yellow_blue:'yellow',pp_yellow_red:'yellow'}[task]
      finding=wrong
        ? ['FactoVLA places the cube in '+r+'. π₀.₅ leaves it in '+wrong+'.', 'FactoVLA 将方块放入'+region+'区。π₀.₅ 把它放到了'+colorNames[wrong][1]+'区。']
        : ['FactoVLA completes the placement in '+r+'. π₀.₅ does not reach the requested region.', 'FactoVLA 把'+cube+'块放入'+region+'区，π₀.₅ 没有把它放入目标区。']
    }
    cases[rec.clip]={group,task,prompt,label:prompt,why,finding,moment:Math.min(rec.end/20,rec.frames/20-.05),duration:rec.frames/20}
  }
}
function formatCombo(task){
  const [type,...seq]=task.split('_')
  const icons=['square','ring','pin']
  return seq.map((x,i)=>'<span class="token"><i class="'+icons[i]+' '+x+'"></i>'+tr(colorNames[x])+'</span>').join('<span class="step-arrow">→</span>')
}
function shortTask(task){
  const [type,...seq]=task.split('_')
  return tr(families[type])+' · '+seq.map(c=>tr(colorNames[c])).join(' → ')
}
function drawTrainingTables(){
  const factobench = ['pp_red_red','pp_blue_blue','pp_green_green','pp_green_yellow',
    'ppp_red_red_red','ppp_blue_blue_blue','push_red_red','push_yellow_yellow']
  const libero = ['G0','G1','G3','G4','G5','G6','G8','G9']
  const color = (name,shape) => name
    ? '<span class="token"><i aria-hidden="true" class="'+shape+' '+name+'"></i>'+tr(colorNames[name])+'</span>'
    : '<span class="no-press" aria-label="'+tr(['No button','无需按键'])+'">—</span>'
  const number = (n) => '<span class="demo-number">'+n+'</span>'
  const table = (id,labels,rows) => {
    const tableNode = $(id+' .task-matrix')
    tableNode.innerHTML='<thead><tr>'+labels.map(pair=>'<th scope="col">'+tr(pair)+'</th>').join('')+
      '</tr></thead><tbody>'+rows.join('')+'</tbody>'
  }
  table('#factobench',[
    ['Action','动作'],['Cube','方块'],['Region','目标区'],['Button','按钮'],['Demos','示范数']
  ],factobench.map((task,i)=>{
    const [action,cube,region,button]=task.split('_')
    const count=scores.fb[task].train
    return '<tr data-instruction="'+task+'"><th scope="row"><span class="task-index">'+String(i+1).padStart(2,'0')+'</span>'+
      tr(families[action])+'</th><td>'+color(cube,'square')+'</td><td>'+color(region,'ring')+
      '</td><td>'+color(button,'pin')+'</td><td><span class="quantity"><span class="quantity-bar" aria-hidden="true"><i style="width:'+(100*count/70)+'%"></i></span>'+number(count)+'</span></td></tr>'
  }))
  table('#libero',[
    ['Task','编号'],['Instruction','训练指令'],['Demos','示范数']
  ],libero.map(task=>'<tr data-instruction="'+task+'"><th scope="row">'+task+'</th><td>'+tr(goalNames[task])+'</td><td>'+number(25)+'</td></tr>'))
}

const policyNames={
  facto:'FactoVLA',paper:'FactoVLA',pi:'π₀.₅ Full FT',shared:'π₀.₅ · Shared norm',craft:'CRAFT',cofact:'CofactVLA',cag:'CAG-VA',frozen:'π₀.₅ · Frozen VLM',lora:'π₀.₅ LoRA',oft:'OpenVLA-OFT'
}
const suiteNames={swap:['Layout swap','布局互换'],object:['Object','外观变化'],lan:['Language','语言改写'],task:['Task','任务变化']}
function panelData(scope,metric) {
  const fb=scope==='main'||scope==='extra'
  const pro=scope==='pro'
  const core=scope==='core'
  const ours=core?'paper':'facto'
  const data=fb?scores.fb:pro?scores.pro:scores.lb
  const rows=Object.entries(data).filter(([key,v])=>scope==='main'?!v.additional:!core||key!=='P5')
  const models=fb?['facto','pi','shared','cag','cofact','craft','lora','frozen','oft']:pro?['facto','pi','craft']:[ours,'pi','cag','craft','cofact']
  const ids=rows.map(([key])=>key)
  const total=(list,m)=>list.reduce((a,i)=>[a[0]+data[i][metric][m],a[1]+data[i].n],[0,0])
  const cols=[],groups=new Map()
  const field=(en,cn,filter)=>{const index=rows.filter(([k,t])=>filter(t,k)).map(([k])=>k);cols.push({title:tr([en,cn]),ids:index})}
  field('Overall','总体',()=>true)
  if(fb){
    field('ID','已示范',v=>v.train)
    field('Held out','全部留出',v=>!v.train)
    field('Composition','组合',v=>v.group==='compositional_only')
    field('Atomic pick','原子抓取',v=>v.group==='atomic_pick')
    field('Atomic + comp.','原子＋组合',v=>v.group==='atomic_and_comp')
    if(scope==='extra') field('Atomic push','原子推动',v=>v.group==='atomic_push')
  }else if(pro){
    for(const suite of Object.keys(suiteNames))field(...suiteNames[suite],v=>v.suite===suite)
  }else{
    field('ID','已示范',v=>v.seen)
    field('Held out','全部留出',v=>!v.seen)
    field('3 destinations','三个目的地',(_,k)=>['CP','CS','CT'].includes(k))
    field('Drawer chains','开屉组合',(_,k)=>['P3','DBS'].includes(k))
    if(!core)field('Push','推奶酪',(_,k)=>k==='P5')
  }
  function category(id,v){
    const status=v.train||v.seen?tr(['Demo','已示范']):tr(['Undemo','未示范'])
    if(fb)return status+'　/　'+(v.train?'':tr(skillNames[v.group])+'　/　')+tr(families[id.split('_')[0]])
    if(pro){
      const groupName={'Open':'开抽屉','Pick + Place':'抓放','Open + Pick + Place':'开屉抓放','Push':'推动','Language, seen program':'语言改写','Composition':'组合泛化','Atomic, Push cheese':'原子泛化 · 推奶酪','Atomic + composition, Pick plate':'原子＋组合 · 抓盘子'}
      return status+'　/　'+tr([v.group,groupName[v.group]])
    }
    const group=({G6:['Pick & place','抓放'],G3:['Drawer sequence','开屉抓放'],P5:['Atomic push','原子泛化 · 推动'],P3:['Composition · drawer','组合泛化 · 开屉抓放'],DBS:['Composition · drawer','组合泛化 · 开屉抓放']})[id] || ['Composition · pick & place','组合泛化 · 抓放']
    return status+'　/　'+tr(group)
  }
  const rowsForDetails=rows.slice()
  if(fb)rowsForDetails.sort(([,a],[,b])=>['id_seen','compositional_only','atomic_pick','atomic_push','atomic_and_comp'].indexOf(a.group)-['id_seen','compositional_only','atomic_pick','atomic_push','atomic_and_comp'].indexOf(b.group))
  if(pro)rowsForDetails.sort(([,a],[,b])=>Number(b.seen)-Number(a.seen))
  for(const [id,v] of rowsForDetails){
    const group=category(id,v)
    if(!groups.has(group))groups.set(group,[])
    let label=fb?shortTask(id):pro?tr(suiteNames[v.suite])+' · '+v.code+' · '+tr([v.prompt,goalNames[v.code][1]]):id+' · '+tr(goalNames[id])
    const clip=fb?v.clip:pro?(id==='object-G5'?'g5':null):liberoClips[id]
    groups.get(group).push({id,label,clip,stat:m=>total([id],m)})
  }
  return {ids,total,cols,groups,models,ours}
}
const percent=([s,n])=>(100*s/n).toFixed(1)+'%'
function setupBoard(node) {
  const fb=node.dataset.suite==='fb'
  const modes=fb?{main:['Main · 32 tasks','主评测 · 32 题'],extra:['Full grid · 40','完整网格 · 40 题']}:{full:['All 8 tasks','完整 8 题'],core:['Paper · 7 tasks','论文 7 题'],pro:['Official PRO','官方 PRO']}
  let scope=Object.keys(modes)[0],metric='scores',sort=0
  function draw(){
    const wasOpen=$('details',node)?.open
    const pro=scope==='pro',core=scope==='core',extra=scope==='extra'
    const {cols,total,groups,models,ours,ids}=panelData(scope,metric)
    const a=total(ids,ours),b=total(ids,'pi')
    const delta=(100*(a[0]/a[1]-b[0]/b[1])).toFixed(1)
    const band=pro?cols[4]:cols[2]
    const heading=fb?'FactoBench':pro?'LIBERO-Pro':'LIBERO-Goal+PRO'
    const details=tr(['Per-task results','逐任务结果'])
    const baseNote=fb?
      tr(['Each cell reports successful trials over all attempts. ID plus held-out trials make up the overall rate. The clips compare against the shared-normalization π₀.₅ run.','每格列出成功局数与总局数。总体包含已示范和留出任务。视频里的 π₀.₅ 对应共用归一化统计的 Shared norm 一行。']):
      metric==='native'?tr(['Native counts the first time the simulator goal is satisfied.','原生首达统计仿真目标是否曾经满足。']):
      pro?tr(['Stable5 requires five consecutive steps satisfying the original target. Each task uses ten initial scenes.','连续 5 步满足原生目标才计成功，每条指令测试 10 个场景。']):
      tr(['Strict scoring checks the instructed action sequence, correct support and five stable steps after release. Each task uses the same 38 held-out layouts.','严格计分检查指定的动作顺序、正确支撑和松手后连续 5 步稳定到位。各任务使用同一组 38 个留出布局。'])
    const note=fb?(extra?
      tr(['This diagnostic includes eight more pushes to blue or green regions. Those regions appeared only as placement goals during training.','补充诊断加入推向蓝区、绿区的 8 条指令。这两个目标区在示范中只用于放置。']):
      tr(['The main split tests all 16 placements, 8 button sequences and 8 pushes to red or yellow. The full grid also reports pushes to the two other regions.','主评测覆盖 16 条抓放、8 条抓放按键和 8 条推向红区或黄区的指令。完整网格另列推向蓝区和绿区的结果。'])):
      pro?tr(['This separate 25-shot evaluation covers 31 tasks across four shifts. It uses the same FactoVLA weights as the seven-task comparison. G5 is from the Object suite.','独立的 25-shot 测试覆盖四种变化下的 31 个任务，FactoVLA 权重与七题对照一致。G5 视频来自物体外观测试。']):
      core?tr(['Two ID tasks and five new combinations. This paper comparison excludes the cheese push and uses a different FactoVLA checkpoint from the full eight-task panel. Its drawer-to-stove rollout is shown in DBS.','2 条训练指令加 5 条新组合，不含推奶酪。论文对照和完整八题采用不同的 FactoVLA 权重。DBS 视频取自这组权重。']):
      tr(['Two ID tasks and six new instructions, including the cheese push. This panel uses one FactoVLA checkpoint throughout. The DBS example is from the separate seven-task comparison.','2 条训练指令加 6 条新指令，包含推奶酪。完整八题始终使用同一组 FactoVLA 权重。DBS 展示片选自七题对照。'])
    const cell=(value,first=false,win=false)=>{
      const [s,n]=value
      return '<td class="'+(first?'bar-cell ':'')+(win?'best':'')+'"><b>'+percent(value)+'</b><small>'+s+' / '+n+'</small>'+(first?'<i><span style="width:'+percent(value)+'"></span></i>':'')+'</td>'
    }
    const sorted=models.slice().sort((u,v)=>total(cols[sort].ids,v)[0]-total(cols[sort].ids,u)[0])
    const best=cols.map(c=>Math.max(...models.map(m=>total(c.ids,m)[0])))
    const th='<th>'+tr(['Policy','模型'])+'</th>'+cols.map((c,i)=>'<th'+(i===sort?' aria-sort="descending"':'')+'><button data-sort="'+i+'">'+c.title+(i===sort?' ↓':'')+'</button></th>').join('')
    const tbody=sorted.map(m=>'<tr data-model="'+m+'" class="'+(m===ours?'ours':'')+'"><th scope="row">'+policyNames[m]+'</th>'+cols.map((c,i)=>{const v=total(c.ids,m);return cell(v,!i,v[0]===best[i])}).join('')+'</tr>').join('')
    const metrics=fb?'':'<div class="segmented measure">'+[['scores',pro?['Stable5','连续 5 步']:['Strict','严格成功']],['native',['Native','原生首达']]].map(([key,label])=>'<button data-measure="'+key+'" aria-pressed="'+(key===metric)+'">'+tr(label)+'</button>').join('')+'</div>'
    const primary='<div class="result-header"><div><div class="kicker">'+tr(['Results','整体成绩'])+'</div><h3>'+heading+(fb?'':' · 25-shot')+'</h3></div></div>'
    const controls='<div class="scope"><div class="segmented panel-select">'+Object.keys(modes).map(k=>'<button data-panel="'+k+'" aria-pressed="'+(k===scope)+'">'+tr(modes[k])+'</button>').join('')+'</div>'+metrics+'</div>'
    const figures='<div class="figures">'+[
      ['FactoVLA · '+cols[0].title,percent(a),a[0].toLocaleString('en-US')+' / '+a[1].toLocaleString('en-US')+tr([' trials',' 局'])],
      ['FactoVLA · '+band.title,percent(total(band.ids,ours)),total(band.ids,ours).join(' / ')+tr([' trials',' 局'])],
      [tr(['Overall vs. π₀.₅ Full FT','总体对比 π₀.₅ Full FT']),(delta>0?'+':'')+delta+'<em> pp</em>',tr(['Percentage-point difference','成功率之差（百分点）'])]
    ].map(([tag,num,desc])=>'<div><span>'+tag+'</span><strong>'+num+'</strong><small>'+desc+'</small></div>').join('')+'</div>'
    const overflow=tr(['Scroll horizontally for all columns','左右滑动查看所有列'])
    const hint='<p class="table-hint">'+overflow+' ↔</p>'
    const sheet='<div class="score-wrap" tabindex="0"><table class="score"><thead><tr>'+th+'</tr></thead><tbody>'+tbody+'</tbody></table></div>'+hint
    const methodColumns=[ours,...models.filter(m=>m!==ours)]
    const rows=[]
    const detailHead='<tr><th>'+tr(['Task','任务'])+'</th>'+methodColumns.map(m=>'<th>'+policyNames[m]+'</th>').join('')+'</tr>'
    for(const [section,items] of groups){
      rows.push('<tr class="divider"><th colspan="'+(1+models.length)+'">'+section+'</th></tr>')
      for(const d of items){
        const label=d.clip?'<a data-open="'+d.clip+'" href="#'+d.clip+'">'+d.label+' '+arrowIcon()+'</a>':d.label
        const max=Math.max(...models.map(m=>d.stat(m)[0]))
        rows.push('<tr><th scope="row">'+label+'</th>'+methodColumns.map(m=>cell(d.stat(m),false,d.stat(m)[0]===max)).join('')+'</tr>')
      }
    }
    const detail='<details class="breakdown" '+(wasOpen?'open':'')+'><summary>'+details+' <span>('+ids.length+')</span></summary><div class="score-wrap" tabindex="0"><table class="score mini"><thead>'+detailHead+'</thead><tbody>'+rows.join('')+'</tbody></table></div>'+hint+'</details>'
    node.innerHTML=primary+controls+'<p class="result-note">'+note+'</p>'+figures+sheet+'<p class="base-note">'+baseNote+'</p>'+detail+'<button class="download" type="button">↓ '+tr(['Download results · CSV','下载成绩表 · CSV'])+'</button>'
    for(const btn of all('[data-panel]',node))btn.onclick=()=>{scope=btn.dataset.panel;sort=0;draw()}
    for(const btn of all('[data-measure]',node))btn.onclick=()=>{metric=btn.dataset.measure;draw()}
    for(const btn of all('[data-sort]',node))btn.onclick=()=>{
      const offset=$('.score-wrap',node).scrollLeft
      sort=+btn.dataset.sort;draw()
      $('.score-wrap',node).scrollLeft=offset
      $('[data-sort="'+sort+'"]',node).focus({preventScroll:true})
    }
    for(const link of all('[data-open]',node))link.onclick=e=>{
      if(e.metaKey||e.ctrlKey)return
      e.preventDefault();history.pushState(null,'',link.hash);showCase(link.dataset.open)
    }
    $('.download',node).onclick=()=>{
      const table=[['Benchmark','Panel','Metric','Group','Task','Policy','Success','Trials','Rate']]
      const add=(section,label,m,v)=>table.push([heading,scope,fb?'success':metric==='native'?'native':pro?'Stable5':'strict',section,label,policyNames[m],...v,percent(v)])
      for(const c of cols)for(const m of sorted)add('Summary',c.title,m,total(c.ids,m))
      for(const [name,items] of groups)for(const d of items)for(const m of sorted)add(name,d.label,m,d.stat(m))
      const csv=table.map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n')
      const file=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8;'}))
      const a=document.createElement('a');a.href=file;a.download=heading+'-'+scope+'-'+metric+'.csv';a.click()
      setTimeout(()=>URL.revokeObjectURL(file),2000)
    }
  }
  return draw
}
