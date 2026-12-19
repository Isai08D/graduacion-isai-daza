'use strict';
const c=window.GRADUACION, $=id=>document.getElementById(id);
const q=new URLSearchParams(location.search), invitado=(q.get('invitado')||'').trim(), dedicatoria=(q.get('dedicatoria')||'').trim()||c.dedicatoria;
const fecha=c.fechaHora?new Date(c.fechaHora):null, fechaValida=fecha&&!Number.isNaN(fecha.getTime());
const fmt=(d,o)=>new Intl.DateTimeFormat('es-PE',{timeZone:'America/Lima',...o}).format(d);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

const datos={nombre:c.nombre,iniciales:c.iniciales,carrera:c.carrera,universidad:c.universidad,anio:c.anio||(fechaValida?fmt(fecha,{year:'numeric'}):'—'),lugar:c.lugar,direccion:c.direccion};
for(const [k,v] of Object.entries(datos)) document.querySelectorAll(`[data-${k}]`).forEach(el=>el.textContent=v||'');
document.title=`${c.nombre} | Mi graduación`;
$('destinatario-sobre').textContent=invitado?`Para: ${invitado}`:'Para ti, con cariño';
$('destinatario').textContent=invitado||'Querida familia y amigos';
$('dedicatoria-texto').textContent=dedicatoria;

function urlWeb(value){try{const u=new URL(value);return ['https:','http:'].includes(u.protocol)?u.href:''}catch{return ''}}

// La fotografía se posiciona por encima del marcador y este desaparece al cargar.
const retrato=$('foto'), marcador=document.querySelector('.foto-placeholder');
function verificarRetrato(){const lista=!!c.foto&&retrato.complete&&retrato.naturalWidth>0;retrato.hidden=!lista;marcador.hidden=lista;}
retrato.addEventListener('load',verificarRetrato);
retrato.addEventListener('error',verificarRetrato);
if(c.foto&&retrato.getAttribute('src')!==c.foto)retrato.src=c.foto;
verificarRetrato();

const imagenesGaleria=[];
const carrusel=$('fotos');
const puntos=$('gal-puntos');
const fotosDisponibles=Array.isArray(c.galeria)?c.galeria.filter(Boolean):[];
const tarjetas=[];
for (const [i,src] of fotosDisponibles.entries()){
 const card=document.createElement('button');card.type='button';card.className='tarjeta-foto';card.setAttribute('aria-label',`Ampliar fotografía ${i+1}`);
 const img=document.createElement('img');img.alt=`Recuerdo de graduación ${i+1}`;img.loading='eager';
 card.append(img);carrusel.append(card);
 const item={src,card};imagenesGaleria.push(item);tarjetas.push(card);
 img.addEventListener('error',()=>{card.remove();const pos=imagenesGaleria.indexOf(item);if(pos>=0)imagenesGaleria.splice(pos,1);actualizarGaleria();});
 card.addEventListener('click',()=>abrirLightbox(imagenesGaleria.indexOf(item)));
 img.src=src;
}
$('galeria').hidden=!imagenesGaleria.length; $('ir-galeria').hidden=!imagenesGaleria.length;
function actualizarGaleria(){
 $('galeria').hidden=!imagenesGaleria.length; $('ir-galeria').hidden=!imagenesGaleria.length;
 const max=Math.max(0,carrusel.scrollWidth-carrusel.clientWidth);
 $('gal-prev').disabled=carrusel.scrollLeft<=2;
 $('gal-next').disabled=carrusel.scrollLeft>=max-2;
 puntos.replaceChildren();
 if(max>3){const n=imagenesGaleria.length;for(let i=0;i<n;i++){const dot=document.createElement('button');dot.type='button';dot.setAttribute('aria-label',`Posición ${i+1} de ${n}`);dot.classList.toggle('activo',i===Math.round(carrusel.scrollLeft/max*(n-1)));dot.addEventListener('click',()=>carrusel.scrollTo({left:max*i/(n-1),behavior:reduce?'auto':'smooth'}));puntos.append(dot);}}
}
function desplazarGaleria(delta){const card=carrusel.querySelector('.tarjeta-foto');if(card)carrusel.scrollBy({left:delta*(card.getBoundingClientRect().width+16),behavior:reduce?'auto':'smooth'});}
$('gal-prev').addEventListener('click',()=>desplazarGaleria(-1));$('gal-next').addEventListener('click',()=>desplazarGaleria(1));carrusel.addEventListener('scroll',actualizarGaleria,{passive:true});window.addEventListener('resize',actualizarGaleria);requestAnimationFrame(actualizarGaleria);

const mapa=urlWeb(c.enlaceMapa)||(c.direccion?`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${c.lugar} ${c.direccion}`)}`:'');
if(mapa){$('mapa').href=mapa;$('mapa').hidden=false;}

const telefono=String(c.whatsapp||'').replace(/\D/g,'');
if(/^\d{8,15}$/.test(telefono)){
  const msg=`Hola, ${c.nombre}. Soy ${invitado||'[mi nombre]'}. Confirmo mi asistencia a tu graduación. ¡Muchas felicidades!`;
  $('whatsapp').href=`https://wa.me/${telefono}?text=${encodeURIComponent(msg)}`;
  $('whatsapp').hidden=false;$('rsvp-nota').hidden=true;
}

if(fechaValida){
  $('fecha').textContent=fmt(fecha,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  $('hora').textContent=fmt(fecha,{hour:'numeric',minute:'2-digit',hour12:true})+' · Hora de Perú';
  $('calendario').disabled=false;
  const actualizar=()=>{
    let total=Math.max(0,Math.floor((fecha.getTime()-Date.now())/1000));
    const values=[Math.floor(total/86400),Math.floor(total/3600)%24,Math.floor(total/60)%60,total%60];
    ['dias','horas','minutos','segundos'].forEach((id,i)=>$(id).textContent=String(values[i]).padStart(2,'0'));
    $('estado-fecha').textContent=fecha.getTime()<=Date.now()?'La fecha de la ceremonia ha llegado.':'Cada día más cerca de este momento especial.';
  };
  actualizar();
  setInterval(actualizar,1000);
}

$('calendario').addEventListener('click',()=>{
  if(!fechaValida)return;
  const esc=s=>String(s).replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');
  const utc=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
  const dur=Number(c.duracionMinutos)>0?Number(c.duracionMinutos):0;
  const fin=new Date(fecha.getTime()+dur*60000);
  const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Invitacion de graduacion//ES','BEGIN:VEVENT',`UID:${fecha.getTime()}-graduacion@invitacion.local`,`DTSTAMP:${utc(new Date())}`,`DTSTART:${utc(fecha)}`,...(dur?[`DTEND:${utc(fin)}`]:[]),`SUMMARY:${esc('Graduación de '+c.nombre)}`,`LOCATION:${esc([c.lugar,c.direccion].filter(Boolean).join(', '))}`,'END:VEVENT','END:VCALENDAR',''].join('\r\n');
  const u=URL.createObjectURL(new Blob([ics],{type:'text/calendar;charset=utf-8'}));
  const a=document.createElement('a');a.href=u;a.download='graduacion.ics';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);
});

const audio=$('audio'), botonMusica=$('musica-btn');
if(c.musica){audio.src=c.musica;audio.volume=.55;} else botonMusica.hidden=true;
function estadoMusica(){botonMusica.setAttribute('aria-pressed',String(!audio.paused));botonMusica.setAttribute('aria-label',audio.paused?'Reproducir música':'Pausar música');botonMusica.textContent=audio.paused?'♫':'Ⅱ'}
audio.addEventListener('play',estadoMusica);
audio.addEventListener('pause',estadoMusica);
audio.addEventListener('error',()=>{estadoMusica();botonMusica.title='No se pudo cargar el archivo de música';});
function reproducir(){if(c.musica)audio.play().catch(()=>estadoMusica());}
botonMusica.addEventListener('click',()=>audio.paused?reproducir():audio.pause());

$('abrir').addEventListener('click',()=>{
  const b=$('abrir');
  b.disabled=true;
  b.classList.add('abriendo');
  reproducir();
  setTimeout(()=>{
    $('cubierta').classList.add('abierta');
    $('cubierta').setAttribute('aria-hidden','true');
    $('contenido').inert=false;
    document.body.classList.remove('cerrada');
    window.scrollTo({top:0,behavior:'instant'});
    actualizarNav();
    document.querySelector('.marca').focus({preventScroll:true});
  },reduce?0:650);
});

const elementos=[...document.querySelectorAll('.aparecer')];
if('IntersectionObserver' in window && !reduce){
  document.body.classList.add('animaciones');
  const obs=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');obs.unobserve(e.target);}}),{threshold:.12});
  elementos.forEach(e=>obs.observe(e));
}

function escenas(){return [...document.querySelectorAll('.escena')].filter(el=>!el.hidden)}
let actual=0;
function actualizarNav(){
  const s=escenas(), h=innerHeight;
  let mejor=Infinity;actual=0;
  s.forEach((e,i)=>{
    const r=e.getBoundingClientRect(),dist=Math.abs(r.top+r.height/2-h/2);
    if(dist<mejor){mejor=dist;actual=i}
  });
  $('escena-actual').textContent=`${String(actual+1).padStart(2,'0')} / ${String(s.length).padStart(2,'0')}`;
  $('anterior').disabled=actual===0;
  $('siguiente').disabled=actual===s.length-1;
  const alto=document.documentElement.scrollHeight-innerHeight;
  $('progreso').style.transform=`scaleX(${alto>0?Math.min(1,Math.max(0,scrollY/alto)):0})`;
}
function mover(delta){const s=escenas(),dest=s[actual+delta];if(dest)dest.scrollIntoView({behavior:reduce?'instant':'smooth'});}
$('anterior').addEventListener('click',()=>mover(-1));
$('siguiente').addEventListener('click',()=>mover(1));
window.addEventListener('scroll',actualizarNav,{passive:true});
window.addEventListener('resize',actualizarNav);
document.querySelectorAll('.galeria').forEach(e=>e.addEventListener('load',actualizarNav,true));
actualizarNav();

// Lightbox de galería
const lightbox=$('lightbox'), lightboxImg=$('lightbox-img');
let indiceGaleria=0, focoGaleria=null;
function renderLightbox(){ if(!imagenesGaleria.length) return; lightboxImg.src=imagenesGaleria[indiceGaleria].src; $('lightbox-contador').textContent=`${indiceGaleria+1} / ${imagenesGaleria.length}`; }
function abrirLightbox(indice){
  if(indice<0)return;
  focoGaleria=document.activeElement;
  indiceGaleria=indice;
  renderLightbox();
  lightbox.hidden=false;
  document.body.style.overflow='hidden';
  $('contenido').inert=true;
  $('cerrar-lightbox').focus({preventScroll:true});
}
function cerrarLightbox(){
  lightbox.hidden=true;
  lightboxImg.removeAttribute('src');
  document.body.style.overflow='';
  $('contenido').inert=false;
  focoGaleria?.focus({preventScroll:true});
}
function moverLightbox(delta){
  if(!imagenesGaleria.length) return;
  indiceGaleria=(indiceGaleria+delta+imagenesGaleria.length)%imagenesGaleria.length;
  renderLightbox();
}
$('cerrar-lightbox').addEventListener('click',cerrarLightbox);
$('prev-lightbox').addEventListener('click',()=>moverLightbox(-1));
$('next-lightbox').addEventListener('click',()=>moverLightbox(1));
lightbox.addEventListener('click',e=>{ if(e.target===lightbox) cerrarLightbox(); });
document.addEventListener('keydown',e=>{
  if(lightbox.hidden) return;
  if(e.key==='Escape') cerrarLightbox();
  if(e.key==='Tab'){const botones=[...lightbox.querySelectorAll('button')];const i=botones.indexOf(document.activeElement);if(e.shiftKey&&i===0){e.preventDefault();botones.at(-1).focus();}else if(!e.shiftKey&&i===botones.length-1){e.preventDefault();botones[0].focus();}}
  if(e.key==='ArrowLeft') moverLightbox(-1);
  if(e.key==='ArrowRight') moverLightbox(1);
});

let toqueX=0;lightboxImg.addEventListener('touchstart',e=>{toqueX=e.changedTouches[0].clientX},{passive:true});lightboxImg.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-toqueX;if(Math.abs(dx)>45)moverLightbox(dx<0?1:-1)},{passive:true});
