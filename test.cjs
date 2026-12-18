const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const root = __dirname + '/app/src/main/'
const html = fs.readFileSync(root+'assets/index.html','utf8')
const script = html.split('<script>')[1].split('</script>')[0]
assert.doesNotMatch(fs.readFileSync(root+'AndroidManifest.xml','utf8'), /uses-permission/)
assert.doesNotMatch(html,/https?:|localStorage|fetch\(|XMLHttpRequest|WebSocket/)
let saved='', failed=false, date='2026-12-18T23:59:58'
class Clock extends Date {
  constructor(...args){super(...(args.length?args:[date]))}
}
function launch(){
  const nodes={}
  const document={addEventListener(){},getElementById(id){
    return nodes[id]??={style:{},classList:{toggle(){}},showModal(){},close(){},focus(){},querySelector(){return {focus(){}}},setCustomValidity(v){this.error=v},reportValidity(){}}
  }}
  const DaymarkStore={read:()=>saved,save(json){if(failed)return false;saved=json;return true}}
  const context=vm.createContext({DaymarkStore,Date:Clock,document,confirm:()=>true,setInterval(){}})
  vm.runInContext(script,context)
  return code=>vm.runInContext(code,context)
}
let run=launch()
run(`function log(action){$('tasks').onclick({target:{closest:()=>({dataset:{[action]:0}})}})}
log('plus');log('plus');log('minus');changeCheck('am',0,true);changeCheck('pm',1,true)
editCheck('am',-1);$('checkName').value='Pack <lunch>';$('form').onsubmit({preventDefault(){}})`)
assert.equal(run("$('score').textContent"),15)
assert.match(run("$('am').innerHTML"),/&lt;lunch&gt;/)
run=launch()
assert.equal(run('db.days[active].checks.pm[1].done'),true)
date='2026-12-19T00:00:01'
run('rollover()')
assert.equal(run("$('score').textContent"),0)
assert.equal(run("db.days[active].checks.am.length"),4)
assert.equal(run("db.days[active].checks.am[0].done"),false)
run("$('historyTab').onclick()")
assert.match(run("$('past').innerHTML"),/✓ Keys in pocket/)
failed=true
run("changeCheck('am',0,true)")
assert.match(run("$('warn').textContent"),/could not be saved/)
failed=false
run('render()')
assert.equal(launch()("db.days[active].checks.am[0].done"),true)
saved='invalid'
assert.throws(launch)
assert.equal(saved,'invalid')
console.log('Passed offline source checks and simulated scoring, undo, checklists, restart, midnight, history and storage failures.')
const manifest = fs.readFileSync(__dirname+'/sdk/AndroidManifest.xml','utf8')
assert.equal(manifest.replace(' package="app.daymark.offline"','').replaceAll('\r','').trim(),fs.readFileSync(root+'AndroidManifest.xml','utf8').replaceAll('\r','').trim())
saved=JSON.stringify({goal:500,tasks:[],days:{
 '2024-02-29':{goal:60,logs:[{name:'Exercise',unit:'',points:60}]},
 '2024-02-13':{goal:20,logs:[{name:'Read',unit:'',points:19}]},
 '2024-02-02':{goal:10,logs:[{name:'Read',unit:'',points:11}]}
}})
run=launch()
run("$('historyTab').onclick();shownMonth='2024-02';renderCalendar()")
const month=run("$('calendar').innerHTML")
assert.equal(month.match(/<button/g).length,29)
assert.equal(month.match(/class="won /g).length,2)
assert.equal(month.match(/ disabled/g).length,26)
assert.match(month,/60 of 60 points, goal reached/)
assert.match(run("$('past').innerHTML"),/record-2024-02-29/)
run("$('prev').onclick();$('prev').onclick()")
assert.equal(run('shownMonth'),'2023-12')
run("$('next').onclick()")
assert.equal(run('shownMonth'),'2024-01')
assert.equal(run("$('wins').textContent"),'✓ Goal reached on 0 days')
run("$('historyTab').onclick();$('next').onclick()")
assert.equal(run('shownMonth'),'2026-12')
assert.equal(run("$('next').disabled"),true)
console.log('Passed calendar thresholds, missing records, leap year and month navigation.')
// A pre-rebrand day must retain its goal, logged points and completed checks.
date='2026-12-19T10:00:00'
const oldTask={id:92,name:'Swim',points:25,unit:'15 min'}
const yesterday={goal:25,logs:[oldTask],checks:{am:[{name:'Bag',done:true}],pm:[]}}
saved=JSON.stringify({goal:70,tasks:[oldTask],lists:{am:['Bag'],pm:[]},days:{'2026-12-18':yesterday}})
run=launch()
run("openForm(db.tasks[0]);$('remove').onclick();editCheck('am',0);$('remove').onclick()")
assert.deepEqual(JSON.parse(saved).days['2026-12-18'],yesterday)
run=launch()
run("$('historyTab').onclick()")
assert.match(run("$('calendar').innerHTML"),/25 of 25 points, goal reached/)
assert.match(run("$('past').innerHTML"),/✓ Bag/)
assert.match(run("$('past').innerHTML"),/Swim/)
run("$('settings').onclick();$('goalShortcut').onclick()")
assert.equal(run("$('value').value"),70)
assert.match(manifest,/android:label="EMerja"/)
assert.match(manifest,/package="app.daymark.offline"/)
assert.match(fs.readFileSync(root+'java/app/daymark/offline/MainActivity.java','utf8'),/openOrCreateDatabase\("daymark.db"/)
console.log('Passed Daymark compatibility, history preservation, settings and identity checks.')
saved=''
date='2026-12-20T12:00:00'
run=launch()
run(`$('addProject').onclick();$('pname').value='Write <draft>';$('total').value=200
$('projectForm').onsubmit({preventDefault(){}})
projectForm(db.projects[0],true);$('pct').valueAsNumber=25;$('pct').oninput()`)
assert.match(run("$('preview').textContent"),/50 pts/)
run("$('projectForm').onsubmit({preventDefault(){}})")
assert.equal(run("$('score').textContent"),50)
assert.match(run("$('ongoing').innerHTML"),/Write &lt;draft&gt;/)
run=launch()
assert.equal(run('db.projects[0].percent'),25)
date='2026-12-21T12:00:00'
run("rollover();projectForm(db.projects[0],true);$('pct').valueAsNumber=40;$('projectForm').onsubmit({preventDefault(){}})")
assert.equal(run("$('score').textContent"),30)
for(const [value,total] of [[40,30],[75,100],[35,20],[25,0],[100,150]]){
  run('report(db.projects[0],'+value+');render()')
  assert.equal(run("$('score').textContent"),total)
  assert.equal(run("db.days[active].logs.length"),total?1:0)
}
assert.equal(run("$('finished').hidden"),false)
for(const v of [-10,24,29.5,101,NaN])assert.equal(run('report(db.projects[0],'+v+')'),false)
run("projectForm(db.projects[0]);$('projectDelete').onclick();$('historyTab').onclick()")
assert.equal(run("db.projects.length"),0)
assert.match(run("$('calendar').innerHTML"),/150 of 100 points, goal reached/)
assert.match(run("$('past').innerHTML"),/25% → 100%/)
assert.equal(run("sum(db.days['2026-12-20'].logs)"),50)
for(const total of [1,7,99,115,99999]){
  let credited=0
  for(let n=1;n<=100;n++)credited+=run('earned({total:'+total+'},'+n+')-earned({total:'+total+'},'+(n-1)+')')
  assert.equal(credited,total)
}
run("$('settings').onclick();$('helpButton').onclick();$('endHelp').onclick()")
console.log('Passed project lifecycle, same-day adjustments, bounds, rounding, history and help controls.')

// Upgrade on a Monday. Duplicate labels must stay independent.
date='2026-12-21T09:00:00'
saved=JSON.stringify({goal:100,tasks:[],lists:{am:['Bag','Bag'],pm:[]},
 projects:[{id:'old',name:'Old project',percent:50,total:200}],
 days:{'2026-12-21':{goal:100,logs:[],checks:{am:[{name:'Bag',done:false},{name:'Bag',done:true}],pm:[]}}}})
run=launch()
assert.equal(run('earned(db.projects[0],100)'),200)
const submit="; $('form').onsubmit({preventDefault(){}})"
run("editCheck('am',0);$('clearDays').onclick()"+submit)
assert.match(run("$('dayError').textContent"),/at least one/)
run("$('wd1').checked=$('wd3').checked=true;$('limit').value=3"+submit)
assert.equal(run('db.days[active].checks.am.length'),1)
assert.equal(run('db.days[active].checks.am[0].done'),true)
assert.match(run("$('am').innerHTML"),/data-change="1"/)
run("editCheck('pm',-1);$('checkName').value='Bed';$('work').onclick();$('limit').value=1"+submit)
assert.equal(run('db.days[active].checks.pm.length'),1)
date='2026-12-22T10:00:00'
run=launch()
assert.equal(run('db.days[active].checks.pm.length'),0)
assert.equal(run('db.days[active].checks.am.length'),2)
run("changeCheck('am',0,true);editCheck('am',0);$('checkName').value='New name'"+submit)
assert.equal(run('db.days[active].checks.am[0].done'),true)
const snapshot=JSON.parse(saved).days['2026-12-22']
date='2026-12-29T10:00:00'
run('rollover()')
assert.equal(run('schedule(db.lists.am[0],active).label'),'Tue, Thu · 3 of 3')
assert.equal(run('db.days[active].checks.am[0].done'),false)
date='2026-12-31T10:00:00'
run('rollover()')
assert.match(run("$('am').innerHTML"),/Ended/)
assert.equal(run('db.days[active].checks.am.length'),1)
run("editCheck('am',0)"+submit)
assert.equal(run('db.days[active].checks.am.length'),2)
run("editCheck('am',0);$('remove').onclick()")
assert.deepEqual(JSON.parse(saved).days['2026-12-22'],snapshot)
console.log('Passed checklist migration, weekdays, skipped dates, limits, restart and prior snapshots.')

saved=''
run=launch()
const saveProject=";$('projectForm').onsubmit({preventDefault(){}})"
run("projectForm();$('pname').value='Book';$('total').value=0;$('bonus').value=0"+saveProject)
assert.equal(run('db.projects.length'),0)
run("$('total').value=10000;$('bonus').value=500;$('expiry').value='2026-12-31'"+saveProject)
run("report(db.projects[0],50);render();projectForm(db.projects[0],true)")
assert.equal(run("$('score').textContent"),5000)
date='2027-01-01T00:00:01'
run("$('pct').valueAsNumber=100"+saveProject)
assert.equal(run('report(db.projects[0],100)'),false)
assert.equal(run("$('expired').hidden"),false)
assert.equal(run("$('score').textContent"),0)
run("projectForm(db.projects[0]);$('noExpiry').onclick()"+saveProject)
for(const [n,points] of [[100,5500],[100,5500],[99,4900],[100,5500]]){
  run('report(db.projects[0],'+n+');render()')
  assert.equal(run("$('score').textContent"),points)
}
run=launch()
assert.equal(run("sum(db.days['2026-12-31'].logs)"),5000)
run("projectForm();$('pname').value='Finish';$('total').value='';$('bonus').value=800"+saveProject)
run("report(db.projects[1],99);render()")
assert.equal(run("$('score').textContent"),5500)
date='2027-01-02T09:00:00'
run("rollover();report(db.projects[1],100);report(db.projects[0],100);render()")
assert.equal(run("$('score').textContent"),800)
console.log('Passed completion-only and combined rewards, corrections, expiry at midnight and resumption.')

saved=''
run=launch()
assert.equal(run('iconKeys.length'),32)
assert.equal(run('new Set(iconKeys.map(k=>icons[k][2])).size'),32)
for(const [name,key] of Object.entries({'Wash dishes':'dishes','Wash clothes':'laundry','Drink water':'water','Water the plants':'leaf','Go for a walk':'shoe','Read a book':'book','Unrelated':'tick','Exercise':'weights','Tidy up':'broom'}))
  assert.equal(run('iconKey('+JSON.stringify(name)+')'),key)
run(`function pick(choice){$('choices').onclick({target:{closest:()=>({dataset:{choice}})}})}
openForm();$('taskName').value='Walk';$('taskName').oninput();$('unit').value='10 min';$('value').value=15`)
assert.match(run("$('fields').innerHTML"),/Choose icon/)
assert.equal(run("$('iconStatus').textContent"),'Automatic, Walk or run')
assert.equal(run("$('iconPreview').innerHTML"),run("icon('Walk')"))
assert.equal(run("$('choices').innerHTML.match(/<button/g).length"),33)
for(const key of run("iconKeys")){
  run("pick("+JSON.stringify(key)+")")
  const k=JSON.stringify(key)
  assert.equal(run("$('iconPreview').innerHTML"),run("icon('',"+k+")"))
  assert.equal(run("$('iconStatus').textContent"),'Selected, '+run("icons["+k+"][0]"))
  assert.equal(run("$('choices').innerHTML").match(/aria-pressed="true"/g).length,1)
  assert.equal(run("$('iconPanel').open"),false)
}
run("pick('turtle');$('taskName').value='Read';$('taskName').oninput()")
assert.equal(run("$('iconStatus').textContent"),'Selected, EMerja turtle')
run("$('form').onsubmit({preventDefault(){}})")
run=launch()
assert.equal(run("db.tasks.at(-1).icon"),'turtle')
assert.equal(run("db.tasks[0].icon"),undefined)
run("openForm(db.tasks.at(-1));$('taskName').value='Exercise';$('form').onsubmit({preventDefault(){}})")
assert.equal(run("db.tasks.at(-1).icon"),'turtle')
run(`openForm(db.tasks.at(-1));$('choices').onclick({target:{closest:()=>({dataset:{choice:'auto'}})}});$('form').onsubmit({preventDefault(){}})`)
assert.equal(run("db.tasks.at(-1).icon"),'auto')
assert.equal(run("iconKey('Exercise','auto')"),'weights')
console.log('Passed all 32 icon choices, suggestions, manual persistence, rename and automatic reset.')

saved=''
date='2027-01-04T19:00:00'
run=launch()
run(`$('addList').onclick();$('listName').value=' Start of day '`+submit)
assert.match(run("$('listName').error"),/different/)
run("$('listName').value='Work <bag>'"+submit)
run("const first=Object.keys(db.customLists)[0];editCheck(first,-1);$('checkName').value='Keys';$('work').onclick();$('limit').value=1"+submit)
run("changeCheck(first,0,true);listForm();$('listName').value='Gym'"+submit)
run("const second=Object.keys(db.customLists)[1];editCheck(second,-1);$('checkName').value='Keys'"+submit)
assert.equal(run('db.days[active].checks[second][0].done'),false)
assert.match(run('$(first).innerHTML'),/Work &lt;bag&gt;/)
assert.equal(run("$('score').textContent"),0)
run=launch()
run("const [first,second]=Object.keys(db.customLists)")
assert.equal(run('db.days[active].checks[first][0].done'),true)
const previousDay=JSON.parse(saved).days['2027-01-04']
date='2027-01-05T08:00:00'
run("rollover();listForm(first);$('listName').value='New name'"+submit)
assert.match(run('$(first).innerHTML'),/Ended/)
assert.equal(run('db.days[active].checks[second].length'),1)
run("listForm(first);$('remove').onclick()")
assert.equal(run('db.lists[first]'),undefined)
assert.equal(run('db.days[active].checks[first]'),undefined)
assert.deepEqual(JSON.parse(saved).days['2027-01-04'],previousDay)
run=launch()
assert.match(run("pastChecks(db.days['2027-01-04'])"),/Work &lt;bag&gt; · 1 of 1.*✓ Keys/)
assert.equal(run('Object.values(db.customLists).join()'),'Gym')
console.log('Passed custom checklist creation, duplicate protection, schedules, independent ticks, restart, rename, deletion and history.')

date='2027-01-06T09:00:00'
run("rollover();const gym=Object.keys(db.customLists)[0];editCheck(gym,0);$('work').onclick();$('limit').value=3"+submit)
run("changeCheck(gym,0,true);changeCheck('am',0,true);archiveList(gym);archiveList('am');archiveList('pm')")
assert.equal(run("$('am').hidden"),true)
assert.equal(run("$('archiveTitle').textContent"),'Archived checklists (3)')
assert.match(run('pastChecks(db.days[active])'),/Gym · 1 of 1.*✓ Keys/)
run=launch()
run("const gym=Object.keys(db.customLists)[0];restoreList('am');restoreList(gym)")
assert.equal(run("db.days[active].checks.am[0].done"),true)
assert.equal(run("db.days[active].checks[gym][0].done"),true)
assert.equal(run("$(gym).open"),true)
run('archiveList(gym)')
const archivedDay=JSON.parse(saved).days['2027-01-06']
date='2027-01-07T10:00:00'
run('rollover()')
assert.doesNotMatch(run('pastChecks(db.days[active])'),/Gym|End of day/)
assert.equal(run('db.days[active].checks[gym]'),undefined)
date='2027-01-11T10:00:00'
run("rollover();restoreList(gym);restoreList('pm')")
assert.equal(run('db.days[active].checks[gym][0].done'),false)
assert.equal(run('db.lists[gym][0].paused'),2)
assert.match(run("schedule(db.lists[gym][0],active).label"),/2 of 3/)
assert.equal(run("$('archiveBox').hidden"),true)
assert.deepEqual(JSON.parse(saved).days['2027-01-06'],archivedDay)
run("archiveList(gym)")
date='2027-01-16T10:00:00'
run("rollover();restoreList(gym)")
assert.equal(run('db.days[active].checks[gym].length'),0)
date='2027-01-18T10:00:00'
run('rollover()')
assert.match(run("schedule(db.lists[gym][0],active).label"),/3 of 3/)
date='2027-01-19T10:00:00'
run("rollover();archiveList(gym);restoreList(gym)")
assert.equal(run("schedule(db.lists[gym][0],active).ended"),true)
run("editCheck(gym,0)"+submit)
assert.match(run("schedule(db.lists[gym][0],active).label"),/1 of 3/)
console.log('Passed archive and restore, restart, built-in and custom lists, same-day ticks, history, repeated pauses and weekday limits.')
