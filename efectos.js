/* Cielo animado, sin dependencias. Movimiento reducido y pausa en pestañas ocultas. */
(()=>{
 const canvas=document.getElementById('cielo');const ctx=canvas?.getContext('2d');if(!ctx)return;
 const media=matchMedia('(prefers-reduced-motion: reduce)');let w=0,h=0,stars=[],meteors=[],last=0,next=0,raf=0;
 const rand=(a,b)=>a+Math.random()*(b-a);
 function size(){w=innerWidth;h=innerHeight;const d=Math.min(devicePixelRatio||1,2);canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0);stars=Array.from({length:w<600?48:92},(_,i)=>({x:rand(0,w),y:rand(0,h),r:rand(.55,2.1),v:rand(3,12),phase:rand(0,6.28),f:rand(.5,1.6),cross:i%9===0}));}
 function draw(t){raf=0;if(media.matches||document.hidden)return;const dt=Math.min((t-(last||t))/1000,.04);last=t;ctx.clearRect(0,0,w,h);const open=!document.body.classList.contains('cerrada');let light=false;if(open){const e=document.elementFromPoint(w/2,h*.44);light=!!e?.closest('.clara:not(#galeria)');}const alpha=light ? .24 : 1;
 for(const s of stars){s.y-=s.v*dt;s.x+=Math.sin(t/3000+s.phase)*dt*3;if(s.y< -8){s.y=h+8;s.x=rand(0,w);}const a=(.24+.66*(.5+.5*Math.sin(t*.001*s.f+s.phase)))*alpha;ctx.fillStyle=`rgba(255,224,163,${a})`;ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fill();if(s.cross){const r=s.r*4;ctx.strokeStyle=`rgba(255,238,196,${a*.75})`;ctx.lineWidth=.65;ctx.beginPath();ctx.moveTo(s.x-r,s.y);ctx.lineTo(s.x+r,s.y);ctx.moveTo(s.x,s.y-r);ctx.lineTo(s.x,s.y+r);ctx.stroke();}}
 if(t>next){meteors.push({x:rand(w*.25,w*.95),y:rand(-60,h*.25),life:0});next=t+rand(4200,8000);}
 meteors=meteors.filter(m=>m.life<1.15);for(const m of meteors){m.life+=dt;m.x-=dt*290;m.y+=dt*180;const a=Math.sin(Math.min(1,m.life/1.15)*Math.PI)*.75*alpha;const g=ctx.createLinearGradient(m.x,m.y,m.x+86,m.y-54);g.addColorStop(0,`rgba(255,240,203,${a})`);g.addColorStop(1,'rgba(255,224,163,0)');ctx.strokeStyle=g;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(m.x,m.y);ctx.lineTo(m.x+86,m.y-54);ctx.stroke();}
 raf=requestAnimationFrame(draw);}
 function start(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;if(!media.matches&&!document.hidden)raf=requestAnimationFrame(draw);else ctx.clearRect(0,0,w,h);}
 size();start();addEventListener('resize',()=>{size();start()});document.addEventListener('visibilitychange',start);media.addEventListener('change',start);
 const hero=document.querySelector('.portada');hero.addEventListener('pointermove',e=>{if(media.matches||e.pointerType==='touch')return;const r=hero.getBoundingClientRect();hero.style.setProperty('--mx',`${(e.clientX-r.left)/r.width*100}%`);hero.style.setProperty('--my',`${(e.clientY-r.top)/r.height*100}%`)});
 hero.addEventListener('pointerleave',()=>{hero.style.removeProperty('--mx');hero.style.removeProperty('--my')});
})();
