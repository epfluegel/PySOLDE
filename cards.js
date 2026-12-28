function showCardGroup(button, visible){
  for(const id of button.getAttribute("aria-controls").split(" ")){
    document.getElementById(id).hidden = !visible;
  }
  button.setAttribute("aria-expanded", String(visible));
  const heading = button.closest(".systemTitle").querySelector("h1").textContent;
  button.title = (visible ? "Collapse " : "Expand ") + heading;
  button.setAttribute("aria-label", button.title);
}

function initialiseCards(toggleCards){
  const page = toggleCards.closest("main");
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
  if(page.id === "symbolic" || page.id === "decision"){
    // Hide the group without changing any individual panel's open state.
    showCardGroup(toggleCards, true);
    toggleCards.onclick = () => showCardGroup(toggleCards, toggleCards.getAttribute("aria-expanded") !== "true");
    return restored;
  }
  const cards = Array.from(toggleCards.closest("main").querySelectorAll(":scope > details.card"));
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
