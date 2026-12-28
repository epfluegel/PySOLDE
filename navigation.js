// Old bookmarks used fragments on the homepage. Keep the original fragment
// for calculator subviews and worked-example permalinks.
const routes = {
  home:"index.html", symbolic:"pseudolinear.html", decision:"decision.html",
  downloads:"download.html", download:"download.html",
  moser:"pseudolinear.html", examples:"pseudolinear.html"
};
const standalone = document.querySelectorAll("main").length > 1;
const restored = new Set();
const zoomViews = new Map();
for(const page of document.querySelectorAll("main:not(#home)")){
  zoomViews.set(page.id, initialiseZoom(page));
  if(initialiseCards(page)) restored.add(page.id);
}

function showPage(restorePanels=false){
  const [route, id] = location.hash.slice(1).split("/");
  const current = standalone ? (["moser","examples","symbolic"].includes(route) ? "symbolic" :
    route === "decision" ? "decision" : ["download","downloads"].includes(route) ? "downloads" : "home")
    : document.querySelector("main").id;
  if(standalone){
    for(const main of document.querySelectorAll("main")){
      main.hidden = main.id !== current;
      const link = byId(main.id + "Link");
      if(main.hidden) link.removeAttribute("aria-current");
      else link.setAttribute("aria-current","page");
    }
    document.title = current === "home" ? "PySOLDE" : "PySOLDE · " + byId(current+"Link").textContent;
  }else if(Object.hasOwn(routes,route) && routes[route] !== routes[current]){
    location.replace(routes[route] + location.hash);
    return;
  }
  for(const [pageId, zoom] of zoomViews){
    if(pageId !== current) zoom("");
  }
  if(route === "symbolic" && id === "references"){
    const entry = byId(location.hash.slice(1));
    if(entry?.matches("#references li")){
      zoomViews.get(current)("#symbolic/zoom/references");
      entry.focus({preventScroll:true});
      entry.scrollIntoView({block:"nearest"});
      return;
    }
  }
  if(zoomViews.get(current)?.(location.hash)) return;
  if(route === "decision" && id === "epsilon"){
    byId("mc2").open=true;
    byId("epsilonMethod").open=true;
    byId("epsilonMethod").scrollIntoView({block:"start"});
    if(location.hash==="#decision/epsilon/compare") byId("epsCompare").click();
    return;
  }
  if(restorePanels === true && restored.has(current)) return;
  if(!route) return;
  if((route === "symbolic" || route === "decision") && id){
    const step = byId(route === "decision" && id === "decisionGuide" ? "simplex" : id);
    if(step?.matches("details.card") && step.parentElement === byId(route)){
      step.open = true;
      if(id === "simplex") byId("lpMethodPanel").open = true;
      step.querySelector("summary").focus({preventScroll:true});
      step.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"});
      return;
    }
  }
  window.scrollTo(0,0);
  if(route === "examples"){
    byId("examples").open = true;
    const card = id && byId("card-"+id);
    if(card) card.parentElement.open = true;
    (card || byId("examples")).scrollIntoView();
  }else if(route === "moser"){
    byId("definition").open = byId("reduction").open = true;
    byId("definition").scrollIntoView();
  }
}
// A repeated link to a collapsed example does not trigger hashchange.
document.addEventListener("click", event => {
  const link = event.target.closest("a");
  if(!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  if(link.href === location.href){
    event.preventDefault();
    showPage();
  }
});
window.addEventListener("hashchange", showPage);

showPage(performance.getEntriesByType("navigation")[0]?.type === "reload");
