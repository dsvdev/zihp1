// Pen studies for the chapter openings. All coordinates are local to the paper.
function sketch(subject){
 let seed=73
 const rnd=()=> (seed=seed*16807%2147483647)/2147483647
 let art=''
 const ink='#38261b',wash='#bc8e54',paper='#f2e3bf'
 const path=(d,w=1.35,fill='none',opacity=1)=>art+='<path d="'+d+'" stroke-width="'+w+'" fill="'+fill+'" opacity="'+opacity+'"/>'
 function line(x,y,u,v,w=1,o=.84){
  const n=()=>rnd()*2-1
  path('M'+(x+n())+' '+(y+n())+' Q'+((x+u)/2+n()*1.8)+' '+((y+v)/2+n()*1.8)+' '+(u+n())+' '+(v+n()),w*(.76+rnd()*.5),'none',o)
 }
 const oval=(x,y,r,h=r,w=1.2,f='none')=>art+='<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+h+'" stroke-width="'+w+'" fill="'+f+'"/>'
 const group=(x,y,z,draw)=>{art+='<g transform="translate('+x+' '+y+') scale('+z+')">';draw();art+='</g>'}
 function tree(x,y,z){
  group(x,y,z,()=>{
   path('M-3 0 Q4-57-10-113 L1-61 7-98 2-59 4 0Z',1,ink)
   for(let j=0;j<18;j++){
    let dir=j%2?1:-1,h=-20-rnd()*76,a=dir*(12+rnd()*24),b=h-12-rnd()*23
    line(0,h,a,b,1.1)
    for(let i=0;i<6;i++)line(a*i/6,h+(b-h)*i/6,a*(i+1)/6+dir*rnd()*11,h+(b-h)*i/6-rnd()*22,.8)
   }
  })
 }
 function house(x,y,z){
  group(x,y,z,()=>{
   path('M0 0L0-85 45-137 95-76 95 3Z',1.8,paper)
   path('M95 3L95-76 174-92 173-9Z',1.7,'#c6a674')
   path('M124-118L122-163 137-165 139-119Z',1.2,paper)
   path('M-10-78L43-149 128-154 183-89 93-72 43-141-3-73Z',2,ink)
   path('M44-148L128-154 182-93 95-80Z',1,'#c9ad7e')
   for(let i=0;i<44;i++)line(45+i*1.94,-148-i*.13,95+i*2,-80-i*.29,1.2)
   for(let j=0;j<6;j++)line(43+j*8.6,-146+j*11,128+j*9,-152+j*10,1.1)
   for(let j=0;j<17;j++){
    line(96,-76+j*4.5,174,-90+j*4.75,.9)
    line(1,-72+j*4.3,94,-70+j*4.35,.8,.55)
   }
   for(let i of [3,20,69,92,118,151,172])line(i,i>95?-79:-73,i,i>95?-6:1,2.4)
   path('M0-76L95-73 M23-103L70-103 M44-140L44-74 M3-39L91-37 M96-41L172-53 M3-71L19-40 3-5 M91-72L69-39 91 0 M119-75L150-11 M150-82L119-7',2.4)
   path('M29 0L30-33Q42-42 57-33L58 0Z',1.3,ink)
   for(let i of [29,56,103,156])path('M'+i+' -66h10v16h-10z',1,ink)
   for(let i=0;i<13;i++)line(98+i*6,-75-i*1.1,100+i*6,-65-i*1.1,1.5)
  })
 }
 function wheel(x,y,r){
  oval(x,y,r,r,2,paper);oval(x,y,r-4,r-4,2)
  for(let i=0;i<16;i++){
   let t=i*Math.PI/8,a=Math.cos(t),b=Math.sin(t)
   line(x,y,x+r*a,y+r*b,1.8)
   line(x+(r-4)*a,y+(r-4)*b,x+(r+3)*a,y+(r+3)*b,3)
  }
  oval(x,y,r*.16,r*.16,1,ink)
 }
 function river(){
  for(let i=0;i<130;i++){
   let y=193+rnd()*59,x=32+rnd()*405
   line(x,y,x+(rnd()*49+2)*(260-y)/60,y-rnd()*2,.45+rnd(),.64)
  }
  for(const x of [34,52,79,406,433,461]){
   for(let i=0;i<16;i++)line(x,220,x-19+rnd()*34,215-rnd()*32,1)
  }
 }
 function hills(){
  path('M15 175Q92 103 155 139T275 125Q330 97 370 126Q401 83 481 145L454 182H36Z',0,wash,.17)
  path('M10 173q83-59 139-37t132-13q36-29 91 3q42-44 112 20',1)
  for(let i=0;i<70;i++){
   let x=rnd()*430+32,y=145+Math.sin(x*.04)*12+rnd()*14
   line(x,y,x-9,y+8,.7,.5)
  }
  for(let i=0;i<5;i++)group(311+rnd()*120,32+rnd()*43,.45+rnd()*.62,()=>path('M0 0Q9-2 14 7Q19-5 31-4',2))
 }
 function bank(){
  path('M15 201Q57 193 115 189 T251 191L364 184Q415 179 473 204',2)
  for(let i=0;i<135;i++){
   let x=38+rnd()*414,y=188+Math.cos(x*.014)*5+rnd()*17
   line(x,y,x-5-rnd()*14,y+3+rnd()*3,.9)
  }
 }
 function cart(){
  path('M111 161L377 156 386 169 105 175Z',2,ink)
  path('M150 154L130 74Q131 35 193 39L323 41Q353 43 358 83L339 156Z',2,paper)
  path('M141 75L348 78 330 144 158 145Z',2,'#ac8655')
  for(let x of [155,222,287])path('M'+x+' 84 h48 l-3 36h-40z',2,ink)
  for(let j=0;j<8;j++)line(150,45+j*3,329,46+j*3,.85)
  for(let j=0;j<4;j++)line(160,129+j*5,331,129+j*5,1.4)
  line(369,161,470,180,4);wheel(163,173,42);wheel(328,176,35)
 }
 switch(subject){
 case 's1':
  hills();tree(105,187,.89);tree(395,185,1.22);tree(420,193,.8)
  house(300,185,.51);house(128,192,1.02);bank()
  for(let i=0;i<16;i++)line(250+Math.cos(i*.393)*51,167+Math.sin(i*.393)*51,265+Math.cos(i*.393)*51,164+Math.sin(i*.393)*51,3)
  wheel(248,168,50);river()
  break
 case 'road':case 's6':
  hills();tree(99,187,1.15);tree(416,184,.83);bank();cart();break
 case 's2':
  hills();tree(97,194,1.14);house(345,166,.48);bank();river()
  path('M119 179L370 167 330 207 174 214Z',2,paper)
  for(let i=0;i<5;i++)line(131+9*i,184+6*i,360-7*i,174+6*i,1.7)
  line(174,184,177,73,4);line(318,178,320,99,4);path('M24 42Q174 98 472 77',2)
  break
 case 's3':
  tree(112,201,1.1);tree(402,204,.76);bank()
  path('M150 157V212Q245 246 348 211L350 156Z',2,paper)
  oval(250,156,100,21,2,paper);oval(250,155,86,13,1,ink)
  for(let i=0;i<3;i++){path('M151 '+(169+i*16)+'q97 36 196 0',1.4);for(let j=0;j<6;j++){let x=160+j*31+i%2*13,y=172+16*i+Math.sin((x-150)*.016)*15;line(x,y,x-2,y+14)}}
  path('M169 153V65h10v88zM318 154V60h10v94zM126 81L201 12 315 19 374 86 237 90 200 27 143 84Z',2,ink)
  for(let i=0;i<27;i++)line(203+i*4,15,239+i*5,88,2,.48)
  line(169,105,334,105,6);line(237,105,237,164);break
 case 's4':
  hills();house(330,161,.63);tree(89,180,.76)
  path('M42 192L45 143Q250 74 453 139L460 196H416C415 115 320 116 319 196H301C296 91 196 91 192 196H176C175 125 82 122 82 196Z',2,paper)
  path('M43 149Q249 81 451 146 M44 160Q249 92 453 157',1.6)
  for(let i=0;i<65;i++){const x=43+i*6.35,y=144-Math.sin(i*.049)*30;line(x,y,x-2,y+13,1)}
  river();break
 case 's5':
  hills()
  for(let j=0;j<6;j++)house(76+j*52,156,.46+rnd()*.38)
  house(59,201,.81);house(294,191,.81);bank();break
 }
 return '<svg class="study" aria-hidden="true" viewBox="0 0 500 260" stroke="'+ink+'" fill="none" stroke-linecap="round" stroke-linejoin="round">'+art+'</svg>'
}
function marginalia(type){
 const studies={
  grain:'<g id="ear"><path d="M66 103Q70 58 63 8M66 64Q37 43 48 32L67 54M66 52Q48 37 49 23L66 43M67 43Q52 29 53 16L66 34M66 34Q57 21 59 12L66 28M66 61Q84 47 82 30L67 49M67 50Q82 30 80 22L67 40M66 39Q79 25 75 15L66 33M66 29L70 8Q62 17 66 29M66 85Q46 75 30 47Q55 65 66 85M67 77Q91 62 93 47Q74 66 67 77"/></g><use href="#ear" transform="rotate(-24 66 90)"/><use href="#ear" transform="rotate(22 66 90)"/><path d="M55 92l20-8-19 2 17 8-20-4M66 89q-34-7-32 1t32-1q34-18 25-2t-25 2"/>',
  letter:'<path d="M6 38L107 13 130 74 28 99Z M8 39L72 63 106 14 M26 98L55 57 M129 73L88 43 M13 43L68 67 M70 66L100 26 M22 88l10-4m-9 1l13-6m-15 2l12-6m-13 3l9-5 M117 70l6-3m-12 1l11-5m-16 4l14-7"/><path fill="#8a372a" d="M56 59q-4-10 5-11l7-3 10 2 4 9-5 12-10 2-9-5z"/><circle cx="69" cy="57" r="9"/>',
  kettle:'<path d="M39 46Q31 3 68 8Q107 7 98 50L93 44Q101 13 67 12Q37 13 43 45Z M42 47Q21 61 36 87 Q69 105 99 86Q114 67 95 47Z M43 43Q64 25 93 43 M65 35q-8-9 2-9t2 9 M39 44Q60 52 98 44Q73 34 39 44M33 59Q20 61 11 35L1 34Q9 45 14 67Q21 79 31 77M103 60C131 21 142 75 103 80L104 75C137 63 126 36 104 66 M38 85Q72 98 99 84 M31 60L44 51M32 65l15-14M32 70l17-17M33 74l18-18M34 79l12-12M36 81l9-9M39 84l12-11 M85 87l20-21M76 88l28-28M66 89l36-35M94 86l10-11M56 87l11-10M50 86l8-8M30 98l71-3M47 102l76-6"/>',
  cask:'<path d="M42 20Q25 54 42 94Q73 109 98 92Q111 49 97 20 M45 21Q30 54 46 95M51 24Q39 58 53 98M60 26Q54 63 61 99M70 27L71 99M81 26Q85 63 80 97M90 24Q102 64 90 96 M37 34Q69 52 102 34 M36 39Q70 57 103 39M36 75Q69 93 102 75M38 81Q69 98 101 81"/><ellipse cx="70" cy="20" rx="28" ry="8"/><ellipse cx="70" cy="20" rx="24" ry="5"/>',
  cup:'<path d="M11 68Q22 103 58 90Q72 85 77 63L125 23Q131 14 119 16L66 52Q31 42 11 68Z M12 68Q42 91 77 63M19 65Q43 48 65 59Q55 78 19 65 M25 85l7-7m0 11l10-10m-3 12l12-12m-5 13l16-16 M68 57L119 21 M5 96l62-2"/>',
  heron:'<path d="M6 22L47 18Q82 0 84 23Q88 37 66 45Q56 48 79 49Q100 43 121 79L94 72Q55 80 53 54Q48 43 65 35Q95 17 50 24Z M71 50Q92 46 112 74L90 62 102 71 81 62 95 71 76 63 87 71 70 63M76 74L78 91 74 102 62 105M85 74L96 91 96 101 85 105 M74 18Q96 17 100 8M72 17Q90 10 93 2"/><circle cx="62" cy="19" r="1.7" fill="currentColor"/>'}
 return '<svg class="doodle" viewBox="0 0 136 112" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+studies[type]+'</svg>'
}
