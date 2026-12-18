import { WebGLRenderer, Scene, PerspectiveCamera, BufferGeometry, Float32BufferAttribute,
  Mesh, ShaderMaterial, Texture, DoubleSide } from "three";

// Reproject a single baked lighting pass onto the plaza, wings and gate.
// Coordinates are measured from the top left of the 1586 x 992 photograph.
import { passage } from "./passage.js";

export function gateway(host,image,lightweight){
  const gallery=passage(host,image);
  let plaza;
  if(!lightweight&&window.WebGL2RenderingContext){
    try{plaza=createPlaza(host,image)}catch{ /* use the projected opening */ }
  }
  const smooth=t=>t*t*(3-2*t);
  const mix=(a,b,t)=>a+(b-a)*t;
  function draw({x,y,progress:t,view,intro}){
    const w=host.clientWidth,h=host.clientHeight;
    if(!w||!h)return;
    const center=smooth(Math.min(1,t/.42));
    const mobile=w<=900||h<670,portrait=mobile&&w<=h;
    const height=portrait?(w<=600?.83:.94):mobile?(w<=600?.54:.61):1;
    const width=portrait?w*(w<=600?1.46:1.28):Math.max(w,h*(mobile?(w<=600?.71:.86):1.25));
    const zoom=1.023+intro*.052;
    const pose={
      width:w,height:h,cx:w/2,cy:h*mix(1-.24*height,.5,center),
      fx:zoom*mix(width,h*.91,center),fy:zoom*h*mix(height,.97,center),
      x:(x*.064+Math.sin(view*Math.PI/2)*.28)*(1-center)+.064*Math.sin(t*9)*Math.sin(t*Math.PI)+x*.035*center,
      y:y*.047-.14*Math.sin(Math.PI*Math.min(1,t/.52))+.045*Math.sin(t*11),
      z:20.8*t+1.22*Math.sin(2*Math.PI*t)+view*.68*(1-center)
    };
    gallery.draw(pose,!plaza);
    plaza?.draw(pose);
  }
  return {draw,dispose(){gallery.dispose();plaza?.dispose()}};
}

function createPlaza(host, image) {
  const renderer = new WebGLRenderer({ powerPreference: "low-power", antialias: false, alpha:true });
  const camera = new PerspectiveCamera(53.130102, 1, .05, 40);
  const scene = new Scene();
  const texture = new Texture(image);
  texture.needsUpdate = true;
  const positions = [];
  function panel(left, top, right, bottom, near, far=near, vertical=false) {
    const point = (x,y,d) => [(x-.5)*d,(.76-y)*d,-d];
    const a=point(left,top,near), b=point(right,top,vertical?near:far);
    const c=point(right,bottom,far), d=point(left,bottom,vertical?far:near);
    positions.push(...a,...b,...c,...a,...c,...d);
  }

  // Share the full height of each wing edge with the central facade.
  // This keeps the bridges continuous as the camera moves off-axis.
  panel(-.3,-.5,.405,.854,5.5,10);
  panel(.595,-.5,1.3,.854,10,5.5);
  panel(.405,-.5,.595,.672,10);
  panel(.405,.672,.448,.854,10);
  panel(.553,.672,.595,.854,10);
  // The stair surface meets the wings at their exact depth along the sill.
  const sill=[[-.3,5.5],[.405,10],[.595,10],[1.3,5.5]];
  for(let i=1;i<sill.length;i++){
    const [l,a]=sill[i-1], [r,b]=sill[i];
    const edge=(u,d)=>[(u-.5)*d,(.76-.854)*d,-d];
    const base=u=>[(u-.5)*10,(.76-1.26)*2,-2];
    positions.push(...edge(l,a),...edge(r,b),...base(r),
      ...edge(l,a),...base(r),...base(l));
  }
  const geometry=new BufferGeometry();
  geometry.setAttribute("position",new Float32BufferAttribute(positions,3));
  const material=new ShaderMaterial({
    side:DoubleSide, uniforms:{ plate:{value:texture} },
    vertexShader:`
      varying vec3 locationOnSet;
      void main(){
        locationOnSet=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 locationOnSet;
      uniform sampler2D plate;
      void main(){
        vec2 uv=locationOnSet.xy/(-locationOnSet.z)+vec2(.5,.24);
        gl_FragColor=texture2D(plate,uv);
      }`
  });
  scene.add(new Mesh(geometry,material));
  let width=0,height=0;
  function draw({width:w,height:h,x,y,z,fx,fy,cy}){
    renderer.domElement.style.visibility=z>=9.98?"hidden":"visible";
    if(z>=9.98)return;
    if(w!==width || h!==height){
      width=w; height=h;
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.5,Math.sqrt(2300000/(w*h))));
      renderer.setSize(w,h,false);
    }
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[0]=2*fx/w;
    camera.projectionMatrix.elements[5]=2*fy/h;
    camera.projectionMatrix.elements[9]=2*cy/h-1;
    camera.position.set(x,y,-z);
    renderer.render(scene,camera);
  }
  host.append(renderer.domElement);
  return {draw,dispose(){
    geometry.dispose(); material.dispose(); texture.dispose();
    renderer.dispose(); renderer.domElement.remove();
  }};
}
