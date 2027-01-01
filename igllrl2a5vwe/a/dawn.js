/* The Team banner at first light: large clouds pass behind the mountain, slower toward the horizon, and mist moves through the valley. Without it the still photograph shows, and it is the movement's own first moment. */
window.GoshenDawn=function(el,v){const cv=document.createElement('canvas'),gl=cv.getContext('webgl2',{alpha:false,antialias:false});if(!gl)return;cv.setAttribute('aria-hidden','true');el.prepend(cv);
v=6;const small=matchMedia('(max-width:860px)').matches,X0=small?281/2880:0,XW=small?1920/2880:1,AR=small?1:1.5,px=small?.38:.5,py=small?.5:.52; // the same crop and position as the style sheet
const F=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D A,S,M;uniform vec4 r;uniform float t,x0,xw,ld;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),w=fract(p);w=w*w*(3.-2.*w);return mix(mix(h(i),h(i+vec2(1,0)),w.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),w.x),w.y);}
float f(vec2 p){return n(p)*.5+n(p*2.1+7.)*.27+n(p*4.3+3.)*.15+n(p*8.7)*.08;}
vec3 sky(vec2 p,float s){return textureLod(S,vec2((p.x-t*s)/1.5795,1.-p.y/.6612),ld).rgb;}
void main(){vec2 u=r.xy+vec2(v.x,1.-v.y)*r.zw;vec2 p=vec2(x0+u.x*xw,u.y); // u in the file, p in the whole photograph, both from the top left
 vec2 m=texture(M,vec2(u.x,1.-(p.y-.5)/.4)).rg;if(p.y<.505)m=vec2(0.);if(p.y>.895)m=vec2(1.,0.);vec3 c=texture(A,vec2(u.x,1.-u.y)).rgb;
 if(m.r<.996){float e=min(t/12.,1.);vec2 q=p+(vec2(n(p*vec2(7.,10.)+vec2(-t*.10,t*.05)),n(p*vec2(7.,10.)+vec2(9.-t*.10,-t*.04)))-.5)*vec2(.010,.008)*e; // the billows slowly change shape
  q.y=min(q.y,.658);float w=smoothstep(.555,.605,p.y);vec3 s=w<1.?sky(q,.0150):vec3(0.);if(w>0.)s=mix(s,sky(q,.0062),w);c=mix(s,c,m.r);}
 if(m.g>.01){vec2 q=vec2(p.x*9.-t*.085,p.y*34.);float a=f(q+vec2(f(q*.7+t*.03)*1.6,t*.02));c=mix(c,vec3(.80,.76,.75),smoothstep(.40,.74,a)*m.g*.62*min(t/6.,1.));}
 o=vec4(c+(h(gl_FragCoord.xy+fract(t)*61.)-.5)*.012,1.);}`;
const sh=(k,s)=>{const x=gl.createShader(k);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x},P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,'#version 300 es\nin vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}'));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,F));gl.linkProgram(P);gl.useProgram(P);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
const U=n=>gl.getUniformLocation(P,n),ur=U('r'),ut=U('t'),ul=U('ld');['A','S','M'].forEach((n,i)=>gl.uniform1i(U(n),i));gl.uniform1f(U('x0'),X0);gl.uniform1f(U('xw'),XW);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
let on=false,ready=false,asked=false,W=0,H=0,T=0,last=0;
const tex=(k,src)=>GoshenPic(src).then(async i=>{await GoshenRest(()=>on);gl.activeTexture(gl.TEXTURE0+k);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,i.pic);i.done?.();gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,k===1?gl.REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.generateMipmap(gl.TEXTURE_2D)});
const z=small?'-tall':'',go=()=>{if(asked)return;asked=true;Promise.all([tex(0,`a/team${z}.webp?v=${v}`),tex(1,`a/team-sky.webp?v=${v}`),tex(2,`a/team-mask${z}.webp?v=${v}`)]).then(()=>{ready=true}).catch(e=>console.error(e))};
new IntersectionObserver(e=>{for(const x of e){on=x.isIntersecting;if(on)go()}},{rootMargin:'60% 0px'}).observe(el);
requestAnimationFrame(function f(now){requestAnimationFrame(f);const dt=Math.min(.1,(now-last)/1000);last=now;if(!on||!ready||document.hidden)return;const b=el.getBoundingClientRect();if(b.bottom<0||b.top>innerHeight)return;
 const d=Math.min(devicePixelRatio||1,2),w=Math.round(el.clientWidth*d),h=Math.round(el.clientHeight*d);if(w!==W||h!==H){cv.width=W=w;cv.height=H=h;gl.viewport(0,0,w,h)}
 T=window.__dawn??T+(window.GOSHEN_STILL?0:dt);const k=w/h,rw=Math.min(1,k/AR),rh=Math.min(1,AR/k);gl.uniform4f(ur,px*(1-rw),py*(1-rh),rw,rh);gl.uniform1f(ut,T);gl.uniform1f(ul,Math.max(0,Math.log2(2593*XW*rw/w)));gl.drawArrays(gl.TRIANGLES,0,3);cv.classList.add('ready')});
return go};
