/* Chapter experiments. Each frame is a self-contained vector figure so the same
   physical model supplies both the interactive guide and the print edition. */
(() => {
  "use strict";
  const C = { ink: "#193a38", teal: "#14635b", mint: "#b7ded0", darkMint: "#488777",
    orange: "#c9562b", peach: "#f5cead", paper: "#faf9f4", grid: "#d7dfd8", pale: "#eaf2ea" };
  const esc = value => String(value).replace(/[&<>"']/g, char =>
    ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[char]);
  const val = (n, d=1) => (Object.is(n,-0) ? 0 : Number(n)).toLocaleString("en-US", {minimumFractionDigits:d, maximumFractionDigits:d});
  const round = (n, d=1) => Number(n.toFixed(d));
  const line = (x1,y1,x2,y2,stroke=C.ink,width=2,dash="") =>
    '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+stroke+'" stroke-width="'+width+'" '+(dash?'stroke-dasharray="'+dash+'"':'')+'/>';
  const rect = (x,y,w,h,fill,stroke="none",rx=0) =>
    '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.7"/>';
  const dot = (x,y,r,fill,stroke="none") => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="2.5"/>';
  const path = (d,stroke=C.ink,width=2,fill="none",dash="") => '<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round" '+(dash?'stroke-dasharray="'+dash+'"':'')+'/>';
  const txt = (x,y,label,opts={}) => '<text x="'+x+'" y="'+y+'" font-family="Arial, Helvetica, sans-serif" font-size="'+(opts.size||17)+'" font-weight="'+(opts.bold?700:400)+'" text-anchor="'+(opts.anchor||"start")+'" fill="'+(opts.color||C.ink)+'">'+esc(label)+'</text>';
  const arrow = (x1,y1,x2,y2,color=C.teal) => {
    const a=Math.atan2(y2-y1,x2-x1), onHead=sign=>[x2-8*Math.cos(a+sign*.49),y2-8*Math.sin(a+sign*.49)].join(" ");
    return line(x1,y1,x2,y2,color,2.8)+path("M "+onHead(-1)+" L "+x2+" "+y2+" L "+onHead(1),color,2.8);
  };
  const svg = (title,desc,body) => '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="225" viewBox="0 0 480 225" role="img" aria-label="'+esc(title+". "+desc)+'"><title>'+esc(title)+'</title><desc>'+esc(desc)+'</desc>'+rect(0,0,480,225,C.paper)+body+'</svg>';
  function axes({xmin,xmax,ymin,ymax,xt,yt,xlabel,ylabel}) {
    const l=58,r=447,t=35,b=171;
    const x=v=>l+(v-xmin)*(r-l)/(xmax-xmin), y=v=>b-(v-ymin)*(b-t)/(ymax-ymin);
    let base=txt(l,21,ylabel,{size:16,bold:true});
    for(const v of yt) base+=line(l,y(v),r,y(v),C.grid,1)+txt(l-9,y(v)+5,v,{size:15,anchor:"end"});
    for(const v of xt) base+=line(x(v),b,x(v),b+5,C.ink,1.5)+txt(x(v),b+22,v,{size:15,anchor:"middle"});
    base+=line(l,t,l,b,C.ink,1.6)+line(l,b,r,b,C.ink,1.6)+txt((l+r)/2,217,xlabel,{size:16,anchor:"middle",bold:true});
    function coords(fn,from=xmin,to=xmax,n=70) {
      return Array.from({length:n+1},(_,i)=>{const a=from+(to-from)*i/n; return [x(a).toFixed(2),y(fn(a)).toFixed(2)].join(" ");});
    }
    const curve=(fn,color=C.teal,from=xmin,to=xmax,dash="")=>path("M"+coords(fn,from,to).join(" L"),color,3,"none",dash);
    const area=(fn,from,to,color)=>path("M"+x(from)+" "+b+" L"+coords(fn,from,to).join(" L")+" L"+x(to)+" "+b+" Z","none",0,color);
    function marker(a,bv,color=C.orange) { return dot(x(a),y(bv),5.3,color,C.paper); }
    const guide=(a,bv)=>line(x(a),b,x(a),y(bv),C.orange,1.6,"4 4");
    return {base,x,y,curve,marker,guide,area};
  }
  const ctrl=(label,min,max,step,initial,unit)=>({label,min,max,step,initial,unit});
  const frame=(picture,caption,readings)=>({picture,caption,readings});
  const labs={};
  function add(id,title,intro,control,draw){labs[id]={title,intro,control,draw};}

  add("01","Between two table entries","A hypothetical liquid has Cₚ = 2.00 kJ/(kg·K) at 20 °C and 2.80 kJ/(kg·K) at 60 °C. Set the temperature and estimate Cₚ by linear interpolation.",ctrl("Temperature",20,60,1,35,"°C"),T=>{
    const cp=t=>2+(t-20)*.8/40, f=(T-20)/40;
    const a=axes({xmin:20,xmax:60,ymin:1.8,ymax:3,xt:[20,30,40,50,60],yt:[2,2.4,2.8],xlabel:"Temperature (°C)",ylabel:"Heat capacity [kJ/(kg·K)]"});
    const pic=a.base+a.curve(cp)+dot(a.x(20),a.y(2),5,C.teal)+dot(a.x(60),a.y(2.8),5,C.teal)+a.guide(T,cp(T))+a.marker(T,cp(T));
    return frame(pic,"The estimate at "+T+" °C lies "+val(f*100,1)+"% of the way from 2.00 to 2.80 kJ/(kg·K). Convert the result to J/(kg·K) by multiplying by 1,000.",[["Position in interval",val(100*f,1)+"%"],["Estimated Cₚ",val(cp(T),2)+" kJ/(kg·K)"],["In base energy units",val(cp(T)*1000,0)+" J/(kg·K)"]]);
  });
  add("02","Two views of one stream","On a 100 kg basis, a liquid stream contains methanol (32.04 kg/kmol) and water (18.015 kg/kmol). Adjust its methanol mass percentage and compare its mass and mole fractions.",ctrl("Methanol by mass",0,100,1,40,"%"),w=>{
    const nA=w/32.04,nB=(100-w)/18.015,x=nA/(nA+nB);
    function strip(y,f,label){
      let s=txt(34,y-10,label,{bold:true})+rect(34,y,412,26,C.peach)+rect(34,y,412*f,26,C.teal);
      if(f>.01&&f<.99) s+=line(34+412*f,y-2,34+412*f,y+28,C.ink,1.5);
      return s;
    }
    const pic=strip(42,w/100,"Fraction of total mass")+strip(116,x,"Fraction of total moles")+rect(35,175,16,16,C.teal)+txt(59,189,"Methanol")+rect(221,175,16,16,C.peach)+txt(245,189,"Water");
    return frame(pic,"On a 100 kg basis, "+w+" kg of methanol contributes "+val(nA,3)+" kmol. Dividing by "+val(nA+nB,3)+" kmol total gives the methanol mole fraction.",[["Methanol",val(nA,3)+" kmol"],["Total amount",val(nA+nB,3)+" kmol"],["Methanol mole fraction",val(x,3)]]);
  });
  add("03","Walk a differential manometer","Two equal-elevation taps carry water (1,000 kg/m³). Mercury (13,600 kg/m³) fills the U-bend. Increase the separation to move the left interface down and the right interface up. Use g = 9.81 m/s².",ctrl("Interface separation",0,24,1,12,"cm"),cm=>{
    const left=116+1.6*cm,right=116-1.6*cm,dp=(13600-1000)*9.81*cm/100/1000;
    const tube="M73 45 H153 V162 Q153 193 194 193 H229 Q270 193 270 162 V45 H325";
    const mercury="M153 "+left+" V162 Q153 193 194 193 H229 Q270 193 270 162 V"+right;
    const mid=(left+right)/2;
    let pic=path(tube,C.ink,21)+path(tube,C.mint,17)+'<path d="'+mercury+'" fill="none" stroke="#697c83" stroke-width="17" stroke-linecap="butt" stroke-linejoin="round"/>'+line(144.5,left,161.5,left,C.ink,1.5)+line(261.5,right,278.5,right,C.ink,1.5);
    pic+=txt(44,25,"Tap A",{bold:true})+txt(314,25,"Tap B",{bold:true})+line(170,left,388,left,C.darkMint,1.3,"4 4")+line(280,right,388,right,C.darkMint,1.3,"4 4");
    if(cm>0) pic+=line(377,right,377,left,C.orange,2.5)+line(371,right,383,right,C.orange,2)+line(371,left,383,left,C.orange,2);
    pic+=txt(387,mid+6,cm+" cm",{color:C.orange,bold:true})+txt(209,221,"Mercury",{anchor:"middle",size:15})+txt(210,67,"Water",{anchor:"middle",size:15});
    return frame(pic,"Walking from A to B gives Pₐ − Pᵦ = (ρHg − ρw)g Δh = "+val(dp,2)+" kPa. The equal tap heights cancel the common water head. "+(cm===0?"The interfaces are level and the tap pressures are equal.":"The lower mercury interface at A indicates the larger pressure."),[["Δh",val(cm/100,2)+" m"],["Density contrast","12,600 kg/m³"],["Pₐ − Pᵦ",val(dp,2)+" kPa"]]);
  });
  add("04","Concentrate a solution","A steady evaporator receives 100 kg/h of a 12 wt% salt solution. Assume the salt stays dissolved throughout this range and only water leaves as vapor. Change the target salt fraction to find the two outlet rates.",ctrl("Product salt fraction",15,60,1,30,"wt%"),pct=>{
    const prod=1200/pct,vap=100-prod;
    let pic=rect(174,72,112,91,C.pale,C.teal,20)+rect(178,117,104,27,C.mint,"none",5)+txt(230,106,"Evaporator",{anchor:"middle",bold:true,size:16});
    pic+=arrow(37,121,171,121)+arrow(230,70,230,36,C.orange)+arrow(286,142,431,142)+txt(36,96,"Feed")+txt(36,150,"100 kg/h",{bold:true});
    pic+=txt(246,38,"Water vapor")+txt(246,59,val(vap,1)+" kg/h",{color:C.orange,bold:true})+txt(331,122,"Product")+txt(332,170,val(prod,1)+" kg/h",{bold:true});
    pic+=txt(230,205,"12 kg/h salt remains in the liquid",{anchor:"middle",size:16});
    return frame(pic,"The salt balance fixes the liquid rate at 12 ÷ "+val(pct/100,2)+" = "+val(prod,2)+" kg/h. The total balance assigns the remaining "+val(vap,2)+" kg/h to water vapor.",[["Liquid product",val(prod,2)+" kg/h"],["Water vapor",val(vap,2)+" kg/h"],["Mass closure",val(prod+vap,0)+" kg/h"]]);
  });
  add("05","Purge an inert from a recycle loop","Fresh feed adds 2 kmol/h of inert at steady state. A separator sends all inert to its gas outlet. A splitter purges a fraction p of that gas and recycles the rest. Every rate shown refers to the inert alone.",ctrl("Gas fraction purged",5,100,1,20,"%"),pct=>{
    const p=pct/100,gas=2/p,rec=gas-2;
    let pic=rect(147,70,120,59,C.pale,C.teal,10)+txt(207,94,"Reactor +",{anchor:"middle",bold:true,size:16})+txt(207,115,"separator",{anchor:"middle",bold:true,size:16})+arrow(21,99,145,99);
    pic+=txt(22,78,"Fresh inert",{size:15})+txt(22,129,"2 kmol/h",{bold:true})+arrow(269,99,338,99)+dot(341,99,4,C.teal)+arrow(342,99,450,99,C.orange)+txt(371,77,"Purge",{color:C.orange,bold:true})+txt(291,68,"Gas",{size:15});
    const recyclePath=rec>0?path("M341 102 V172 H97 V131",C.teal,2.8)+arrow(97,132,97,102):path("M341 102 V172 H97 V102",C.grid,2,"none","5 5");
    pic+=recyclePath+txt(214,158,rec>0?"Recycle":"Recycle closed",{anchor:"middle",bold:true})+txt(214,199,val(rec,1)+" kmol/h inert",{anchor:"middle",size:16});
    return frame(pic,"At steady state, the purge must carry out the 2 kmol/h of inert entering in fresh feed. At a "+pct+"% purge the splitter receives 2/p = "+val(gas,2)+" kmol/h of inert.",[["Splitter inlet",val(gas,2)+" kmol/h"],["Inert recycled",val(rec,2)+" kmol/h"],["Inert purged","2.00 kmol/h"]]);
  });
  add("06","Track species with one extent","A closed batch starts with 40 mol A, 70 mol B and no C. The only reaction is A + 2B → C. Move the extent forward until the limiting reactant is exhausted.",ctrl("Reaction extent ξ",0,35,1,20,"mol"),z=>{
    const values=[40-z,70-2*z,z], labs=["A","B","C"], palette=[C.teal,C.darkMint,C.orange];
    let pic=txt(36,28,"Species inventory (mol)",{bold:true});
    for(let i=0;i<3;i++){
      const yy=51+i*48;
      pic+=txt(37,yy+17,labs[i],{bold:true})+rect(70,yy,305,20,C.pale,"none",3)+rect(70,yy,305*values[i]/70,20,palette[i],"none",3)+txt(394,yy+17,val(values[i],0),{bold:true});
    }
    pic+=txt(36,207,"Per mole of extent: −1 mol A, −2 mol B, +1 mol C.",{size:15});
    return frame(pic,"At ξ = "+z+" mol, A has lost "+z+" mol, B has lost "+2*z+" mol and C has gained "+z+" mol. The maximum extent is 35 mol because B is consumed twice as fast as A.",[["A remaining",values[0]+" mol"],["B remaining",values[1]+" mol"],["A conversion",val(100*z/40,1)+"%"]]);
  });
  add("07","Read excess air in the stack","Completely burn 1 mol CH₄ with dry air (3.76 mol N₂ per mol O₂). Increase the air feed above the stoichiometric 2 mol O₂ and inspect the products after all water is removed.",ctrl("Excess air",0,100,1,25,"%"),pct=>{
    const O2=2*(1+pct/100),left=O2-2,n2=3.76*O2,dry=1+left+n2;
    let pic=txt(32,34,"Dry flue gas, normalized to 100 mol",{bold:true});
    const w=414,segments=[[1/dry,C.teal],[left/dry,C.orange],[n2/dry,"#a6bfc1"]];
    let x=32;
    for(const [f,c] of segments){pic+=rect(x,58,w*f,41,c); x+=w*f;}
    [["CO₂",1,C.teal],["O₂",left,C.orange],["N₂",n2,"#809da0"]].forEach(([name,n,c],i)=>{
      const xx=32+i*140; pic+=rect(xx,131,14,14,c)+txt(xx+21,144,name,{bold:true})+txt(xx,180,val(n/dry*100,2)+"%",{size:20,bold:true});
    });
    return frame(pic,"The wet stack also contains 2 mol H₂O. Removing this water leaves "+val(dry,3)+" mol of dry gas per mole of methane, including "+val(left,2)+" mol unreacted O₂.",[["O₂ supplied",val(O2,2)+" mol"],["Dry O₂",val(100*left/dry,2)+" mol%"],["Dry CO₂",val(100/dry,2)+" mol%"]]);
  });
  add("08","An ideal-gas isotherm","Confine 1.00 mol of ideal gas at a uniform absolute temperature. Follow P = nRT/V from 5 to 20 L using R = 8.314 kPa·L/(mol·K). The marked point is a 10 L vessel.",ctrl("Absolute temperature",250,500,5,350,"K"),T=>{
    const pp=V=>8.314*T/V;
    const a=axes({xmin:5,xmax:20,ymin:0,ymax:850,xt:[5,10,15,20],yt:[0,200,400,600,800],xlabel:"Volume (L)",ylabel:"Absolute pressure (kPa)"});
    const pic=a.base+a.curve(pp)+a.guide(10,pp(10))+a.marker(10,pp(10))+txt(345,70,T+" K",{bold:true,color:C.teal});
    return frame(pic,"At "+T+" K and 10 L, P = "+val(pp(10),1)+" kPa absolute. Along this isotherm doubling the volume from 10 to 20 L halves the pressure.",[["P at 10 L",val(pp(10),1)+" kPa"],["P at 20 L",val(pp(20),1)+" kPa"],["PV",val(8.314*T,0)+" kPa·L"]]);
  });
  add("09","Trace an equilibrium tie line","At fixed temperature, an ideal binary liquid has pure-component vapor pressures of 100 kPa for A and 40 kPa for B. Select a liquid composition to locate its bubble pressure and the composition of its first bubble.",ctrl("Liquid mole fraction xₐ",0,1,.01,.40,""),xa=>{
    const bubble=x=>40+60*x,dew=y=>1/(y/100+(1-y)/40),P=bubble(xa),ya=xa*100/P;
    const a=axes({xmin:0,xmax:1,ymin:40,ymax:100,xt:[0,.25,.5,.75,1],yt:[40,60,80,100],xlabel:"Mole fraction of A (xₐ or yₐ)",ylabel:"Pressure (kPa)"});
    const pure=xa===0 || xa===1;
    const pointOverlay=pure?dot(a.x(xa),a.y(P),6.4,C.teal,C.paper)+dot(a.x(xa),a.y(P),2.8,C.orange):a.marker(xa,P,C.teal)+a.marker(ya,P,C.orange);
    const pic=a.base+a.curve(bubble,C.teal)+a.curve(dew,C.orange,0,1,"6 3")+line(a.x(xa),a.y(P),a.x(ya),a.y(P),C.ink,2,"4 3")+pointOverlay+txt(78,58,"Liquid",{color:C.teal,bold:true,size:16})+txt(373,155,"Vapor",{color:C.orange,bold:true,size:16});
    const interpretation=pure?"At pure "+(xa===0?"B":"A")+", the bubble and dew curves meet at "+val(P,1)+" kPa. The liquid and vapor compositions coincide, so the tie line has zero length.":"The solid bubble curve gives P = "+val(P,1)+" kPa at xₐ = "+val(xa,2)+". Follow the horizontal tie line to the dashed dew curve. Its vapor composition is yₐ = xₐPₐˢᵃᵗ/P = "+val(ya,3)+".";
    return frame(pic,interpretation,[["Bubble pressure",val(P,1)+" kPa"],["Liquid xₐ",val(xa,3)],["Vapor yₐ",val(ya,3)]]);
  });
  add("10","Cool humid air through its dew point","Air enters at 30 °C, 60% relative humidity and 101.325 kPa. Cool it at constant pressure, allowing liquid water to drain. The saturation curve uses p* = 0.61078 exp[17.27T/(T + 237.3)] kPa with T in °C.",ctrl("Outlet temperature",5,30,.5,15,"°C"),T=>{
    const sat=t=>.61078*Math.exp(17.27*t/(t+237.3)),w=p=>1000*.62198*p/(101.325-p),ws=t=>w(sat(t));
    const pv=.6*sat(30),wi=w(pv),z=Math.log(pv/.61078),td=237.3*z/(17.27-z),wo=Math.min(wi,ws(T));
    const a=axes({xmin:5,xmax:30,ymin:0,ymax:30,xt:[5,10,15,20,25,30],yt:[0,10,20,30],xlabel:"Temperature (°C)",ylabel:"Water vapor (g/kg dry air)"});
    const pic=a.base+a.curve(ws,C.teal)+a.curve(ws,C.orange,5,td,"5 4")+a.curve(()=>wi,C.orange,td,30,"5 4")+a.guide(T,wo)+a.marker(td,wi,C.ink)+a.marker(T,wo)+txt(a.x(td)-7,a.y(wi)-14,"Dew point",{size:15,bold:true,anchor:"end"});
    return frame(pic,"The dew point is "+val(td,1)+" °C. The dashed orange cooling path moves left at constant humidity ratio until it meets the saturation curve, then follows that curve as water condenses. At "+val(T,1)+" °C, "+val(wi-wo,2)+" g condenses per kg dry air.",[["Inlet humidity",val(wi,2)+" g/kg dry air"],["Outlet humidity",val(wo,2)+" g/kg dry air"],["Condensate",val(wi-wo,2)+" g/kg dry air"]]);
  });
  add("11","Lift water with a pump","Pump 0.010 m³/s of water (ρ = 1,000 kg/m³) between two open reservoirs. Fluid velocities at the free surfaces are negligible. The line loses 3.0 m of head, pump efficiency is 75%, and g = 9.81 m/s². Change the elevation rise.",ctrl("Elevation rise",0,30,1,15,"m"),z=>{
    const head=z+3,hyd=1000*9.81*.01*head/1000,power=hyd/.75,lo=136,hi=lo-z*2.85;
    let pic=path("M31 "+(lo-17)+" V"+(lo+28)+" H107 V"+(lo-17),C.ink,2)+rect(33,lo,72,26,C.mint)+line(33,lo,105,lo,C.teal,2);
    pic+=path("M107 "+(lo+13)+" H156 M201 "+(lo+13)+" H292 V"+(hi+12)+" H351",C.teal,4)+dot(179,lo+13,22,C.paper,C.teal)+path("M169 "+(lo+23)+" L191 "+(lo+13)+" L169 "+(lo+3)+" Z",C.teal,2,C.mint);
    pic+=path("M351 "+(hi-17)+" V"+(hi+28)+" H432 V"+(hi-17),C.ink,2)+rect(353,hi,77,26,C.mint)+line(353,hi,430,hi,C.teal,2);
    pic+=txt(69,lo-27,"Inlet tank",{size:16,anchor:"middle",bold:true})+txt(386,hi-26,"Outlet tank",{size:16,anchor:"middle",bold:true})+txt(179,201,"Pump",{size:16,anchor:"middle",bold:true})+line(111,lo,280,lo,C.grid,1.6,"4 4")+txt(224,80,"Δz = "+z+" m",{color:C.orange,bold:true,anchor:"middle"});
    return frame(pic,"The pump adds "+val(head,1)+" m of head to cover elevation rise and line losses. The pump transfers "+val(hyd,3)+" kW to the water, requiring "+val(power,3)+" kW of shaft input. Of the hydraulic power, 0.294 kW is dissipated in the line.",[["Required head",val(head,1)+" m"],["Hydraulic power",val(hyd,3)+" kW"],["Shaft input",val(power,3)+" kW"]]);
  });
  add("12","Follow an enthalpy path","Heat 1.00 kg of water from 20 °C at the saturation pressure for 100 °C (about 101.42 kPa absolute), held constant, with only pressure–volume work and negligible heat losses. Use liquid Cₚ = 4.18 kJ/(kg·K), latent heat 2,256.4 kJ/kg at 100 °C, and vapor Cₚ = 2.00 kJ/(kg·K).",{...ctrl("Heat added",0,2800,.2,1400,"kJ"),presets:[["Start boiling",334.4],["Finish boiling",2590.8]]},q=>{
    const qb=334.4,latent=2256.4,qe=Number((qb+latent).toFixed(1));
    const temperature=Q=>Q<=qb?20+Q/4.18:Q<=qe?100:100+(Q-qe)/2;
    const quality=Math.max(0,Math.min(1,(q-qb)/latent));
    const state=Math.abs(q-qb)<1e-7?"Saturated liquid":Math.abs(q-qe)<1e-7?"Saturated vapor":q<qb?"Liquid":q<qe?"Boiling mixture":"Superheated vapor";
    const a=axes({xmin:0,xmax:2800,ymin:0,ymax:220,xt:[0,700,1400,2100,2800],yt:[0,50,100,150,200],xlabel:"Heat added (kJ)",ylabel:"Temperature (°C)"});
    let pic=a.base+a.curve(temperature,C.teal,0,qb)+a.curve(temperature,C.orange,qb,qe)+a.curve(temperature,C.teal,qe,2800)+a.guide(q,temperature(q))+a.marker(q,temperature(q));
    pic+=txt(a.x(1450),a.y(100)-14,"Liquid + vapor",{anchor:"middle",bold:true,size:15,color:C.orange});
    return frame(pic,"Water reaches 100 °C after 334.4 kJ and finishes boiling after 2,590.8 kJ. At "+val(q,1)+" kJ the temperature is "+val(temperature(q),1)+" °C and the vapor mass is "+val(quality,3)+" kg.",[["State",state],["Temperature",val(temperature(q),1)+" °C"],["Vapor mass",val(quality,3)+" kg"]]);
  });
  add("13","Change the path in Hess’s law","Oxidize 1 mol graphite completely with 1 mol O₂ to form CO₂ at 25 °C in standard states. Route a fraction through CO. Direct C → CO₂ releases 393.5 kJ/mol, C → CO releases 110.5 kJ/mol, and CO → CO₂ releases 283.0 kJ/mol. Unused O₂ carries through to the second stage.",ctrl("Carbon routed through CO",0,100,1,60,"%"),pct=>{
    const f=pct/100,hfinal=-393.5,h1=-393.5+283*f,h2=-283*f;
    const a=axes({xmin:0,xmax:2,ymin:-400,ymax:0,xt:[0,1,2],yt:[-400,-300,-200,-100,0],xlabel:"Reaction stage",ylabel:"Enthalpy relative to feed (kJ)"});
    const p=(x,v)=>a.x(x)+" "+a.y(v);
    let pic=a.base+path("M"+p(0,0)+" L"+p(1,hfinal)+" L"+p(2,hfinal),C.darkMint,2,"none","5 4")+path("M"+p(0,0)+" L"+p(1,h1)+" L"+p(2,hfinal),C.orange,3.5)+a.marker(0,0,C.teal)+a.marker(1,h1)+a.marker(2,hfinal,C.teal);
    const intermediate=pct===0?"CO₂ only":pct===100?"CO and unreacted O₂":"CO, CO₂ and unreacted O₂";
    return frame(pic,"The solid line tracks the selected route. Stage 1 leaves "+intermediate+" and changes enthalpy by "+val(h1,1)+" kJ. The remaining change is "+val(h2,1)+" kJ. The dashed line shows direct oxidation in stage 1. Both routes have identical initial and final states.",[["Stage 1 ΔH",val(h1,1)+" kJ"],["Stage 2 ΔH",val(h2,1)+" kJ"],["Overall ΔH","−393.5 kJ"]]);
  });
  add("14","Wash solute out of a mixed tank","A 100 L tank initially contains 8.00 g/L solute. The solute is nonreactive. Solute-free water enters at 5.00 L/min and the well-mixed liquid exits at the same rate. Set elapsed time and inspect the remaining inventory.",ctrl("Elapsed time",0,80,1,20,"min"),time=>{
    const c=t=>8*Math.exp(-t/20),mass=c(time)*100;
    const a=axes({xmin:0,xmax:80,ymin:0,ymax:8,xt:[0,20,40,60,80],yt:[0,2,4,6,8],xlabel:"Elapsed time (min)",ylabel:"Tank concentration (g/L)"});
    const pic=a.base+a.curve(c)+a.guide(time,c(time))+a.marker(time,c(time))+txt(399,67,"τ = 20 min",{anchor:"middle",size:16,bold:true});
    return frame(pic,"The residence time V/q is 20 min. At "+time+" min, C = 8e^(−t/20) = "+val(c(time),3)+" g/L. Multiplying by 100 L gives "+val(mass,1)+" g of solute in the tank.",[["Tank concentration",val(c(time),3)+" g/L"],["Remaining solute",val(mass,1)+" g"],["Solute discharged",val(800-mass,1)+" g"]]);
  });
  add("15","A heat rate and its accumulated area","A well-mixed batch starts at 20 °C. A jacket stays at 80 °C and supplies all heat to the batch. With negligible work and losses, the batch heat capacity is 20 kJ/K and UA = 0.100 kW/K. Heat input falls as the batch warms. Select an elapsed time to shade the energy transferred.",ctrl("Heating time",0,800,5,200,"s"),time=>{
    const rate=t=>6*Math.exp(-t/200),T=80-60*Math.exp(-time/200),q=20*(T-20);
    const a=axes({xmin:0,xmax:800,ymin:0,ymax:6,xt:[0,200,400,600,800],yt:[0,2,4,6],xlabel:"Heating time (s)",ylabel:"Heat input rate (kW)"});
    const pic=a.base+a.area(rate,0,time,C.peach)+a.curve(rate)+a.guide(time,rate(time))+a.marker(time,rate(time))+txt(428,63,"Area = energy",{anchor:"end",size:16,color:C.orange,bold:true});
    return frame(pic,"After "+time+" s, the curve height is "+val(rate(time),3)+" kW. Its shaded area is "+val(q,1)+" kJ because kW × s = kJ. This equals the batch energy increase 20(T − 20) in kJ.",[["Instantaneous rate",val(rate(time),3)+" kW"],["Cumulative energy",val(q,1)+" kJ"],["Batch temperature",val(T,1)+" °C"]]);
  });
  add("16","Connect an evaporator and a cooler","A 100 kg/h feed contains 10 wt% nonvolatile solids and enters at its boiling point of 100 °C. Pure water evaporates and concentrated liquid cools to 30 °C. Use latent heat 2,250 kJ/kg and solution Cₚ = 4.00 kJ/(kg·K). Neglect boiling-point elevation and heat of mixing.",ctrl("Final solids content",15,50,1,25,"wt%"),pct=>{
    const P=1000/pct,V=100-P,qe=V*2250/3600,qc=P*4*70/3600;
    let pic=rect(106,76,105,67,C.pale,C.teal,12)+rect(273,76,88,67,C.pale,C.teal,12)+txt(158,114,"Evaporator",{anchor:"middle",bold:true,size:16})+txt(317,114,"Cooler",{anchor:"middle",bold:true});
    pic+=arrow(20,110,103,110)+arrow(213,110,270,110)+arrow(362,110,456,110)+arrow(157,74,157,37,C.orange);
    pic+=txt(171,39,"Vapor "+val(V,1)+" kg/h",{size:16,color:C.orange,bold:true})+txt(20,91,"Feed",{size:15})+txt(386,90,"Product",{size:15})+txt(384,137,"30 °C",{bold:true,size:16});
    pic+=txt(157,175,"Heat in",{anchor:"middle",bold:true,color:C.orange})+txt(157,198,val(qe,2)+" kW",{anchor:"middle",size:16})+txt(316,175,"Heat out",{anchor:"middle",bold:true,color:C.teal})+txt(316,198,val(qc,2)+" kW",{anchor:"middle",size:16});
    return frame(pic,"Solids conservation fixes the liquid product at "+val(P,2)+" kg/h and evaporation at "+val(V,2)+" kg/h. Vaporization requires "+val(qe,2)+" kW. Sensible cooling removes "+val(qc,2)+" kW.",[["Liquid product",val(P,2)+" kg/h"],["Evaporator heat in",val(qe,2)+" kW"],["Cooler heat out",val(qc,2)+" kW"]]);
  });

  function snapshot(lab, value) {
    const result=lab.draw(value);
    return {...result,svg:svg(lab.title,result.caption,result.picture)};
  }
  window.labSnapshots=Object.fromEntries(Object.entries(labs).map(([id,lab])=>{
    const current=snapshot(lab,lab.control.initial);
    return [id,{title:lab.title,svg:current.svg,setup:lab.intro,caption:current.caption}];
  }));
  let instance=0;
  const styles=`
    .meb-lab{color:#193a38;line-height:1.5;font-family:inherit;}
    .meb-lab *{box-sizing:border-box;}
    .meb-lab .meb-lab-title{font:inherit;font-weight:700;font-size:1.25rem;line-height:1.25;margin:0 0 .5rem;color:#183c37;}
    .meb-lab .meb-lab-intro,.meb-lab .meb-lab-caption{font-size:1rem;line-height:1.55;margin:0 0 1rem;}
    .meb-lab .meb-lab-figure{background:#faf9f4;border:1px solid #d4ded7;border-radius:12px;overflow:hidden;}
    .meb-lab .meb-lab-image{display:block;width:100%;max-width:650px;margin:auto;}
    .meb-lab svg{display:block;width:100%;height:auto;max-width:none;}
    .meb-lab .meb-lab-control{padding:.8rem 1rem .65rem;background:#f2f5ef;border-top:1px solid #d4ded7;}
    .meb-lab .meb-lab-controls-row{display:flex;justify-content:space-between;gap:.8rem;align-items:center;}
    .meb-lab label{font-weight:650;font-size:.98rem;}
    .meb-lab .meb-lab-value{white-space:nowrap;color:#11594f;font-size:1rem;font-weight:700;font-variant-numeric:tabular-nums;}
    .meb-lab input[type=range]{display:block;width:100%;height:32px;margin:.3rem 0 0;accent-color:#14635b;cursor:pointer;}
    .meb-lab .meb-lab-presets{display:flex;flex-wrap:wrap;gap:.45rem;margin-top:.3rem;}
    .meb-lab .meb-lab-presets button{font:inherit;font-size:.88rem;padding:.32rem .62rem;border:1px solid #77958b;border-radius:5px;color:#164e45;background:white;cursor:pointer;}
    .meb-lab button:focus-visible,.meb-lab input:focus-visible{outline:3px solid #c9562b;outline-offset:3px;}
    .meb-lab .meb-lab-numbers{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.6rem;margin:.75rem 0 .65rem;}
    .meb-lab .meb-lab-metric{padding:.45rem .55rem .5rem;border-left:2px solid #83aca0;}
    .meb-lab .meb-lab-metric dt{font-size:.86rem;line-height:1.35;color:#45615b;margin:0 0 .3rem;}
    .meb-lab .meb-lab-metric dd{margin:0;color:#193a38;font-size:1rem;font-weight:700;font-variant-numeric:tabular-nums;line-height:1.3;}
    .meb-lab .meb-lab-caption{color:#425953;font-size:.96rem;margin:.65rem 0 0;}
    @media(max-width:480px){.meb-lab .meb-lab-numbers{gap:.3rem;}.meb-lab .meb-lab-metric{padding:.25rem .35rem;}.meb-lab .meb-lab-metric dt{font-size:.8rem;}.meb-lab .meb-lab-metric dd{font-size:.93rem;}.meb-lab .meb-lab-control{padding:.65rem .72rem .45rem;}}
  `;
  window.renderLab=(id,host)=>{
    const lab=labs[String(id).padStart(2,"0")];
    if(!host||!lab) return;
    const key="meb-lab-"+(++instance),c=lab.control;
    const presets=(c.presets||[]).map(([text,value])=>'<button type="button" data-value="'+value+'">'+esc(text)+'</button>').join("");
    host.innerHTML='<style>'+styles+'</style><section class="meb-lab" aria-labelledby="'+key+'-title"><h3 class="meb-lab-title" id="'+key+'-title">'+esc(lab.title)+'</h3><p class="meb-lab-intro">'+esc(lab.intro)+'</p><div class="meb-lab-figure"><div class="meb-lab-image"></div><div class="meb-lab-control"><div class="meb-lab-controls-row"><label for="'+key+'">'+esc(c.label)+'</label><output class="meb-lab-value" for="'+key+'"></output></div><input type="range" id="'+key+'" min="'+c.min+'" max="'+c.max+'" step="'+c.step+'" value="'+c.initial+'">'+(presets?'<div class="meb-lab-presets">'+presets+'</div>':'')+'</div></div><dl class="meb-lab-numbers" aria-live="off"></dl><p class="meb-lab-caption" aria-live="polite" aria-atomic="true"></p></section>';
    const input=host.querySelector('input'),output=host.querySelector('output'),image=host.querySelector('.meb-lab-image'),numbers=host.querySelector('dl'),caption=host.querySelector('.meb-lab-caption');
    function update(){
      const value=Number(input.value),res=snapshot(lab,value);
      output.textContent=(c.step<.1?val(value,2):round(value,2))+(c.unit?" "+c.unit:"");
      input.setAttribute("aria-valuetext",output.textContent);
      image.innerHTML=res.svg;
      numbers.innerHTML=res.readings.map(([k,v])=>'<div class="meb-lab-metric"><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join("");
      caption.textContent=res.caption;
    }
    input.addEventListener("input",update);
    if(c.presets) host.querySelectorAll(".meb-lab-presets button").forEach(button=>{
      button.addEventListener("click",()=>{input.value=button.dataset.value;update();});
    });
    update();
  };
})();
