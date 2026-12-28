#version 300 es
precision highp float;
uniform vec2 viewport, pointer;
uniform float clock, density, centerY, radius;
uniform int layer;
uniform int count;
out vec4 tint;
out float halo;

float hash(float v){
  vec3 p=fract(vec3(v)*vec3(.1031,.1030,.0973));
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
mat2 rotate(float a){
  return mat2(cos(a),sin(a),-sin(a),cos(a));
}
void main(){
  float i=float(gl_VertexID);
  float f=i/float(count);
  float t=clock;
  float seed=hash(i+9.);
  vec2 screen;
  float size;
  halo=0.;
  vec3 ice=vec3(.53,.77,1.);
  float mobile=1.-smoothstep(500.,1000.,viewport.x);
  vec2 center=vec2(viewport.x*mix(.744,.812,mobile),centerY)+pointer*radius*.054;
  if(layer==0){
    // Perspective flight through a cloud of stars, fading at both clipping planes.
    float depth=fract(seed-.012*t);
    float scale=1./(.48+depth);
    vec2 pos=vec2(hash(i+4000.),hash(i+8100.))-.5;
    screen=viewport*(.5+pos*scale*1.55)+pointer*scale*10.;
    float light=hash(i+1700.);
    size=(1.1+pow(light,5.)*2.3)*scale;
    float alpha=smoothstep(0.,.14,depth)*(1.-smoothstep(.64,1.,depth));
    alpha*=.35+.3*light+.15*sin(i+clock*.7);
    tint=vec4(mix(ice,vec3(1.),light),alpha);
  }else if(layer==1){
    // A folded sheet of dust behind the planet. Perspective separates the rows.
    float z=hash(i+500.);
    float u=(f-.5)*1.6;
    float x=u/(1.35-.62*z)+.56;
    float wave=sin(x*9.+z*3.+t*.24)*.44+cos(x*14.-z*2.-t*.32)*.32;
    float y=(z-.5)*1.24+wave+.28+(seed-.5)*(.12+z*z*.8);
    screen=vec2(x*viewport.x,centerY+y*radius)+pointer*(z-.5)*22.;
    float alpha=smoothstep(.17+.28*mobile,.49+.19*mobile,x);
    alpha*=.28+.42*pow(1.-z,3.);
    size=1.1+z*.82;
    tint=vec4(ice,alpha);
  }else if(layer==2){
    // Uniform points on a sphere. Rotate in object space, project towards the eye.
    float lat=2.*f-1.;
    float a=i*2.39996323;
    vec3 p=vec3(vec2(cos(a),sin(a))*sqrt(1.-lat*lat),lat).xzy;
    float cloud=sin(p.x*9.+sin(p.y*6.))*cos(p.z*7.-p.y*6.)+.6*sin(p.z*16.+p.x*8.);
    p.xz=rotate(.16*t+.25*pointer.x)*p.xz;
    p.yz=rotate(.26+.18*pointer.y)*p.yz;
    p.xy=rotate(-.32)*p.xy;
    float edge=pow(1.-abs(p.z),2.);
    float light=max(0.,dot(p,normalize(vec3(-.55,-.74,.3))));
    float alpha=(.28+.6*light+.42*edge)*(.26+.74*smoothstep(-.6,.52,cloud));
    tint=vec4(mix(ice,vec3(.96,.98,1.),light),alpha*smoothstep(-.32,.16,p.z));
    size=1.25+seed*.75+edge*.45;
    screen=center+radius*p.xy/(1.-p.z*.13);
  }else{
    // Rings and traveling lights share the same tilted orbital planes.
    float ring=mod(i,3.);
    float a=layer==3?f*6.2831853:t*(.22+.065*ring)+ring*2.5-.5-floor(i/3.)*.003;
    vec3 p=vec3(cos(a),0.,sin(a))*(1.57+ring*.69);
    p.yz=rotate(.18+.028*ring+.05*sin(t*.22)+pointer.y*.06)*p.yz;
    p.xy=rotate(-.35+.115*ring+pointer.x*.04)*p.xy;
    vec2 pos=p.xy/(1.-p.z*.07);
    screen=center+pos*radius;
    float visible=p.z<0.?smoothstep(.985,1.04,length(pos)):1.;
    visible*=smoothstep(0.,.1,screen.x/viewport.x-min(.61,205./viewport.x)*mobile);
    if(layer==3){
      size=1.15;
      tint=vec4(ice,(.14-.028*ring)*visible);
    }else{
      float head=floor(i/3.);
      size=head==0.?14.:3.4-2.4*f;
      halo=head==0.?1.:0.;
      tint=vec4(.8,.92,1.,visible*(1.-f));
    }
  }
  gl_Position=vec4(screen/viewport*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
  gl_PointSize=max(1.,size*density);
}
