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
        panels.map(panel => [panel.id, panel.open]))));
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
