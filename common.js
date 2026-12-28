const byId = id => document.getElementById(id);
function math(target, tex, fallback, displayMode=false){
  try{
    window.katex.render(tex, target, {displayMode, trust:false, throwOnError:true});
  }catch{
    target.textContent = fallback;
  }
}
for(const node of document.querySelectorAll("#guide [data-tex], #moserIntro [data-tex], #decision [data-tex], #finite [data-tex]")){
  math(node, node.dataset.tex, node.textContent, node.classList.contains("theory"));
}
