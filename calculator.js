const worker = new Worker("worker.js");
const mimeTypes = {json:"application/json",tex:"application/x-tex",mml:"application/mathml+xml"};
function add(parent, tag, text=""){
  const node = document.createElement(tag);
  node.textContent = text;
  parent.append(node);
  return node;
}
function downloadText(text, mime, filename){
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text],{type:mime}));
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
