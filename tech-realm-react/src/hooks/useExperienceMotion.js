import { useCallback, useLayoutEffect, useRef } from "react";
import { navigateChapter } from "../transitions.js";

const clamp=n=>Math.max(0,Math.min(n,1));
export function useExperienceMotion(rootRef,onReady,onHouseStage){
  const select=useRef(null);
  useLayoutEffect(()=>{
    const root=rootRef.current, hero=root.querySelector("#top"),
      host=hero.querySelector(".architecture"), image=host.querySelector("img"),
      journey=root.querySelector(".journey"), model=journey.querySelector(".journey-art");
    const still=matchMedia("(prefers-reduced-motion: reduce)");
    const wide=matchMedia("(min-width: 901px) and (min-height: 670px)");
    const limited=navigator.connection?.saveData || navigator.deviceMemory<=4 ||
      navigator.hardwareConcurrency<=4;
    let readyAtTop=false, frame=0, scene, house, stopped=false, generation=0, last=-1, start=0;
    const state={x:0,y:0,view:0,progress:0,intro:0}, target={x:0,y:0,view:0};
    const schedule=()=>{if(!frame&&!stopped) frame=requestAnimationFrame(paint)};
    function paint(now){
      frame=0;
      const r=hero.getBoundingClientRect(), j=journey.getBoundingClientRect();
      if(!scene && scrollY===0 && readyAtTop){readyAtTop=false;configure()}
      const p=scene?clamp(-r.top/Math.max(1,r.height-hero.querySelector(".viewport").offsetHeight)):0;
      let moving=false;
      for(const key of ["x","y","view"]){
        const delta=target[key]-state[key];
        if(Math.abs(delta)>.001&&!still.matches){
          state[key]+=delta*.115; moving=true;
        }else state[key]=target[key];
      }
      if(r.bottom>0&&r.top<innerHeight){
        const step=Math.min(64,Math.max(1,now-(state.time||now-16)));
        state.time=now;
        state.progress+=(p-state.progress)*(1-Math.exp(-step/66));
        if(Math.abs(p-state.progress)<.0002) state.progress=p;
        else moving=true;
        state.intro=clamp((start+1400-now)/1400)**3;
        if(scene){
          scene.draw(state);
          host.style.opacity=String(1-clamp(-r.top/innerHeight-(r.height-hero.querySelector(".viewport").offsetHeight)/innerHeight)*.74);
          hero.style.setProperty("--copy",String(1-clamp(p*5.8)));
          hero.querySelector(".headline").style.pointerEvents=p>.17?"none":"";
          if(moving||state.intro) schedule();
        }else{
          image.style.transform="scale("+(1+target.view*.095)+")";
          image.style.transformOrigin=target.view===1?"27% 76%":"50% 76%";

        }
      }
      if(j.top<innerHeight && j.bottom>0){
        const u=clamp((innerHeight*.82-j.top)/(j.height*.76));
        const stage=Math.min(2,Math.floor(u*3));
        if(stage!==last){
          last=stage;
          onHouseStage({stage,phase:["Foundation","Structure","Completion"][stage]});
        }
        if(house) house.progress.value=u;
      }
    }
    function pointer(e){
      if(!scene||e.pointerType!=="mouse")return;
      target.x=e.clientX/innerWidth-.5;target.y=.5-e.clientY/innerHeight;schedule();
    }
    function reset(){target.x=target.y=0;schedule()}
    select.current=i=>{target.view=i;schedule()};
    function clear(){
      scene?.dispose();house?.dispose();scene=house=null;
      host.style.opacity="";hero.querySelector(".headline").style.pointerEvents="";hero.style.removeProperty("--copy");
      hero.classList.remove("cinematic","preparing");model.classList.remove("loaded");
    }
    function configure(){
      const ticket=++generation;
      clear(); readyAtTop=false; schedule(); onReady(true);
      if(still.matches||navigator.connection?.saveData)return;
      // Reserve travel before decoding so the first wheel event stays on the stage.
      const reserve=scrollY<innerHeight*.5;
      if(reserve)hero.classList.add("preparing");
      Promise.all([image.decode(),import("../motion/gateway.js")]).then(([,lib])=>{
        if(stopped||ticket!==generation)return;
        scene=lib.gateway(host,image,limited||!wide.matches);
        host.querySelector("canvas:last-child")?.addEventListener("webglcontextlost",()=>{
          if(ticket!==generation||stopped)return;
          clear();schedule();
        },{once:true});
        start=performance.now();
        if(reserve||scrollY<innerHeight*.5){
          hero.classList.remove("preparing");
          hero.classList.add("cinematic");
        }
        else { scene.dispose(); scene=null; readyAtTop=true; }
        schedule();
      }).catch(()=>{if(ticket===generation){clear();schedule()}});
      if(limited||!wide.matches||!window.WebGL2RenderingContext)return;
      import("../motion/house.js").then(lib=>{
        if(!stopped&&ticket===generation){
          house=lib.createHouseScene(model,still);
          schedule();
        }
      }).catch(()=>model.classList.remove("loaded"));
    }
    const reveal=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
      if(isIntersecting){target.classList.add("entered");reveal.unobserve(target)}
    }),{threshold:.07});
    root.querySelectorAll(".stage,.demo,.team-card,.partner-logo,.path-result").forEach(el=>reveal.observe(el));
    const listeners=[[window,"scroll",schedule],[window,"resize",schedule],
      [still,"change",configure],[wide,"change",configure],[hero,"pointermove",pointer],
      [hero,"pointerleave",reset]];
    listeners.forEach(([el,event,fn])=>el.addEventListener(event,fn,{passive:true}));
    configure();
    return ()=>{
      stopped=true;generation++;select.current=null;
      listeners.forEach(([el,event,fn])=>el.removeEventListener(event,fn));
      cancelAnimationFrame(frame);reveal.disconnect();clear();
    };
  },[rootRef,onReady,onHouseStage]);
  const changeView=useCallback(i=>select.current?.(i),[]);
  const navigate=useCallback(id=>{
    const node=document.getElementById(id);
    if(!node)return false;
    history.replaceState(null,"","#"+id);
    if(!node.hasAttribute("tabindex"))node.tabIndex=-1;
    node.focus({preventScroll:true});
    navigateChapter(Math.max(0,node.getBoundingClientRect().top+scrollY-72));
    return true;
  },[]);
  return {changeView,navigate};
}
