import*as y from"../vendor/three.module.js";var E=Math.PI*2,te=s=>Math.min(1,Math.max(0,s));function A(s,t,o){let e=te((o-s)/(t-s));return e*e*(3-2*e)}var R=(s,t,o)=>s+(t-s)*o,q=(s,t,o,e)=>[s[0]+t,s[1]+o,s[2]+e],B=(s,t,o)=>q(s,t[0]*o,t[1]*o,t[2]*o),ce=(s,t,o,e=0)=>q(s,Math.cos(t)*o,e,Math.sin(t)*o),$=(s,t)=>[s[1]*t[2]-s[2]*t[1],s[2]*t[0]-s[0]*t[2],s[0]*t[1]-s[1]*t[0]],X=s=>{let t=Math.hypot(...s)||1;return[s[0]/t,s[1]/t,s[2]/t]},G=new Map;function U(s){return typeof s!="number"?s:(G.has(s)||G.set(s,new y.Color(s).toArray()),G.get(s))}function C(s,t){let o=U(s);return[o[0]*t,o[1]*t,o[2]*t]}function O(s,t,o){let e=U(s),a=U(t);return[R(e[0],a[0],o),R(e[1],a[1],o),R(e[2],a[2],o)]}function K(s){let t=37;for(let o of s)t=Math.imul(31,t)+o.charCodeAt(0)|0;return(o=0,e=1)=>(t^=t<<13,t^=t>>>17,t^=t<<5,o+(e-o)*((t>>>0)/4294967296))}function I(s,t){let o=Math.imul(s,13347593)^Math.imul(t,6496291);return o=Math.imul(o^o>>>16,73244475),o=Math.imul(o^o>>>16,73244475),((o^o>>>16)>>>0)/4294967296}function fe(s,t){let o=Math.floor(s),e=Math.floor(t),a=A(o,o+1,s),i=A(e,e+1,t);return R(R(I(o,e),I(o+1,e),a),R(I(o,e+1),I(o+1,e+1),a),i)}var oe=`
  varying vec3 vHab;
  uniform float habTime;
  float habHash(vec2 p){
    vec3 q = fract(p.xyx * vec3(.1031,.1030,.0973));
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y)*q.z);
  }
  float habNoise(vec2 p){
    vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
    return mix(mix(habHash(i), habHash(i+vec2(1.,0.)),f.x),
      mix(habHash(i+vec2(0.,1.)),habHash(i+vec2(1.,1.)),f.x), f.y);
  }
`,Y={earth:`
    vec3 hv = abs(cross(dFdx(vHab),dFdy(vHab)));
    vec2 hp = hv.y > max(hv.x,hv.z) ? vHab.xz : (hv.x > hv.z ? vHab.zy : vHab.xy);
    float grit = habNoise(hp*34.0);
    float rough = habNoise(hp*5.0) + .7*habNoise(hp*11.0);
    float fleck = habNoise(hp*96.0);
    float fine=1.-smoothstep(.009,.038,length(fwidth(hp)));
    float damp=smoothstep(.031,.259,-vHab.y);
    float soil=habNoise(hp*2.34+.16*grit);
    float cloud=habNoise(hp*.386+vec2(.086*habTime,.051*habTime));
    float rill=smoothstep(.7,.92,habNoise(hp*vec2(18.,5.1)+soil*2.));
    diffuseColor.rgb *= .67 + .161*rough+.159*grit+.132*mix(.5,fleck,fine)+.142*soil;
    diffuseColor.rgb *= 1.027-.142*smoothstep(.17,.776,cloud)-.139*rill;
    diffuseColor.rgb += .046*smoothstep(.82,.96,grit);
    diffuseColor.rgb *= 1.+damp*(.15+.16*sin(hp.x*4.5+.87*habTime+rough*1.48));
  `,valley:`
    vec2 hp = vHab.xz;
    float cover=habNoise(hp*.48+vec2(.069*habTime,.18));
    float f=habNoise(hp*11.)+habNoise(hp*45.);
    diffuseColor.rgb *= (.78+.23*f)*(.7+.35*smoothstep(.17,.63,cover));
  `,weathered:`
    vec3 hv = abs(cross(dFdx(vHab),dFdy(vHab)));
    vec2 hp = hv.y > max(hv.x,hv.z) ? vHab.xz : (hv.x > hv.z ? vHab.zy : vHab.xy);
    float mottling = habNoise(hp*5.0);
    float vein = .12*habNoise(hp*13.0)+.08*mottling;
    float fissure = smoothstep(.65,.8,habNoise(vec2(hp.x,vHab.y*3.)*7.0 + vein*3.));
    float mottled=habNoise(hp*20.4+vec2(vein,.12));
    float crack=1.-smoothstep(.001,.051,abs(mottled-.41));
    float width=1.-smoothstep(.009,.038,length(fwidth(hp)));
    diffuseColor.rgb *= .638 + .39*mottling + .219*habNoise(hp*64.) + .154*mottled - fissure*.17-.148*crack*width;
  `,sediment:`
    vec2 hp = vec2(vHab.x + vHab.z, vHab.y);
    float bed = habNoise(hp*vec2(2.,15.));
    float seams = sin((hp.y + .09*bed + .08*sin(hp.x*1.5))*45.);
    float grains = habNoise(hp*34.0);
    float vertical = habNoise(hp*vec2(41.,6.));
    float ripple = habNoise(hp*vec2(2.5,29.)+bed*.9);
    float fine=1.-smoothstep(.007,.031,length(fwidth(hp)));
    float band=habNoise(vec2(hp.x*.87,hp.y*42.+7.*bed+.43*vertical));
    float lens=habNoise(vec2(hp.x*2.13,hp.y*4.6)+bed*.52);
    diffuseColor.rgb *= .469 + .35*bed + .244*grains + .04*seams + .127*vertical + .198*ripple+.216*band+.113*lens;
    diffuseColor.rgb *= 1.-.284*smoothstep(.678,.932,lens)*smoothstep(.447,.89,band);
    diffuseColor.rgb += vec3(.074,.056,.032)*smoothstep(.723,.927,grains)*(.456+fine);
  `,ocean:`
    vec2 hp = vHab.xz + vHab.y * vec2(.45,.25);
    float sun=habNoise(hp*.56+vec2(.071*habTime,0.));
    float cloud=habNoise(hp*.85-.078*habTime+sun);
    float sand=habNoise(hp*41.);
    float ripples=sin(hp.y*24.+hp.x*7.4+5.9*habNoise(hp*.72)+.63*habNoise(hp*3.7));
    vec3 tile=vec3(hp*.61,habTime*.118);
    tile.xy+=.05*sin(tile.yx*7.2+habTime*.31)+.034*cos(tile.xy*9.-habTime*.28);
    mat3 spin=mat3(-1.28,.97,.28,.92,.66,-1.22,-.81,-1.07,-1.31);
    vec3 ca=fract(tile*spin)-.5;
    vec3 cb=fract(tile*spin*spin*.85+vec3(.0,.0,.052*habTime))-.5;
    vec3 cc=fract(tile*spin*spin*spin*.614)-.5;
    float line=min(length(ca),min(length(cb),length(cc)));
    float light=smoothstep(.311,.519,line)*(.29+.88*sun);
    float gleam=smoothstep(.433,.556,line);
    diffuseColor.rgb *= (.688+.258*sun+.223*cloud+.179*sand+.054*ripples)+light*.514+gleam*.21;
    diffuseColor.rgb += vec3(.027,.069,.073)*light;
    diffuseColor.rgb *= mix(vec3(.818,.934,.989),vec3(1.08,1.04,1.),smoothstep(-1.71,.17,vHab.y));
  `,seaweed:`
    float hue=.5+.5*sin(2.37*vHab.x+3.86*vHab.z+habTime*.88);
    diffuseColor.rgb*=.881+.284*hue;
    diffuseColor.rgb+=vec3(.004,.014,.016);
  `,leaves:`
    float scatter=.63+.37*sin(vHab.y*3.+vHab.z*.97);
    diffuseColor.rgb *= gl_FrontFacing ? 1.0 : .936;
    diffuseColor.rgb += vec3(.009,.014,.001)*scatter;
  `,waterlife:`
    diffuseColor.rgb *= .98+.075*sin(vHab.x*42.+vHab.z*19.+habTime*3.);
  `};function se(s,t){let o=s==="foliage"||s==="trunks",e=s==="foliage"?"leaves":s==="trunks"?"weathered":s,a=new y.MeshLambertMaterial({vertexColors:!0,side:y.DoubleSide,transparent:o,forceSinglePass:!0});if(!Y[e])return a;let i=e==="leaves"||e==="waterlife"||e==="seaweed";return a.customProgramCacheKey=()=>"diorama-v3-"+s,a.onBeforeCompile=n=>{n.uniforms.habTime=t;let r=o?`varying float vOccluded;
`:"";n.vertexShader=r+(o?`attribute vec3 treeOrigin;
`:"")+`varying vec3 vHab;
uniform float habTime;
`+(i?`attribute float breeze;
`:"")+n.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
vHab = position;
`+(e==="seaweed"?`
          float surge=sin(.93*habTime+.57*position.z-.47*position.x);
          float trailing=breeze*breeze;
          transformed.x+=trailing*(.086*surge+.026*sin(2.75*position.y-habTime*1.73));
          transformed.z+=.041*trailing*cos(1.12*habTime-.874*position.x);
          transformed.y-=.014*trailing*abs(surge);
        `:e==="waterlife"?`
          float oscillation=habTime*12.3+3.1*position.z+5.7*position.x;
          transformed.z+=.043*breeze*sin(oscillation)+.005*sin(oscillation*.5);
          transformed.y+=.008*breeze*cos(oscillation*.79);
        `:i?`
          float gust = habTime * 1.35 - position.x * .86 + position.z * .6;
          float air=.783+.35*cos(habTime*.46-position.x*.24);
          transformed.xz += vec2(.047,.022) * breeze * air*(sin(gust) + .41*cos(2.2*gust));
          transformed.y += .017*breeze*sin(gust*1.9 + position.y*.6);
        `:"")+(o?`
          vec3 hpEye=(modelViewMatrix*vec4(treeOrigin,1.)).xyz;
          vec3 hpScale=vec3(4.24,2.14,1.37);
          vec3 hpP=(treeOrigin-vec3(0.,1.48,0.))/hpScale;
          vec3 hpDir=normalize((-hpEye*mat3(modelViewMatrix))/hpScale);
          float hpT=dot(hpP,hpDir);
          float hpDistance=length(hpP-hpDir*hpT);
          vOccluded=smoothstep(.63,1.15,hpT)*step(.2,treeOrigin.y)
            *(1.-smoothstep(.88,1.21,hpDistance));
        `:"")),n.fragmentShader=r+oe+n.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
`+Y[e]+(o?`diffuseColor.a*=1.-vOccluded; if(diffuseColor.a<.02) discard;
`:""))},a}var D=class{constructor(){this.p=[],this.colors=[],this.breeze=[],this.groves=[],this.i=[]}vertex(t,o,e=0){let a=U(o);return this.p.push(t[0],t[1],t[2]),this.colors.push(a[0],a[1],a[2]),this.breeze.push(e),this.breeze.length-1}tri(t,o,e){this.i.push(t,o,e)}quad(t,o,e,a){this.i.push(t,o,e,e,a,t)}sheet(t,o,e,a){this.tri(this.vertex(t,a),this.vertex(o,a),this.vertex(e,a))}rings(t,o){let e=t.length;for(let a=0;a<e;a++){let i=(a+1)%e;this.quad(t[a],o[a],o[i],t[i])}}hem(t=4.86,o=4.59){let e=t-o;for(let a=0;a<this.p.length;a+=3)for(let i of[a,a+2]){let n=Math.abs(this.p[i])-o;n>0&&(this.p[i]=Math.sign(this.p[i])*(o+e*n/(e+n)))}return this}geometry(t=!1,o=!1){let e=new y.BufferGeometry;if(e.setAttribute("position",new y.Float32BufferAttribute(this.p,3)),e.setAttribute("color",new y.Float32BufferAttribute(this.colors,3)),t&&e.setAttribute("breeze",new y.Float32BufferAttribute(this.breeze,1)),o){let a=new Float32Array(this.p.length);for(let[i,n,r]of this.groves)for(let h=i;h<n;h+=3)a.set(r,h);e.setAttribute("treeOrigin",new y.BufferAttribute(a,3))}return e.setIndex(this.i),e.computeVertexNormals(),e}};function _(s,t,o,e,a,i,n=i,r=5,h=0,u=h){let d=X([o[0]-t[0],o[1]-t[1],o[2]-t[2]]),f=X($(Math.abs(d[1])>.8?[0,0,1]:[0,1,0],d)),b=$(f,d),v=[],l=[];for(let m=0;m<r;m++){let c=E*m/r,p=Math.cos(c),g=Math.sin(c);v.push(s.vertex(B(B(t,f,e*p),b,e*g),i,h)),l.push(s.vertex(B(B(o,f,a*p),b,a*g),n,u))}if(s.rings(v,l),a>.004)for(let m=2;m<r;m++)s.tri(l[0],l[m],l[m-1])}function V(s,t,o,e,a,i,n=8,r=5,h=0,u=i,d=0){let f=Math.cos(h),b=Math.sin(h),v=s.vertex(q(t,0,-e,0),u,d),l=s.vertex(q(t,0,e,0),i,d),m;for(let c=1;c<r;c++){let p=Math.PI*c/r,g=-Math.cos(p),M=Math.sin(p),w=O(u,i,.5+g*.5),z=[];for(let x=0;x<n;x++){let S=E*x/n,T=Math.cos(S)*o*M,H=Math.sin(S)*a*M;z.push(s.vertex(q(t,T*f-H*b,g*e,T*b+H*f),w,d))}m&&s.rings(m,z);for(let x=0;x<n;x++)m||s.tri(v,z[x],z[(x+1)%n]),c===r-1&&s.tri(l,z[(x+1)%n],z[x]);m=z}}function le(s,t,o,e,a,i,n,r=7){o=Math.min(o,Math.max(.012,(4.985-Math.abs(t[0]))/1.1)),a=Math.min(a,Math.max(.012,(4.985-Math.abs(t[2]))/1.1));let h=n(0,E),u=n(-.23,.23),d=[];for(let l=0;l<r;l++){let m=h+E*(l+n(-.15,.15))/r,c=n(.83,1.1);d.push([Math.cos(m)*c,Math.sin(m)*c,n(.67,1.15)])}let f,b=o>.12;for(let[l,m,c]of b?[[-.54,.88,.36],[.23,1,.76],[.77,.76,1],[.95,.45,1.14]]:[[-.35,.85,.4],[.39,1,.85],[.84,.6,1.1]]){let p=d.map(([g,M,w])=>s.vertex(q(t,o*m*g,e*(l+u*g+n(-.07,.07)),a*m*M),C(i,w*c)));f&&s.rings(f,p),f=p}let v=s.vertex(q(t,0,e,0),C(i,1.13));for(let l=0;l<r;l++)s.tri(f[l],v,f[(l+1)%r])}function ae(s,t){let e=Math.max(0,Math.abs(s)-4.77),a=Math.max(0,Math.abs(t)-(5-.23)),i=Math.max(1,Math.hypot(e,a)/.23);return[s-Math.sign(s)*e*(1-1/i),t-Math.sign(t)*a*(1-1/i)]}function ue(s,t,o){let e=[];for(let i=0;i<=t;i++){let n=[];for(let r=0;r<=t;r++){let[h,u]=ae(10*r/t-5,10*i/t-5);n.push(o(h,u)),r&&i&&s.quad(e[i-1][r-1],n[r-1],n[r],e[i-1][r])}e.push(n)}let a=[];for(let i=0;i<t;i++)a.push(e[0][i]);for(let i=0;i<t;i++)a.push(e[i][t]);for(let i=t;i>0;i--)a.push(e[t][i]);for(let i=t;i>0;i--)a.push(e[i][0]);return a.map(i=>s.p.slice(3*i,3*i+3))}function pe(s,t){let o=K(s.id||s.latin||"earth"),e=new y.Group,a=[],i={value:0},n=new Set,r=new Map,h=[],u=!1;e.name="habitat:"+t.key,e.userData.habitat=t;function d(c,p,g={}){let M=c instanceof D?c.geometry(p==="leaves"||p==="foliage"||p==="waterlife"||p==="seaweed",p==="trunks"||p==="foliage"):c;n.add(M),r.has(p)||r.set(p,typeof p=="string"?se(p,i):p);let w=new y.Mesh(M,r.get(p));return w.name=g.name||(typeof p=="string"?p:"water"),w.castShadow=g.cast??!0,w.receiveShadow=g.receive??!0,w.renderOrder=g.order||0,(g.parent||e).add(w),w}function f(c){return n.add(c.geometry),r.set(c.material,c.material),e.add(c),c}function b(c,p,g,M,w=.54){h.push({x:c,z:p,rx:g,rz:M,d:w})}function v(c,p){let g=1;for(let M of h){let w=(c-M.x)/M.rx;if(Math.abs(w)>1)continue;let z=(p-M.z)/M.rz,x=1-w*w-z*z;x>0&&(g*=1-M.d*x*x)}return Math.max(.25,g)}function l(c,p="idle"){i.value=c;for(let g of a)g(c,p)}function m(){if(!u){u=!0;for(let c of n)c.dispose();for(let c of r.values())c.dispose();a.length=0,e.removeFromParent(),e.clear()}}return{root:e,rng:o,dino:s,profile:t,mesh:d,register:f,shade:b,shadow:v,updates:a,clock:i,update:l,dispose:m}}import*as N from"../vendor/three.module.js";function Z(s,t,o,e=12){let a;for(let[i,n,r,h]of t){let u=[];for(let d=0;d<e;d++){let f=d*E/e,b=Math.cos(f),v=Math.sin(f);u.push(s.vertex([i,n+b*r,v*h],o(i,b)))}a&&s.rings(a,u),a=u}}function j(s,t,o,e,a){let i=[0,0,0],n=[];for(let h of t)for(let u=0;u<3;u++)i[u]+=h[u]/t.length;let r=s.vertex(i,e,.16);for(let[h,u]of t.entries())n.push(s.vertex(u,h&&h<t.length-1?a:C(e,.79),h&&h<t.length-1?o:0));for(let h=0;h<n.length;h++)s.tri(r,n[h],n[(h+1)%n.length])}function J(s,t,o,e){let[a,i,n]=t;V(s,t,o,o,o*.53,15714932,7,4,0,8865586),V(s,[a+.1*o,i,n+o*.374*e],o*.73,o*.73,o*.293,1121320,7,4,0,529180),V(s,[a+o*.292,i+o*.362,n+o*.65*e],o*.21,o*.21,o*.1,15466495,4,3)}function ie(s,t){let o=t==="deep",e=t==="fry",a=o?1.67:e?.76:1,i=o?1.1:e?.82:1,n=o?2376788:e?2384768:1460585,r=o?14789971:e?8705503:8569284,h=o?13003817:e?8830918:13341505,u=[[-.354,0,.018,.01],[-.303,0,.025,.012],[-.261,0,.033,.022],[-.172,0,.053,.034],[-.042,.002,.087,.051],[.09,.003,.112,.065],[.2,0,.108,.067],[.283,0,.094,.066],[.371,-.008,.062,.047],[.424,-.014,.036,.026],[.467,-.017,.011,.009],[.47,-.017,.003,.001]].map(([f,b,v,l])=>[f,b,v*a,l*i]);Z(s,u,(f,b)=>{let v=1-b,l=O(n,r,A(.11,.86,v));return l=O(l,15003364,A(1.01,1.772,v)),b>.1&&b<.68&&(l=C(l,o?.57:1.147)),o&&f<.269&&b>-.44&&b<.981&&Math.cos(f*45)>-.4&&(l=C(l,.44)),l},14);let d=o?.17:.163;for(let f of[-1,1]){j(s,[[-.29,0,0],[-.37,d*.65*f,0],[-.53,d*f,0],[-.455,.041*f,0],[-.431,0,0],[-.344,0,0]],1,h,o?16763500:13166037),j(s,[[.21,-.012*a,.06*f*i],[.144,-.019*a,.136*f],[.011,-.089*a,.122*f],[.137,-.063*a,.069*f]],.81,C(h,.88),15195818),j(s,[[.031,-.08*a,.023*f],[-.09,-.142*a,.066*f],[-.05,-.07*a,.028*f]],.38,h,13754565),J(s,[.338,.018*a,.056*f*i],o?.034:.024,f);let b;for(let v=0;v<=5;v++){let l=(v-2.5)*.406,m=[.261-.027*Math.cos(l),a*.089*Math.sin(l),f*i*.069*Math.cos(l)];b&&_(s,b,m,.0045,.005,n,C(n,1.7),3),b=m}_(s,[.461,-.021,.006*f],[.399,-.034,.041*f*i],.004,.002,n,n,3)}j(s,[[.119,a*.094,0],[.038,a*.174,0],[-.012,a*.178,0],[-.092,a*.123,0],[-.184,a*.083,0],[-.121,a*.058,0]],.28,h,C(r,1.218)),j(s,[[-.091,-a*.061,0],[-.2,-a*.108,0],[-.199,-a*.037,0]],.25,h,r)}function ne(s){Z(s,[[-.245,0,.041,.051],[-.203,0,.05,.062],[-.135,0,.048,.048],[-.109,0,.068,.068],[.006,0,.077,.074],[.208,.002,.051,.05],[.374,.003,.029,.029],[.475,.001,.006,.006]],(e,a)=>C(O(16373932,14056272,A(-.9,.14,a)),.91+.109*Math.sin(e*61)),10);for(let e of[-1,1])j(s,[[.427,.006,.018*e],[.261,.029,.139*e],[.12,.012,.157*e],[.087,-.016,.049*e]],.41,14056272,15320976),J(s,[-.202,.003,.056*e],.033,e);for(let e=0;e<10;e++){let a=E*e/10,i=.042,n=.075+.012*Math.sin(e*5),r=[-.232,i*Math.cos(a),i*Math.sin(a)],h=[-.357,n*Math.cos(a),n*Math.sin(a)],u=[-.471+.036*Math.sin(5.41*e),.027+n*.79*Math.cos(a),n*.81*Math.sin(a)];_(s,r,h,.014,.009,14056272,15320976,4,0,.21),_(s,h,u,.009,.002,15320976,14056272,4,.21,.38)}}function re(s,t){let o=new N.MeshPhongMaterial({vertexColors:!0,side:N.DoubleSide,shininess:27,specular:t==="belemnite"?4803659:9678001});return o.customProgramCacheKey=()=>"shoal-v2-"+t,o.onBeforeCompile=e=>{e.uniforms.shoalTime=s;let a=t==="belemnite";e.vertexShader=`uniform float shoalTime; attribute float breeze; varying vec3 vFish; varying float vShine;
`+e.vertexShader.replace("#include <begin_vertex>",`
        #include <begin_vertex>
        vFish=position;
        float k=float(gl_InstanceID);
        float u=clamp(.47-position.x,0.,1.);
        float phase=k*2.39+shoalTime*(${a?"6.9":"14.4"}+.72*sin(k*3.62));
        float tail=sin(phase-5.26*u);
        float f=pow(u,2.61);
        transformed.z+=${a?".057":".143"}*f*tail;
        transformed.x+=.039*f*tail*tail;
        transformed.y+=.019*breeze*cos(phase*.564+position.z*11.);
        transformed.y+=.008*f*sin(phase*.742);
        vShine=sin(k*3.46+shoalTime*1.86+u*1.43);
      `),e.fragmentShader=`varying vec3 vFish; varying float vShine;
`+e.fragmentShader.replace("#include <color_fragment>",`
        #include <color_fragment>
        float flank=smoothstep(.029,.054,abs(vFish.z));
        float sheen=.5+.5*vShine;
        float bright=.56+.48*sheen+.14*sin(vFish.x*174.+vFish.y*81.)*max(0.,1.-24.*fwidth(vFish.x));
        diffuseColor.rgb*=.85+flank*(bright-.66);
        diffuseColor.rgb+=flank*pow(sheen,8.)*vec3(.101,.161,.192);
      `)},o}function he(s,t){let e=new Float32Array(129);for(let i=1;i<=128;i++){let n=(i-.5)*E/128;e[i]=e[i-1]+E/128*Math.hypot(s*Math.sin(n),t*Math.cos(n))}let a=e[128];return i=>{let n=i-Math.floor(i/a)*a,r=0,h=128;for(;h-r>1;){let u=r+h>>1;e[u]<=n?r=u:h=u}return(r+(n-e[r])/(e[h]-e[r]))*E/128}}function ve({kind:s="silver",count:t=16,length:o=.58,rx:e=3.4,rz:a=.85,speed:i=.75,seed:n="shallow-sea",height:r=.43,spread:h=.28,phase:u=0,lanes:d=3}={}){let f={value:0},b=new D,v=K(n);s==="belemnite"?ne(b):ie(b,s);let l=b.geometry(!0),m=re(f,s),c=new N.InstancedMesh(l,m,t);c.name="shoal-"+s,c.instanceMatrix.setUsage(N.DynamicDrawUsage),c.frustumCulled=!1,l.addEventListener("dispose",()=>c.dispose());let p=Array.from({length:t},(x,S)=>{let T=S%d,H=Math.floor(S/d),F=d===1?0:(T-(d-1)/2)/(d-1),k=v(-.081,.076),P=h*Math.sin(T*2.37+1.04)+k;return{phase:v(.05,E),offset:u+o*(H*1.08+.379*T+v(-.162,.165)),rise:r*(F+v(-.123,.132)),rw:e+.13*F+Math.sign(k)*.015,rh:Math.max(.12,a+P),size:o*v(.76,1.124),wiggle:v(.076,.136)}}),g=he(e,a),M=new N.Object3D,w=s==="belemnite";function z(x){f.value=x;let S=x*i+(.21*Math.sin(x*.736)+.092*Math.sin(x*1.51))*i;for(let T=0;T<t;T++){let H=p[T],F=x*(w?2.52:1.377)+H.phase,k=g(S+H.offset+H.wiggle*Math.sin(F)),P=Math.cos(k),L=Math.sin(k),Q=H.rw*L,W=-H.rh*P,ee=H.rise+.077*Math.sin(F)+.06*Math.sin(x*.692+H.offset);M.position.set(-H.rw*P,ee,-H.rh*L),M.rotation.set(.197*Math.cos(x*1.8+H.phase)-.096*P,Math.atan2(-W,Q)+.029*Math.sin(F*2.61),.107*Math.cos(F)+.048*Math.sin(H.offset+x),"YZX"),M.scale.setScalar(H.size),M.updateMatrix(),c.setMatrixAt(T,M.matrix)}c.instanceMatrix.needsUpdate=!0,c.boundingBox&&(c.boundingBox=null)}return z(0),{mesh:c,update:z,dispose(){c.removeFromParent(),l.dispose(),m.dispose()}}}export{E as a,te as b,A as c,R as d,q as e,B as f,ce as g,C as h,O as i,K as j,fe as k,D as l,_ as m,V as n,le as o,ue as p,pe as q,ve as r};
