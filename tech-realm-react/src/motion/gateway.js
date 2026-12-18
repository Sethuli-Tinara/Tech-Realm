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
  panel(-.12,-.24,.196,.66,3.8,9);
  panel(.802,-.24,1.12,.67,9,3.8);
  panel(-.1,.66,.407,.862,5,10);
  panel(.593,.67,1.1,.862,10,5);
  panel(-.1,.85,1.1,1.25,10,1.85,true);
  // Leave a real opening in the portal so the camera can cross the threshold.
  panel(.405,.606,.595,.672,10);
  panel(.405,.672,.448,.854,10);
  panel(.553,.672,.595,.854,10);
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
        if(locationOnSet.z < -24. && abs(uv.x-.5)<.10 && abs(uv.y-.24)<.16){
          uv=vec2(.5,.24)+(uv-vec2(.5,.24))*.48;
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
