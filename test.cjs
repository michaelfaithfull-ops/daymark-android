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
