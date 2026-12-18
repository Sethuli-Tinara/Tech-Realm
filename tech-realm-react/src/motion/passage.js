// All distances share the plaza coordinate system. The original frame is at z=10.
// Project the gallery in back-to-front order, including on devices without WebGL.
export function passage(host,image){
  const surface=document.createElement("canvas");
  const c=surface.getContext("2d",{alpha:false});
  host.append(surface);
  let w,h,ratio;
  function gradient(x,y,X,Y,...colors){
    const g=c.createLinearGradient(x,y,X,Y);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
    return g;
  }
  function poly(color,...points){
    c.fillStyle=color;c.beginPath();
    for(const [x,y] of points)c.lineTo(x,y);
    c.closePath();c.fill();
  }
  function draw({width,height,fx,fy,cx,cy,x,y,z,progress},flat){
    if(width!==w||height!==h){
      w=width;h=height;ratio=Math.min(devicePixelRatio,1.65,Math.sqrt(1700000/(w*h)));
      surface.width=Math.round(w*ratio);surface.height=Math.round(h*ratio);
      c.setTransform(surface.width/w,0,0,surface.height/h,0,0);
    }
    const project=(a,b,d)=>[cx+fx*(a-x)/Math.max(.04,d-z),cy-fy*(b-y)/Math.max(.04,d-z)];
    const floor=-.94;
    const fill=(color,l=0,t=0,r=w,b=h)=>{c.fillStyle=color;c.fillRect(l,t,r-l,b-t)};
    const sky=gradient(0,0,0,cy+80,"#9d8ec5","#d5cdf3","#fff9ff","#eee3ff");
    fill(sky);
    const light=c.createRadialGradient(cx,cy,0,cx,cy,h*.63);
    light.addColorStop(0,"#fffdfa");light.addColorStop(.5,"#fff4ff77");light.addColorStop(1,"#fffaff00");
    fill(light);
    // Beyond the passage, silver fins step down towards the horizon.
    const fins=[];
    for(let i=29;i>=0;i--){
      const d=19+i*1.05;
      if(d<z+.12)continue;
      c.globalAlpha=.92*Math.exp(-.073*(d-z));
      for(const s of [-1,1]){
        const a=s*(1.48+.41*Math.cos(i*1.27+s*.3)),b=a+s*(.3+.12*Math.sin(i));
        const top=.25+3.7*(.52+.48*Math.cos(i*.73+s*.27))+.34*(i%3);
        const A=project(a,top,d), B=project(b,top,d), D=project(a,top,d+.89);
        fins.push([a,b,d,top,c.globalAlpha]);
        poly(gradient(...A,...B,"#fbfaff","#c5bfda","#a094b7"),A,B,project(b,-4,d),project(a,-4,d));
        poly(gradient(...A,...D,"#625778","#b4abca"),A,D,project(a,-4,d+.89),project(a,-4,d));
      }
    }
    c.globalAlpha=1;
    fill(gradient(0,cy,0,h,"#fffaff","#d3c9e6","#9185a8"),0,cy+fy*.9/(48-z));
    for(const [a,b,d,top,opacity] of fins){
      const A=project(a,floor,d),B=project(b,floor,d),D=project(a,floor,d+.89);
      const m=project(a,2*floor-top,d);
      c.globalAlpha=opacity;
      const base=gradient(A[0],0,B[0],0,"#fbfaff","#c5bfda","#a094b7");
      poly(base,A,B,project(b,.1,d),project(a,.1,d));
      poly(gradient(A[0],0,D[0],0,"#625778","#b4abca"),A,D,project(a,.1,d+.89),project(a,.1,d));
      c.globalAlpha=opacity*.56;
      poly(gradient(A[0],A[1],m[0],m[1],"#726284","#c3b9daa0","#9f90b000"),A,B,project(b,2*floor-top,d),m);
      poly(gradient(A[0],A[1],m[0],m[1],"#65517b","#c0b5d500"),A,D,project(a,2*floor-top,d+.89),m);
    }
    c.globalAlpha=1;
    fill(gradient(0,cy-h*.13,0,cy+h*.23,"#fdf7ff00","#fffcff61","#fffcff00"));
    // Reflective causeway with fine expansion joints and inset strips.
    const ground=(a,b,near,far,color)=>poly(color,project(a,floor,near),project(b,floor,near),project(b,floor,far),project(a,floor,far));
    const near=Math.max(10,z+.03);
    ground(-1.32,1.32,near,48,gradient(0,cy,0,h,"#fffcff","#ddd5ec","#867795"));
    for(let d=46;d>near;d-=.84)ground(-1.32,1.32,d,d+.009,"#58486e55");
    for(const s of [-1,1]){
      ground(.46*s,.55*s,near,48,"#a268fa44");
      ground(.49*s,.507*s,near,48,"#faf1ff");
      ground(1.26*s,1.32*s,near,48,"#f1e7ff");
    }
    // Extruded thresholds. Each return and its reflection pass the eye separately.
    for(let i=10;i>=0;i--){
      const d=10+i*.78, back=d+.29;
      if(back<=z+.025)continue;
      const front=Math.max(z+.025,d);
      const a=.524+.038*i, b=.88+.044*i, thickness=.16;
      const l=project(-a,b,front),r=project(a,b,front),u=project(-a,b,back),v=project(a,b,back);
      c.globalAlpha=Math.min(1,1.75*Math.exp(-.19*(front-z)));
      poly(gradient(0,l[1],0,u[1],"#534567","#9682b0","#e9d9ff"),l,r,v,u);
      for(const s of [-1,1]){
        const A=project(a*s,b,front), B=project(a*s,b,back);
        const C=project(a*s,floor,back), D=project(a*s,floor,front);
        const E=project((a+thickness)*s,b,front);
        poly(gradient(...A,...B,"#52436a","#8c77b2","#d0b0fd","#fffaff"),A,B,C,D);
        poly(gradient(...A,...E,"#fdfaff","#cec1df","#78688d"),A,E,project((a+thickness)*s,floor,front),D);
        poly(gradient(0,C[1],0,C[1]+h*.34,"#d4b7f177","#e9dfff00"),C,D,project(a*s,-2,front),project(a*s,-2,back));
        poly("#fff4ff",B,C,project(a*s,floor,back-.021),project(a*s,b,back-.021));
      }
      poly(gradient(0,l[1],0,project(0,b+thickness,front)[1],"#f2ecfd","#9285a6"),
        project(-a-thickness,b,front),project(a+thickness,b,front),project(a+thickness,b+thickness,front),project(-a-thickness,b+thickness,front));
      poly("#fffaff",u,v,project(a,b,back-.018),project(-a,b,back-.018));
    }
    c.globalAlpha=1;
    // Veil the far interior until the eye adapts to the opening.
    if(z<9.2)fill("rgba(245,235,255,"+(.92*Math.pow(1-z/9.2,1.4))+")");
    if(flat&&z<9.98){
      const [L,T]=project(-.52,.88,10),[R,B]=project(.53,-.94,10);
      if(L<=0&&T<=0&&R>=w&&B>=h)return;
      c.save();c.beginPath();c.rect(0,0,w,h);c.rect(L,T,R-L,B-T);c.clip("evenodd");
      const [left,top]=project(-5,7.6,10);
      c.drawImage(image,left,top,fx*10/(10-z),fy*10/(10-z));c.restore();
    }
  }
  return {draw,dispose:()=>surface.remove()};
}