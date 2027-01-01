/* Lyzior: the opening. One card out of 100 at each visit, 5 seconds, drawn by this file alone: no image, nothing to add later.
   22 arcana + 56 cards of the four suits + 22 arcana of our own. Each visitor goes through all 100 before seeing one again.
   To look at one: /?card=1 to /?card=100. The sentence is in Manage, Petits mots. */
(function(){
  var me=document.currentScript,ask=+(/[?&]card=(\d+)/.exec(location.search)||[])[1];
  try{if(window.top!==window)return}catch(e){return}
  try{if(!ask&&sessionStorage.getItem("open"))return;sessionStorage.setItem("open","1")}catch(e){}

  /* which card */
  var k;
  if(ask>=1&&ask<=100)k=ask-1;
  else{
    var m;try{m=JSON.parse(localStorage.getItem("deck"))}catch(e){}
    if(!m||!(m.i<100)||!(m.s>=0&&m.s<100))m={s:Math.floor(Math.random()*100),i:0};
    k=(m.s+37*m.i++)%100;
    try{localStorage.setItem("deck",JSON.stringify(m))}catch(e){}
  }

  /* ---- drawing. Middle of the card = 0,0; 200 wide. Colours: i ink, r accent, p paper; "i6" = a line 6 thick.
     How a shape comes in: up dn lt rt, gr grows, gx gy from a side, dr is drawn, fa fades. t = delay in seconds.
     How it then lives: a word of LIVE, or "@" + steps separated by ";" */
  var css="",n=0,LIVE="spin nips orb bro pul bob sway tilt swing blink";
  function X(tag,c,a,t,l){
    var w=+c.slice(1);
    return live("<"+tag+(w?' fill="none" stroke="var(--'+c[0]+')" stroke-width="'+w+'"':' fill="var(--'+c+')"')+(a==="dr"?' pathLength="1"':"")+' class="a '+(a||"gr")+'" style="animation-delay:'+(.9+(t||0)).toFixed(2)+'s"/>',l);
  }
  function live(s,l){
    if(!l)return s;
    if(l[0]!=="@")return '<g class="'+l+'">'+s+"</g>";
    var f=l.slice(1).split(";"),id="k"+n++;
    css+="@keyframes "+id+"{"+f.map(function(x,i){return Math.round(i/(f.length-1)*100)+"%{transform:"+x+"}"}).join("")+"}";
    return '<g style="animation:'+id+' 2.7s 1.15s cubic-bezier(.6,0,.3,1) both">'+s+"</g>";
  }
  function c(x,y,r,q,a,t,l){return X('circle cx="'+x+'" cy="'+y+'" r="'+r+'"',q,a,t,l)}
  function b(x,y,w,h,q,a,t,l){return X('rect x="'+(x-w/2)+'" y="'+(y-h/2)+'" width="'+w+'" height="'+h+'"',q,a,t,l)}
  function p(d,q,a,t,l){return X('path d="'+d+'"',q,a,t,l)}
  function at(x,y,g,s){return '<g transform="translate('+x+" "+y+") rotate("+g+')">'+s+"</g>"}
  function all(z,f){for(var s="",i=0;i<z;i++)s+=f(i);return s}
  function dome(r,d){return "M"+-r+" 0A"+r+" "+r+" 0 0 "+(d?0:1)+" "+r+" 0Z"}       // half disc; d: round side down
  function star(z,R,r){return "M"+all(z*2,function(i){var g=i*Math.PI/z,q=i%2?r:R;return (i?"L":"")+(q*Math.sin(g)).toFixed(1)+" "+(-q*Math.cos(g)).toFixed(1)})+"Z"}
  function wave(y,h){return "M-110 "+y+"q27.5 "+-h+" 55 0t55 0t55 0t55 0"}
  var RO=["","I","II","III","IV","V","VI","VII","VIII","IX"],ro=function(v){return v?["","X","XX","XXX","XL"][v/10|0]+RO[v%10]:"0"};

  var ARC=[
  ["The Fool",function(){return b(-43,62,90,90,"i","up")+c(0,0,17,"r","gr",.1,"@translate(-118px,0);translate(-20px,0);translate(22px,0);translate(62px,88px);translate(66px,70px);translate(68px,88px)")}],
  ["The Magician",function(){return p("M0 -40C25 -85 75 -85 75 -40S25 5 0 -40S-75 -85 -75 -40S-25 5 0 -40Z","r9","dr",0)+b(-66,62,9,60,"i","up",.5)+at(-26,48,0,p(dome(19,1),"i","up",.65))+p("M20 92L29 32L38 92Z","i","up",.8)+c(68,62,15,"i9","up",.95)}],
  ["The High Priestess",function(){return b(-66,0,32,190,"i","dn")+b(66,0,26,184,"i6","up",.1)+c(0,0,30,"r","gr",.4)+c(0,0,30,"p","fa",.3,"@translate(4px,-150px);translate(8px,-70px);translate(15px,-7px)")+p(wave(78,14),"i4","dr",.8,"sway")}],
  ["The Empress",function(){return live(all(12,function(i){return at(0,0,i*30,c(0,-68,15,"i","gr",i*.07))}),"orb")+c(0,0,34,"r","gr",.5,"pul")}],
  ["The Emperor",function(){return b(0,0,150,150,"i","gr",0,"tilt")+b(0,0,96,96,"p","gr",.25)+b(0,0,48,48,"r","gr",.5,"spin")}],
  ["The Hierophant",function(){return all(4,function(i){var r=82-i*20;return p("M"+-r+" 95V"+(r-60)+"A"+r+" "+r+" 0 0 1 "+r+" "+(r-60)+"V95Z",i===3?"r":i%2?"p":"i","up",i*.18)})}],
  ["The Lovers",function(){return c(-28,0,50,"i","lt",0)+c(28,0,50,"i5","rt",0)+p("M0 -41.4A50 50 0 0 1 0 41.4A50 50 0 0 1 0 -41.4Z","r","gr",.7,"pul")}],
  ["The Chariot",function(){var w=function(x){return at(x,58,0,live(c(0,0,30,"i7","gr",.2)+all(3,function(i){return at(0,0,i*60,b(0,0,58,5,"i","gx",.4))}),"spin"))};return live(w(-46)+w(46)+b(0,-4,150,50,"r","lt",0),"@translate(-16px,0);translate(10px,0);translate(-4px,0)")+all(3,function(i){return b(-20+i*18,-52-i*16,120,5,"i","rt",.3+i*.15,"sway")})}],
  ["Strength",function(){return c(0,58,42,"r","gr",0,"@translate(0,100px) scale(1,0);none;translate(0,40px) scale(1.25,.6);translate(0,-3px) scale(1,1.03);none")+b(0,-44,170,70,"i","dn",.3,"@none;none;translate(0,40px);translate(0,-6px);none")}],
  ["The Hermit",function(){return p("M40 -60L-110 104H40Z","r","fa",.7,"blink")+b(62,20,44,172,"i","up")+c(40,-60,14,"i","gr",.4,"bob")}],
  ["Wheel of Fortune",function(){return live(c(0,0,78,"i8","dr",0)+all(4,function(i){return at(0,0,i*45,b(0,0,150,6,"i","gx",.3+i*.1))}),"orb")+c(0,0,18,"p","gr",.5)+live(c(0,-78,16,"r","gr",.6),"bro")}],
  ["Justice",function(){return b(0,26,8,150,"i","gy")+live(b(0,-50,150,8,"i","gx",.2)+at(-66,-46,0,p(dome(26,1),"r","dn",.5))+at(66,-46,0,p(dome(26,1),"i","dn",.5)),"@rotate(14deg);rotate(-11deg);rotate(7deg);rotate(-4deg);rotate(0)")+b(0,100,70,8,"i","gx",.3)}],
  ["The Hanged Man",function(){return b(0,-98,170,12,"i","gx")+live(p("M-52 -92H52L0 62Z","r","dn",.2),"@translate(0,-92px) rotate(26deg) translate(0,92px);translate(0,-92px) rotate(-20deg) translate(0,92px);translate(0,-92px) rotate(12deg) translate(0,92px);translate(0,-92px) rotate(-6deg) translate(0,92px);none")+c(0,82,12,"i","up",.6,"sway")}],
  ["Death",function(){return c(0,0,62,"r","gr",0)+c(0,0,64,"i","fa",.1,"@translate(-170px,-40px);translate(-90px,-22px);translate(-14px,-4px)")+b(0,88,200,5,"i","gx",.4)}],
  ["Temperance",function(){return at(-38,-58,0,live(p(dome(38,1),"i","lt",0),"@none;rotate(38deg);rotate(38deg);none"))+at(38,52,0,p(dome(38,1),"i6","rt",0)+p(dome(28,1),"r","gy",1.5))+p("M-12 -38C10 -20 38 -10 38 50","r7","dr",1)}],
  ["The Devil",function(){return p("M-74 -40H74L0 98Z","i","dn")+p("M-74 -46L-62 -102L-28 -46Z","r","up",.4,"tilt")+p("M74 -46L62 -102L28 -46Z","r","up",.5,"tilt")}],
  ["The Tower",function(){return all(4,function(i){return b(0,80-i*42,64,38,"i","dn",.5-i*.1)})+b(0,-88,64,34,"i","dn",.5,"@none;none;translate(8px,-6px) rotate(8deg);translate(66px,60px) rotate(60deg);translate(66px,150px) rotate(95deg)")+p("M-92 -104L-40 -70L-62 -56L-6 -16","r8","dr",1.1)}],
  ["The Star",function(){return live(p(star(8,80,22),"i","gr"),"orb")+c(0,0,15,"r","gr",.5,"pul")+[[-76,-84],[76,-84],[-76,84],[76,84]].map(function(z,i){return at(z[0],z[1],0,p(star(4,15,4),"r","gr",.6+i*.12,"blink"))}).join("")}],
  ["The Moon",function(){return c(0,-28,58,"i","gr")+c(0,-28,58,"p","fa",0,"@translate(-150px,0);translate(-30px,-8px);translate(26px,-12px)")+p(wave(62,12),"i5","dr",.4,"sway")+p(wave(80,12),"r5","dr",.6,"sway")+p(wave(98,12),"i5","dr",.8,"sway")}],
  ["The Sun",function(){return c(0,0,40,"r","gr",0,"pul")+live(all(16,function(i){return at(0,0,i*22.5,b(0,-70,i%2?4:9,i%2?24:40,"i","gy",.3+i*.04))}),"orb")}],
  ["Judgement",function(){return p("M-90 -16V16L-20 42V-42Z","i","lt")+all(4,function(i){var r=26+i*22;return p("M"+(-14+r*.7)+" "+-r+"A"+r*1.1+" "+r*1.1+" 0 0 1 "+(-14+r*.7)+" "+r,i===1?"r8":"i8","dr",.4+i*.2,"blink")})}],
  ["The World",function(){return c(0,0,78,"i6","dr")+live(all(3,function(i){return X('ellipse rx="'+(18+i*24)+'" ry="78"',i===1?"r5":"i3","gx",.3+i*.15)}),"tilt")+b(0,0,156,3,"i","gx",.5)+b(0,-40,132,3,"i","gx",.6)+b(0,40,132,3,"i","gx",.7)}]
  ];

  var OWN=[
  ["The Edge",function(){return b(50,0,100,224,"i","rt",0,"@translate(60px,0);translate(-30px,0);none")+b(0,0,10,224,"r","dn",0,"@translate(60px,0);translate(-30px,0);none")}],
  ["The Grid",function(){return all(25,function(i){return b((i%5-2)*34,((i/5|0)-2)*34,28,28,i===13?"r":"i","gr",(i%5+(i/5|0))*.09,i===13?"spin":"")})}],
  ["The Compass",function(){return at(0,-78,0,live(b(0,68,7,140,"i","dn"),"@rotate(0);rotate(24deg);rotate(24deg)"))+at(0,-78,0,live(b(0,68,7,140,"i","dn"),"@rotate(0);rotate(-24deg);rotate(-24deg)"))+c(0,-78,12,"r","gr",.3)+p("M-56 50A58 22 0 1 0 56 50","r5","dr",1.3)}],
  ["The Staircase",function(){return all(6,function(i){return b(-80+i*32,98-i*15,33,20+i*32,"i","up",i*.1)})+c(0,0,11,"r","gr",.3,"@translate(-80px,58px);translate(-48px,20px);translate(-16px,-12px);translate(16px,-44px);translate(48px,-76px);translate(80px,-108px)")}],
  ["The Bridge",function(){return b(0,30,200,10,"i","gx")+b(-50,20,8,150,"i","up",.2)+b(50,20,8,150,"i","up",.3)+p("M-110 20Q-80 10 -50 -54Q0 60 50 -54Q80 10 110 20","i4","dr",.5)+b(0,18,26,12,"r","fa",.7,"@translate(-120px,0);translate(0,0);translate(80px,0)")}],
  ["The Door",function(){return b(0,10,104,188,"i","gy")+b(0,10,88,172,"r","fa",.4)+live(b(0,10,88,172,"i","fa",0)+c(30,10,5,"p","gr",.4),"@none;none;translate(-44px,0) scaleX(.25) translate(44px,0)")}],
  ["The Window",function(){return b(0,0,140,180,"i","gr")+[[-34,-44],[34,-44],[-34,44],[34,44]].map(function(z,i){return b(z[0],z[1],56,76,"p","gy",.3+i*.12)}).join("")+c(34,-44,18,"r","gr",.9,"bob")}],
  ["The Arch",function(){return all(9,function(i){return at(0,40,-80+i*20,p("M-13 -56L13 -56L17 -84L-17 -84Z",i===4?"r":"i",i===4?"dn":"gr",i===4?1:Math.min(i,8-i)*.16))})+b(-70,76,28,54,"i","up")+b(70,76,28,54,"i","up")}],
  ["The Lighthouse",function(){return at(0,-66,0,live(p("M0 0L170 -38V38Z","r","fa",.5),"@rotate(-50deg);rotate(40deg);rotate(200deg);rotate(330deg)"))+p("M-17 -54H17L30 104H-30Z","i","up")+b(0,-66,24,20,"i","dn",.2)+b(0,10,46,12,"p","gx",.5)}],
  ["The Kite",function(){return live(p("M0 -92L46 -36L0 50L-46 -36Z","i","up")+p("M0 -92L46 -36H0Z","r","fa",.5)+p("M0 -36L-46 -36L0 50Z","r","fa",.7)+p("M0 50Q-26 68 0 82T-4 112","i4","dr",.6),"@translate(-50px,70px) rotate(-24deg);translate(24px,-6px) rotate(20deg);translate(-8px,6px) rotate(-10deg);rotate(8deg)")}],
  ["The Anchor",function(){return live(c(0,-76,15,"r7","gr",.2)+b(0,8,10,150,"i","dn")+b(0,-38,62,9,"i","gx",.3)+p("M-64 24A64 62 0 0 0 64 24","i10","dr",.4),"@translate(0,-60px) rotate(8deg);translate(0,6px) rotate(-6deg);rotate(4deg);none")}],
  ["The Ladder",function(){return at(0,0,12,b(-28,0,8,250,"i","up")+b(28,0,8,250,"i","dn",.1)+all(8,function(i){return b(0,98-i*28,56,7,i===5?"r":"i","gx",.2+i*.1)}))}],
  ["The Clock",function(){return c(0,0,80,"i","gr")+all(12,function(i){return at(0,0,i*30,b(0,-68,i%3?3:7,12,"p","fa",.2+i*.04))})+live(b(0,-24,8,48,"p","gy",.4),"@rotate(0);rotate(60deg)")+live(b(0,-30,5,64,"r","gy",.5),"@rotate(0);rotate(360deg);rotate(720deg)")+c(0,0,7,"r","gr",.5)}],
  ["The Wave",function(){return all(8,function(i){return p(wave(-84+i*25,20),(i===3?"r":"i")+(3+i),"dr",i*.1,i%2?"sway":"bob")})}],
  ["The Mountain",function(){return c(34,-46,24,"r","up",.5,"@translate(0,110px);translate(0,-16px);none")+p("M-120 104L-34 -62L50 104Z","i","up")+p("M-20 104L46 -4L120 104Z","i","up",.2)+p("M-34 -62L-52 -26L-38 -34L-28 -22L-15 -26Z","p","fa",.8)}],
  ["The Umbrella",function(){return at(0,-6,0,p(dome(80),"r","gx",.3))+p("M0 -6V70A14 14 0 0 1 -28 70","i7","dr",.1)+all(9,function(i){return b(-84+i*21,-98,3,15,"i","fa",.1*i,"@translate(0,-30px);translate(0,"+(20+Math.abs(i-4)*13)+"px);translate(0,-30px);translate(0,"+(12+Math.abs(i-4)*13)+"px)")})}],
  ["The Key",function(){return live(c(0,-56,30,"i12","dr")+b(0,28,12,112,"i","dn",.2)+b(17,56,24,11,"r","gx",.6)+b(14,76,18,11,"r","gx",.7),"@none;none;scaleX(.08);scaleX(-1);scaleX(-1)")}],
  ["The Needle",function(){return p("M-5 -90H5L1 96H-1Z","i","dn")+p("M-110 60C-60 -20 -30 90 0 -74C30 -190 50 60 110 -10","r4","dr",.5,"bob")+b(0,-77,2,14,"p","fa",.3)}],
  ["The Chair",function(){return b(-34,-36,10,120,"i","dn")+b(0,24,78,11,"r","lt",.3)+b(-34,64,10,70,"i","up",.1)+b(34,64,10,70,"i","up",.2)+all(3,function(i){return b(6,-88+i*26,60,6,"i","gx",.6+i*.12,"blink")})}],
  ["The Pendulum",function(){return b(0,-100,90,9,"i","gx")+live(b(0,-22,3,150,"i","gy")+c(0,62,23,"r","gr",.2),"@translate(0,-98px) rotate(34deg) translate(0,98px);translate(0,-98px) rotate(-30deg) translate(0,98px);translate(0,-98px) rotate(25deg) translate(0,98px);translate(0,-98px) rotate(-19deg) translate(0,98px);translate(0,-98px) rotate(12deg) translate(0,98px)")+p("M-58 66A165 165 0 0 0 58 66","i3","dr",.6)}],
  ["The Lemon",function(){return live(c(0,0,70,"r","gr")+c(0,0,58,"p","gr",.15)+all(8,function(i){return at(0,0,i*45,p("M0 -8L17 -46A50 50 0 0 0 -17 -46Z","r","gr",.3+i*.08))}),"orb")+c(66,-84,9,"i","dn",.9,"bob")}],
  ["The Echo",function(){return all(7,function(i){return b(0,0,172-i*26,206-i*31,i%2?"p":i===6?"r":"i","gr",i*.13,i===6?"pul":"")})}]
  ];

  /* the four suits, z = how many */
  var W=function(h,q,t,l,a){return b(0,0,11,h,q||"i",a||"gy",t,l)},
      U=function(r,q,t,l,a){return p(dome(r,1),q||"i",a||"dn",t,l)},
      S=function(h,q,t,l,a){return p("M0 "+-h/2+"L"+h*.085+" "+h/2+"H"+-h*.085+"Z",q||"i",a||"up",t,l)},
      O=function(r,q,t,l,a){return c(0,0,r,q||"i",a||"gr",t,l)};
  function red(i,j){return i===j?"r":"i"}
  var WAND=[
    function(){return at(0,0,18,W(200,"r",0,"tilt"))},
    function(){return at(0,0,45,W(210,"i"))+at(0,0,-45,W(210,"r",.3))},
    function(z){return all(z,function(i){return at(-52+i*52,0,0,W(190-i*44,red(i,1),i*.2,"bob"))})},
    function(z){return all(z,function(i){return at(0,0,i*90,at(0,-62,90,W(124,red(i,0),i*.2)))})},
    function(z){return live(all(z,function(i){return at(0,0,i*72,at(0,-52,0,W(84,red(i,0),i*.12)))}),"orb")},
    function(z){return all(z,function(i){return at(-70+i*28,0,i%2?16:-16,W(170,red(i,3),i*.1,"",i%2?"up":"dn"))})},
    function(z){return all(z,function(i){return at(0,104,-54+i*18,at(0,-100,0,W(180,red(i,5),Math.abs(i-3)*.14)))})},
    function(z){return all(z,function(i){return at(0,-91+i*26,90,W(160,red(i,2),i*.09,i%2?"bob":"",i%2?"up":"dn"))})},
    function(z){return all(z,function(i){var g=i-4;return at(g*19,0,0,W(200-Math.abs(g)*38,red(i,4),Math.abs(g)*.13,"pul"))})},
    function(z){return all(z,function(i){return i<5?at(-64+i*32,0,0,W(210,red(i,1),i*.1)):at(0,-64+(i-5)*32,90,W(190,red(i,7),.4+i*.07))})}],
  CUP=[
    function(){return at(0,-34,0,U(74,"i")+p(dome(60,1),"r","gy",.8))+b(0,62,10,50,"i","up",.2)+b(0,90,80,9,"i","gx",.4)},
    function(){return at(-34,0,90,U(64,"i",0,"",""))+at(34,0,-90,U(64,"r",.3,"",""))},
    function(z){return all(z,function(i){return at(0,-78+i*58,0,U(46-i*4,red(i,1),.5-i*.2,"tilt"))})},
    function(z){return all(z,function(i){return at(i%2?42:-42,i<2?-64:28,i*90,U(38,red(i,2),i*.15,"spin","gr"))})},
    function(z){return all(z,function(i){return at([-50,50,0,-50,50][i],[-84,-84,-20,42,42][i],0,U(36,red(i,2),i*.12,i===2?"pul":""))})},
    function(z){return live(all(z,function(i){return at(0,0,i*60,at(0,-44,180,U(28,red(i,0),i*.1,"","gr")))}),"bro")},
    function(z){return all(z,function(i){return at(0,92-i*26,i%2?180:0,U(70-i*8,red(i,4),i*.11,"",i%2?"lt":"rt"))})},
    function(z){return all(z,function(i){return at(i%2?44:-44,-88+(i>>1)*50,0,U(36,red(i,5),i*.08,i%2?"bob":"","gx"))})},
    function(z){return all(z,function(i){return at((i%3-1)*58,-74+(i/3|0)*64,(i%3+(i/3|0))%2?180:0,U(26,red(i,4),i*.07,"tilt","gr"))})},
    function(z){return all(z,function(i){var r=i<4?0:i<7?1:i<9?2:3,o=[0,4,7,9][r];return at((i-o)*46-[69,46,23,0][r],70-r*50,0,U(21,red(i,9),i*.09))})}],
  SWORD=[
    function(){return S(206,"i")+b(0,48,92,10,"r","gx",.5)},
    function(){return live(at(0,0,40,S(200,"i",0,"","up"))+at(0,0,-40,S(200,"r",.25,"","up")),"@rotate(-30deg) scale(.7);rotate(8deg);none")},
    function(z){return c(0,24,40,"r","gr",0,"pul")+all(z,function(i){return at(0,24,-40+i*40,at(0,-20,180,S(170,"i",.4+i*.2)))})},
    function(z){return all(z,function(i){return at(0,i<3?-76+i*34:76,90,S(176,red(i,3),i*.15,i<3?"":"sway"))})},
    function(z){return live(all(z,function(i){return at(0,0,i*72,at(0,-54,0,S(96,red(i,0),i*.1)))}),"bro")},
    function(z){return all(z,function(i){return at(-70+i*28,i%2?16:-16,i%2?180:0,S(170,red(i,2),i*.1))})},
    function(z){return all(z,function(i){return at(-78+i*26,0,0,live(S(120+i*12,red(i,6),i*.08),"@translate(0,"+(i%2?60:-60)+"px);none;translate(0,"+(i%2?-14:14)+"px);none"))})},
    function(z){return live(all(z,function(i){return at(0,0,i*45,at(0,-56,180,S(84,red(i,3),i*.08)))}),"tilt")+c(0,0,10,"r","gr",.8,"pul")},
    function(z){return all(z,function(i){return at(i%2?14:-14,-92+i*23,i%2?90:-90,S(150,red(i,4),i*.08,"",i%2?"dn":"up"))})},
    function(z){return all(z,function(i){return at(0,100,-63+i*14,at(0,-104,0,S(176,red(i,7),i*.07)))})}],
  COIN=[
    function(){return O(78,"i")+O(56,"p",.2)+O(34,"r",.4,"pul")},
    function(){return at(0,-46,0,O(40,"i",0,"@translate(0,92px);none;translate(0,92px);none"))+at(0,46,0,O(40,"r",0,"@translate(0,-92px);none;translate(0,-92px);none"))},
    function(z){return live(all(z,function(i){return at(0,0,i*120,at(0,-44,0,O(36,red(i,0),i*.15)))}),"orb")},
    function(z){return all(z,function(i){return at(i%2?43:-43,i<2?-43:43,0,O(38,i===1?"r":i===2?"i8":"i",i*.14,"pul"))})},
    function(z){return all(z,function(i){return at(-68+i*34,0,0,live(O(17,red(i,2),i*.08),"@translate(0,-90px);translate(0,80px);translate(0,"+(-70+i*34)+"px)"))})},
    function(z){return all(z,function(i){return at(0,60-i*24,0,X('ellipse rx="66" ry="17"',i%2?"p":red(i,4),"dn",i*.13)+X('ellipse rx="66" ry="17"',i===4?"r4":"i4","dn",i*.13))})},
    function(z){return O(20,"r",0,"pul")+live(all(z-1,function(i){return at(0,0,i*60,at(0,-66,0,O(20,"i",.2+i*.1)))}),"bro")},
    function(z){return all(z,function(i){var r=88-i*11;return c(0,0,r,i===6?"r5":"i5","dr",i*.1,i%2?"tilt":"")})},
    function(z){return all(z,function(i){return at((i%3-1)*56,((i/3|0)-1)*56,0,O(8+i*2.4,red(i,8),i*.08,"pul"))})},
    function(z){return all(z,function(i){var g=i*.9,r=14+i*8;return at((r*Math.cos(g)).toFixed(1),(r*Math.sin(g)).toFixed(1),0,O(5+i*1.7,red(i,9),i*.1,"bob"))})}];

  /* people of the court: blank shapes, no face. m = the sign of the suit */
  var SIGN=[function(h,q,t,l){return W(h,q,t,l)},function(h,q,t,l){return at(0,-h/4,0,U(h/2,q,t,l))},function(h,q,t,l){return S(h*1.15,q,t,l)},function(h,q,t,l){return O(h/2.3,q,t,l)}];
  var COURT=[
    ["Page","P",function(m,s){return c(-26,-54,26,"i","dn",.1)+b(-26,42,[52,64,40,58][s],124,"i","up")+at(50,[10,-20,30,-50][s],0,m(84,"r",.5,["tilt","bob","swing","pul"][s]))}],
    ["Knight","Kn",function(m,s){return live(at(0,40,0,p(dome(74-s*5),"i","lt"))+c(34,-58,22,"i","rt",.2)+p("M-20 -20L34 -40L52 20Z","i","up",.2)+at(-34,-52,[-30,0,30,0][s],m(80,"r",.5)),["@translate(-60px,20px) rotate(-10deg);translate(20px,-10px) rotate(6deg);translate(-6px,4px) rotate(-5deg);none","@translate(0,70px);translate(0,-22px);translate(0,12px);none","@translate(90px,0) rotate(14deg);translate(-20px,0) rotate(-9deg);none","@scale(.6);scale(1.1) rotate(5deg);scale(.97) rotate(-4deg);none"][s])+all(3,function(i){return b(-50+i*30,66+i*16,110,5,"i","rt",.4+i*.12,"sway")})}],
    ["Queen","Q",function(m,s){return all(4,function(i){var r=92-i*20;return at(0,100,0,p(dome(r),i%2?"p":"i","up",i*.12))})+c(0,-26,24,"i","dn",.3)+all(5,function(i){return at(0,-26,-60+i*30,s%2?c(0,-42,6,"r","gr",.6+i*.08):b(0,-42,5,18,"r","gy",.6+i*.08))})+at(0,78,0,m(38,"r",.9,["spin","bob","tilt","pul"][s]))}],
    ["King","K",function(m,s){return b(0,54,160,100,"i","up")+c(0,-28,28,"i","dn",.2)+p(["M-40 -62V-100L-20 -80L0 -104L20 -80L40 -100V-62Z","M-40 -62V-98H-22V-80H-9V-98H9V-80H22V-98H40V-62Z","M-40 -62L-30 -104L-20 -62L-10 -104L0 -62L10 -104L20 -62L30 -104L40 -62Z","M-40 -62V-84A13.3 13.3 0 0 1 -13.4 -84A13.3 13.3 0 0 1 13.3 -84A13.3 13.3 0 0 1 40 -84V-62Z"][s],"r","dn",.6,"bob")+at(0,54,0,m(70,"p",.5,["tilt","pul","spin","blink"][s]))}]
  ];
  var SUIT=[["Wands",WAND],["Cups",CUP],["Swords",SWORD],["Pentacles",COIN]],NUM="Ace Two Three Four Five Six Seven Eight Nine Ten".split(" ");

  var name,num,art;
  if(k<22){name=ARC[k][0];num=ro(k);art=ARC[k][1]()}
  else if(k<78){
    var s=(k-22)/14|0,j=(k-22)%14,T=SUIT[s];
    if(j<10){name=NUM[j]+" of "+T[0];num=j?j+1:"A";art=T[1][j](j+1)}
    else{var C=COURT[j-10];name=C[0]+" of "+T[0];num=C[1];art=C[2](SIGN[s],s)}
  }else{name=OWN[k-78][0];num=ro(k-56);art=OWN[k-78][1]()}

  /* ---- the card's own look, arrival and back change too */
  var tone=k%7===3?2:k%2,COL=[["#000","#fff","#000","#e30613"],["#fff","#000","#fff","#e30613"],["#fff","#e30613","#000","#fff"]][tone];
  var IN=[
    "translateY(-130vh) rotateZ(-20deg)","translateY(130vh) rotateX(70deg)","translateX(-130vw) rotateZ(-90deg)","translateX(130vw) rotateZ(50deg)",
    "scale(.01) rotateY(360deg)","translateZ(-4000px) rotateZ(90deg)","translate(-90vw,-90vh) rotateZ(-200deg)","translate(90vw,90vh) rotateZ(140deg)",
    "rotateY(90deg) scaleY(1.6)","translateY(-130vh) rotateX(-360deg)","scale(6) rotateZ(20deg)"][k%11];
  var BACK=["repeating-linear-gradient(0deg,var(--i) 0 6px,var(--p) 6px 14px)","radial-gradient(var(--i) 32%,var(--p) 35%) 0 0/20% 12.5%","repeating-radial-gradient(circle,var(--i) 0 7px,var(--p) 8px 16px)",
    "repeating-linear-gradient(45deg,var(--i) 0 8px,var(--p) 8px 18px)","linear-gradient(90deg,var(--p) 47%,var(--r) 47% 53%,var(--i) 53%)","conic-gradient(var(--i) 25%,var(--p) 0 50%,var(--i) 0 75%,var(--p) 0) 0 0/25% 16%"][k%6];

  css+="#open{--i:"+COL[2]+";--p:"+COL[1]+";--r:"+COL[3]+";position:fixed;inset:0;z-index:99;overflow:hidden;direction:ltr;cursor:pointer;touch-action:none;perspective:1400px;-webkit-tap-highlight-color:transparent}"+
  "#open:not(.go) *{animation-play-state:paused!important}"+
  "#open .half{position:absolute;top:0;bottom:0;width:calc(50% + 1px);background:"+COL[0]+"}#open .l{left:0;animation:opl .55s 4.5s cubic-bezier(.7,0,.2,1) both}#open .h{right:0;animation:oph .55s 4.5s cubic-bezier(.7,0,.2,1) both}"+
  "@keyframes opl{to{transform:translateX(-101%)}}@keyframes oph{to{transform:translateX(101%)}}"+
  "#open .place{--h:min(64vh,112vw,720px);position:absolute;left:50%;top:calc(50% - 7vh);width:calc(var(--h)*.625);height:var(--h);margin:calc(var(--h)/-2) 0 0 calc(var(--h)*-.3125);transform-style:preserve-3d;animation:opout .35s 3.95s cubic-bezier(.6,0,1,.6) both}"+
  "@keyframes opout{to{transform:rotateY(90deg)}}"+
  "#open .card{position:absolute;inset:0;transform-style:preserve-3d;animation:opin .7s cubic-bezier(.2,.7,.25,1) both}#open .turn{position:absolute;inset:0;transform-style:preserve-3d;animation:optu .55s .55s cubic-bezier(.5,0,.2,1) both}@keyframes optu{from{transform:"+(k%3?"rotateY(":"rotateX(")+(k%2?-180:180)+"deg)}}@keyframes opin{from{transform:"+IN+"}}"+
  "#open .face{position:absolute;inset:0;width:100%;height:100%;background:var(--p);backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden}"+
  "#open .back{transform:rotateY(180deg);background:"+BACK+";border:10px solid var(--p);outline:0}"+
  "#open text{font-family:'Inter Tight','Helvetica Neue',Helvetica,Arial,sans-serif;font-weight:750;letter-spacing:-.02em;fill:var(--i)}"+
  "#open .line{position:absolute;left:50%;top:0;bottom:0;width:6px;margin-left:-3px;background:#e30613;transform:scaleY(0);transform-origin:50% 43%;animation:opline .3s 4.2s cubic-bezier(.3,0,.1,1) both,opgo .01s 4.52s both}@keyframes opline{to{transform:none}}@keyframes opgo{to{opacity:0}}"+
  "#open p{position:absolute;left:var(--pad);right:var(--pad);bottom:max(var(--pad),env(safe-area-inset-bottom));margin:0;color:"+COL[2]+";color:"+(tone?"#000":"#fff")+";font-weight:650;font-size:clamp(21px,2.3vw,32px);line-height:1.15;letter-spacing:-.015em;text-wrap:balance;animation:opt .4s .25s both,opt .25s 4.1s reverse forwards}@keyframes opt{from{opacity:0}}"+
  "#open .a{animation:.65s cubic-bezier(.2,.8,.2,1) both;transform-box:fill-box;transform-origin:center}"+
  "#open .up{animation-name:aup}#open .dn{animation-name:adn}#open .lt{animation-name:alt}#open .rt{animation-name:art}#open .gr{animation-name:agr}#open .gx{animation-name:agx}#open .gy{animation-name:agy;transform-origin:50% 100%}#open .fa{animation-name:afa}#open .dr{stroke-dasharray:1 2;animation-name:adr;animation-duration:1s}"+
  "@keyframes aup{from{transform:translateY(240px)}}@keyframes adn{from{transform:translateY(-240px)}}@keyframes alt{from{transform:translateX(-220px)}}@keyframes art{from{transform:translateX(220px)}}@keyframes agr{from{transform:scale(0)}}@keyframes agx{from{transform:scaleX(0)}}@keyframes agy{from{transform:scaleY(0)}}@keyframes afa{from{opacity:0}}@keyframes adr{from{stroke-dashoffset:1;opacity:0}1%{opacity:1}to{stroke-dashoffset:0}}"+
  "#open .spin,#open .nips,#open .pul,#open .bob,#open .sway,#open .tilt,#open .swing,#open .blink{transform-box:fill-box;transform-origin:center}#open .swing{transform-origin:50% 0}"+
  "#open .spin,#open .orb{animation:osp 2.9s 1.1s cubic-bezier(.45,0,.2,1) both}#open .nips,#open .bro{animation:osp 2.9s 1.1s cubic-bezier(.45,0,.2,1) reverse both}@keyframes osp{from{transform:rotate(-180deg)}to{transform:rotate(0)}}"+
  "#open .pul{animation:opu .6s 1.7s ease-in-out infinite alternate}@keyframes opu{to{transform:scale(1.14)}}#open .bob{animation:obo .7s 1.6s ease-in-out infinite alternate}@keyframes obo{to{transform:translateY(-9px)}}#open .sway{animation:osw .8s 1.6s ease-in-out infinite alternate}@keyframes osw{to{transform:translateX(12px)}}"+
  "#open .tilt{animation:oti .8s 1.3s ease-in-out infinite alternate}@keyframes oti{from{transform:rotate(-7deg)}to{transform:rotate(7deg)}}#open .swing{animation:osg .7s 1.3s ease-in-out infinite alternate}@keyframes osg{from{transform:rotate(-16deg)}to{transform:rotate(16deg)}}#open .blink{animation:obl .45s 1.9s ease-in-out infinite alternate}@keyframes obl{to{opacity:.35}}"+
  /* less movement asked by the visitor's device: the card, still, then the page */
  "@media (prefers-reduced-motion:reduce){#open .place *,#open .place{animation:none!important}#open .line{display:none}#open .half{animation-name:opf}@keyframes opf{to{opacity:0}}#open .place{transition:opacity .3s}#open.end .place{opacity:0}}";

  var o=document.createElement("div"),st=document.createElement("style");
  st.textContent=css;o.id="open";
  o.innerHTML='<div class="half l"></div><div class="half h"></div><div class="place"><div class="card"><div class="turn"><div class="face back"></div><svg class="face" viewBox="-100 -160 200 320" role="img"><defs><clipPath id="oc"><path d="M-100 -116H100V116H-100Z"/></clipPath></defs><g clip-path="url(#oc)">'+art+'</g><text x="-86" y="-127" font-size="26">'+num+'</text><text x="-86" y="144" font-size="18">'+name+'</text></svg></div></div></div><div class="line"></div><p lang="en"></p>';
  o.querySelector("svg").setAttribute("aria-label",name);
  o.querySelector("p").textContent=(me&&me.dataset.text||"").replace(/\bI /g,"I\u00a0");
  document.head.appendChild(st);document.body.appendChild(o);

  /* the site waits behind; its red edge starts where the card closed */
  window.OPENING=true;
  var done=false,left=false,timers=[];
  function reveal(){if(left)return;left=true;o.classList.add("end");window.OPENING=false;dispatchEvent(new Event("opened"))}
  function end(){if(done)return;done=true;timers.forEach(clearTimeout);reveal();o.remove();st.remove()}
  function go(){
    if(o.classList.contains("go")||done)return;
    if(document.hidden)return document.addEventListener("visibilitychange",go,{once:true});
    o.classList.add("go");
    timers=[setTimeout(reveal,4480),setTimeout(end,5080)];
  }
  function skip(){if(done)return;reveal();o.style.transition="opacity .25s";o.style.opacity=0;o.style.pointerEvents="none";setTimeout(end,260)}
  o.addEventListener("click",skip);
  addEventListener("keydown",function(e){if(!done&&/^(Escape|Enter| )$/.test(e.key)){e.preventDefault();skip()}});
  setTimeout(go,500);
  try{document.fonts.load('700 20px "Inter Tight"').then(go,go)}catch(e){go()}
})();
