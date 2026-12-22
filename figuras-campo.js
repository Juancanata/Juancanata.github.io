/* ---------- Herramientas de dibujo comunes de los manuales de campo ---------- */
(function(){
const AG='#2F7DC2',NA='#ED6631',GR='#8C8C8C',VE='#3E8E5A',AR='#C9A227',RO='#C0392B',BE='#5E6A71';
const S=(w,h,b)=>'<svg viewBox="0 0 '+w+' '+h+'" width="100%" style="display:block;margin:6px 0;color:var(--fg)" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round" font-family="Roboto,Arial,sans-serif" font-size="9.5">'+
 '<defs><marker id="fcA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="currentColor" stroke="none"/></marker>'+
 '<marker id="fcW" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="'+AG+'" stroke="none"/></marker>'+
 '<marker id="fcN" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="'+NA+'" stroke="none"/></marker>'+
 '<pattern id="fcT" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="'+GR+'" stroke-width="0.8"/></pattern>'+
 '<pattern id="fcG" width="7" height="7" patternUnits="userSpaceOnUse"><g stroke="none"><circle cx="2" cy="2" r="1.6" fill="'+AR+'"/><circle cx="5.5" cy="5.3" r="1.6" fill="'+AR+'"/></g></pattern>'+
 '<pattern id="fcB" width="6" height="6" patternUnits="userSpaceOnUse"><g stroke="none"><rect width="6" height="6" fill="'+BE+'" fill-opacity=".55"/><circle cx="3" cy="3" r="1.5" fill="'+BE+'"/></g></pattern>'+
 '<pattern id="fcC" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="'+GR+'" fill-opacity=".3" stroke="none"/><path d="M0 6L6 0" stroke="'+GR+'" stroke-width=".7"/></pattern></defs>'+b+'</svg>';
const T=(x,y,t,a,o)=>'<text x="'+x+'" y="'+y+'" fill="'+((o&&o.c)||'currentColor')+'" stroke="none"'+(a?' text-anchor="'+a+'"':'')+(o&&o.s?' font-size="'+o.s+'"':'')+(o&&o.b?' font-weight="700"':'')+(o&&o.r?' transform="rotate('+o.r+' '+x+' '+y+')"':'')+'>'+t+'</text>';
const L=(x1,y1,x2,y2,o)=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'"'+(o||'')+'/>';
const R=(x,y,w,h,o)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"'+(o||'')+'/>';
const D=(d,o)=>'<path d="'+d+'"'+(o||'')+'/>';
const C=(x,y,r,o)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'"'+(o||'')+'/>';
const ARW=' marker-end="url(#fcA)" stroke-width="1"',WAR=' stroke="'+AG+'" stroke-width="1.6" marker-end="url(#fcW)"',NAR=' stroke="'+NA+'" stroke-width="1.8" marker-end="url(#fcN)"',DSH=' stroke-dasharray="4 3"';
const FILL=(c,o)=>' fill="'+c+'"'+(o?' fill-opacity="'+o+'"':'')+' stroke="none"';
const COTA=(x1,y1,x2,y2,t,tx,ty,a)=>L(x1,y1,x2,y2,' marker-start="url(#fcA)" marker-end="url(#fcA)" stroke-width="1"')+T(tx,ty,t,a,{b:1});
const SUELO=(x,y,w,h)=>R(x,y,w,h,' fill="url(#fcT)" stroke="none"')+L(x,y,x+w,y,' stroke-width="1.6"');
const PARED=(x,y1,y2)=>{let d='M'+x+' '+y1,k=0;for(let y=y1;y<y2;y+=6,k++)d+=' q'+(k%2?2.5:-2.5)+' 3 0 6';return D(d,' stroke="'+GR+'"');};
const HUECO=(xi,xd,y1,y2)=>R(xi,y1,xd-xi,y2-y1,' fill="var(--card,#fff)" stroke="none"')+PARED(xi,y1,y2)+PARED(xd,y1,y2)+L(xi,y2,xd,y2,' stroke="'+GR+'"');
const AGUA=(x,y,w,h)=>R(x,y,w,h,FILL(AG,.28));
const NIVEL=(x1,x2,y)=>L(x1,y,x2,y,' stroke="'+AG+'"'+DSH)+D('M'+(x2-8)+' '+(y-7)+' l8 0 l-4 6z',FILL(AG));
const GRAVA=(x,y,w,h)=>R(x,y,w,h,' fill="url(#fcG)" stroke="none"');
const BENT=(x,y,w,h)=>R(x,y,w,h,' fill="url(#fcB)" stroke="none"');
const GROUT=(x,y,w,h)=>R(x,y,w,h,' fill="url(#fcC)" stroke="none"');
const TUBO=(x,y,w,h,e)=>R(x,y,e||3,h,FILL('currentColor'))+R(x+w-(e||3),y,e||3,h,FILL('currentColor'));
// rótulo con flecha: texto en (tx,ty), punta en (px,py); lado 'i' = texto a la izquierda
const ROT=(tx,ty,px,py,t,t2,lado)=>{const i=lado==='i';return L(i?tx+3:tx-3,ty-3,px,py,ARW)+T(tx,ty,t,i?'end':null)+(t2?T(tx,ty+10.5,t2,i?'end':null,{s:8.5,c:GR}):'');};
const TAB=(x,y,cw,rh,rows,o)=>{let s='';rows.forEach((r,i)=>{let cx=x;r.forEach((c,j)=>{s+=R(cx,y+i*rh,cw[j],rh,' stroke="'+GR+'" stroke-width=".8"'+(i===0?' fill="'+GR+'" fill-opacity=".18"':''))+T(cx+4,y+i*rh+rh/2+3.2,c,null,{s:(o&&o.s)||8.5,b:i===0});cx+=cw[j];});});return s;};
window.FC={AG,NA,GR,VE,AR,RO,BE,S,T,L,R,D,C,ARW,WAR,NAR,DSH,FILL,COTA,SUELO,PARED,HUECO,AGUA,NIVEL,GRAVA,BENT,GROUT,TUBO,ROT,TAB};
})();
