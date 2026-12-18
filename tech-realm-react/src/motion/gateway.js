import { WebGLRenderer, Scene, PerspectiveCamera, BufferGeometry, Float32BufferAttribute,
  Mesh, ShaderMaterial, Texture, DoubleSide } from "three";

// Reproject a single baked lighting pass onto the plaza, wings and gate.
// Coordinates are measured from the top left of the 1586 x 992 photograph.
export function gateway(host, image) {
  const renderer = new WebGLRenderer({ powerPreference: "low-power", antialias: false });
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
  panel(-.3,-.5,1.3,1.5,26);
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
        if(locationOnSet.z < -24.){
          uv=vec2(.5,.24)+(uv-vec2(.5,.24))*.18;
        }
        gl_FragColor=texture2D(plate,uv);
      }`
  });
  scene.add(new Mesh(geometry,material));
  let width=0,height=0;
  function draw({x,y,progress,view,intro}){
    const w=host.clientWidth,h=host.clientHeight;
    if (!w || !h) return;
    if(w!==width || h!==height){
      width=w; height=h;
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.5,Math.sqrt(2300000/(w*h))));
      renderer.setSize(w,h,false);
    }
    const t=progress, shift=Math.sin(view*Math.PI/2);
    camera.zoom=1.023+intro*.052;
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[0]*=Math.max(1,1.25*h/w);
    camera.projectionMatrix.elements[9]=.52*(1-Math.min(1,t*1.65));
    camera.position.set((x*.035+shift*.22)*(1-t), y*.047*(1-t),
      -10.5*t*t-(1-t)*view*.62);
    renderer.render(scene,camera);
  }
  host.append(renderer.domElement);
  return {draw,dispose(){
    geometry.dispose(); material.dispose(); texture.dispose();
    renderer.dispose(); renderer.domElement.remove();
  }};
}
