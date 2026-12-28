#version 300 es
precision highp float;
in vec4 tint;
in float halo;
out vec4 color;
void main(){
  float r=length(gl_PointCoord-.5)*2.;
  float alpha=mix(1.-smoothstep(.1,1.,r),exp(-r*r*5.)*.45+exp(-r*r*80.),halo);
  color=vec4(tint.rgb,alpha*tint.a);
}
