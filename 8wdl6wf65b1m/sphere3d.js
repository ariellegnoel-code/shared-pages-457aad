/* microdot. 3D sphere: drag to spin, pick a world, see your logo on it.
   Worlds come from SPHERE_WORLDS in site.js (the "tex" image is the sphere face). */
function MicrodotSphere(host){
  if(!window.THREE)return null;
  let renderer;try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true})}catch(e){return null}
  if(!renderer.getContext())return null;
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));host.prepend(renderer.domElement);
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(32,1,.1,100);cam.position.set(0,.15,6.2);
  const loader=new THREE.TextureLoader();
  const blank=new THREE.DataTexture(new Uint8Array([0,0,0,0]),1,1,THREE.RGBAFormat);blank.needsUpdate=true;
  const uni={world:{value:blank},logo:{value:blank},fade:{value:1},time:{value:0},logoSize:{value:.42}};
  const mat=new THREE.ShaderMaterial({uniforms:uni,
    vertexShader:`varying vec3 vN;varying vec3 vV;varying vec3 vO;
      void main(){vO=normalize(position);vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`uniform sampler2D world;uniform sampler2D logo;uniform float fade;uniform float time;uniform float logoSize;
      varying vec3 vN;varying vec3 vV;varying vec3 vO;
      void main(){
        float r=acos(clamp(abs(vO.z),0.,1.))/1.5708;  // even spread to the edge, no smearing at the rim
        vec2 d=length(vO.xy)>1e-4?normalize(vO.xy):vec2(0.);
        vec2 uv=d*r*.40+.5;                         // the world image wraps the sphere, mirrored on the back
        vec3 c=texture2D(world,uv).rgb*fade;
        vec2 lu=vec2(vO.z>0.?vO.x:-vO.x,vO.y)/logoSize*.5+.5; // logo reads correctly front and back
        if(lu.x>0.&&lu.x<1.&&lu.y>0.&&lu.y<1.){vec4 l=texture2D(logo,lu);float pulse=.85+.15*sin(time*1.6);c=mix(c*.55,c,1.-l.a*.6)+l.rgb*l.a*1.25*pulse;}
        vec2 px=fract(gl_FragCoord.xy/2.6);float led=.82+.18*step(.35,px.x)*step(.35,px.y); // LED pixel grid
        float rim=pow(1.-max(dot(vN,vV),0.),2.6);
        gl_FragColor=vec4(c*led*1.08+vec3(.35,.85,.95)*rim*.35,1.);}`});
  const ball=new THREE.Mesh(new THREE.SphereGeometry(1.35,128,96),mat);scene.add(ball);
  // soft glow on the floor under the sphere
  const g=document.createElement('canvas');g.width=g.height=256;const gx=g.getContext('2d');const gr=gx.createRadialGradient(128,128,0,128,128,128);gr.addColorStop(0,'rgba(95,225,242,.45)');gr.addColorStop(1,'rgba(95,225,242,0)');gx.fillStyle=gr;gx.fillRect(0,0,256,256);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(4.2,1.3),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(g),transparent:true,depthWrite:false}));floor.position.y=-1.62;floor.rotation.x=-Math.PI/2.4;scene.add(floor);
  // drag to spin, with momentum, then it drifts back to a slow turn
  let rotY=-.5,rotX=.12,vy=0,vx=0,drag=null,last=performance.now(),touched=false;
  const el=renderer.domElement;
  el.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};el.setPointerCapture(e.pointerId);touched=true;const h=host.querySelector('.hint');if(h)h.style.opacity=0});
  el.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag={x:e.clientX,y:e.clientY};vy=dx*.006;vx=dy*.004;rotY+=vy;rotX=Math.max(-.7,Math.min(.7,rotX+vx))});
  const up=()=>drag=null;el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  function size(){const w=host.clientWidth,h=host.clientHeight;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  new ResizeObserver(size).observe(host);size();
  let visible=true;new IntersectionObserver(es=>visible=es[0].isIntersecting).observe(host);
  (function loop(t){requestAnimationFrame(loop);const dt=Math.min((t-last)/1000,.05);last=t;if(!visible)return;
    if(!drag){vy+=(.0035-vy)*.03;rotY+=vy;vx*=.92;rotX+=(.12-rotX)*.02}
    uni.time.value=t/1000;if(uni.fade.value<1)uni.fade.value=Math.min(1,uni.fade.value+dt*2.2);
    ball.rotation.set(rotX,rotY,0);renderer.render(scene,cam)})(performance.now());
  return{
    setWorld(src){loader.load(src,tx=>{tx.minFilter=THREE.LinearFilter;uni.world.value=tx;uni.fade.value=0})},
    setLogo(canvas){const tx=new THREE.CanvasTexture(canvas);tx.minFilter=THREE.LinearFilter;uni.logo.value=tx;
      if(!touched){vy=.09}}, // give it a spin so the visitor sees it travel round
  };
}
function logoCanvasFromText(t){const c=document.createElement('canvas');c.width=512;c.height=512;const x=c.getContext('2d');x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font='110px Anton, Impact, sans-serif';x.shadowColor='#fff';x.shadowBlur=24;t.split('\n').forEach((l,i,a)=>x.fillText(l,256,256+(i-(a.length-1)/2)*120));return c}
function logoCanvasFromImage(im){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');const s=Math.min(440/im.width,440/im.height);x.shadowColor='#fff';x.shadowBlur=18;x.drawImage(im,256-im.width*s/2,256-im.height*s/2,im.width*s,im.height*s);return c}
