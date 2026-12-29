const HEAD = `#version 300 es
precision highp float;
precision highp int;
const vec3 WAVE = vec3(.61,.55,.465);
const vec3 LUM = vec3(.27,.66,.07);
// Planck at three wavelengths, scaled so that 6000 K is white
vec3 black(float T){ T=clamp(T,420.,2e7); vec3 e=14387.77/(WAVE*T); vec3 w=14387.77/(WAVE*6000.); return (exp(w)-1.)/(exp(e)-1.); }
float lum(vec3 c){ return dot(c,LUM); }
vec3 hue(float T){ vec3 c=black(T); return c/lum(c); }
`;

// Rest frame -> ship frame. Half angles, so nothing is lost at gamma = 700.
const LIGHT = `
uniform vec3 uShip, uGo;          // parsecs; unit vector of travel
uniform float uRap;               // rapidity
uniform vec3 uFx;                 // aberration, colour shift, brightness: 1 = on
uniform mat4 uView;
vec3 bend(vec3 n, float eta, out float D){
  float c=clamp(dot(n,uGo),-1.,1.); vec3 p=n-c*uGo; float s=length(p);
  float half2=(1.+c)*.5;
  D=exp(uRap)*half2+exp(-uRap)*(1.-half2);
  if(s<1e-7) return n;
  float t=(c>0.? s/(1.+c) : (1.-c)/s)*exp(-eta), q=1.+t*t;
  return uGo*((1.-t*t)/q)+p/s*(2.*t/q);
}
// how much brighter a point source looks, and its colour temperature
float gain(float T,float D){ return uFx.z>.5 ? lum(black(T*D))/lum(black(T))/(D*D) : 1.; }
float shift(float T,float D){ return uFx.y>.5 ? T*D : T; }
`;

export const STAR_V = HEAD + LIGHT + `
layout(location=0) in vec3 aPos; layout(location=1) in float aMag; layout(location=2) in float aTemp;
uniform float uExp, uPx, uMax;
out vec3 vCol; out float vSize; out float vGlow;
void main(){
  vec3 r=aPos-uShip; float d=length(r), D;
  vec3 n=bend(r/max(d,1e-9), uRap*uFx.x, D);
  gl_Position=uView*vec4(n,1.);
  float m=aMag+5.*log(max(d,1e-7)*.1)/2.302585;
  float f=pow(10.,-.4*(m-uExp))*gain(aTemp,D);
  if(d<2e-5) f=0.;
  float g=pow(min(f,1e12),.29);
  float size=clamp(3.4+2.7*g,3.4,uMax)*uPx;
  gl_PointSize=size; vSize=size; vGlow=clamp((g-1.2)*.16,0.,1.);
  vec3 c=hue(shift(aTemp,D)); c/=max(c.r,max(c.g,c.b));
  c=pow(c,vec3(1.35));                                       // a little more colour than the eye would catch
  vCol=c*min(1.7,1.6*pow(f,.72));
  if(f<.004) gl_Position=vec4(2.,2.,2.,1.);
}`;
export const STAR_F = HEAD + `
in vec3 vCol; in float vSize; in float vGlow; out vec4 o; uniform float uPx;
void main(){
  vec2 p=(gl_PointCoord-.5)*vSize; float r=length(p)/uPx, R=vSize*.5/uPx;
  float core=exp(-r*r*1.1/(1.+vGlow*9.));
  float halo=vGlow*(1.6/(1.+r*r*.09)+ .5/(1.+r*.5))*smoothstep(R,R*.25,r)*.55;
  vec2 q=abs(p)/uPx; float ray=vGlow*vGlow*exp(-min(q.x,q.y)*1.4)*smoothstep(R*.95,0.,max(q.x,q.y))*.55;
  vec3 c=vCol*(core*1.25+halo+ray)+vec3(1.)*core*vGlow;
  o=vec4(1.-exp(-c),1.);
}`;

// the oldest light, a point dead ahead; its brightness is worked out in relativity.ts
export const SPOT_V = HEAD + `
uniform mat4 uView; uniform vec3 uGo; uniform float uMag,uTemp,uExp,uPx,uMax; out vec3 vCol; out float vSize; out float vGlow;
void main(){ gl_Position=uView*vec4(uGo,1.); float f=pow(10.,-.4*(uMag-uExp)); float g=pow(min(f,1e12),.29);
  float size=clamp(2.6+2.4*g,2.6,uMax)*uPx; gl_PointSize=size; vSize=size; vGlow=clamp((g-1.2)*.16,0.,1.);
  vec3 c=hue(uTemp); vCol=c/max(c.r,max(c.g,c.b))*min(1.6,f*1.5); if(f<.004) gl_Position=vec4(2.,2.,2.,1.); }`;

export const LINE_V = HEAD + LIGHT + `
layout(location=0) in vec3 aA; layout(location=1) in vec3 aB; layout(location=2) in float aT; out float vA;
void main(){ vec3 a=aA-uShip,b=aB-uShip; float D; vec3 n=normalize(mix(normalize(a),normalize(b),aT)); n=bend(n,uRap*uFx.x,D);
  gl_Position=uView*vec4(n,1.); vA=smoothstep(0.,.12,aT)*smoothstep(1.,.88,aT);
  // once the ship has moved so far that a figure is pulled out of shape, let it go
  float was=distance(normalize(aA),normalize(aB)), now=distance(normalize(a),normalize(b)); vA*=1.-smoothstep(1.3,2.3,max(now/was,was/now)); }`;
export const LINE_F = HEAD + `in float vA; uniform float uAlpha; out vec4 o; void main(){ o=vec4(vec3(.40,.60,.86)*vA*uAlpha,1.); }`;

export const SKY_V = `#version 300 es
void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0.,1.); }`;
// The Milky Way: a painted glow, but bent, shifted and brightened by the same equations as the stars
export const SKY_F = HEAD + LIGHT + `
uniform vec2 uRes; uniform mat3 uCam; uniform float uTan, uMilk; uniform mat3 uGal; out vec4 o;
float h(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float noise(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*noise(p); p=p*2.07+3.1; a*=.5; } return s; }
float blob(vec3 g,float l,float b,float r){ vec3 c=vec3(cos(b)*cos(l),cos(b)*sin(l),sin(b)); return exp(-dot(g-c,g-c)/(r*r)); }
void main(){
  vec2 p=(gl_FragCoord.xy*2.-uRes)/uRes.y*uTan;
  vec3 s=normalize(uCam*vec3(p,1.)); float D;
  vec3 n=bend(s,-uRap*uFx.x,D);                                    // back to the galaxy's own frame
  float c=dot(n,uGo); D=exp(uRap)*(1.+c)*.5+exp(-uRap)*(1.-c)*.5;
  vec3 g=uGal*n; float b=asin(clamp(g.z,-1.,1.)), l=atan(g.y,g.x);
  float cl=fbm(g*5.), fine=fbm(g*17.+7.);
  float w=.105+.05*cos(l), band=exp(-pow(abs(b)/w,1.25))*(.34+.66*exp(-l*l/1.7));
  float bulge=exp(-(l*l/.10+b*b/.030))*.85;
  float dust=exp(-pow((b-.018*sin(l*3.)-.03*(cl-.5))/.052,2.))*smoothstep(.36,.62,fbm(g*8.+vec3(2.,9.,4.)))*(.55+.45*exp(-l*l/1.6));
  float I=(band*(.45+.9*cl)*(.6+.8*fine)+bulge)*(1.-.86*dust);
  I+=.4*blob(g,4.896,-.574,.055)*(.5+fine)+.26*blob(g,5.285,-.773,.03);
  float T=mix(5200.,4100.,clamp(bulge+dust*.5,0.,1.));
  float k=uFx.z>.5 ? lum(black(T*D))/lum(black(T)) : 1.;
  vec3 col=hue(shift(T,D)); col/=max(col.r,max(col.g,col.b));
  // eyes adapt: the glow is dimmed as it brightens ahead, and never allowed to burn out the stars
  float ka=uFx.z>.5 ? lum(black(4800.*exp(uRap)))/lum(black(4800.)) : 1., L=I*k*uMilk*1.03/(1.+.03*ka);
  L=.62*(1.-exp(-L/.62));
  col=mix(vec3(1.),pow(col,vec3(1.3)),.9)*L;
  col+=vec3(.004,.0045,.009);
  float d=h(vec3(gl_FragCoord.xy,1.))+h(vec3(gl_FragCoord.yx,7.))-1.;
  o=vec4(1.-exp(-col)+d/255.,1.);
}`;
