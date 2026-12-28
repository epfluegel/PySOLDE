// Restricted arithmetic grammar for display only. The Python adapter validates calculations.
function expressionTex(source){
  // Keep the sign of an exact rational outside the fraction bar.
  const rational=source.trim().replaceAll("−","-").match(/^([+-]?)(\d+)\s*\/\s*([+-]?)(\d+)$/);
  if(rational){
    const [,a,num,b,den]=rational;
    const sign=(a==="-") !== (b==="-") ? "-" : "";
    return "\\displaystyle "+sign+"\\frac{"+num+"}{"+den+"}";
  }
  // Match browser_moser.py. A single letter before parentheses is a factor.
  if(/[a-z]{2,}\s*\(/.test(source)) throw Error("Use * before the bracketed factor");
  const explicit = source.replace(/([0-9a-z)])\s*(?=[a-z(])/g, "$1*");
  const tokens = explicit.replaceAll("−","-").match(/\*\*|\d+|[^\s]/g) || [];
  if(tokens.length > 256) throw Error("Expression too long for preview");
  let i = 0;
  function read(min = 0){
    const head = tokens[i++];
    let tex, inner;
    if(head === "("){
      inner = read().tex;
      tex = "\\left(" + inner + "\\right)";
      if(tokens[i++] !== ")") throw Error("Missing closing bracket");
    }else if(head === "+" || head === "-"){
      tex = head + read(3).tex;
    }else if(head && /^([a-z]|\d+)$/.test(head)){
      tex = head;
    }else throw Error("Enter a number, letter or bracketed expression");
    while(i < tokens.length){
      const op = tokens[i];
      const rank = {"+":1,"-":1,"*":2,"/":2,"^":4,"**":4}[op];
      if(!rank || rank < min) break;
      i++;
      const right = read(rank === 4 ? rank : rank+1);
      const rhs = op === "/" ? right.inner ?? right.tex : right.tex;
      if(op === "/") tex = "\\frac{" + (inner ?? tex) + "}{" + rhs + "}";
      else if(rank === 4) tex = "{" + tex + "}^{" + rhs + "}";
      else if(op === "*"){
        // Keep products such as 2*3 and x*-y distinct from 23 and x-y.
        tex += /^[+\-\d]/.test(rhs) || /^\{\d/.test(rhs)
          ? "\\left(" + rhs + "\\right)" : rhs;
      }else tex += op + rhs;
      inner = undefined;
    }
    return {tex,inner};
  }
  const result = read();
  if(i !== tokens.length) throw Error("Check brackets and use * for products");
  return "\\displaystyle " + result.tex;
}

function paint(field){
  const view = field.nextElementSibling;
  view.title = field.value;
  try{
    math(view, expressionTex(field.value), field.value);
  }catch{
    view.textContent = field.value;
  }
}
function wrapCell(field){
  const wrapper = document.createElement("span");
  wrapper.className = "entry";
  const view = document.createElement("span");
  view.setAttribute("aria-hidden","true");
  wrapper.append(field,view);
  paint(field);
  field.onblur = () => paint(field);
  field.onfocus = () => {
    if(field.readOnly) return;
    if(field.value === "0") field.select();
  };
  return wrapper;
}
