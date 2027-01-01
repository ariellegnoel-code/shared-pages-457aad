/* The wide photograph: its sea of cloud rolls past the two summits, nearer cloud faster than far. Without it the still photograph shows. */
window.GoshenSea=function(el,v){const cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');const at={alpha:false,antialias:false},g2=cv.getContext('webgl2',at),gl=g2||cv.getContext('webgl',at);if(!gl)return;el.append(cv);
const small=innerWidth<=860&&innerHeight>innerWidth,V='attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const F=`precision highp float;varying vec2 v;uniform sampler2D A,M;uniform float asp,t,py;
vec3 far(vec2 p){p.x=1.-abs(mod(p.x,2.)-1.);return(texture2D(A,p).rgb-texture2D(A,p,7.).rgb)*smoothstep(.005,.09,min(p.x,1.-p.x));} // one cloud streak without the sky's color behind it
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),w=fract(p);w=w*w*(3.-2.*w);return mix(mix(h(i),h(i+vec2(1,0)),w.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),w.x),w.y);}
void main(){vec2 k=asp>1.5?vec2(1.,1.5/asp):vec2(asp/1.5,1.);vec2 u=vec2(.5*(1.-k.x)+v.x*k.x,(1.-py)*(1.-k.y)+v.y*k.y);float m=texture2D(M,u).r;vec3 c=texture2D(A,u).rgb;
 float s=smoothstep(.512,.540,u.y)*(1.-m);if(s>.004){float x=u.x-t*.018; // the high clouds cross the sky, two sets so it is never empty
  c=mix(c,texture2D(A,u,7.).rgb+far(vec2(x,u.y))+far(vec2(x+1.,min(u.y+.035,.99))),s);}
 if(m>.004){float d=clamp((.46-u.y)/.40,0.,1.);vec2 g=u*vec2(1.5,1.)/(.10+d*.55); // finer toward the horizon
  vec2 w=vec2(.045+.140*d,0.)+vec2(n(g*2.+t*.045)-.5,(n(g*2.3+9.-t*.055)-.5)*.55)*(.026+.07*d);
  float o=n(g*1.4+3.)*.9,a=fract(t/10.5+o),b=fract(a+.5);vec2 p=clamp(u-w*(a-.5),.001,.999),q=clamp(u-w*(b-.5),.001,.999);
  float x=texture2D(M,p).r,y=texture2D(M,q).r,f=abs(a*2.-1.);vec3 P=mix(c,texture2D(A,p).rgb,x),Q=mix(c,texture2D(A,q).rgb,y);c=mix(c,mix(P,Q,f),m);}
 gl_FragColor=vec4(c+(h(gl_FragCoord.xy+fract(t)*61.)-.5)*.012,1.);}`;
const sh=(k,s)=>{const x=gl.createShader(k);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x},P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,V));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,F));gl.linkProgram(P);gl.useProgram(P);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
const U=n=>gl.getUniformLocation(P,n),ua=U('asp'),ut=U('t'),up=U('py');gl.uniform1i(U('A'),0);gl.uniform1i(U('M'),1);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
const tex=(k,src)=>GoshenPic(src).then(async i=>{await GoshenRest(()=>on);gl.activeTexture(gl.TEXTURE0+k);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,i.pic);i.done?.();for(const[a,b]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,g2?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);if(g2)gl.generateMipmap(gl.TEXTURE_2D)});
let on=false,ready=false,asked=false;setTimeout(()=>ready||gl.drawArrays(gl.TRIANGLES,0,3),700);const go=()=>{if(asked)return;asked=true;Promise.all([tex(0,`a/above${small||gl.getParameter(gl.MAX_TEXTURE_SIZE)<4096?'-m':''}.webp?v=${v}`),tex(1,`a/above-sea.webp?v=${v}`)]).then(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))).then(()=>{ready=true}).catch(e=>console.error(e))};
new IntersectionObserver(e=>{for(const x of e){on=x.isIntersecting;if(on)go()}},{rootMargin:'60% 0px'}).observe(el.parentNode);
let W=0,H=0,first=true,at0=0,clock=0;requestAnimationFrame(function f(t){requestAnimationFrame(f);if(!(on||first)||!ready||document.hidden)return;first=false;const dt=Math.min(.1,(t-at0)/1000);at0=t;if(!window.GOSHEN_STILL)clock+=dt;const d=Math.min(devicePixelRatio||1,2),w=Math.round(el.offsetWidth*d*1.12),h=Math.round(el.offsetHeight*d*1.12);if(w!==W||h!==H){cv.width=W=w;cv.height=H=h;gl.viewport(0,0,w,h)}
 gl.uniform1f(ua,w/h);gl.uniform1f(ut,(window.__sea?window.__sea+40:clock+56));gl.uniform1f(up,small?.80:.74);gl.drawArrays(gl.TRIANGLES,0,3);cv.classList.add('ready')});
return go};
