'use strict';
// Read-only browser expression. No clicks, form submissions, messages or DOM mutations.
function collectExperience() {
  const visible=el=>{const r=el.getBoundingClientRect(),s=getComputedStyle(el);return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'&&Number(s.opacity)!==0;};
  const all=sel=>Array.from(document.querySelectorAll(sel)).filter(visible);
  const box=el=>{const r=el.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height};};
  const lineCount=el=>{
    const range=document.createRange();range.selectNodeContents(el);
    const tops=Array.from(range.getClientRects()).filter(r=>r.width>1&&r.height>1).map(r=>r.top).sort((a,b)=>a-b);
    return tops.filter((t,i)=>!i||t-tops[i-1]>2).length;
  };
  const nav=all('header a.f-menu__link--main, .f-header a.f-menu__link--main');
  const links=all('a[href]').map(el=>({text:el.textContent.trim(),href:el.getAttribute('href'),target:el.target,rel:el.rel,box:box(el)}));
  const typography=all('p,h1,h2,h3,li,button,label').map(el=>{const s=getComputedStyle(el);return {tag:el.tagName,text:el.textContent.trim().slice(0,100),size:parseFloat(s.fontSize),lineHeight:s.lineHeight,letterSpacing:s.letterSpacing,decoration:s.textDecorationLine,linked:!!el.closest('a'),box:box(el)};});
  const menu=nav.map(el=>({label:el.textContent.trim(),lines:lineCount(el),box:box(el)}));
  const panels=all('.f-sub-menu,.f-mega-menu,[role="menu"]').map(el=>({box:box(el),scrollHeight:el.scrollHeight,clientHeight:el.clientHeight,overflowY:getComputedStyle(el).overflowY}));
  return {width:document.documentElement.clientWidth||innerWidth,height:innerHeight,visualWidth:innerWidth,scrollWidth:Math.max(document.documentElement.scrollWidth,document.body.scrollWidth),
    lang:document.documentElement.lang,menu,panels,links,typography,
    brokenImages:all('img').filter(i=>!i.complete||!i.naturalWidth).map(i=>i.currentSrc||i.src),
    unnamedControls:all('button,[role="button"],input:not([type="hidden"]),select,textarea').filter(el=>!el.getAttribute('aria-label')&&!el.getAttribute('aria-labelledby')&&!(el.labels?.length)&&!(el.textContent||'').trim()&&!el.getAttribute('title')).map(el=>el.outerHTML.slice(0,160)),
    plainContacts:all('p,span,li').filter(el=>!el.children.length&&!el.closest('a')&&(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(el.textContent.trim())||/^\+[\d\s().-]{7,}$/.test(el.textContent.trim()))).map(el=>el.textContent.trim())
  };
}
function buildExperienceExpr(){return '('+collectExperience.toString()+')()';}
function evaluateExperience(data){
  const problems=[],warnings=[];
  if(!data||!Number.isFinite(data.width))return {problems:['Experience DOM capture missing'],warnings};
  if(data.scrollWidth>data.width+2)problems.push('Horizontal page overflow: '+data.scrollWidth+' > '+data.width);
  const rows=[];
  for(const m of data.menu||[]){
    if(m.lines>1)problems.push('Top menu text wraps: '+m.label);
    if(m.box.left< -1||m.box.right>data.width+1)problems.push('Top menu clipped: '+m.label);
    if(!rows.some(y=>Math.abs(y-m.box.top)<=2))rows.push(m.box.top);
  }
  if(rows.length>1)problems.push('Top menu wraps across rows');
  for(const p of data.panels||[])if(p.box.left< -1||p.box.right>data.width+1||(p.box.bottom>data.height+1&&!['auto','scroll'].includes(p.overflowY)))problems.push('Visible submenu exceeds viewport without usable scrolling');
  for(const l of data.links||[]){
    const href=String(l.href||'').trim();
    if(/^tel:/i.test(href)&&!/^tel:\+?[\d(). -]{5,}(?:;ext=\d+)?$/i.test(href))problems.push('Invalid telephone action: '+href);
    if(/^mailto:/i.test(href)&&!/^mailto:[^@\s?]+@[^@\s?]+\.[^@\s?]+(?:\?.*)?$/i.test(href))problems.push('Invalid email action: '+href);
    try{
      const u=new URL(href,'https://relative.invalid');
      if(/(^|\.)whatsapp\.com$|^wa\.me$/i.test(u.hostname)){
        if(u.protocol!=='https:'||l.target!=='_blank'||!/(^|\s)noopener(\s|$)/.test(l.rel||''))problems.push('WhatsApp must use HTTPS and a safe new tab');
        const number=u.hostname==='wa.me'?u.pathname.slice(1):u.searchParams.get('phone');
        if(number&&!/^\d{7,15}$/.test(number))problems.push('WhatsApp number must be international digits');
      }
    }catch(_){warnings.push('Review malformed link: '+href);}
  }
  for(const src of data.brokenImages||[])problems.push('Image not loaded after readiness/scroll: '+src);
  for(const value of data.plainContacts||[])problems.push('Visible contact lacks tel/mailto link: '+value);
  for(const t of data.typography||[]){
    if(t.text&&t.size<12)warnings.push('Review small text: '+t.text);
    if(t.text&&!t.linked&&String(t.decoration).includes('underline'))warnings.push('Review non-link underline: '+t.text);
    if(parseFloat(t.letterSpacing)>t.size*0.2)warnings.push('Review excessive letter spacing: '+t.text);
  }
  if(data.unnamedControls?.length)warnings.push('Review accessible names for '+data.unnamedControls.length+' controls');
  return {problems,warnings};
}
module.exports={buildExperienceExpr,evaluateExperience};
