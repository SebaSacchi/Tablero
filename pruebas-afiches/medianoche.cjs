const fs = require("fs"), assert = require("node:assert/strict"), vm = require("vm");
const app = fs.readFileSync("app.js", "utf8");
new vm.Script(app);
const section = (a,b) => app.slice(app.indexOf(a),app.indexOf(b,app.indexOf(a)));
let now = Date.parse("2026-12-19T02:59:59Z"), timer, delay;
class Clock extends Date {
  constructor(...args) { super(...(args.length ? args : [now])); }
  static now() {return now;}
}
const panel = {innerHTML:"",dataset:{}};
const ctx = vm.createContext({Date:Clock, document:{querySelector:()=>panel},
  clearTimeout(){}, setTimeout(fn, ms){timer=fn;delay=ms;},
  limpiarLatInterval(){}, iniciarLatRotacion(){}, cargarLatVideoBases(){}, cargarMediaVersiones(){},
  resolverArchivosLat:files=>files.map(src=>({src,tipo:"imagen"}))});
vm.runInContext(fs.readFileSync("afiches-diarios.js","utf8")+
  section("const LAT_FILES =", "let latImagesCargadas =")+
  section("let latImagesCargadas =", "let mediaVersionesPendiente")+
  section("function reiniciarLateral()", "function crearElementoLat("),ctx);
const run = s=>vm.runInContext(s,ctx);
const diarios = (fecha, manual) => Array.from(run(
  `archivosAfiches("${fecha}", {
    "diario_los_tres.jpg":"${fecha}_nuevo",
    "diario_manual_los_tres.jpg":"18-12-2026_${manual}",
    "diario_mandrakazo.jpg":"${fecha}_otro"
  })`));
assert.deepEqual(diarios("18-12-2026","123"),["diario_manual_los_tres.jpg","diario_mandrakazo.jpg"]);
assert.deepEqual(diarios("18-12-2026","oculto"),["diario_mandrakazo.jpg"]);
assert.deepEqual(diarios("19-12-2026","oculto"),["diario_los_tres.jpg","diario_mandrakazo.jpg"]);
(async()=>{
  run('mediaVersiones={"diario_efemerides_1.jpg":"18-12-2026_a","diario_numerazo.jpg":"19-12-2026_b","diario_favoritos.jpg":"18-12-2026_f","diario_los_tres.jpg":"18-12-2026_l"}');
  const antes = await run("cargarLatImages()");
  assert.equal(antes.length,23);
  assert(antes.some(x=>x.src==="lat_vi_10.jpg"));
  assert(!antes.some(x=>x.src.includes("numerazo")));
  assert.equal(delay,1000);
  now+=1000;
  timer();
  assert.equal(panel.innerHTML,"");
  await new Promise(setImmediate);
  const despues = run("latImagesCargadas");
  assert.equal(despues.length,21);
  assert(despues.some(x=>x.src==="lat_sa_10.jpg"));
  assert.deepEqual([...despues].filter(x=>x.src.startsWith("diario")).map(x=>x.src),["diario_numerazo.jpg"]);
  assert(panel.innerHTML.includes("diario_numerazo.jpg"));
  console.log("OK 23:59:59 -> 00:00:00 Argentina, 10 manuales + 10 genericos");
})().catch(e=>{console.error(e);process.exitCode=1});
