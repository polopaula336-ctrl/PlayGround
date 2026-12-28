const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
let W,H,DPR,started=false,clock=0,delivered=0;
const keys={}, rider={x:520,y:430,vx:0,vy:0,angle:0,whistle:0,lasso:0};
const town={x:950,y:210};
let cows=[];
const rocks=[[160,520],[310,180],[690,600],[820,430],[430,650],[1080,520],[170,330],[720,260]];
const trees=[[80,230],[120,260],[180,130],[270,110],[350,160],[760,150],[850,120],[1120,260],[1170,390],[950,610],[690,680],[250,590],[80,610],[420,300],[980,350]];
function resize(){DPR=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=W*DPR;canvas.height=H*DPR;ctx.setTransform(DPR,0,0,DPR,0,0)}
addEventListener('resize',resize);resize();
function resetCows(){cows=[];for(let i=0;i<8;i++){let a=i*.77+.3,r=55+(i%3)*25;cows.push({x:rider.x+Math.cos(a)*r,y:rider.y+Math.sin(a)*r,vx:0,vy:0,phase:i*1.7,delivered:false})}}
resetCows();
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(['arrowup','arrowdown','arrowleft','arrowright',' ','w','a','s','d'].includes(e.key.toLower()))e.preventDefault()});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
document.querySelectorAll('[data-key]').forEach(b=>{const k=b.dataset.key;const down=e=>{e.preventDefault();keys[k]=true;b.classList.add('active')};const up=e=>{keys[k]=false;b.classList.remove('active')};b.addEventListener('pointerdown',down);b.addEventListener('pointerup',up);b.addEventListener('pointerleave',up)});
function whistle(){if(!started)return;rider.whistle=1;toast('¡Silbido!')}
function lasso(){if(!started)return;rider.lasso=1;toast('Lazo en mano')}
document.getElementById('whistle').addEventListener('click',whistle);document.getElementById('lasso').addEventListener('click',lasso);
document.getElementById('start').addEventListener('click',()=>{started=true;document.getElementById('intro').classList.add('hidden');toast('Arrea las vacas al corral')});
function toast(t){const el=document.getElementById('toast');el.textContent=t;el.classList.add('show');clearTimeout(el._timer);el._timer=setTimeout(()=>el.classList.remove('show'),1400)}
function ellipse(x,y,rx,ry,c){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()}
function roundedRect(x,y,w,h,r,c){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=c;ctx.fill()}
function drawTerrain(){
 const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#778b55');g.addColorStop(.55,'#a4a66a');g.addColorStop(1,'#7d8549');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 // soft rolling ground patches
 ctx.globalAlpha=.18;for(let i=0;i<38;i++){const x=(i*137)%W,y=(i*91)%H;ellipse(x,y,90+i%4*20,38+i%3*10,i%2?'#637a48':'#b4b06e')}ctx.globalAlpha=1;
 // river
 ctx.beginPath();ctx.moveTo(-20,H*.62);ctx.bezierCurveTo(W*.24,H*.50,W*.52,H*.78,W*.74,H*.63);ctx.bezierCurveTo(W*.88,H*.53,W*.96,H*.65,W+30,H*.52);ctx.lineTo(W+30,H*.76);ctx.bezierCurveTo(W*.85,H*.82,W*.58,H*.92,W*.28,H*.78);ctx.bezierCurveTo(W*.1,H*.70,-20,H*.82,-20,H*.82);ctx.closePath();ctx.fillStyle='#5d8d83';ctx.fill();
 ctx.globalAlpha=.25;ctx.strokeStyle='#b9d1bd';ctx.lineWidth=2;for(let i=0;i<7;i++){ctx.beginPath();ctx.moveTo(50+i*170,H*.58+i%3*18);ctx.bezierCurveTo(180+i*140,H*.53+i*12,280+i*120,H*.72,400+i*110,H*.65);ctx.stroke()}ctx.globalAlpha=1;
 // tracks
 ctx.strokeStyle='rgba(105,83,48,.25)';ctx.lineWidth=12;ctx.setLineDash([20,12]);ctx.beginPath();ctx.moveTo(rider.x,rider.y);ctx.quadraticCurveTo(W*.65,H*.42,town.x,town.y);ctx.stroke();ctx.setLineDash([]);
}
function drawTree(x,y,s=1){ellipse(x,y+15*s,24*s,8*s,'rgba(38,47,27,.25)');ellipse(x,y-10*s,23*s,31*s,'#3f5d32');ellipse(x-14*s,y-5*s,17*s,23*s,'#58733c');ellipse(x+12*s,y-12*s,17*s,24*s,'#4f6938');ellipse(x,y-27*s,15*s,20*s,'#668648');ctx.fillStyle='#6a4a2d';roundedRect(x-4*s,y+10*s,8*s,22*s,3*s,'#6a4a2d')}
function drawRock(x,y,s=1){ellipse(x,y+7*s,20*s,7*s,'rgba(42,45,31,.25)');ctx.beginPath();ctx.moveTo(x-18*s,y+5*s);ctx.quadraticCurveTo(x-15*s,y-12*s,x-3*s,y-18*s);ctx.quadraticCurveTo(x+17*s,y-16*s,x+19*s,y+5*s);ctx.closePath();ctx.fillStyle='#77705a';ctx.fill();ctx.fillStyle='#989078';ctx.beginPath();ctx.moveTo(x-14*s,y-4*s);ctx.quadraticCurveTo(x-4*s,y-15*s,x+4*s,y-8*s);ctx.lineTo(x-2*s,y+2*s);ctx.fill()}
function drawTown(){
 // corral target
 ellipse(town.x,town.y+38,95,52,'rgba(45,63,38,.35)');
 ctx.strokeStyle='#8a5b36';ctx.lineWidth=7;ctx.beginPath();ctx.arc(town.x,town.y+20,74,0,Math.PI*2);ctx.stroke();ctx.strokeStyle='#b17a45';ctx.lineWidth=3;for(let i=0;i<16;i++){const a=i*Math.PI/8;ctx.beginPath();ctx.moveTo(town.x+Math.cos(a)*68,town.y+20+Math.sin(a)*68);ctx.lineTo(town.x+Math.cos(a)*80,town.y+20+Math.sin(a)*80);ctx.stroke()}
 // houses
 for(let i=0;i<3;i++){const x=town.x-90+i*90,y=town.y-65+(i%2)*18;ctx.fillStyle='rgba(25,30,20,.25)';ellipse(x,y+55,42,10,'rgba(25,30,20,.25)');roundedRect(x-32,y-20,64,50,3,'#d9c18b');ctx.fillStyle='#8e4c32';ctx.beginPath();ctx.moveTo(x-40,y-20);ctx.lineTo(x,y-48);ctx.lineTo(x+40,y-20);ctx.closePath();ctx.fill();ctx.fillStyle='#4a3024';ctx.fillRect(x-8,y+2,16,28)}
 ctx.fillStyle='#f1c85a';ctx.beginPath();ctx.arc(town.x,town.y+12,3,0,7);ctx.fill()
}
function drawHorse(){const x=rider.x,y=rider.y,a=rider.angle,step=Math.sin(clock*12)*8*(Math.hypot(rider.vx,rider.vy)>20?1:.15);ctx.save();ctx.translate(x,y);ctx.rotate(a);
ellipse(0,22,45,14,'rgba(35,38,25,.28)');ctx.fillStyle='#2a1b15';ctx.beginPath();ctx.ellipse(-18,12,8,26,0,0,7);ctx.fill();ctx.beginPath();ctx.ellipse(18,12,8,26,0,0,7);ctx.fill();ctx.fillStyle='#5a3825';ctx.beginPath();ctx.ellipse(0,4,38,20,0,0,7);ctx.fill();ctx.fillStyle='#50301f';ellipse(-17,20+step*.2,7,18,'#50301f');ellipse(17,20-step*.2,7,18,'#50301f');ctx.fillStyle='#70472d';ctx.beginPath();ctx.ellipse(0,-25,18,26,0,0,7);ctx.fill();ellipse(0,-45,13,16,'#70472d');ctx.fillStyle='#241913';ctx.beginPath();ctx.moveTo(-10,-55);ctx.lineTo(-7,-68);ctx.lineTo(-1,-56);ctx.fill();ctx.beginPath();ctx.moveTo(10,-55);ctx.lineTo(7,-68);ctx.lineTo(1,-56);ctx.fill();ctx.fillStyle='#241913';ctx.beginPath();ctx.moveTo(-18,-35);ctx.quadraticCurveTo(-35,-15,-28,20);ctx.quadraticCurveTo(-35,-2,-18,-35);ctx.fill();
 // rider
 ctx.fillStyle='#6b3b29';ctx.fillRect(-10,-36,20,25);ctx.fillStyle='#c8a878';ellipse(0,-43,8,8,'#c8a878');ctx.fillStyle='#8a512d';ctx.beginPath();ctx.moveTo(-13,-54);ctx.quadraticCurveTo(0,-63,13,-54);ctx.lineTo(10,-49);ctx.lineTo(-10,-49);ctx.fill();ctx.fillStyle='#d0a557';ctx.fillRect(-11,-50,22,4);ctx.strokeStyle='#3a251c';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-7,-29);ctx.lineTo(-19,-17);ctx.moveTo(7,-29);ctx.lineTo(20,-17);ctx.stroke();ctx.fillStyle='#2b2119';roundedRect(-13,-15,26,10,4,'#2b2119');ctx.fillStyle='#9d7242';ctx.fillRect(-10,-29,20,7);
 // saddle
 ctx.fillStyle='#9d5d32';ctx.beginPath();ctx.ellipse(0,-12,21,10,0,0,7);ctx.fill();ctx.fillStyle='#d19a52';ctx.beginPath();ctx.ellipse(0,-14,10,5,0,0,7);ctx.fill();
 // reins
 ctx.strokeStyle='#c3a16a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-7,-28);ctx.quadraticCurveTo(-16,-42,-19,-67);ctx.moveTo(7,-28);ctx.quadraticCurveTo(16,-42,19,-67);ctx.stroke();
 ctx.restore();
 if(rider.lasso>0){rider.lasso-=.04;ctx.strokeStyle='#d9c28b';ctx.lineWidth=2;ctx.beginPath();ctx.arc(rider.x+35,rider.y-20,18*rider.lasso*2+8,0,Math.PI*2);ctx.stroke()}
 if(rider.whistle>0){rider.whistle-=.025;ctx.strokeStyle='rgba(238,215,154,'+rider.whistle+')';ctx.lineWidth=2;for(let i=1;i<3;i++){ctx.beginPath();ctx.arc(rider.x,rider.y-50,i*18*rider.whistle,Math.PI*.8,Math.PI*1.8);ctx.stroke()}}
}
function drawCow(c){const x=c.x,y=c.y;ctx.save();ctx.translate(x,y);let a=Math.atan2(c.vy,c.vx);ctx.rotate(a);ellipse(0,12,22,7,'rgba(40,42,28,.22)');ellipse(0,0,19,11,'#ede7d0');ellipse(-10,-2,9,7,'#5b4430');ellipse(9,3,7,6,'#5b4430');ctx.fillStyle='#efe4c5';ctx.beginPath();ctx.ellipse(22,0,8,7,0,0,7);ctx.fill();ctx.fillStyle='#3e3025';ctx.beginPath();ctx.moveTo(17,-6);ctx.lineTo(14,-14);ctx.lineTo(21,-7);ctx.moveTo(27,-6);ctx.lineTo(30,-14);ctx.lineTo(31,-5);ctx.fill();ctx.fillStyle='#30271f';ellipse(25,-1,1.5,1.5,'#30271f');ctx.strokeStyle='#33291f';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-12,8);ctx.lineTo(-12,17);ctx.moveTo(10,8);ctx.lineTo(10,17);ctx.stroke();ctx.restore()}
function update(dt){if(!started)return;let dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),dy=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);let len=Math.hypot(dx,dy)||1;dx/=len;dy/=len;if(!keys.d&&!keys.a&&!keys.w&&!keys.s&&!keys.arrowright&&!keys.arrowleft&&!keys.arrowup&&!keys.arrowdown){dx=0;dy=0}rider.vx+=dx*500*dt;rider.vy+=dy*500*dt;rider.vx*=.86;rider.vy*=.86;rider.x+=rider.vx*dt;rider.y+=rider.vy*dt;rider.x=Math.max(35,Math.min(W-35,rider.x));rider.y=Math.max(90,Math.min(H-45,rider.y));if(Math.hypot(rider.vx,rider.vy)>8)rider.angle=Math.atan2(rider.vy,rider.vx)-Math.PI/2;
 for(const c of cows){if(c.delivered)continue;let vx=c.x-rider.x,vy=c.y-rider.y,d=Math.hypot(vx,vy)||1;if(d<125&&rider.whistle>0){c.vx+=(rider.x-c.x)/d*100*dt;c.vy+=(rider.y-c.y)/d*100*dt}else if(d<92){c.vx+=(vx/d)*70*dt;c.vy+=(vy/d)*70*dt}else{c.vx+=(town.x-c.x)*.08*dt;c.vy+=(town.y-c.y)*.08*dt}c.vx*=.94;c.vy*=.94;c.x+=c.vx*dt*35;c.y+=c.vy*dt*35;if(Math.hypot(c.x-town.x,c.y-town.y)<75){c.delivered=true;delivered++;showProgress()}}
}
function showProgress(){document.getElementById('delivered').textContent=delivered+' / 8';document.getElementById('progress').style.width=(delivered/8*100)+'%';toast(delivered===8?'¡Ganado entregado! Pueblo a salvo':'Vaca entregada');if(delivered===8){document.getElementById('objectiveText').textContent='Misión completada'}}
let last=performance.now();function loop(now){let dt=Math.min((now-last)/1000,.033);last=now;clock+=dt;update(dt);drawTerrain();for(const t of trees)drawTree(t[0],t[1],.65+(t[0]%3)*.12);drawTown();for(const r of rocks)drawRock(r[0],r[1],.7+(r[0]%4)*.08);for(const c of cows)if(!c.delivered)drawCow(c);drawHorse();requestAnimationFrame(loop)}requestAnimationFrame(loop);
