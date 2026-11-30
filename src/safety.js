(function(){
  "use strict";
  const title="How much room is left in the tank?";
  const setup="A tank starts at exactly 700 kg. Over 2.00 h, constant inlet and outlet readings are 210 and 100 kg/h. Each meter has a hard error bound of ±e, and the two errors can have opposite signs. The working limit is 930 kg.";
  function view(error){
    const x=t=>59+179*t, y=m=>174-(m-700)*.52;
    const high=920+4*error,low=920-4*error;
    const line=(x1,y1,x2,y2,color,width=2,dash="")=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+color+'" stroke-width="'+width+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
    const text=(x,y,s,color="#34564f",size=15,anchor="start",weight=400)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" fill="'+color+'" font-weight="'+weight+'" font-size="'+size+'" font-family="Arial, Helvetica, sans-serif">'+s+'</text>';
    const result=high<930?"The full range lies below the 930 kg working limit.":high===930?"The upper bound reaches the 930 kg working limit.":"The upper bound exceeds the 930 kg working limit.";
    const range=error===0?"The two-hour inventory is exactly 920 kg under the model.":"The predicted two-hour inventory ranges from "+low+" to "+high+" kg.";
    const caption="With each flow bounded by ±"+error+" kg/h, the net rate is 110 ± "+(2*error)+" kg/h. "+range+" "+result;
    let body='<rect width="480" height="225" fill="#faf9f4"/>'+text(59,18,"Tank inventory (kg)","#193a38",16,"start",700);
    for(const m of [700,800,900,975]) body+=line(x(0),y(m),x(2),y(m),"#d1dcd4",1)+text(50,y(m)+5,m,"#34564f",15,"end");
    body+=line(x(0),y(975),x(0),y(700),"#193a38",1.5)+line(x(0),y(700),x(2),y(700),"#193a38",1.5);
    if(error>0){
      body+='<polygon points="'+x(0)+','+y(700)+' '+x(2)+','+y(high)+' '+x(2)+','+y(low)+'" fill="#b6d7c9" fill-opacity=".84"/>'+line(x(0),y(700),x(2),y(high),"#398673")+line(x(0),y(700),x(2),y(low),"#398673");
    }
    body+=line(x(0),y(700),x(2),y(920),"#104c40",2.8)+line(x(0),y(930),x(2),y(930),"#a74524",2,"6 4");
    body+=text(64,y(930)-8,"Working limit · 930 kg","#984120",15,"start",700);
    // Only label bounds directly when there is room to print both numbers.
    if(high-low>=40) body+=text(425,y(high)+5,high,"#246852",14)+text(425,y(low)+5,low,"#246852",14);
    else if(error===0) body+=text(425,y(920)+5,"920","#104c40",14);
    for(const t of [0,1,2]) body+=line(x(t),174,x(t),178,"#193a38",1.5)+text(x(t),196,t,"#34564f",15,"middle");
    body+=text(236,219,"Time (h)","#193a38",16,"middle",700)+line(252,13,269,13,"#104c40",2.8)+text(275,18,"Nominal","#193a38",14)+line(351,13,368,13,"#398673",3)+text(374,18,"Bounds","#193a38",14);
    const svg='<svg xmlns="http://www.w3.org/2000/svg" width="480" height="225" viewBox="0 0 480 225" role="img" aria-label="'+title+' '+caption+'"><title>'+title+'</title><desc>'+caption+'</desc>'+body+'</svg>';
    return {svg,title,caption,setup};
  }
  window.labSnapshots=window.labSnapshots||{};
  window.labSnapshots["17"]=view(5);
  const render=window.renderLab;
  let instances=0;
  window.renderLab=function(id,host){
    if(String(id)!=="17") return render(id,host);
    const key="tank-flow-error-"+(++instances);
    host.innerHTML='<div class="safety-lab"><h3>'+title+'</h3><p>'+setup+'</p><div class="safety-graph"></div><label for="'+key+'">Flow error bound <output for="'+key+'"></output></label><input id="'+key+'" type="range" min="0" max="12" value="5" step="0.5"><p aria-live="polite" class="safety-caption"></p></div>';
    const input=host.querySelector("input"),output=host.querySelector("output");
    function update(){
      const data=view(Number(input.value));
      host.querySelector(".safety-graph").innerHTML=data.svg;
      output.textContent="±"+input.value+" kg/h";
      input.setAttribute("aria-valuetext",output.textContent);
      host.querySelector(".safety-caption").textContent=data.caption;
    }
    input.addEventListener("input",update);
    update();
  };
})();
