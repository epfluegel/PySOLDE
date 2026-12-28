function initialiseCards(page){
  const panels = Array.from(page.querySelectorAll("details[id]"));
  const key = "pysolde.panels.v1." + page.id;
  let restored = false;
  try{
    const saved = JSON.parse(localStorage.getItem(key));
    for(const panel of panels){
      if(typeof saved?.[panel.id] === "boolean"){
        panel.open = saved[panel.id];
        restored = true;
      }
    }
  }catch{ /* Keep the HTML defaults if storage is unavailable. */ }
  const observer = new MutationObserver(() => {
    try{
      localStorage.setItem(key, JSON.stringify(Object.fromEntries(
        panels.map(panel => [panel.id, panel.dataset.outlineOpen === undefined ? panel.open : panel.dataset.outlineOpen === "true"]))));
    }catch{ /* Navigation still works without persistent storage. */ }
  });
  for(const panel of panels) observer.observe(panel, {attributeFilter:["open"]});
  const toggleCards = page.querySelector(".toggleCards");
  if(!toggleCards) return restored;
  const cards = Array.from(page.querySelectorAll(":scope > details.card"));
  function syncCards(){
    const expanded = cards.every(card => card.open);
    toggleCards.setAttribute("aria-expanded", String(expanded));
    toggleCards.title = expanded ? "Collapse all cards" : "Expand all cards";
    toggleCards.setAttribute("aria-label", toggleCards.title);
  }
  toggleCards.onclick = () => {
    const expand = !cards.every(card => card.open);
    for(const card of cards) card.open = expand;
    syncCards();
  };
  for(const card of cards) card.addEventListener("toggle", syncCards);
  syncCards();
  return restored;
}

// Only direct children of the page are zoom targets. Keep their live DOM and
// remember the disclosure state separately from the temporary focused view.
function initialiseZoom(page){
  const heading = page.querySelector("h1");
  const parentTitle = heading.textContent;
  const route = page.id === "downloads" ? "download" : page.id;
  const crumb = document.createElement("nav");
  crumb.className = "breadcrumb";
  crumb.setAttribute("aria-label", "Breadcrumb");
  crumb.hidden = true;
  const up = document.createElement("a");
  up.href = "#" + route;
  up.textContent = "↑ " + parentTitle;
  crumb.append(up);
  page.prepend(crumb);

  const targets = new Map();
  for(const card of page.querySelectorAll(":scope > details.card")){
    const title = card.querySelector(":scope > summary .card-title");
    const link = document.createElement("a");
    link.className = "zoomLink";
    link.textContent = title.textContent;
    link.title = "Open " + link.textContent + " as a page";
    // Preserve the original Linear Programming bookmark.
    link.href = card.id === "simplex" ? "#decision/linear-programming" : "#"+route+"/zoom/"+card.id;
    title.replaceChildren(link);
    targets.set(link.hash, {card, link});
  }

  let active;
  return hash => {
    const next = targets.get(hash);
    if(active === next) return Boolean(next);
    const previous = active;
    if(previous){
      previous.card.open = previous.card.dataset.outlineOpen === "true";
      delete previous.card.dataset.outlineOpen;
      previous.card.classList.remove("focusedCard");
    }
    active = next;
    page.classList.toggle("zoomed", Boolean(next));
    crumb.hidden = !next;
    if(next){
      next.card.dataset.outlineOpen = String(next.card.open);
      next.card.open = true;
      next.card.classList.add("focusedCard");
      heading.textContent = next.link.textContent;
      heading.tabIndex = -1;
      heading.focus({preventScroll:true});
    }else{
      heading.textContent = parentTitle;
      heading.removeAttribute("tabindex");
      if(!page.hidden) previous.link.focus({preventScroll:true});
    }
    if(!page.hidden){
      document.title = "PySOLDE · " + (next ? heading.textContent : byId(page.id+"Link").textContent);
      window.scrollTo(0,0);
    }
    return Boolean(next);
  };
}
