const base = typeof localRuntime !== "undefined" && /^https?:/.test(self.location.origin)
  ? self.location.origin + "/pyodide/"
  : "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/";
let py, ready;
async function start(send) {
  importScripts(base + "pyodide.js");
  py = await loadPyodide({indexURL: base});
  send({status: "Loading SymPy…"});
  await py.loadPackage("sympy");
  const response = await fetch("library.zip");
  if (!response.ok) throw Error("Cannot load the local Pysolde archive");
  py.unpackArchive(await response.arrayBuffer(), "zip");
  py.runPython("from browser_moser import calculate\nfrom browser_simplex import solve, Interactive\nfrom browser_epsilon import solve_epsilon");
}

onmessage = async ({data}) => {
  const epsilon = data.operation === "epsilon";
  const simplex = data.operation === "simplex";
  const send = payload => postMessage({...payload, operation:epsilon ? "epsilon" : simplex ? "simplex" : "moser"});
  try {
    if (!ready) send({status: "Loading Python…"});
    ready ??= start(send);
    await ready;
  } catch (error) {
    ready = null;
    send({error: "Could not load Python or the library. " + error});
    return;
  }
  try {
    send({status: (simplex || epsilon) ? "Solving linear programme…" : "Computing reduction…"});
    const begin = performance.now();
    if(!data.undo) py.globals.set("entries_json", JSON.stringify(epsilon ? data.problem : simplex ? data.pivot ?? data.problem : data));
    let command = epsilon ? "solve_epsilon(entries_json)" : simplex ? "solve(entries_json)" : "calculate(entries_json)";
    if(simplex && data.interactive){
      command = data.undo ? "session.undo()" : data.pivot ? "session.current(entries_json)" :
        "session = Interactive(entries_json)\nsession.current()";
    }else if(simplex && data.details){
      py.globals.set("emit_tableau", text=>send(JSON.parse(text)));
      command = "solve(entries_json, emit_tableau)";
    }
    const result = JSON.parse(py.runPython(command));
    send({result, ms: Math.round(performance.now() - begin)});
  } catch (error) {
    send({error: String(error).trim().split("\n").pop()});
  }
};
