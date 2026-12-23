/* Торговицький хліб, banner: steam over the fresh loaves, soft window light and a little flour dust in it.
   One transparent WebGL layer in the coordinates of the 1493x640 picture; without WebGL the photo simply stays still. */
(function(){
var c=document.querySelector('.steam');if(!c||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
c.width=1120;c.height=480;
var g=c.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false});if(!g)return;
var vs='attribute vec2 a;varying vec2 p;void main(){p=vec2((a.x+1.)*746.5,(1.-a.y)*320.);gl_Position=vec4(a,0.,1.);}';
var fs=['precision highp float;varying vec2 p;uniform float t,s0;',
'float h(vec2 v){v=fract(v*vec2(.1031,.1030));v+=dot(v,v.yx+33.33);return fract((v.x+v.y)*v.x*43.7);}',
'float n(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}',
'float fb(vec2 v){return n(v)*.55+n(v*2.03+7.1)*.29+n(v*4.1+3.7)*.16;}',
/* e = x of the source, y of the crust, half width, height of the plume */
'float st(vec4 e,float s){float k=(e.y-p.y)/e.w;if(k<-.05||k>1.)return 0.;',
'float x=p.x-e.x-(n(vec2(p.y*.011+t*.09,s))-.5)*90.*k;',
'float w=e.z*(.62+.55*k);float env=exp(-x*x/(w*w))*smoothstep(-.05,.22,k)*pow(1.-k,1.35);',
'vec2 q=vec2(x*.021,p.y*.0098+t*.105)+s;q.x+=(n(q*1.1+vec2(0.,t*.05))-.5)*1.5;',
'float f=fb(q*1.25),r=1.-abs(fb(q*1.6+4.)*2.-1.);return env*(.16+.84*smoothstep(.22,.84,f))*(.6+.4*smoothstep(.35,1.,r));}',
'float du(float z,float s){vec2 v=(p+vec2(t*3.2+sin(t*.21+s)*9.,-t*2.1))/z;vec2 i=floor(v),f=fract(v)-.5;float r=h(i+s);',
'vec2 o=(vec2(h(i+s+5.),h(i+s+9.))-.5)*.7;return step(.62,r)*smoothstep(1.5/z,.3/z,length(f-o))*(.45+.55*sin(t*(.4+r)+r*40.));}',
'void main(){',
'float a=st(vec4(820.,322.,92.,215.),1.3)+st(vec4(1000.,252.,88.,190.),5.7)+st(vec4(1105.,362.,95.,190.),9.1)*.8+st(vec4(1290.,292.,84.,190.),13.9)*.9;',
'a=.7*(1.-exp(-a*1.9));',
'vec2 d=p-vec2(1560.,-60.);float an=atan(d.y,-d.x);',
'float b=smoothstep(.45,.8,fb(vec2(an*7.+t*.018,t*.03)))*smoothstep(.12,.4,an)*smoothstep(1.35,.9,an)*smoothstep(1150.,150.,length(d));',
'float m=(max(du(46.,2.),0.)+max(du(71.,17.),0.))*smoothstep(620.,1000.,p.x)*smoothstep(560.,380.,p.y);',
'vec3 co=vec3(1.,.985,.955)*a+vec3(1.,.90,.70)*(b*.17*(1.-a))+vec3(1.,.95,.84)*(m*.6*(1.-a));',
'gl_FragColor=vec4(co,min(1.,a+(b*.10+m*.5)*(1.-a)))*s0;}'].join('\n');
function sh(k,s){var o=g.createShader(k);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))console.warn(g.getShaderInfoLog(o));return o}
var P=g.createProgram();g.attachShader(P,sh(g.VERTEX_SHADER,vs));g.attachShader(P,sh(g.FRAGMENT_SHADER,fs));g.linkProgram(P);
if(!g.getProgramParameter(P,g.LINK_STATUS))return;g.useProgram(P);
g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);
var l=g.getAttribLocation(P,'a');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);
var u=g.getUniformLocation(P,'t'),us=g.getUniformLocation(P,'s0'),on=true,raf=0,T=20,last=0;
/* everything fades in from nothing over the first 7 seconds */
function draw(){var k=Math.min(1,(T-20)/7);g.uniform1f(us,k*k*(3-2*k));g.uniform1f(u,T);g.drawArrays(g.TRIANGLES,0,3)}
/* 30 frames a second are enough for steam */
function loop(ts){raf=requestAnimationFrame(loop);var d=ts-last;if(d<30)return;last=ts;T+=Math.min(d,60)/1000;draw()}
function sync(){cancelAnimationFrame(raf);raf=0;if(on&&!document.hidden)raf=requestAnimationFrame(loop)}
if('IntersectionObserver' in window)new IntersectionObserver(function(e){on=e[0].isIntersecting;sync()}).observe(c);
document.addEventListener('visibilitychange',sync);sync();
c.addEventListener('webglcontextlost',function(){cancelAnimationFrame(raf);c.style.display='none'});
})();
