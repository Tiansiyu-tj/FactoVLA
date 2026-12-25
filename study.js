const colorNames = {red:['Red','红'],green:['Green','绿'],blue:['Blue','蓝'],yellow:['Yellow','黄']}
const skillNames = {
  compositional_only:['Compositional transfer','组合泛化'],
  atomic_pick:['Atomic pick','原子泛化 · 抓取'],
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
}
const families={pp:['Pick & place','抓放'],ppp:['Pick, place & press','抓放再按键'],push:['Push','推动']}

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


function setupBoard(node) {
  const suite = node.dataset.suite
  const fb = suite === 'fb'
  const {labels, attempts, rows} = scores.boards[suite]
  const ours = rows.find(row => row.id === 'facto')
  const baseline = rows.find(row => row.id === 'pi')
  const percent = (wins, i) => (wins / attempts[i] * 100).toFixed(1) + '%'
  const delta = (ours.wins[0] - baseline.wins[0]) / attempts[0] * 100
  const maxima = attempts.map((_, i) => Math.max(...rows.map(row => row.wins[i])))
  let sort = 0

  function cell(wins, i) {
    const rate = percent(wins, i)
    const bar = i === 0 ? '<i><span style="width:'+rate+'"></span></i>' : ''
    const classes = [i === 0 ? 'bar-cell' : '', wins === maxima[i] ? 'best' : ''].join(' ').trim()
    return '<td class="'+classes+'"><b>'+rate+'</b><small>'+wins+' / '+attempts[i]+'</small>'+bar+'</td>'
  }
  function drawTable() {
    const sorted = [...rows].sort((a,b) => b.wins[sort] - a.wins[sort])
    const head = '<th scope="col">'+tr(['Policy','模型'])+'</th>'+labels.map((label,i) =>
      '<th scope="col"'+(i===sort?' aria-sort="descending"':'')+'><button data-sort="'+i+'">'+
      tr(label)+(i===sort?' ↓':'')+'</button></th>').join('')
    const body = sorted.map(row =>
      '<tr data-model="'+row.id+'" class="'+(row===ours?'ours':'')+'"><th scope="row">'+row.name+'</th>'+
      row.wins.map(cell).join('')+'</tr>').join('')
    const table = $('.score',node)
    table.innerHTML='<thead><tr>'+head+'</tr></thead><tbody>'+body+'</tbody>'
    for (const button of all('[data-sort]',table)) {
      button.onclick=()=>{
        const wrapper=$('.score-wrap',node)
        const position=wrapper.scrollLeft
        sort=Number(button.dataset.sort)
        drawTable()
        wrapper.scrollLeft=position
        $('[data-sort="'+sort+'"]',table).focus({preventScroll:true})
      }
    }
  }
  return function draw(){
    const title = fb ? 'FactoBench' : 'LIBERO-Goal+PRO · 25-shot'
    const note = fb
      ? tr(['Overall covers all 32 instructions. Overall generalization covers only the 1,800 trials on the 24 instructions never demonstrated in full during training.',
            '“总体”统计全部 32 条指令。“总体泛化”只统计训练时没有完整示范的 24 条指令，共 1,800 局。'])
      : tr(['Overall covers all eight instructions across 38 test layouts. Overall generalization covers only the 228 trials on the six instructions never demonstrated in full during training.',
            '“总体”统计全部 8 条指令在 38 个测试布局上的表现。“总体泛化”只统计训练时没有完整示范的 6 条指令，共 228 局。'])
    const foot = fb
      ? tr(['Each instruction is tested three times on each of 25 new layouts. Each cell shows the success rate and the number of successful trials out of all attempts.',
            '每条指令在 25 个新布局上各执行 3 次。每格列出成功率和成功局数 / 总局数。'])
      : tr(['Strict success requires the instructed action sequence, correct support and five stable steps after release. Each policy uses the same checkpoint for all eight instructions.',
            '严格成功要求按指令顺序操作，物体正确到位且松手后连续稳定 5 步。每种方法在全部 8 条指令上使用同一组权重。'])
    const metric = tr(['Strict success rate','严格成功率'])
    const figures = [0,2].map(i=>['FactoVLA<i aria-hidden="true"> · </i>'+tr(labels[i]),percent(ours.wins[i],i),
      [ours.wins[i],attempts[i]].map(n=>n.toLocaleString('en-US')).join(' / ')+tr([' trials',' 局'])])
    figures.push([tr(['Overall vs. π₀.₅ Full FT','总体对比 π₀.₅ Full FT']),
      (delta>0?'+':'')+delta.toFixed(1)+'<em> pp</em>',tr(['Percentage-point difference','成功率之差（百分点）'])])
    node.innerHTML='<div class="kicker">'+tr(['Results','整体成绩'])+'</div><h3>'+title+'</h3>'+
      '<p class="result-note"><strong>'+metric+'</strong> · '+note+'</p>'+
      '<div class="figures">'+figures.map(([tag,value,detail])=>'<div><span>'+tag+
        '</span><strong>'+value+'</strong><small>'+detail+'</small></div>').join('')+'</div>'+
      '<div class="score-wrap" tabindex="0"><table class="score" aria-label="'+title+' · '+metric+'"></table></div>'+
      '<p class="table-hint">'+tr(['Scroll horizontally for all columns','左右滑动查看所有列'])+' ↔</p>'+
      '<p class="base-note">'+foot+'</p>'
    drawTable()
  }
}
