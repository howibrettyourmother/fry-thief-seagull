// ================= art: generated (GenerateImage) backgrounds + kawaii sprites, embedded as webp data URIs =================
const ART={};
(function(){const D=typeof ARTD!=='undefined'?ARTD:{};for(const k in D){const i=new Image();i.onload=()=>{i._ok=1;if(typeof genCache==='number')genCache++};i.src=D[k];ART[k]=i}})();
const art=k=>{const i=ART[k];return i&&i._ok?i:null};
// mirrored horizontal tiling (seamless at any scroll): draws im at y0 with height dh, scrolled by off px
function mirrorTile(im,off,y0,dh,W_,X_){const dw=im.width*dh/im.height,P=dw*2;let o=((off%P)+P)%P;for(let i=-1;-o+i*dw<W_;i++){const x=-o+i*dw,odd=((i%2)+2)%2;if(x+dw<0)continue;if(odd){X_.save();X_.translate(x+dw,y0);X_.scale(-1,1);X_.drawImage(im,0,0,dw,dh);X_.restore()}else X_.drawImage(im,x,y0,dw,dh)}}
// candy-style colour helpers
function shade(hex,a){const n=parseInt(hex.slice(1),16),r=n>>16,g=(n>>8)&255,b=n&255,f=c=>Math.max(0,Math.min(255,Math.round(a>0?c+(255-c)*a:c*(1+a))));return 'rgb('+f(r)+','+f(g)+','+f(b)+')'}
