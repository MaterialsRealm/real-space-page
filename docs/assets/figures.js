"use strict";

// Illustrative orbital shapes only. The finite, seeded point sets also make
// the diagrams stable across redraws without any external rendering library.
(() => {
  const tau = 2 * Math.PI;
  const { cos, sin, abs, sqrt, exp, hypot } = Math;
  function generator(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }
  function surface(canvas, w, h, draw) {
    const {width,height} = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const factor = Math.min(2.5, Math.max(1.6, devicePixelRatio));
    canvas.width = Math.ceil(width * factor);
    canvas.height = Math.ceil(height * factor);
    const ctx = canvas.getContext("2d");
    const scale = Math.min(canvas.width/w, canvas.height/h);
    ctx.setTransform(scale,0,0,scale,canvas.width/2,canvas.height/2);
    draw(ctx);
  }
  function line(ctx, points, color, width=1) {
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.beginPath();
    for (const [x,y] of points) ctx.lineTo(x,y);
    ctx.stroke();
  }
  function circle(ctx,x,y,r,color) {
    ctx.beginPath();
    ctx.arc(x,y,r,0,tau);
    ctx.fillStyle=color;
    ctx.fill();
  }

  const canvas = document.querySelector("#orbital");
  const names = ["Benzene π orbital","Ethylene π orbital","Atomic d orbital"];
  let frame = 0;
  let rotation = 0;
  const blue = ["#082fc9","#0049f6","#255ffb","#517fff","#92aeff"];
  const orange = ["#de4013","#f2540a","#fc7126","#ff8e50","#ffb379"];
  const carbon = ["#d5e1f6","#6e829f","#253653","#091327","#293750"];
  const hydrogen = ["#fff","#fafcff","#c6d6ef","#859cbb","#b2c6e3"];
  function atom(ctx,[x,y],r,shades) {
    const g=ctx.createRadialGradient(x-r*.38,y-r*.44,0,x,y,r);
    [0,.23,.62,.92,1].forEach((stop,i)=>g.addColorStop(stop,shades[i]));
    circle(ctx,x,y,r,g);
    const rim=ctx.createRadialGradient(x-r*.35,y-r*.46,0,x-r*.35,y-r*.46,r*.5);
    rim.addColorStop(0,"#ffffffc0");
    rim.addColorStop(.7,"#ffffff00");
    circle(ctx,x,y,r,rim);
  }
  function bond(ctx,a,b,r) {
    const dx=b[0]-a[0],dy=b[1]-a[1],length=hypot(dx,dy);
    const x=dy*r/length,y=-dx*r/length;
    const gradient=ctx.createLinearGradient(a[0]+x,a[1]+y,a[0]-x,a[1]-y);
    gradient.addColorStop(0,"#3f526a");
    gradient.addColorStop(.37,"#f5faff");
    gradient.addColorStop(.65,"#96abc6");
    gradient.addColorStop(1,"#2b3b56");
    line(ctx,[a,b],gradient,2*r);
  }

  // Use a signed combination of local p-like functions for the first two
  // illustrations. Each surface is sampled along rays from a lobe maximum.
  function makeModel(index) {
    const random = generator(index+183);
    const atoms=[],bonds=[],lobes=[];
    const add=(x,y,z,r,c)=>atoms.push([x,y,z,r,c])-1;
    const nuclei=[];
    if (index===0) {
      for (let i=0;i<6;i++) {
        const a=i*tau/6;
        const x=cos(a),y=sin(a);
        const j=add(105*x,105*y,0,24,carbon);
        add(195*x,195*y,0,16,hydrogen);
        nuclei.push([105*x,105*y,x]);
        bonds.push([j,j+1,7.3],[j,(j+2)%12,10]);
      }
    } else if (index===1) {
      for (const x of [-1,1]) {
        const j=add(x*62,0,0,29,carbon);
        for(const y of [-1,1]) bonds.push([j,add(x*125,99*y,0,19,hydrogen),8]);
        nuclei.push([x*62,0,1]);
      }
      bonds.push([0,3,12]);
    } else add(0,0,0,20,carbon);

    function field(x,y,z) {
      let sum=0;
      if(index===2) return abs(x*z)/8200 * exp(-(x*x+y*y+z*z)/23100);
      for(const [cx,cy,sign] of nuclei) {
        sum+=sign*exp(-((x-cx)**2+(y-cy)**2)/(index===0?8500:12100));
      }
      return abs(sum*z)/68*exp(-z*z/(index===0?8600:12500));
    }
    const level=[.185,.234,.197][index];
    const sides=index===1?[0]:[-1,1];
    for (const xSide of sides) for (const zSide of [-1,1]) {
      const cx=xSide*[98,0,97][index],cz=zSide*[64,79,96][index];
      const colors=(xSide||-1)*zSide<0?blue:orange;
      const dots=[];
      const rows=[];
      function radius(dx,dy,dz) {
        let lo=0, hi=245;
        if (dx*cx<0) hi=Math.min(hi,-cx/dx);
        if (dz*cz<0) hi=Math.min(hi,-cz/dz);
        for (let j=0;j<11;j++) {
          const r=(lo+hi)*.5;
          if(field(cx+dx*r,dy*r,cz+dz*r)>level) lo=r;
          else hi=r;
        }
        return lo;
      }
      for (let lat=0;lat<=72;lat++) {
        const a=(lat/72-.5)*Math.PI;
        const row=[];
        for(let lon=0;lon<=140;lon++) {
          const b=tau*lon/140;
          const dx=cos(a)*cos(b),dy=sin(a),dz=cos(a)*sin(b);
          const r=radius(dx,dy,dz);
          const x=cx+dx*r,y=dy*r,z=cz+dz*r;
          row.push([x,y,z]);
          if(lon===140) continue;
          const jitter=()=> (random()-.5)*.92;
          const shade=Math.min(4,Math.max(0,Math.floor(1.65+random()*1.8-dy*1.1-dx+dz*.36)));
          dots.push([x+jitter(),y+jitter(),z+jitter(),.55+random()*.66,colors[shade],.46+random()*.36]);
          const drift=(random()-.44)*r*.53;
          if(random()<.77) dots.push([x+dx*drift+jitter(),y+dy*drift+jitter(),z+dz*drift+jitter(),.34+random()*.78,colors[shade],.07+random()*.50]);
        }
        rows.push(row);
      }
      lobes.push({cx,cz,rows,dots,colors});
    }
    return {lobes,atoms,bonds};
  }

  function drawModel(ctx,model,fast=false) {
    const tilt=[.59,.46,.33][frame];
    const twist=[-.32,-.42,-.40][frame];
    const yaw=rotation+[.26,.30,.16][frame];
    const scale=[1.055,.99,.76][frame];
    const project=([u,v,z])=>{
      const x=u*cos(yaw)-v*sin(yaw),y=u*sin(yaw)+v*cos(yaw);
      const screen=y*sin(tilt)-z*cos(tilt);
      return [(x*cos(twist)-screen*sin(twist))*scale,(screen*cos(twist)+x*sin(twist))*scale,y*cos(tilt)+z*sin(tilt)];
    };
    ctx.translate(0,4);
    const random=generator(129);
    for(let i=0;i<1850;i++) {
      const t=random()*tau;
      const r=sqrt(random())*285;
      const x=cos(t)*r,y=sin(t)*r*.71;
      const c=random()<.72?"#376bda":"#6d88b6";
      ctx.globalAlpha=(1-r/310)*.52;
      circle(ctx,x,y,random()*.97,c);
    }
    ctx.globalAlpha=1;
    for(const r of [215,242]) {
      const points=[];
      for(let i=0;i<=128;i++) points.push(project([r*cos(i*tau/128),r*sin(i*tau/128),0]));
      if(r===215) ctx.setLineDash([3,5]);
      line(ctx,points,"#82a4d981",.72);
      ctx.setLineDash([]);
    }
    for (const end of [[274,0,0],[0,262,0],[0,0,228]]) {
      const a=project(end);
      ctx.setLineDash([3,5]);
      line(ctx,[a,[-a[0],-a[1]]],"#6d90ca85",.75);
      ctx.setLineDash([]);
      for (const f of [-1,1]) {
        const x=a[0]*f,y=a[1]*f;
        line(ctx,[[x-3,y],[x+3,y]],"#678bca",1);
        line(ctx,[[x,y-3],[x,y+3]],"#678bca",1);
      }
    }
    const atoms=model.atoms.map(project);
    const items=[];
    for (const {cx,cz,rows,dots,colors} of model.lobes) {
      items.push([project([cx,0,cz])[2],()=>{
        const projected=rows.map(row=>row.map(project));
        // Subtle contours retain the nodal surfaces between the point samples.
        for(let j=0;j<projected.length;j+=fast?4:2) {
          line(ctx,projected[j],colors[2]+"45",.6);
        }
        for(let j=0;j<140;j+=fast?6:3) {
          line(ctx,projected.map(row=>row[j]),colors[1]+"40",.58);
        }
        for(let j=0;j<dots.length;j+=fast?3:1) {
          const p=dots[j];
          const [x,y]=project(p);
          ctx.globalAlpha=p[5];
          ctx.fillStyle=p[4];
          const r=p[3]*(fast?1.4:1);
          ctx.fillRect(x-r,y-r,2*r,2*r);
        }
        ctx.globalAlpha=1;
      }]);
    }
    for(const [a,b,r] of model.bonds) {
      items.push([Math.min(atoms[a][2],atoms[b][2])-1,()=>bond(ctx,atoms[a],atoms[b],r*scale)]);
    }
    atoms.forEach((a,i)=>items.push([a[2],()=>atom(ctx,a,model.atoms[i][3]*scale,model.atoms[i][4])]));
    items.sort((a,b)=>a[0]-b[0]).forEach(item=>item[1]());
  }

  function plot(ctx,mode) {
    if (mode==="parsec") {
      const mesh=(u,v)=>{
        const height=88*exp(-3.3*(u*u+v*v))+16*cos(4*u+1.6*v)*sin(4*v);
        return [7+70*u-63*v,50+24*u+27*v-height*1.45];
      };
      for (const swap of [false,true]) {
        for(let i=-20;i<=20;i++) {
          const points=[];
          for(let j=-36;j<=36;j++) points.push(swap?mesh(i/20,j/36):mesh(j/36,i/20));
          line(ctx,points,swap?"#376bf8a8":"#134df3ce",.84);
        }
      }
    } else {
      for (let i=0;i<36;i++) {
        const z=i/35, points=[];
        for(let x=-135;x<=145;x+=2) {
          const u=x+25-63*z;
          const y=56-93*z-(48+22*cos(4*z))*sin(.038*u)*exp(-u*u/6000) - 32*exp(-((u-81)**2)/730) - x*.12;
          points.push([x,y]);
        }
        line(ctx,points,"#008b9ccc",1.25);
      }
    }
  }
  const plots=Array.from(document.querySelectorAll("[data-plot]"));
  let model=makeModel(frame);
  function redraw(fast=false) {
    surface(canvas,620,450,ctx=>drawModel(ctx,model,fast));
  }
  canvas.dataset.ready="true";
  const label=document.querySelector(".hero-figure figcaption");
  label.hidden=false;
  function select(index) {
    frame=(index+names.length)%names.length;
    rotation=0;
    model=makeModel(frame);
    document.querySelector("#fig-num").textContent="FIG. 0"+(frame+1);
    document.querySelector("#fig-name").textContent=names[frame];
    canvas.setAttribute("aria-label","Illustration of "+names[frame]+". Rotate with the left and right arrow keys.");
    redraw();
  }
  for(const btn of label.querySelectorAll("button")) btn.addEventListener("click",()=>select(frame+Number(btn.dataset.step)));
  canvas.addEventListener("keydown",e=>{
    if(e.key!=="ArrowLeft" && e.key!=="ArrowRight") return;
    e.preventDefault();
    rotation+=e.key==="ArrowLeft"?-.17:.17;
    redraw();
  });
  let start=null, requested=0;
  canvas.addEventListener("pointerdown",e=>{
    start=[e.clientX,rotation];
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove",e=>{
    if(!start) return;
    rotation=start[1]+(e.clientX-start[0])*.009;
    if(!requested) requested=requestAnimationFrame(()=>{requested=0;redraw(!!start);});
  });
  canvas.addEventListener("lostpointercapture",()=>{start=null;redraw();});
  const observer=new ResizeObserver(entries=>{
    for (const {target} of entries) {
      if(target===canvas) redraw();
      else surface(target,270,200,ctx=>plot(ctx,target.dataset.plot));
    }
  });
  [canvas,...plots].forEach(node=>observer.observe(node));
})();
