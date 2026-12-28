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

// Zoom in place so calculator inputs, worker sessions and results stay live.
function initialiseZoom(page){
  const heading = page.querySelector("h1");
  const parentTitle = heading.textContent;
  const route = page.id === "downloads" ? "download" : page.id;
  const crumb = document.createElement("nav");
  crumb.className = "breadcrumb";
  crumb.setAttribute("aria-label", "Breadcrumb");
  crumb.hidden = true;
  page.prepend(crumb);

  const targets = new Map();
  function register(card, title, hash, parent){
    const link = document.createElement("a");
    link.className = "zoomLink";
    link.textContent = title.textContent;
    link.title = "Open " + link.textContent + " as a page";
    link.href = hash;
    title.replaceChildren(link);
    const target = {card, link, parent};
    targets.set(hash, target);
    return target;
  }
  for(const card of page.querySelectorAll(":scope > details.card")){
    // Preserve the original Linear Programming bookmark.
    const hash = card.id === "simplex" ? "#decision/linear-programming" : "#"+route+"/zoom/"+card.id;
    const parent = register(card, card.querySelector(":scope > summary .card-title"), hash);
    for(const child of card.querySelectorAll(":scope > .content > details.sample, :scope > .content > #catalogue > details.familyGroup")){
      register(child, child.querySelector(":scope > summary > :is(h2,.familyTitle)"), hash+"/"+child.id, parent);
    }
  }

  function breadcrumb(hash, text){
    const link = document.createElement("a");
    link.href = hash;
    link.textContent = text;
    crumb.append(link);
  }
  function path(target){
    return !target ? [] : target.parent ? [target.parent,target] : [target];
  }
  let active;
  return hash => {
    const next = targets.get(hash);
    if(active === next) return Boolean(next);
    const before = path(active), after = path(next);
    // Only restore disclosure states for levels we are actually leaving.
    for(const {card} of before.filter(item=>!after.includes(item)).reverse()){
      card.open = card.dataset.outlineOpen === "true";
      delete card.dataset.outlineOpen;
      card.classList.remove("focusedCard");
    }
    for(const {card} of after.filter(item=>!before.includes(item))){
      card.dataset.outlineOpen = String(card.open);
      card.open = true;
      card.classList.add("focusedCard");
    }
    active = next;
    page.classList.toggle("zoomed", Boolean(next));
    crumb.hidden = !next;
    crumb.replaceChildren();
    if(next){
      breadcrumb("#"+route, (next.parent ? "" : "↑ ")+parentTitle);
      if(next.parent){
        crumb.append(" › ");
        breadcrumb(next.parent.link.hash, "↑ "+next.parent.link.textContent);
      }
      heading.textContent = next.link.textContent;
      heading.tabIndex = -1;
      heading.focus({preventScroll:true});
    }else{
      heading.textContent = parentTitle;
      heading.removeAttribute("tabindex");
      if(!page.hidden) before[0].link.focus({preventScroll:true});
    }
    if(!page.hidden){
      document.title = "PySOLDE · " + (next ? heading.textContent : byId(page.id+"Link").textContent);
      window.scrollTo(0,0);
    }
    return Boolean(next);
  };
}
