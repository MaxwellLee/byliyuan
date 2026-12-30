import{a as J}from"./chunk-7G6Q6FUR.js";import*as h from"three";import*as S from"three";var re,$=new S.DataTexture(new Uint8Array([148,132,128,255]),1,1);$.needsUpdate=!0;var ee={value:$};function ce(){return typeof document>"u"?Promise.resolve():re??(re=new Promise(l=>{new S.TextureLoader().load(new URL("../assets/integument.webp",import.meta.url).href,e=>{e.wrapS=e.wrapT=S.RepeatWrapping,e.anisotropy=4,e.colorSpace=S.NoColorSpace,e.needsUpdate=!0,ee.value=e,l()},void 0,()=>l())}))}var Q=["varying vec3 bindPoint, bindAxis;","varying vec2 laminate;","varying float finishType;"].join(`
`),fe=["uniform sampler2D coatingMap;","uniform float animalCoat;","vec3 dermis(vec3 p, vec3 normalWeights){"," vec3 w=normalWeights*normalWeights; w*=w;"," w/=max(dot(w,vec3(1.)),.00001);"," return texture2D(coatingMap,p.yz).rgb*w.x + texture2D(coatingMap,p.xz).rgb*w.y + texture2D(coatingMap,p.xy).rgb*w.z;","}","vec3 reliefNormal(vec3 p,vec3 n,float depth){"," vec3 r=dFdx(p),u=dFdy(p),rx=cross(u,n),ry=cross(n,r);"," float determinant=dot(r,rx);"," vec3 slope=sign(determinant)*(dFdx(depth)*rx+dFdy(depth)*ry);"," return normalize(max(abs(determinant),.0000001)*n+slope);","}"].join(`
`),he=`
uniform vec4 girdles;     // pelvis and shoulder, sagittal coordinates
uniform vec4 cranium;     // base, length, depth
uniform vec4 trunk;       // depth, width, throat radius, dampness
uniform vec4 variation;   // grain offset, local scale frequency, mud, scar side
float falloff(float x) { return 1.-smoothstep(.0,1.,abs(x)); }
float channel(float f, float w) {
  return 1.-smoothstep(.0,w,abs(f));
}
// Smooth the groove in oblique views so the folds do not flicker in motion.
float compression(float t, float fuzz) {
  float line=abs(fract(t+.5)-.5);
  return (1.-smoothstep(.025,.212+fuzz,line))*(1.-smoothstep(.15,.43,fuzz));
}
`,me=`
 if(finishType<.5||(finishType>3.5&&finishType<4.5)||finishType>5.5){
   vec3 p=bindPoint;
   float phase=variation.x;
   vec2 muzzle=(p.xy-cranium.xy)/cranium.zw;
   float headMask=smoothstep(-.22,.17,muzzle.x)*falloff(muzzle.y*.969);
   float muzzleMask=smoothstep(.32,.92,muzzle.x)*falloff((muzzle.y+.17)*1.73);
   float faceGrain=smoothstep(-.26,.13,muzzle.x);
   float scaleFreq=variation.y;
   // Offset, rotate and stretch the second pavement. Its contribution fades
   // towards the torso, avoiding square tiling over large continuous areas.
   vec3 q=p*vec3(1.91,2.23,2.12)*scaleFreq;
   q.xy=mat2(.795,.607,-.607,.795)*q.xy;
   q+=vec3(phase,phase*.21,phase*.71)+.032*(pelt.b-.5);
   vec3 micro=dermis(q,bindAxis);
   float stain=texture2D(coatingMap,vec2(p.x+.38*p.z,p.y-.21*p.z)*.241+phase*.39).b;
   float patina=.42*stain+.35*freckle+.23*pelt.b;
   float oil=clamp(.29+.93*(patina-.4)+.39*muzzleMask+.29*trunk.w,0.,1.);
   float crack=1.-smoothstep(.23,.626,pelt.r);
   float pebble=mix(pelt.r,micro.r,.32+.427*faceGrain);
   float pores=1.-smoothstep(.14,.539,micro.r);
   float scaleRidge=smoothstep(.641,.924,pebble);
   float flecks=smoothstep(.62,.918,.552*micro.b+.448*pelt.b);
   float darkFlecks=smoothstep(.622,.759,1.-.57*micro.b-.43*freckle);
   albedo=.995+.694*(pebble-.681)+.42*(micro.b-.5)+.464*(stain-.5)+.379*(freckle-.5);
   albedo+=.075*scaleRidge-.128*crack-.066*pores-.185*darkFlecks;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.21,.114),.238*flecks);
   diffuseColor.rgb*=1.-.072*oil;
   relief=.0062*(pelt.r-.62)*(1.-.614*faceGrain)+.0035*(micro.r-.66)+.003*(micro.b-.5);
   gloss=.692-.271*oil+.114*crack+.058*pores-.093*scaleRidge+.123*(pelt.b-.5);
   // Shallow curved creases where loose skin gathers around the base of
   // the hind limb, the shoulder and the sides of the neck.
   vec2 rump=(p.xy-girdles.xy)/trunk.x;
   vec2 breast=(p.xy-girdles.zw)/trunk.x;
   float side=smoothstep(.154,.826,abs(p.z)/trunk.y);
   float thighPos=rump.x+.246*rump.y;
   float thighArc=length(vec2(thighPos,(rump.y+.437)*.713));
   float shoulderArc=length(vec2(breast.x-.177*breast.y,(breast.y+.368)*.815));
   float wrinkle=(stain-.5)*.284+(pelt.b-.5)*.108;
   float a=thighArc*8.27+wrinkle+.269*sin(5.*rump.y+phase);
   float b=shoulderArc*7.65+wrinkle+.184*sin(6.1*breast.y-phase);
   float screenFootprint=length(fwidth(p.xy));
   float soften=screenFootprint*10.;
   float pelvic=falloff((thighArc-.804)/.41)*falloff((rump.y+.117)/1.11);
   float chest=falloff((shoulderArc-.666)/.399)*falloff((breast.y+.1)/1.04);
   float folds=max(compression(a,soften)*pelvic,compression(b,soften)*chest)*side;
   // Sagging bands on the lower neck run across the local neck axis.
   vec2 path=cranium.xy-girdles.zw;
   float t=dot(p.xy-girdles.zw,path)/max(dot(path,path),.001);
   float sag=(p.y-girdles.w-t*path.y)/trunk.z;
   float loose=falloff((t-.693)*2.44)*falloff((sag+.654)*1.01);
   float bend=dot(p.xy-girdles.zw,normalize(path))+trunk.z*(.136*sag*sag-.259*sag);
   float collar=bend*12.1+.324*sin(bend*5.47+phase)+wrinkle;
   folds=max(folds,compression(collar,soften*1.17)*loose);
   // Flexion lines soften under the chin. Use a different spacing from the
   // scales to avoid a regular ladder in profile.
   float dewlap=falloff((muzzle.x-.062)*4.231)*falloff((muzzle.y+.382)*4.013);
   folds=max(folds,.733*dewlap*compression((muzzle.x-.458*muzzle.y)*15.6+wrinkle,soften*1.36));
   float limb=(finishType-6.)*16.;
   float joints=falloff((limb-6.)*.81)+.91*falloff((limb-11.)*.936)+.64*falloff((limb-14.55)*1.64);
   float flex=limb*2.162+.315*sin(limb*2.3+1.795*bindAxis.x)+wrinkle;
   folds=max(folds,compression(flex,soften*1.18)*joints);
   albedo-=.267*folds+.128*side*max(pelvic,chest);
   relief-=.0092*folds;
   gloss+=.119*folds;
   // Frosted amber grit clings to low scales and crevices. Damp patches and
   // dry dust have opposite roughness. Neither changes the animal's silhouette.
   float soil=variation.z;
   float footing=p.y/(.266+.126*soil+.127*trunk.w);
   float low=1.-smoothstep(.03,1.31,footing);
   float silt=.386*stain+.251*freckle+.172*micro.b+.191*pelt.b;
   float specks=smoothstep(.579,.711,silt+.089*pores+.073*crack-.09*footing);
   float mud=clamp(low*(.411+.739*soil)*smoothstep(.202,.577,silt+.123*crack)+
      specks*.761*(1.-smoothstep(.6,1.78,footing)),0.,.927);
   float damp=smoothstep(.39,.722,silt+.126*trunk.w+.105*low);
   vec3 ochre=mix(vec3(.269,.166,.092),vec3(.063,.035,.02),damp);
   diffuseColor.rgb=mix(diffuseColor.rgb,ochre,mud*.819);
   relief+=.0033*mud;
   gloss=mix(gloss,.839-.564*damp,mud);
   // Infrequent, deliberately asymmetrical, healed marks. Pale ridges and a
   // shallow channel only. The point is illustrative, not a fossil diagnosis.
   if(abs(variation.w)>.5){
     vec2 c=muzzle-vec2(.478,.027);
     float face=c.y+.793*c.x+.019*sin(c.x*24.+phase)+.009*(micro.b-.5);
     float arc=rump.y-.096+.627*(rump.x+.423)+.043*sin(7.1*rump.x+phase)+.014*(micro.b-.5);
     float facial=step(1.5,abs(variation.w));
     float distance=mix(arc,face,facial);
     float span=mix(falloff((rump.x+.431)*2.67),falloff(c.x*5.827),facial);
     float mask=span*step(0.,p.z*variation.w)*smoothstep(.105,.312,abs(p.z)/trunk.y);
     float aa=min(.041,screenFootprint*.572);
     float width=mix(.025,.0125,facial);
     float seam=mask*channel(distance,width+aa);
     float healed=mask*channel(distance,2.63*width+aa);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.63,.409,.224),.527*healed);
     relief+=.0048*healed-.0087*seam;
     albedo-=.392*seam;
     gloss-=.15*healed;
   }
   gloss=clamp(gloss,.207,.884);
 }
`;function de(l){let{id:e,seed:o,hip:i,shoulder:t,head:n,body:a,semiAquatic:r,juvenile:f}=l,x=o%8191/8191,m=f?0:e==="tyrannosaurus"?2:o%9===3?(o>>7&1?-1:1)*(o>>11&1?1:2):0;return{girdles:{value:new S.Vector4(...i,...t)},cranium:{value:new S.Vector4(...n)},trunk:{value:new S.Vector4(...a,r?.873:.083)},variation:{value:new S.Vector4(x*6.283,.859+o%43*.008,.177+o%101*.00761,m)}}}var pe=`
 if(finishType<.5||abs(finishType-4.)<.5){
   vec2 ray=waterPoint.xz+waterPoint.y*vec2(.178,-.128);
   vec2 uv=ray*vec2(.071,.132);
   uv+=.0276*sin(ray.yx*2.188+.839*sin(ray*1.514))+.0081*sin(ray*5.427);
   vec3 surfaceLight=texture2D(coatingMap,uv).rgb;
   vec3 crossing=texture2D(coatingMap,mat2(.774,.63,-.63,.774)*uv*1.23+vec2(.128,.751)).rgb;
   float first=(1.-smoothstep(.113,.621,surfaceLight.r))*smoothstep(.361,.764,crossing.b);
   float second=(1.-smoothstep(.147,.627,crossing.r))*smoothstep(.455,.766,surfaceLight.b);
   float caustic=.82*first+.525*second;
   vec3 nWorld=inverseTransformDirection(normal,viewMatrix);
   float facing=smoothstep(-.283,.87,nWorld.y);
   float blueEdge=1.-abs(dot(normal,normalize(vViewPosition)));
   float shimmer=facing*(.278+.97*surfaceLight.b)*caustic;
   diffuseColor.rgb*=mix(vec3(.882,.944,1.008),vec3(.962,1.021,1.069),facing);
   diffuseColor.rgb+=vec3(.008,.027,.052)*(blueEdge*blueEdge+.233*facing);
   diffuseColor.rgb+=vec3(.078,.143,.156)*shimmer;
   gloss=clamp(gloss-.048*shimmer+.036*(surfaceLight.b-.5),.283,.483);
 }
`,ue=[" vec3 pelt=dermis(bindPoint*.925,bindAxis);"," vec3 grain=texture2D(coatingMap,laminate*vec2(.49,.83)).rgb;"," float freckle=texture2D(coatingMap,bindPoint.xy*.403+bindPoint.z*.13).b;"," float albedo=.97+.48*(pelt.b-.5)+.40*(freckle-.5);"," float relief=.0042*(pelt.r-.62)+.0018*(pelt.b-.5);"," float gloss=.68+.16*pelt.b;"," if(animalCoat>3.5){","   albedo=.964+.31*(pelt.b-.5)+.34*(freckle-.5);","   relief=.0031*(pelt.b-.5);gloss=.795;"," }else if(finishType>4.5&&finishType<5.5){","   float fibers=.5+.5*sin(167.*laminate.y+22.*laminate.x+grain.b*4.2);","   albedo=.976+.154*(fibers-.5)+.51*(grain.g-.5)+.19*(freckle-.5);","   relief=.00125*(grain.g-.5)+.00053*(fibers-.5);gloss=.68;"," }else if(finishType>1.5&&finishType<2.5){","   albedo=1.031;relief=0.;gloss=.143;"," }else if(finishType>2.5&&finishType<3.5){","   albedo=.97+.27*(pelt.b-.5)+.19*(grain.g-.5);relief=.0016*(grain.g-.5);gloss=.466;"," }else if(finishType>.5&&finishType<1.5){","   float t=laminate.x,u=abs(laminate.y*2.-1.);","   float rachis=1.-smoothstep(.009,.048+.072*(1.-t),u);","   float barb=t-.112*u+.02*u*u+.008*pelt.b;","   float strands=texture2D(coatingMap,vec2(u*.55,barb*.63)).g;","   float glint=sin(28.*t-4.*u);","   albedo=.89+.26*(1.-u)+.37*rachis+.74*(strands-.5)+.05*glint;","   relief=.0026*(strands-.5)+.0025*rachis;gloss=.61;"," }else if(animalCoat>.5&&animalCoat<1.5&&(finishType<.5||finishType>7.5)){","   albedo+=.7*(grain.g-.525)+.21*(grain.b-.50);","   relief=.004*(grain.g-.5)+.001*(grain.b-.5);gloss=.804;"," }else if(animalCoat>1.5&&animalCoat<3.5&&finishType<.5){","   albedo=.944+.22*(pelt.b-.5)+.22*(freckle-.5)+.137*(pelt.r-.596);","   relief=.0016*(pelt.r-.5)+.0017*(pelt.b-.5);gloss=animalCoat<2.5?.39:.648;"," }else{","   albedo+=.57*(pelt.r-.684);"," }"," /*REGIONAL_RESPONSE*/"," if(finishType>7.5){","   float hard=clamp(finishType-8.,0.,1.);","   float hornLight=.976+.236*(pelt.b-.5)+.197*(grain.g-.5);","   albedo=mix(albedo,hornLight,hard);","   relief=mix(relief,.00161*(grain.g-.5),hard);","   gloss=mix(gloss,.453+.068*(pelt.b-.5),hard);"," }"," diffuseColor.rgb*=clamp(albedo,.39,1.56);"," if(animalCoat>1.05&&animalCoat<1.45&&finishType<1.5){","   float viewAngle=abs(dot(normal,normalize(vViewPosition)));","   float band=.5+.5*sin(13.*viewAngle+bindPoint.x*2.5+.72*pelt.b);","   vec3 blue=vec3(.011,.05,.1);","   vec3 hue=mix(blue,vec3(.013,.165,.109),band);","   float gleam=.22+.78*smoothstep(.07,.49,viewAngle)*(1.-smoothstep(.81,1.,viewAngle));","   float falloff=.38;","   if(animalCoat>1.19){","     vec2 chest=bindPoint.xy-vec2(.83,1.87);","     float plumeRegion=max(1.-smoothstep(.34,.69,length(chest)),smoothstep(.89,1.28,bindPoint.x));","     float tail=.49*(1.-smoothstep(.12,.47,abs(bindPoint.x+1.03)))*smoothstep(1.8,2.26,bindPoint.y);","     falloff=max(tail,plumeRegion*smoothstep(1.31,1.79,bindPoint.y));","     hue=mix(hue,vec3(.269,.086,.028),smoothstep(.59,.91,viewAngle+.13*bindPoint.y-.35));","   }","   diffuseColor.rgb+=hue*gleam*falloff*(.59+.66*grain.g);","   gloss=mix(gloss,.405,.78*falloff);"," }"," roughnessFactor=gloss;"," normal=reliefNormal(vViewPosition,normal,relief);"].join(`
`);function te(l,e,o){ce();let i=!!o&&e===0,t=e===2,n=t?Q+`
varying vec3 waterPoint;`:Q;e===3&&(l.alphaToCoverage=!0),l.onBeforeCompile=a=>{a.uniforms.coatingMap=ee,a.uniforms.animalCoat={value:e},i&&Object.assign(a.uniforms,de(o)),a.vertexShader=a.vertexShader.replace("#include <common>",`#include <common>
attribute float covering;
`+n).replace("#include <begin_vertex>",`#include <begin_vertex>
bindPoint=position; bindAxis=normal; laminate=uv; finishType=covering;`),t&&(a.vertexShader=a.vertexShader.replace("#include <project_vertex>",`#include <project_vertex>
 waterPoint=(modelMatrix*vec4(transformed,1.)).xyz;`));let r=ue.replace("/*REGIONAL_RESPONSE*/",i?me:t?pe:"");a.fragmentShader=a.fragmentShader.replace("#include <common>",`#include <common>
`+n+`
`+fe+(i?he:"")).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
`+r),e===3&&(a.fragmentShader=a.fragmentShader.replace("#include <opaque_fragment>",["#include <opaque_fragment>","if(finishType>4.5&&finishType<5.5){"," float thinSide=gl_FrontFacing ? .097 : .315;"," float warm=thinSide+.048*(1.-abs(normal.z));"," gl_FragColor.rgb+=vec3(.88,.397,.173)*warm*(.42+.85*diffuseColor.r);"," gl_FragColor.a*=clamp(.822+.13*(grain.g-.5),.71,.92);","}"].join(`
`)))},l.customProgramCacheKey=()=>i?"integument-land-3":t?"integument-sea-3":e===3?"integument-membrane-2":"integument-2"}var{sin:R,cos:E,abs:U,sqrt:we,min:X,max:B,pow:le,PI:j,atan2:ze}=Math,oe=j*2,ge=l=>X(1,B(0,l)),ke=(l,e,o)=>l+(e-l)*o,Te=(l,e,o)=>{let i=ge((o-l)/(e-l));return i*i*(3-2*i)},g=(l,e,o=0)=>new h.Vector3(l,e,o),Se=l=>new h.Color(l);function Ae(l){let e=typeof l=="number"?l:J(l);return()=>(e=Math.imul(1664525,e)+1013904223>>>0,e/4294967296)}var se=g(0,0,1),ie=g(1,0,0),be=g(0,1,0),ve=(l,e)=>Math.hypot(l[0]-e[0],l[1]-e[1],(l[4]||0)-(e[4]||0)),ae=(l,e)=>Math.sign(l)*le(U(l),e),ne=class{constructor(e,o,i=!1,t=0){this.low=e,this.fossil=o,this.plumes=i,this.surface=0,this.cover=[],this.seams=[],this.style=o?4:t||Number(i),this.bones=[],this.bind=[],this.pos=[],this.colors=[],this.uv=[],this.ids=[],this.weights=[],this.ind=[],this.root=this.joint(0,0,0,-1)}joint(e,o,i=0,t=0){let n=new h.Bone,a=this.bones.length,r=g(e,o,i);return n.position.copy(r),t>=0&&(this.bones[t].add(n),n.position.sub(this.bind[t])),this.bones.push(n),this.bind.push(r),a}vertex(e,o,i,t,n,a=this.surface){let r=this.pos.length/3;return this.pos.push(e.x,e.y,e.z),this.colors.push(o.r,o.g,o.b),this.uv.push(t,n),this.low||this.cover.push(a),Array.isArray(i)?(this.ids.push(i[0],i[1],0,0),this.weights.push(1-i[2],i[2],0,0)):(this.ids.push(i,0,0,0),this.weights.push(1,0,0,0)),r}stitch(e,o,i,t,n){n?this.ind.push(e,i,o,o,i,t):this.ind.push(e,o,i,o,t,i)}loft(e,o,i,t={}){let n=t.sides||(this.low?6:14),a=t.steps||(this.low?1:3),r=e.length-1,f=r*a,x=t.square||1,m=this.pos.length/3,d=typeof o=="function"?o:null,b=typeof i=="function"?i:null,P=e.map(s=>[s[0],s[1],s[2],s[3]??s[2],s[4]||0]),z=[],M=0,C=s=>P[X(r,B(0,s))];for(let s=0;s<=f;s++){let c=s/a,v=Math.floor(c),k=c-v,T=C(v-1),p=C(v),y=C(v+1),q=C(v+2),_=p.map((w,u)=>{let A=(y[u]-T[u])*.5,N=(q[u]-p[u])*.5;return((2*w-2*y[u]+A+N)*k+(3*y[u]-3*w-2*A-N))*k*k+A*k+w});z.push(_)}let V=t.axis||se,F;for(let s=0;s<=f;s++){let c=z[B(0,s-1)],v=z[X(f,s+1)],k=z[s],[T,p,y,q,_]=k;s&&(M+=ve(k,c));let w=g((v[0]-c[0])*(t.axial||1),v[1]-c[1],v[4]-c[4]).normalize();w.lengthSq()<.001&&w.copy(ie);let u=g().crossVectors(V,w);u.lengthSq()<.007&&u.crossVectors(U(w.y)>.9?ie:be,w),u.normalize(),F&&F.dot(u)<0&&u.negate();let A=g().crossVectors(w,u).normalize();V=A,F=u;let N=B(25e-5,y),Y=B(25e-5,q),I=s/a,Z=b?b(I,T,p,_):i;for(let D=0;D<=n;D++){let K=D/n*oe+j,O=ae(E(K),x),W=ae(R(K),x),G=g(T,p,_).addScaledVector(u,N*O).addScaledVector(A,Y*W);t.deform&&t.deform(G,O,W,I);let H=d?d(G,O,W,I):o;t.collect&&t.collect(G,O,W,I,Z,D,w,u,A,H,N,Y);let L=this.vertex(G,H,Z,M*(t.tex||1.8),D/n*(t.wrap||2),t.coating);!this.low&&D===n&&this.seams.push(L-n,L),D&&s&&this.stitch(L-n-2,L-n-1,L-1,L,!1)}}for(let s=1;s<n-1;s++){this.ind.push(m,m+s+1,m+s);let c=m+f*(n+1);this.ind.push(c,c+s,c+s+1)}}ball(e,o,i,t,n,a,r,f,x=0,m={}){let d=m.rings||(this.low?4:8),b=m.sides||(this.low?6:12),P=E(x),z=R(x),M=typeof r=="function";for(let C=0;C<=d;C++){let V=(C/d-.5)*j,F=E(V);for(let s=0;s<=b;s++){let c=s/b*oe,v=E(c)*F,k=R(V),T=R(c)*F,p=g(e+t*v*P-n*k*z,o+n*k*P+t*v*z,i+a*T),y=this.vertex(p,M?r(p,k,T,v):r,f,s/b*1.6,C/d,m.coating);!this.low&&s===b&&this.seams.push(y-b,y),C&&s&&this.stitch(y-b-2,y-b-1,y-1,y,!0)}}}pipe(e,o,i,t,n,a,r={}){this.loft([[e[0],e[1],i,i,e[2]||0],[o[0],o[1],t,t,o[2]||0]],n,a,{steps:1,sides:this.low?4:7,...r})}leaf(e,o,i,t,n,a,r=se){let f=g(...e),x=g(...o),m=g(...i),d=this.plumes&&!this.fossil,b=d&&f.distanceToSquared(m)>.14,P=this.low?3:b?14:7,z=this.low?2:b?6:4,M=f.x*649+f.y*79+f.z*411+m.x*11+m.y*37,C=b?.24*E(M):.04,V=g().subVectors(m,f).normalize(),F=g().crossVectors(V,r).normalize();for(let s=0;s<=P;s++){let c=s/P,v=f.clone().multiplyScalar((1-c)**2).addScaledVector(x,2*c*(1-c)).addScaledVector(m,c*c),k=typeof a=="function"?a(c):a;for(let T=0;T<=z;T++){let p=T/z*2-1,y=d&&U(p)>.94&&s>P*.6&&s<P?.91+.099*R(M+s*4.187+p):1,q=t*le(B(.001,R(c*j)),d?.64:.62)*y*(d?.956-.144*p:1),_=v.clone().addScaledVector(F,p*q).addScaledVector(r,((1-U(p))*(d?.17:.24)+p*C*c)*q);d&&b&&_.addScaledVector(V,-.046*q*p*p);let w=typeof n=="function"?n(_,c,p):n,u=d?.84+.171*(1-U(p))+.075*c+.057*R(M):1,A=this.vertex(_,d?w.clone().multiplyScalar(u):w,k,c,T/z,d?1:this.surface);s&&T&&this.stitch(A-z-2,A-z-1,A-1,A)}}}finish(){let e=new h.BufferGeometry,o={position:[this.pos,3],color:[this.colors,3],uv:[this.uv,2],skinIndex:[this.ids,4],skinWeight:[this.weights,4]};this.low||(o.covering=[this.cover,1]);for(let[a,[r,f]]of Object.entries(o))e.setAttribute(a,a==="skinIndex"?new h.Uint16BufferAttribute(r,f):new h.Float32BufferAttribute(r,f));if(e.setIndex(this.ind),e.computeVertexNormals(),e.computeBoundingBox(),!this.low){let a=e.attributes.normal,r=g(),f=g();for(let x=0;x<this.seams.length;x+=2){let m=this.seams[x],d=this.seams[x+1];r.fromBufferAttribute(a,m),f.fromBufferAttribute(a,d),r.add(f).normalize(),a.setXYZ(m,r.x,r.y,r.z),a.setXYZ(d,r.x,r.y,r.z)}}let i=new h.MeshStandardMaterial({vertexColors:!0,roughness:this.fossil?.72:.82,metalness:0,side:h.DoubleSide,flatShading:!1});this.low||te(i,this.style,this.dermis);let t=new h.SkinnedMesh(e,i),n=new h.Skeleton(this.bones);return t.add(this.bones[0]),t.bind(n),t.frustumCulled=!1,t.castShadow=t.receiveShadow=!this.low,this.cover=this.seams=this.pos=this.colors=this.uv=this.ids=this.weights=this.ind=null,t}};export{R as a,E as b,U as c,we as d,X as e,B as f,le as g,j as h,ze as i,oe as j,ge as k,ke as l,Te as m,g as n,Se as o,Ae as p,ne as q};
