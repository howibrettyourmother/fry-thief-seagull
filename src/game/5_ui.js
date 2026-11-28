// ================= rendering, HUD, controls, screens, loop, test hooks =================
let UI=[],HUDB=[];
function btn(id,x,y,w,h,fn){UI.push({id,x,y,w,h,fn})}
function hbtn(id,x,y,w,h,fn){HUDB.push({id,x,y,w,h,fn})}
function uiTap(p){for(const b of UI)if(inR(p,b)){pressId=b.id;pressT=T;AUD.SFX.click();b.fn();return}
  if(state==='card'&&stT>0.4)startPlay();else if(state==='stats'&&stT>1.2)nextFromStats();else if(state==='oops'&&stT>1.2)respawn();else if(state==='win'){AUD.SFX.fart(null,1);burst(p.x,p.y,30,['#ffd23f','#ff5d8f','#4fc3f7','#fff','#81c784'],260,6)}}
function uiKey(){if(state==='title')newGame(selLv);else if(state==='card')startPlay();else if(state==='stats'&&stT>1.2)nextFromStats();else if(state==='oops'&&stT>1.2)respawn()}
function goTitle(){saveBest();state='title';paused=false;clearWorld();resetInput();AUD.setTheme('title');selLv=Math.min(selLv,unlockLv-1)}
// ---------- world ----------
function drawBoss(b){const def=BOSS[b.k];X.save();
  if(b.st==='down'){const a=Math.min(1,b.t*1.5);X.translate(b.x,GY());X.rotate(a*0.5);X.translate(-b.x,-GY());X.globalAlpha=1-Math.max(0,b.t-2)*1.2}
  if(b.flash>0&&((T*30)|0)%2)X.globalAlpha*=0.6;def.draw(b);for(const s of b.spl)splatOn(b.x+s[0],GY()+s[1],0.9);X.restore();
  if(b.st==='down')for(let i=0;i<4;i++){const a=T*5+i*TAU/4;star5(b.x+Math.cos(a)*50,GY()-250+Math.sin(a)*14,9,'#ffd23f')}}
function drawWorld(){drawBackdrop(lv);const g=GY();
  for(const d of decals)splatOn(d.x,d.y,0.55);
  for(const c of cars)drawCar(c);
  for(const p of people)if(p.k==='sun'&&!p.up)drawPerson(p);
  for(const u of umbs)drawUmbrella(u);
  if(boss){drawBoss(boss);if(boss.sayT>0&&boss.say){const bx=clamp(boss.x-40,100,W-100),by=GY()-300;X.globalAlpha=Math.min(1,boss.sayT*3);X.font='900 15px '+FONT;const w=X.measureText(boss.say).width+18;X.fillStyle='#fff';rrect(bx-w/2,by-14,w,28,12);X.fill();X.lineWidth=2.5;X.strokeStyle='#c62828';X.stroke();txt(boss.say,bx,by+1,15,'#c62828');X.globalAlpha=1}}
  for(const p of people)if(!(p.k==='sun'&&!p.up))drawPerson(p);
  for(const d of dogs)drawDog(d);
  for(const t of debris)drawToupee(t);
  for(const s of shots)drawShot(s);
  for(const p of poops)p.mega?drawMega(p):drawPoop(p);
  if(state==='play'||state==='card'||state==='oops'){
    if(state==='play'){const dy=g-60-gull.y,t=dy>0?(-80+Math.sqrt(6400+2200*dy))/1100:0,lx=gull.x-6+gull.vx*0.3*t;X.globalAlpha=0.4+0.12*Math.sin(T*6);ell(lx,g+6,16,5,'#fff');X.beginPath();X.ellipse(lx,g+6,16,5,0,0,TAU);strokeL(2,'#0d47a1');X.globalAlpha=1}
    ell(gull.x,g+8,22*(0.4+0.6*(gull.y/g)),5,'rgba(0,0,0,0.12)');drawGull(gull.x,gull.y,{sq:Math.max(0,1-(T-(gull.sqT||-9))*6)*Math.cos((T-(gull.sqT||-9))*22),flap:gull.flap,tilt:gull.tilt,inv:gull.inv>0,carry:gull.carry>0,munch:gull.munch});
    if(chiliT>0)for(let i=0;i<2;i++)circ(gull.x-34+rr(-4,4),gull.y+6+rr(-4,4),rr(3,6),'rgba(110,70,30,0.45)');
    if(hangry)txt('HANGRY',gull.x,gull.y-34,13,'#ff5252',{st:'#fff',sw:3})}
  drawParts()}
function drawParts(){for(const p of parts){const k=1-p.t/p.life;X.globalAlpha=Math.min(1,k*2);if(p.conf){X.save();X.translate(p.x,p.y);X.rotate(p.rot);X.fillStyle=p.c;X.fillRect(-p.r,-p.r/2,p.r*2,p.r);X.restore()}else if(p.star){star5(p.x,p.y,p.r*(0.5+0.8*k)*1.3,p.c,p.rot+p.t*(p.vr||0))}else circ(p.x,p.y,p.r*(0.4+0.6*k),p.c)}X.globalAlpha=1;
  for(const f of floats){X.globalAlpha=1-Math.max(0,f.t-0.7)/0.5;txt(f.s,f.x,f.y,18,f.c,{st:'rgba(0,0,0,0.55)',sw:4});X.globalAlpha=1}}
// ---------- HUD (always below the status bar / notch) ----------
function drawHUD(){HUDB=[];const t=TOP+8;rrect(8+INL,t,W-16-INL-INR,46,23);X.fillStyle='rgba(255,255,255,0.88)';X.fill();
  for(let i=0;i<maxH();i++)heartP(30+INL+i*23,t+25,10,i<hearts?'#ff3b6b':'rgba(0,0,0,0.13)');
  const fx=30+INL+maxH()*23+2,fw=clamp(W-INR-125-fx-82,50,240);fryCone(fx+6,t+28,0.65);rrect(fx+18,t+13,fw,14,7);X.fillStyle='rgba(0,0,0,0.15)';X.fill();
  const fk=fryM/100;if(fk>0){rrect(fx+18,t+13,Math.max(14,fw*fk),14,7);X.fillStyle=fk>0.35?'#ffb300':(((T*6)|0)%2?'#ff5252':'#ffb300');X.fill()}
  txt(hangry?'HANGRY!':'FRY METER',fx+18+fw/2,t+21,10,hangry?'#c62828':'#5d4037');
  for(let i=0;i<megaNeed();i++)circ(fx+24+i*9,t+36,3,i<megaN?'#8d6e63':'rgba(0,0,0,0.15)');if(megaC)txt('MEGA x'+megaC,fx+26+megaNeed()*9,t+37,10,'#e65100',{a:'left'});
  txt(String(score),W-INR-106,t+24,20,'#0d47a1',{a:'right'});
  const mx=W-INR-54;circ(mx+18,t+23,19,'#4fc3f7');if(AUD.muted){X.beginPath();X.moveTo(mx+8,t+13);X.lineTo(mx+28,t+33);strokeC('#0d47a1',3)}poly([mx+9,t+18,mx+15,t+18,mx+22,t+11,mx+22,t+35,mx+15,t+28,mx+9,t+28],'#0d47a1');
  hbtn('mute',mx-4,t-4,44,54,()=>AUD.setMuted(!AUD.muted));
  const px=W-INR-100;circ(px+18,t+23,19,'#4fc3f7');X.fillStyle='#0d47a1';X.fillRect(px+11,t+14,5,18);X.fillRect(px+20,t+14,5,18);hbtn('pause',px-4,t-4,44,54,()=>{paused=true;resetInput();AUD.SFX.click()});
  const by=t+54;
  if(boss){const w=W-40-INL-INR,x=20+INL;rrect(x,by+12,w,14,7);X.fillStyle='rgba(0,0,0,0.35)';X.fill();const k=boss.hp/boss.max;if(k>0){rrect(x,by+12,Math.max(14,w*k),14,7);X.fillStyle=k>0.66?'#ff5d8f':k>0.33?'#ff8a26':'#e53935';X.fill()}
    X.fillStyle='rgba(255,255,255,0.8)';X.fillRect(x+w*0.33-1,by+12,2,14);X.fillRect(x+w*0.66-1,by+12,2,14);txt(boss.name+'  ·  PHASE '+boss.ph,W/2,by+4,13,'#fff',{st:'rgba(0,0,0,0.55)',sw:4})}
  else{const x=30+INL,w=W-60-INL-INR,k=clamp(waveT/WAVELEN,0,1);txt('WAVE '+(lv+1)+'-'+(wave+1)+(loop?'  SUMMER '+(loop+1):'')+(diff?'  HARD':''),x,by+4,12,'#fff',{st:'rgba(0,0,0,0.5)',sw:3,a:'left'});
    rrect(x,by+12,w,8,4);X.fillStyle='rgba(255,255,255,0.65)';X.fill();rrect(x,by+12,Math.max(8,w*k),8,4);X.fillStyle='#ffb300';X.fill()}
  if(combo>1&&comboT>0){txt('COMBO x'+Math.min(8,combo),W/2,by+40,20,'#ffd23f',{st:'#c62828',sw:5});rrect(W/2-40,by+52,Math.max(2,80*comboT/(diff?0.85:1.1)),4,2);X.fillStyle='#ffd23f';X.fill()}
  if(chiliT>0)txt('CHILI CHEESE MODE '+chiliT.toFixed(1),W/2,by+72,15,'#ff8f00',{st:'#4e342e',sw:4});
  if(state==='play'&&!paused)drawControls()}
function drawControls(){
  if(joy.id!=null){X.globalAlpha=0.5;circ(joy.ox,joy.oy,JR,'rgba(255,255,255,0.35)');X.beginPath();X.arc(joy.ox,joy.oy,JR,0,TAU);strokeC('#fff',3);X.globalAlpha=0.85;circ(joy.ox+joy.dx*JR,joy.oy+joy.dy*JR,26,'#fff');X.globalAlpha=1}
  else if(runTime<15&&!(DEBUG&&bot.on)){const x=INL+90,y=H-Math.max(BOT,8)-100;X.globalAlpha=0.3+0.1*Math.sin(T*4);circ(x,y,JR,'rgba(255,255,255,0.4)');circ(x,y,24,'#fff');X.globalAlpha=1;txt('FLY: touch & drag',x,y+JR+14,13,'#fff',{st:'#0d47a1',sw:3})}
  const f=poopBtn(),dn=poopHeld>0;candyCircle(f.x,f.y,f.r,chiliT>0?'#ff8f00':'#fff3d6',dn,chiliT>0?'#ffe082':'#ff8a26');
  {const pm=art('poop'),pk=dn?0.9:1;if(pm){const w=f.r*1.0*pk;X.drawImage(pm,f.x-w/2,f.y-w*0.72+(dn?3:0),w,w)}else{X.save();X.translate(f.x,f.y-6);X.scale(1.25,1.25);poopSwirl();X.restore()}}txt('POOP',f.x,f.y+f.r*0.62+(dn?3:0),15,'#c2410c',{st:'rgba(255,255,255,0.9)',sw:4});
  const s=swoopBtn(),rd=gull.swCD<=0;X.globalAlpha=rd?1:0.55;candyCircle(s.x,s.y,s.r,rd?'#ffca28':'#cfd8dc',false,rd?'#fff':'rgba(255,255,255,0.7)');X.globalAlpha=1;poly([s.x-10,s.y-10,s.x+10,s.y-10,s.x,s.y+6],'#e65100');txt('SWOOP',s.x,s.y+18,10,'#e65100');
  if(megaReady()){const m=megaBtn(),pu=1+Math.sin(T*8)*0.06;candyCircle(m.x,m.y,m.r*pu,'#8d6e63',false,'#ffd23f');txt('MEGA',m.x,m.y-5,13,'#fff');txt('DUMP',m.x,m.y+10,11,'#ffd23f')}}
// ---------- overlays ----------
function panel(w,h,y,c){const x=W/2-w/2;rrect(x,y+6,w,h,28);X.fillStyle='rgba(13,71,161,0.35)';X.fill();rrect(x,y,w,h,28);const g=X.createLinearGradient(0,y,0,y+h);g.addColorStop(0,c?c:'rgba(255,255,250,0.98)');g.addColorStop(1,c?c:'rgba(255,243,214,0.97)');X.fillStyle=g;X.fill();X.lineWidth=6;X.strokeStyle='#29b6f6';X.stroke();rrect(x+10,y+8,w-20,h*0.12,10);X.fillStyle='rgba(255,255,255,0.45)';X.fill();return x}
// glossy candy buttons: chunky bottom lip, gradient body, white rim, top gloss; pressed = sinks into its lip
let pressId=null,pressT=0;
function candyPill(x,y,w,h,c,down){const dy=down?3:0;rrect(x,y+5,w,h,h/2);X.fillStyle=shade(c,-0.42);X.fill();
  rrect(x,y+dy,w,h,h/2);const g=X.createLinearGradient(0,y,0,y+h);g.addColorStop(0,shade(c,0.32));g.addColorStop(0.55,c);g.addColorStop(1,shade(c,-0.14));X.fillStyle=g;X.fill();X.lineWidth=5;X.strokeStyle='#fff';X.stroke();
  rrect(x+h*0.32,y+dy+4,w-h*0.64,h*0.34,h*0.17);X.fillStyle='rgba(255,255,255,0.4)';X.fill()}
function candyCircle(x,y,r,c,down,rim){const dy=down?3:0;circ(x,y+5,r,shade(c,-0.42));const g=X.createRadialGradient(x-r*0.3,y+dy-r*0.4,r*0.1,x,y+dy,r*1.05);g.addColorStop(0,shade(c,0.45));g.addColorStop(0.5,c);g.addColorStop(1,shade(c,-0.18));
  X.beginPath();X.arc(x,y+dy,r,0,TAU);X.fillStyle=g;X.fill();X.lineWidth=Math.max(3,r*0.12);X.strokeStyle=rim||'#fff';X.stroke();
  X.save();X.translate(x,y+dy-r*0.5);X.scale(1,0.55);X.beginPath();X.arc(0,0,r*0.62,Math.PI,TAU);X.fillStyle='rgba(255,255,255,0.38)';X.fill();X.restore()}
function bigBtn(id,x,y,w,h,label,c,fn,size){const dn=pressId===id&&T-pressT<0.18;candyPill(x,y,w,h,c,dn);txt(label,x+w/2,y+h/2+2+(dn?3:0),size||26,'#fff',{st:'rgba(0,0,0,0.3)',sw:5});btn(id,x,y,w,h,fn)}
function wrapTxt(s,x,y,size,fill,maxW,o){X.font='800 '+size+'px '+FONT;const words=s.split(' ');let line='',lines=[];for(const w of words){const t=line?line+' '+w:w;if(X.measureText(t).width>maxW&&line){lines.push(line);line=w}else line=t}lines.push(line);
  lines.forEach((l,i)=>txt(l,x,y+i*size*1.1,size,fill,o));return lines.length}
function drawCard(){const k=back(stT*2.2),y=Math.max(TOP+90,H*0.2);X.save();X.translate(W/2,y+130);X.scale(k,k);X.translate(-W/2,-(y+130));
  panel(Math.min(360,W-30),266,y);txt((loop?'SUMMER '+(loop+1)+' · ':'')+'LEVEL '+(lv+1)+(diff?' · HARD':''),W/2,y+34,22,'#ff8a26',{st:'#fff',sw:6});wrapTxt(L.n,W/2,y+72,28,'#0d47a1',Math.min(320,W-50));
  txt(L.sub,W/2,y+124,15,'#5d4037');
  [['LEFT THUMB','fly anywhere'],['RIGHT SIDE','POOP (hold = rapid fire)'],['SWOOP','dive and yoink fries'],['EAT FRIES','or get HANGRY']].forEach((r,i)=>{txt(r[0],W/2-8,y+152+i*22,13,'#e65100',{a:'right'});txt(r[1],W/2+4,y+152+i*22,13,'#37474f',{a:'left'})});
  txt('Tap to start',W/2,y+244,17,'#43a047');X.restore()}
function drawBanner(){const b=banner;const k=back(b.t*3),out=b.t>2.2?ease((b.t-2.2)*3):0;X.save();X.globalAlpha=1-out;X.translate(W/2,H*0.36);X.scale(k,k);
  if(b.boss){rrect(-170,-52,340,104,26);X.fillStyle='rgba(255,255,255,0.94)';X.fill();X.lineWidth=6;X.strokeStyle='#e53935';X.stroke();txt('BOSS!',0,-22,22,'#e53935');txt(b.s,0,16,b.s.length>15?24:30,'#0d47a1')}
  else txt(b.s,0,0,38,'#ffd23f',{st:'#0d47a1',sw:7});X.restore()}
function drawOops(){X.fillStyle='rgba(20,40,80,0.4)';X.fillRect(0,0,W,H);const y=Math.max(TOP+120,H*0.28);panel(Math.min(330,W-30),220,y);txt('WIPEOUT!',W/2,y+40,34,'#ff5d8f',{st:'#fff',sw:6});
  drawGull(W/2,y+100,{flap:T*10,tilt:Math.sin(T*6)*0.3});for(let i=0;i<3;i++){const a=T*4+i*TAU/3;star5(W/2+Math.cos(a)*44,y+72+Math.sin(a)*10,7,'#ffd23f')}
  wrapTxt(wave===2?'Continue from the boss checkpoint. Its damage stays.':'Continue from the start of this wave.',W/2,y+150,15,'#0d47a1',Math.min(300,W-60));txt('Continues used: '+oopsN,W/2,y+178,14,'#8d6e63');if(stT>1.2)txt('Tap to continue',W/2,y+202,17,'#43a047')}
function drawStats(){X.fillStyle='rgba(20,40,80,0.35)';X.fillRect(0,0,W,H);const c=card,k=back(stT*2),ph=114+c.rows.length*26+(c.bonus?30:0),y=Math.max(TOP+104,(H-ph)/2);X.save();X.translate(W/2,y+ph/2);X.scale(k,k);X.translate(-W/2,-(y+ph/2));
  const pw=Math.min(340,W-30);panel(pw,ph,y);txt(c.boss?'BOSS SPLATTERED!':'WAVE '+(lv+1)+'-'+(wave+1)+' DONE',W/2,y+32,24,'#43a047',{st:'#fff',sw:6});
  c.rows.forEach((r,i)=>{if(stT<0.25+i*0.12)return;txt(r[0],W/2-pw/2+26,y+70+i*26,16,'#0d47a1',{a:'left'});txt(String(r[1]),W/2+pw/2-26,y+70+i*26,18,'#e65100',{a:'right'})});
  let yy=y+70+c.rows.length*26;if(c.bonus){if(stT>1.1)txt('NO-HIT x'+c.mult+'  +'+c.bonus,W/2,yy+4,18,'#ff5d8f',{st:'#fff',sw:4});yy+=30}
  txt('Score '+score,W/2,yy+8,18,'#0d47a1');if(stT>1.2){const pu=1+0.04*Math.sin(T*6);X.save();X.translate(W/2,yy+32);X.scale(pu,pu);txt('Tap to continue',0,0,15,'#43a047');X.restore()}
  // juicy star row: each star pops in with a bounce, sparkle burst and a rising ping
  for(let i=0;i<3;i++){const at=0.35+i*0.38,on=i<(c.stars||0),kk=back((stT-at)*3.2);if(stT<at)continue;const sx=W/2+(i-1)*62,sy=y-12-(i===1?18:0),sz=(i===1?36:30)*kk,wob=Math.sin(T*3+i)*0.08;
    if(!(c.sh&(1<<i))){c.sh|=1<<i;if(on){AUD.SFX.star(i);sparkle(sx,sy,12);burst(sx,sy,10,['#ffd23f','#fff59d','#ffab40'],200,4)}else AUD.SFX.zap()}
    X.save();X.translate(sx,sy);X.rotate(wob+(1-Math.min(1,kk))*1.2);
    if(on){star5(0,3,sz*1.18,'rgba(180,90,0,0.45)');star5(0,0,sz*1.15,'#fff');star5(0,0,sz,'#ffc107');star5(0,-sz*0.08,sz*0.62,'#ffe57f');X.globalAlpha=0.6;circ(-sz*0.22,-sz*0.35,sz*0.1,'#fff');X.globalAlpha=1}
    else{star5(0,0,sz*1.1,'rgba(255,255,255,0.7)');star5(0,0,sz,'rgba(120,144,156,0.55)')}X.restore()}
  X.restore();if(R()<0.06)confetti(2)}
function drawPause(){UI=[];X.fillStyle='rgba(20,40,80,0.5)';X.fillRect(0,0,W,H);const y=Math.max(TOP+100,H*0.28);panel(Math.min(320,W-30),230,y);txt('PAUSED',W/2,y+40,30,'#ff8a26',{st:'#fff',sw:6});
  bigBtn('resume',W/2-110,y+72,220,64,'RESUME ▶','#43a047',()=>{paused=false});bigBtn('home',W/2-110,y+150,220,52,'QUIT TO TITLE','#4fc3f7',goTitle,18)}
// ---------- title ----------
function lockIcon(x,y){X.beginPath();X.arc(x,y-5,7,Math.PI,TAU);strokeC('#fff',3);rrect(x-9,y-5,18,15,3);X.fillStyle='#fff';X.fill();circ(x,y+2,2,'#9e9e9e')}
function drawTitle(){UI=[];lv=selLv;L=LEVELS[lv];drawBackdrop(selLv);X.fillStyle='rgba(255,255,255,0.12)';X.fillRect(0,0,W,H);
  const ly=TOP+70;X.save();X.translate(W/2,ly);X.rotate(-0.04+Math.sin(T*1.4)*0.015);txt('POOPY',0,-22,Math.min(56,W*0.14),'#ffd23f',{st:'#0d47a1',sw:9});txt('SEAGULL',0,28,Math.min(58,W*0.145),'#fff',{st:'#0d47a1',sw:10});X.restore();
  txt('Steal fries. Bomb butts. No regrets.',W/2,ly+72,16,'#fff',{st:'#0d47a1',sw:5});
  const gy=lerp(ly+160,H*0.4,0.5)+Math.sin(T*2.4)*8,s=Math.min(2.3,H/320);X.save();X.translate(W/2-10,gy+14);X.scale(s*0.82,s*0.82);drawGull(0,0,{flap:T*9,tilt:Math.sin(T*1.7)*0.08,carry:true});X.restore();
  for(let i=0;i<4;i++){const a=T*1.2+i*TAU/4;fryCone(W/2+Math.cos(a)*130,gy+Math.sin(a)*36+10,0.9)}
  const sy=H*0.6,N0=LEVELS.length,gap=Math.min(64,(W-40)/N0),x0=W/2-gap*(N0-1)/2;txt('PICK A BEACH',W/2,sy-46,16,'#fff',{st:'#0d47a1',sw:5});
  const N=LEVELS.length,cols=['#ff5d8f','#e53935','#ffb300','#7e57c2','#26a69a','#8d6e63'];for(let i=0;i<N;i++){const x=x0+i*gap,ok=i<unlockLv,sel=i===selLv,r=sel?27:23;if(sel){X.globalAlpha=0.5+0.2*Math.sin(T*5);circ(x,sy,r+9,'rgba(255,255,255,0.55)');X.globalAlpha=1}candyCircle(x,sy,r,ok?cols[i]:'#9e9e9e',pressId==='lv'+(i+1)&&T-pressT<0.15,sel?'#fff':'rgba(255,255,255,0.75)');
    if(ok)txt(String(i+1),x,sy+2,26,'#fff',{st:'rgba(0,0,0,0.3)',sw:4});else lockIcon(x,sy);
    btn('lv'+(i+1),x-gap/2,sy-34,gap,68,()=>{if(ok){selLv=i;AUD.SFX.boing()}else AUD.SFX.zap()})}
  wrapTxt(LEVELS[selLv].n,W/2,sy+48,19,'#fff',W-30,{st:'#0d47a1',sw:5});
  // sticker shelf
  for(let i=0;i<N;i++){const sx=W/2-(N-1)*18+i*36;if(hasSticker(i)){circ(sx,sy+72,12,cols[i]);txt('⭐',sx,sy+76,14,'#fff')}else{circ(sx,sy+72,10,'rgba(255,255,255,0.25)')}}
  const py=Math.min(H-BOT-150,sy+80),pulse=1+Math.sin(T*5)*0.04;X.save();X.translate(W/2,py+38);X.scale(pulse,pulse);X.translate(-W/2,-(py+38));bigBtn('play',W/2-110,py,220,76,'PLAY ▶','#43a047',()=>{newGame(selLv);AUD.SFX.squawk()},38);X.restore();
  const bb=H-BOT-46,mx=W-INR-40;candyCircle(mx,bb,24,'#4fc3f7',pressId==='mute'&&T-pressT<0.15);poly([mx-10,bb-5,mx-4,bb-5,mx+3,bb-12,mx+3,bb+12,mx-4,bb+5,mx-10,bb+5],'#0d47a1');if(AUD.muted){X.beginPath();X.moveTo(mx-14,bb-14);X.lineTo(mx+14,bb+14);strokeC('#c62828',4)}btn('mute',mx-28,bb-28,56,56,()=>AUD.setMuted(!AUD.muted));
  bigBtn('diff',INL+14,bb-24,150,48,diff?'HARD':'NORMAL',diff?'#e53935':'#ff8a26',()=>{diff=1-diff;LS.set('diff',diff);best=+LS.get('best'+diff,0)||0;AUD.SFX[diff?'fart':'boing']()},20);txt('BEST '+best,W/2+30,bb,17,'#fff',{st:'#0d47a1',sw:4})}
// ---------- victory ----------
function drawWin(){UI=[];lv=LEVELS.length-1;L=LEVELS[lv];drawBackdrop(lv);X.fillStyle='rgba(255,240,200,0.2)';X.fillRect(0,0,W,H);const e=endStats||{score,loop,...RUN,cont:oopsN};
  const y0=TOP+40;txt('POOPY SEAGULL',W/2,y0+10,Math.min(44,W*0.11),'#ffd23f',{st:'#0d47a1',sw:8});txt('LEGEND!',W/2,y0+56,Math.min(50,W*0.12),'#fff',{st:'#e65100',sw:8});
  const gy=y0+112+Math.sin(T*3)*8;X.save();X.translate(W/2,gy);X.scale(1.12,1.12);drawGull(0,0,{flap:T*10,carry:true,munch:1});X.restore();X.save();X.translate(W/2+15,gy-14);X.scale(0.6,0.6);poly([-22,0,-22,-26,-11,-14,0,-30,11,-14,22,-26,22,0],'#ffd23f');X.restore();
  const rows=[['Summer'+(diff?' (HARD)':''),e.loop+1],['Butts Bombed',e.splats],['Fries Yoinked',e.fries],['Dads Ruined',e.dads],['Toupees Launched',e.toupees],['Mega Dumps',e.megas],['Continues',e.cont],['Score',e.score],['Best',best]];
  const py=Math.min(gy+52,H*0.42),pw=Math.min(340,W-30),ph=rows.length*22+22;panel(pw,ph,py,'rgba(255,253,240,0.95)');
  rows.forEach((r,i)=>{txt(r[0],W/2-pw/2+26,py+25+i*22,16,'#0d47a1',{a:'left'});txt(String(r[1]),W/2+pw/2-26,py+25+i*22,18,'#e65100',{a:'right'})});
  const bb=Math.min(H-BOT-70,py+ph+16);bigBtn('again',W/2-160,bb,190,56,'MORE SUMMER ▶','#43a047',()=>{loop++;startLevel(0)},19);bigBtn('home',W/2+40,bb,120,56,'TITLE','#4fc3f7',goTitle,20)}
// ---------- render ----------
let lastSt='',stChg=-9;
function render(){render0();if(state!==lastSt){lastSt=state;stChg=T}const fa=1-(T-stChg)/0.35;if(fa>0){X.setTransform(RS,0,0,RS,0,0);X.globalAlpha=Math.pow(fa,2)*0.7;X.fillStyle='#fff';X.fillRect(0,0,W,H);X.globalAlpha=1}}
function render0(){X.setTransform(RS,0,0,RS,0,0);
  if(state==='title'){drawTitle();drawParts();return}
  if(state==='win'){drawWin();drawParts();return}
  UI=[];X.save();if(shake>0)X.translate(rr(-shake,shake)*0.6,rr(-shake,shake)*0.6);drawWorld();X.restore();
  drawHUD();if(banner)drawBanner();
  if(state==='card')drawCard();else if(state==='oops')drawOops();else if(state==='stats')drawStats();
  if(paused)drawPause();
  if(PERF_OVL){const p=perfStats();txt(`${p.fps}fps work ${p.avg}ms p95 ${p.p95}ms q${QUAL}`,W/2,H-BOT-12,12,'#fff',{st:'#000',sw:3})}}
// ---------- loop + frame-time stats + adaptive quality ----------
const PERF_OVL=/[?&]perf=1/.test(Q),FIXQ=/[?&]q=fixed/.test(Q);const workA=[],rafA=[];let last=performance.now(),acc=0,qWin=[];
function perfStats(){const s=a=>a.slice().sort((x,y)=>x-y);const w=s(workA),r=s(rafA);const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;const pc=(a,p)=>a.length?a[Math.min(a.length-1,(a.length*p)|0)]:0;
  return{n:w.length,avg:+avg(w).toFixed(2),p95:+pc(w,0.95).toFixed(2),max:+pc(w,1).toFixed(2),raf:+avg(r).toFixed(2),fps:Math.round(1000/(avg(r)||16.7)),q:QUAL}}
function frame(now){const dt=Math.min(0.05,Math.max(0,(now-last)/1000));rafA.push(now-last);if(rafA.length>600)rafA.shift();last=now;acc+=dt*TS;const STEP=1/120;let n=0;const t0=performance.now();
  try{while(acc>=STEP&&n<120){if(DEBUG&&bot.on&&n%4===0)botThink();update(STEP);acc-=STEP;n++}if(n>=120)acc=0;render()}catch(e){console.error(e&&e.stack||e)}
  const wt=performance.now()-t0;if(TS===1){workA.push(wt);if(workA.length>600)workA.shift()}
  if(!FIXQ&&TS===1&&state==='play'&&!paused){qWin.push([wt,dt*1000]);if(qWin.length>=150){const a=qWin.reduce((x,y)=>x+y[0],0)/qWin.length,f=qWin.reduce((x,y)=>x+y[1],0)/qWin.length;qWin=[];
    if((a>10||f>21)&&qualI<QUALS.length-1){qualI++;QUAL=QUALS[qualI];resize()}}}
  requestAnimationFrame(frame)}
document.addEventListener('visibilitychange',()=>{if(document.hidden){saveBest();if(state==='play')paused=true}});
// ---------- in-page bot (debug only): outputs a stick vector + POOP like a player would ----------
const bot={on:false,vx:0,vy:0,poop:0};
function botThink(){if(state==='card'&&stT>0.5){startPlay();return}if(state==='stats'&&stT>1.3){nextFromStats();return}if(state==='oops'&&stT>1.3){respawn();return}if(state!=='play'||paused)return;
  const g=GY();let tx=W*0.35,ty=YMIN()+60;
  const fp=people.filter(p=>p.fries&&p.x>gull.x-10).sort((a,b)=>a.x-b.x)[0];
  if(boss){const r=BOSS[boss.k].rects(boss)[0];tx=r[0]+r[2]/2;ty=Math.max(YMIN()+20,Math.min(r[1]-90,YMAX()))}
  else if(fp&&fp.x<W*0.8){tx=clamp(fp.x-30,XMIN(),XMAX());ty=g-50}
  for(const s of shots){if(s.good)continue;const d=Math.hypot(s.x-gull.x,s.y-gull.y);if(d<120){ty+=s.y>gull.y?-110:110;tx-=50}}
  for(const d of dogs)if(Math.abs(d.x-gull.x)<120&&!d.splat)ty=Math.min(ty,g-240);
  tx=clamp(tx,XMIN(),XMAX());ty=clamp(ty,YMIN(),YMAX());let vx=(tx-gull.x)/60,vy=(ty-gull.y)/60;const m=Math.hypot(vx,vy);if(m>1){vx/=m;vy/=m}bot.vx=vx;bot.vy=vy;
  if(megaC>0&&(boss||people.filter(p=>!p.splat&&Math.abs(p.x-gull.x)<120).length>=2))megaQ=1;
  const dy=g-60-gull.y,t=dy>0?(-80+Math.sqrt(6400+2200*dy))/1100:0,lx=gull.x-6+gull.vx*0.3*t;bot.poop=0;
  if(boss){bot.poop=1;return}for(const p of people){if(p.splat)continue;const px=p.x+(-spd+p.vx)*t;if(Math.abs(px-lx)<14){bot.poop=1;break}}}
AUD.setTheme('title');requestAnimationFrame(frame);
if(DEBUG)window.__F={get state(){return state},get lv(){return lv},get wave(){return wave},get loop(){return loop},get hearts(){return hearts},set hearts(v){hearts=v},get score(){return score},get run(){return RUN},
  get boss(){return boss},get people(){return people},get shots(){return shots},get gull(){return gull},get joy(){return joy},get poopHeld(){return poopHeld},get poopN(){return poopN},get paused(){return paused},get oopsN(){return oopsN},get best(){return best},
  get fryM(){return fryM},set fryM(v){fryM=v},get megaC(){return megaC},set megaC(v){megaC=v},get chiliT(){return chiliT},set chiliT(v){chiliT=v},get waveT(){return waveT},set waveT(v){waveT=v},get diff(){return diff},
  audio:AUD,newGame,startLevel,startPlay,startWave,spawnBoss,waveEnd,nextFromStats,finish,respawn,goTitle,hurt,set TS(v){TS=v},get TS(){return TS},bot(on){bot.on=on},
  bossHp(v){if(boss)boss.hp=v},perf:perfStats,get qual(){return QUAL},spawnP(k){people.push(mkPerson(k,W*0.5))},
  get ui(){return UI.map(b=>({id:b.id,x:b.x+b.w/2,y:b.y+b.h/2}))},get hud(){return HUDB.map(b=>({id:b.id,x:b.x+b.w/2,y:b.y+b.h/2}))},toClient:(x,y)=>({x:x*SC,y:y*SC}),get poopBtn(){return poopBtn()},get W(){return W},get H(){return H}};
