(() => {
  const glCanvas = document.createElement('canvas');
  const gl = glCanvas.getContext('webgl', {alpha:true, preserveDrawingBuffer:true, antialias:false});
  const vertex = `attribute vec2 p; void main(){gl_Position=vec4(p,0.,1.);}`;
  const fragment = `
  precision highp float;
  uniform vec2 size;
  uniform float turn;
  uniform float mode;
  float ell(vec3 p, vec3 r) {
    float k0=length(p/r), k1=length(p/(r*r));
    return k0*(k0-1.)/max(k1,0.0001);
  }
  float blend(float a,float b,float k){
    float h=clamp(.5+.5*(b-a)/k,0.,1.);
    return mix(b,a,h)-k*h*(1.-h);
  }
  float root(vec3 p, float x, float lean, float z) {
    float y=clamp((p.y+1.02)/1.32,0.,1.);
    float cx=x+lean*(1.-y)*(1.-y);
    vec3 q=vec3(p.x-cx,p.y+.32,p.z-z);
    float taper=mix(.32,1.,smoothstep(0.,.8,y));
    return ell(q,vec3(.255*taper,.72,.25*taper));
  }
  float incisor(vec3 p,vec3 r){
    vec3 q=abs(p/r);
    float k=pow(pow(q.x,3.4)+pow(q.y,3.4)+pow(q.z,3.4),1./3.4);
    return (k-1.)*min(r.x,min(r.y,r.z));
  }
  float shape(vec3 p) {
    if(mode>.5 && mode<1.5 || mode>2.5 && mode<3.5){
      float d=10.;
      for(int i=-2;i<=2;i++){
        float x=float(i)*.32;
        float z=.22-x*x*.55;
        float y=.22+abs(x)*.035;
        d=min(d,incisor(p-vec3(x,y,z),vec3(.155,.25,.19)));
        d=min(d,incisor(p-vec3(x,-.23,z-.03),vec3(.15,.21,.17)));
      }
      return d;
    }
    if(mode>1.5 && mode<2.5) {
      float crown=ell(p-vec3(0.,.46,0.),vec3(.53,.38,.4));
      crown=blend(crown,ell(p-vec3(-.22,.65,.06),vec3(.25,.23,.29)),.12);
      float stem=length(p.xz)-(.17+.035*cos((p.y+.95)*61.));
      stem=max(stem,max(p.y-.11,-1.02-p.y));
      return min(crown,stem);
    }
    float c=ell(p-vec3(0.,.34,0.),vec3(.60,.46,.43));
    c=blend(c,ell(p-vec3(-.29,.58,.05),vec3(.31,.31,.34)),.12);
    c=blend(c,ell(p-vec3(.23,.60,.04),vec3(.32,.30,.34)),.12);
    c=blend(c,ell(p-vec3(.00,.51,-.22),vec3(.37,.30,.25)),.11);
    c=blend(c,root(p,-.25,-.12,.04),.19);
    c=blend(c,root(p,.25,-.01,.05),.17);
    c=blend(c,root(p,.02,.04,-.19),.12);
    return c;
  }
  vec3 rot(vec3 p,float a) {
    float c=cos(a),s=sin(a);
    return vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);
  }
  vec3 local(vec3 p) {
    p=rot(p,turn);
    float a=.075; float c=cos(a),s=sin(a);
    return vec3(c*p.x-s*p.y,s*p.x+c*p.y,p.z);
  }
  float sdf(vec3 p){return shape(local(p));}
  vec3 normalAt(vec3 p) {
    vec2 e=vec2(.0015,0.);
    return normalize(vec3(sdf(p+e.xyy)-sdf(p-e.xyy),
      sdf(p+e.yxy)-sdf(p-e.yxy),sdf(p+e.yyx)-sdf(p-e.yyx)));
  }
  float hash(vec3 p){return fract(sin(dot(p,vec3(17.1,113.5,27.7)))*43758.5453);}
  float noise(vec3 p){
    vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),
      mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
      mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),
      mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);
  }
  vec3 studio(vec3 d){
    float sky=smoothstep(-.7,.8,d.y);
    vec3 col=mix(vec3(.015,.12,.32),vec3(.23,.70,1.),sky);
    float panel=pow(max(0.,dot(d,normalize(vec3(-.65,.75,.52)))),32.);
    float a=(d.x+.48*d.y+.22)*12.;
    float b=(d.x-.28*d.y-.63)*20.;
    float strip=exp(-a*a)*smoothstep(-.8,.5,d.z);
    float strip2=exp(-b*b);
    col+=vec3(.8,.94,1.)*(panel*2.5+strip*1.65+strip2*1.2);
    return col;
  }
  void main(){
    vec2 uv=(gl_FragCoord.xy-.5*size)/min(size.x,size.y)*2.45;
    vec3 ro=vec3(uv,3.2), rd=vec3(0.,0.,-1.);
    float t=0.; float d=0.;
    for(int i=0;i<96;i++){
      d=sdf(ro+rd*t);
      if(d<.0018 || t>6.) break;
      t+=max(d*.8,.002);
    }
    if(t>6. || d>.009){gl_FragColor=vec4(0.);return;}
    vec3 p=ro+rd*t, n=normalAt(p);
    vec3 refl=reflect(rd,n);
    float fres=pow(1.-max(dot(-rd,n),0.),3.);
    vec3 ray=refract(rd,n,1./1.42);
    vec3 inside=p+ray*.012;
    float travel=.0;
    for(int i=0;i<48;i++){
      float h=sdf(inside);
      if(h>0. && travel>.025) break;
      float stepLen=clamp(abs(h)*.8,.009,.09);
      inside+=ray*stepLen; travel+=stepLen;
      if(travel>2.) break;
    }
    vec3 exitN=-normalAt(inside);
    vec3 outRay=refract(ray,exitN,1.42);
    if(length(outRay)<.1) outRay=reflect(ray,exitN);
    vec3 transmitted=studio(normalize(outRay));
    float cloudy=noise(inside*7.)*.55+noise(inside*18.)*.28+noise(inside*40.)*.17;
    float veins=pow(1.-abs(2.*noise(inside*12.+cloudy*2.)-1.),12.);
    vec3 tint=exp(-vec3(2.1,.62,.19)*travel);
    vec3 col=transmitted*tint*.83 + vec3(.015,.19,.48)*(1.-tint)*1.15;
    col+=vec3(.06,.37,.77)*cloudy*.29+vec3(.16,.57,.88)*veins*.15;
    col=mix(col,studio(refl),.22+.70*fres);
    float spec=pow(max(dot(n,normalize(vec3(-.5,.8,1.))),0.),65.);
    col+=vec3(.72,.92,1.)*spec*.65;
    col+=vec3(.20,.64,1.)*pow(1.-max(dot(-rd,n),0.),5.)*.4;
    if(mode>1.5 && mode<2.5 && local(p).y<.10){
      col=mix(col,studio(refl)*.68+vec3(.22,.31,.39),.72);
    }
    if(mode>2.5 && mode<3.5) col=mix(col,vec3(.56,.81,.97),.36);
    col=col/(col+vec3(.72));
    col=pow(max(col,vec3(0.)),vec3(.82));
    gl_FragColor=vec4(col,1.);
  }`;
  let program, buffer, loc;
  function init(){
    if(!gl) return false;
    function shader(type,src){
      const s=gl.createShader(type); gl.shaderSource(s,src); gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
      return s;
    }
    try{
      program=gl.createProgram();
      gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex));
      gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));
      gl.linkProgram(program);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
      gl.useProgram(program);
      buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
      const p=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0);
      loc={size:gl.getUniformLocation(program,'size'),turn:gl.getUniformLocation(program,'turn'),mode:gl.getUniformLocation(program,'mode')};
      return true;
    }catch(e){console.warn('3D rendering unavailable',e);return false;}
  }
  const ready=init();
  const modes={tooth:0,braces:1,implant:2,white:3,surgery:4};
  function fallback(canvas){
    const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
    c.clearRect(0,0,w,h);c.save();let s=Math.min(w,h)*.39;
    c.translate(w/2,h/2);c.scale(s,s);
    const g=c.createLinearGradient(-.6,-1,.65,1);
    [[0,'#e2f8ff'],[.14,'#3fbaff'],[.32,'#0862b3'],[.49,'#41c9ff'],[.65,'#07579e'],[.84,'#5ad4ff'],[1,'#b8ecff']].forEach(([p,v])=>g.addColorStop(p,v));
    c.fillStyle=g;c.beginPath();c.moveTo(0,-.73);c.bezierCurveTo(-.65,-1.05,-.76,-.35,-.53,.05);
    c.bezierCurveTo(-.43,.31,-.42,.98,-.24,1);c.bezierCurveTo(-.09,1,-.12,.29,.02,.24);
    c.bezierCurveTo(.19,.40,.09,.93,.28,.94);c.bezierCurveTo(.49,.91,.47,.38,.57,.04);
    c.bezierCurveTo(.86,-.53,.52,-1.03,0,-.73);c.fill();
    c.strokeStyle='#d1f6ff';c.lineWidth=.022;c.stroke();c.restore();
  }
  function draw(canvas,angle=-.38){
    if(!ready){fallback(canvas);return;}
    const w=canvas.width,h=canvas.height;
    glCanvas.width=w;glCanvas.height=h;gl.viewport(0,0,w,h);gl.useProgram(program);
    gl.uniform2f(loc.size,w,h);gl.uniform1f(loc.turn,angle);gl.uniform1f(loc.mode,modes[canvas.dataset.mode]||0);
    gl.drawArrays(gl.TRIANGLES,0,6);
    const c=canvas.getContext('2d');c.clearRect(0,0,w,h);c.drawImage(glCanvas,0,0);
    if(canvas.dataset.mode==='braces'){
      const u=Math.min(w,h)/2.45;
      c.save();c.translate(w/2,h/2-.22*u);c.strokeStyle='#d2e7f5';c.lineWidth=u*.035;
      c.beginPath();c.moveTo(-.5*u,0);c.quadraticCurveTo(0,.12*u,.5*u,0);c.stroke();
      for(let i=-2;i<=2;i++){let x=i*.19*u,y=(.065-Math.abs(i)*.025)*u;
        c.fillStyle='#d7e9f4';c.fillRect(x-.055*u,y-.055*u,.11*u,.11*u);
        c.fillStyle='#6293b5';c.fillRect(x-.025*u,y-.025*u,.05*u,.05*u);}
      c.restore();
    }
  }
  window.drawTooth=draw;
  document.querySelectorAll('.tooth-canvas').forEach(c=>draw(c));
  const hero=document.querySelector('.hero-tooth');
  let dragging=false,start=0,angle=-.38,last=0;
  hero.addEventListener('pointerdown',e=>{dragging=true;start=e.clientX;hero.setPointerCapture(e.pointerId);});
  hero.addEventListener('pointermove',e=>{
    if(!dragging)return;
    angle+=(e.clientX-start)*.012;start=e.clientX;
    if(!last){last=requestAnimationFrame(()=>{draw(hero,angle);last=0;});}
  });
  hero.addEventListener('pointerup',()=>dragging=false);
  hero.addEventListener('pointercancel',()=>dragging=false);
})();
