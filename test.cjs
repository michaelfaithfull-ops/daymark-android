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
    return nodes[id]??={style:{},classList:{toggle(){}},showModal(){},close(){},focus(){}}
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
