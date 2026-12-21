/* Interactive background for Mohamed Nabil's portfolio (v61).
   Home page: terrain, a growth landscape that rises under the pointer and as you scroll.
   Inner pages: journey, scattered visitors that become one stream as you scroll.
   It steps back behind text, and lowers its own detail on slow phones. */
(function(){
  var cv=document.getElementById('fx'), cx=cv.getContext('2d');
  var W,H,D,small, mode='', next='', fade=0, t=0, last=0;
  var P={x:0,y:0,tx:0,ty:0,on:0,seen:0}, pulses=[];
  var sc=scrollY, sv=0, prog=0, docH=1, measured=0;
  var level=0, slow=0, ticks=0, hard=0, calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)');
  var home=document.getElementById('view-home'), hero=document.querySelector('.hero'), glow=document.getElementById('bgHero');

  function clamp(v,a,b){return v<a?a:v>b?b:v;}
  function mix(a,b,k){return a+(b-a)*k;}
  function smooth(k){k=clamp(k,0,1);return k*k*(3-2*k);}

  function size(){
    D=Math.min(window.devicePixelRatio||1,level>1?1:level?1.25:1.6);
    W=innerWidth;H=innerHeight;small=W<700;
    cv.width=Math.round(W*D);cv.height=Math.round(H*D);
    cv.style.width=W+'px';cv.style.height=H+'px';
    cx.setTransform(D,0,0,D,0,0);
    if(!P.seen){P.x=P.tx=W*.5;P.y=P.ty=H*.45;}
    J.init();T.init();
  }
  function point(x,y){P.tx=x;P.ty=y;P.seen=performance.now();}
  addEventListener('pointermove',function(e){point(e.clientX,e.clientY);},{passive:true});
  addEventListener('touchmove',function(e){var q=e.touches[0];if(q)point(q.clientX,q.clientY);},{passive:true});
  addEventListener('pointerdown',function(e){point(e.clientX,e.clientY);pulses.push({x:e.clientX,y:e.clientY,a:0});if(pulses.length>5)pulses.shift();},{passive:true});
  document.documentElement.addEventListener('mouseleave',function(){P.seen=1;});

  /* ---------- Journey: scattered visitors become one stream ---------- */
  var J={ps:[],init:function(){
      var n=clamp(Math.round(W*H/3300*(level>1?.6:1)),80,400);J.ps=[];
      for(var i=0;i<n;i++)J.ps.push(J.make(Math.random()*H));
    },
    make:function(y){return {u:Math.random()*2-1,x:Math.random()*W,y:y,vx:0,vy:0,s:.35+Math.random()*.9,p:Math.random()*6.28,e:0,z:.6+Math.random()*.8};},
    draw:function(dt){
      var k=smooth(prog*1.05), R=small?130:210, i,p,b;
      var paths=[[],[],[],[]];
      for(i=0;i<J.ps.length;i++){
        p=J.ps[i];
        var yy=clamp(p.y/H,0,1), half=mix(W*.6,W*(.52*Math.pow(1-yy,1.5)+.012),k);
        var goal=W/2+p.u*half+Math.sin(t*.5+p.p+p.y*.006)*mix(34,5,k);
        p.vx+=(goal-p.x)*mix(.0011,.0042,k)*dt;
        p.vy+=((p.s*mix(1,2.5,k)+sv*.09*p.s)-p.vy)*.07*dt;
        if(P.on>.02){
          var dx=P.x-p.x,dy=P.y-p.y,d=Math.sqrt(dx*dx+dy*dy)+1;
          if(d<R){var f=(1-d/R)*P.on;p.vx+=(dx/d*.34-dy/d*.3)*f*dt;p.vy+=(dy/d*.34+dx/d*.3)*f*dt;p.e=Math.min(1,p.e+f*.09*dt);}
        }
        for(b=0;b<pulses.length;b++){var q=pulses[b],r=q.a*620,ex=p.x-q.x,ey=p.y-q.y,ed=Math.sqrt(ex*ex+ey*ey)+1;
          if(Math.abs(ed-r)<34){p.e=1;p.vx+=ex/ed*.9*(1-q.a);p.vy+=ey/ed*.9*(1-q.a);}}
        if(k>.5&&yy>.72)p.e=Math.max(p.e,(yy-.72)*3*(k-.4));
        p.e*=Math.pow(.988,dt);p.vx*=Math.pow(.93,dt);
        p.x+=p.vx*dt;p.y+=p.vy*dt;
        if(p.y>H+24){J.ps[i]=J.make(-20);J.ps[i].x=W/2+J.ps[i].u*W*.6;continue;}
        if(p.y<-30){p.y=H+16;}
        paths[p.e<.12?0:p.e<.38?1:p.e<.7?2:3].push(p);
      }
      var col=['rgba(98,176,222,.62)','rgba(64,176,216,.7)','rgba(80,208,224,.88)','rgba(196,248,255,1)'],w=[1.3,1.6,2,2.5];
      cx.lineCap='round';
      for(b=0;b<4;b++){
        cx.beginPath();
        for(i=0;i<paths[b].length;i++){p=paths[b][i];cx.moveTo(p.x,p.y);cx.lineTo(p.x-p.vx*(5+b*2.4),p.y-p.vy*(7+b*2.4)-.6);}
        cx.strokeStyle=col[b];cx.lineWidth=w[b];cx.stroke();
      }
      cx.beginPath();
      for(i=0;i<paths[3].length;i++){p=paths[3][i];cx.moveTo(p.x+7,p.y);cx.arc(p.x,p.y,7,0,6.283);}
      cx.fillStyle='rgba(80,208,224,.13)';cx.fill();
    }};

  /* the glow is drawn last, so quiet zones do not cut boxes into it */
  J.after=function(){
      var k=smooth(prog*1.05);
      if(k>.35){
        var g=cx.createRadialGradient(W/2,H,0,W/2,H,H*.42),a=(k-.35)*.55;
        g.addColorStop(0,'rgba(80,208,224,'+a+')');g.addColorStop(.35,'rgba(32,128,192,'+a*.45+')');g.addColorStop(1,'rgba(10,85,176,0)');
        cx.fillStyle=g;cx.fillRect(0,H*.5,W,H*.5);
      }
  };

  /* ---------- Terrain: a growth landscape that rises under the pointer ---------- */
  var T={init:function(){T.rows=(small?18:28)-level*3;T.cols=small?26:66-level*12;T.c=[];for(var q=0;q<=T.rows;q++){var f=1-q/T.rows;T.c.push('rgb('+[mix(14,88,f*f),mix(92,212,f),mix(178,230,f)].map(Math.round)+')');}T.g=cx.createLinearGradient(0,0,W,0);T.g.addColorStop(0,'#0A55B0');T.g.addColorStop(.5,'#2C9BD2');T.g.addColorStop(1,'#5FDCEA');},
    draw:function(dt){
      var hor=H*.27,ch=H*.8,far=6,amp=small?95:150,i,j,b,k=smooth(prog),mv=t*.32+sc*.0011;
      var pd=P.y>hor+30?clamp(ch/(P.y-hor),1,far):far,pX=(P.x-W/2)*pd/(W*.62);
      var hot=[];cx.lineJoin='round';
      for(i=T.rows;i>=0;i--){
        var d=1+Math.pow(i/T.rows,1.35)*(far-1),al=clamp(1.12-(d-1)/(far-1),.07,1);
        cx.beginPath();
        for(j=0;j<=T.cols;j++){
          var X=(j/T.cols*2-1)*d*.86,sx=W/2+X*W*.62/d;
          var h=.2*Math.sin(X*2.1+mv*1.3)+.17*Math.sin(d*2.3-mv*2+X)+.11*Math.sin(X*5.2-d*1.7+mv);
          h+=Math.pow(clamp((X/d+.86)/1.72,0,1),2.2)*k*1.25;
          var bx=X-pX,bd=d-pd,bump=Math.exp(-(bx*bx*7/Math.max(1,pd*.7)+bd*bd*2.2/Math.max(1,pd*.5)))*P.on*1.25;h+=bump;
          var sy=hor+ch/d;
          for(b=0;b<pulses.length;b++){var q=pulses[b],ex=sx-q.x,ey=(sy-q.y)*1.9,ed=Math.sqrt(ex*ex+ey*ey)-q.a*760;if(Math.abs(ed)<90)h+=(1-Math.abs(ed)/90)*.75*(1-q.a);}
          sy-=h*amp/Math.pow(d,.8);
          if(j)cx.lineTo(sx,sy);else cx.moveTo(sx,sy);
          if(bump>.3||h>1.05)hot.push(sx,sy,Math.min(1,Math.max(bump,h-.6)));
        }
        cx.globalAlpha=al*.72;cx.strokeStyle=small?T.c[i]:T.g;cx.lineWidth=mix(1.5,.8,(d-1)/(far-1));cx.stroke();
      }
      cx.globalAlpha=1;cx.beginPath();
      for(i=0;i<hot.length;i+=3){var r=1+hot[i+2]*1.9;cx.moveTo(hot[i]+r,hot[i+1]);cx.arc(hot[i],hot[i+1],r,0,6.283);}
      cx.fillStyle='rgba(214,250,255,.92)';cx.fill();
    }};

  /* ---------- quiet zones: the background steps back behind text and buttons ---------- */
  var Q=[],qAt=0;
  function quiet(now){
    if(now-qAt>350){qAt=now;Q=[];
      var els=document.querySelectorAll('.view.active p,.view.active .btn,.view.active .hero-roles,.view.active .hero-script,.view.active h1,.view.active h2,.view.active h3,.view.active li,.view.active label,.view.active time,.view.active summary,.view.active .kpis>div,.view.active .stat,.view.active .tx,.view.active td,footer');
      for(var i=0;i<els.length&&Q.length<300;i++){var q=els[i].getBoundingClientRect();if(q.width<4||q.bottom<-40||q.top>H+40)continue;
        Q.push(q.left,q.top+scrollY,q.width,q.height,/^H1/.test(els[i].tagName)?.2:.4);}
    }
    cx.globalCompositeOperation='destination-out';
    var one=small||level>0;
    for(var j=0;j<Q.length;j+=5)for(var k=one?1:0;k<(one?2:3);k++){var m=16-k*7;cx.fillStyle='rgba(0,0,0,'+(one?Q[j+4]*1.75:Q[j+4])+')';cx.fillRect(Q[j]-m,Q[j+1]-sc-m*.7,Q[j+2]+m*2,Q[j+3]+m*1.4);}
    cx.globalCompositeOperation='source-over';
  }

  var MODES={journey:J,terrain:T};

  function frame(now){
    requestAnimationFrame(frame);
    if(document.hidden||(calm&&calm.matches)){last=now;return;}
    var gap=now-last,dt=clamp(gap/16.67,.2,3);last=now;t+=dt/60;
    /* slow phone: after two slow stretches in a row (under 45 fps), draw less */
    if(gap<200){ticks++;slow+=gap;if(ticks===100){hard=slow/ticks>22?hard+1:0;if(hard>1&&level<2){level++;hard=0;size();}ticks=0;slow=0;}}
    if(now-measured>400){measured=now;docH=Math.max(1,document.documentElement.scrollHeight-H);pick();}
    var ny=scrollY;sv+=((ny-sc)-sv)*.25;sc=ny;prog+=(clamp(ny/docH,0,1)-prog)*Math.min(1,.08*dt);
    P.x+=(P.tx-P.x)*Math.min(1,.2*dt);P.y+=(P.ty-P.y)*Math.min(1,.2*dt);
    P.on+=((P.seen&&now-P.seen<2600?1:0)-P.on)*Math.min(1,.07*dt);
    for(var i=pulses.length-1;i>=0;i--){pulses[i].a+=.0145*dt;if(pulses[i].a>1)pulses.splice(i,1);}
    /* cross-fade when moving between the home page and the inner pages */
    if(next!==mode){fade-=.09*dt;if(fade<=0){mode=next;fade=0;prog=clamp(ny/docH,0,1);if(mode==='journey')J.init();}}
    else fade=Math.min(1,fade+.045*dt);
    cx.clearRect(0,0,W,H);
    MODES[mode].draw(dt);quiet(now);if(MODES[mode].after)MODES[mode].after();
    cv.style.opacity=fade.toFixed(3);frames++;
  }
  function pick(){
    var on=home.classList.contains('active');next=on?'terrain':'journey';if(!mode)mode=next;
    glow.style.display=on?'block':'none';
    if(on){var hr=hero.getBoundingClientRect();glow.style.top=(hr.top+scrollY)+'px';glow.style.height=hr.height+'px';}
  }
  var frames=0;
  addEventListener('hashchange',function(){setTimeout(function(){measured=0;qAt=0;},0);});
  addEventListener('resize',function(){if(innerWidth!==W||Math.abs(innerHeight-H)>120)size();});
  window.NabilBg={state:function(){return {mode:mode,level:level,frames:frames,fade:fade};}};
  size();pick();requestAnimationFrame(frame);
})();
