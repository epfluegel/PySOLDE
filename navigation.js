// Old bookmarks used fragments on the homepage. Keep the original fragment
// for calculator subviews and worked-example permalinks.
const routes = {
  home:"index.html", symbolic:"pseudolinear.html", decision:"decision.html",
  downloads:"download.html", download:"download.html",
  moser:"pseudolinear.html", examples:"pseudolinear.html"
};
const standalone = document.querySelectorAll("main").length > 1;
const restored = new Set();
for(const toggle of document.querySelectorAll(".toggleCards")){
  if(initialiseCards(toggle)) restored.add(toggle.closest("main").id);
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
  if(restorePanels === true && restored.has(current)) return;
  if(!route) return;
  if((current === "symbolic" || current === "decision") && (id || route !== current)){
    showCardGroup(byId(current).querySelector(".toggleCards"), true);
  }
  if((route === "symbolic" || route === "decision") && id){
    const step = byId(route === "decision" && id === "decisionGuide" ? "simplex" : id);
    if(step?.matches("details.card") && step.parentElement === byId(route)){
      step.open = true;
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
