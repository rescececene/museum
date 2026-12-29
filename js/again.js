const t=(n=6e3,o=6e4)=>{let r=0,e=0;return{ok:()=>performance.now()>=e,miss(){e=performance.now()+Math.min(o,n*2**r++)}}};export{t as pace};
