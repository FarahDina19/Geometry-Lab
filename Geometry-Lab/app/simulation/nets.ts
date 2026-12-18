import {type Shape,type Dimensions} from './geometry';
export type Point2=[number,number];
export type NetPart={id:string,label:string,color:number,area:number,formula:string,substitution:string,dimension:string,centre:Point2} & ({kind:'polygon',points:Point2[]}|{kind:'circle',radius:number}|{kind:'sector',radius:number,angle:number});
export type Net={parts:NetPart[],folds:[Point2,Point2][],bounds:[number,number,number,number],formula:string,summary:string,steps:string[]};
export const number=(v:number)=>v.toLocaleString(undefined,{maximumFractionDigits:2});
export function makeNet(shape:Shape,{width:w,height:h,depth:d}:Dimensions):Net {
  const parts:NetPart[]=[],folds:[Point2,Point2][]=[];
  const f=number;
  let formula='',summary='';
  const steps:string[]=[];
  const rect=(id:string,label:string,x:number,y:number,a:number,b:number,color:number,variables:string)=>{
    parts.push({id,label,color,kind:'polygon',points:[[x,y],[x+a,y],[x+a,y+b],[x,y+b]],centre:[x+a/2,y+b/2],area:a*b,formula:variables,substitution:`${f(a)} × ${f(b)} = ${f(a*b)} cm²`,dimension:`${f(a)} × ${f(b)} cm`});
  };
  const circle=(id:string,label:string,cx:number,cy:number,r:number,color:number)=>{
    parts.push({id,label,color,kind:'circle',radius:r,centre:[cx,cy],area:Math.PI*r*r,formula:'πr²',substitution:`π × ${f(r)}² ≈ ${f(Math.PI*r*r)} cm²`,dimension:`Radius r = ${f(r)} cm`});
  };
  if(shape==='Cube'||shape==='Cuboid') {
    const height=shape==='Cube'?w:h,depth=shape==='Cube'?w:d;
    rect('A','Front face',depth,0,w,height,0,shape==='Cube'?'s²':'lh');
    rect('B','Back face',2*depth+w,0,w,height,1,shape==='Cube'?'s²':'lh');
    rect('C','Left face',0,0,depth,height,2,shape==='Cube'?'s²':'wh');
    rect('D','Right face',depth+w,0,depth,height,3,shape==='Cube'?'s²':'wh');
    rect('E','Top face',depth,-depth,w,depth,4,shape==='Cube'?'s²':'lw');
    rect('F','Bottom face',depth,height,w,depth,5,shape==='Cube'?'s²':'lw');
    [depth,depth+w,2*depth+w].forEach(x=>folds.push([[x,0],[x,height]]));
    folds.push([[depth,0],[depth+w,0]],[[depth,height],[depth+w,height]]);
    formula=shape==='Cube'?'SA = 6s²':'SA = 2(lh + wh + lw)';
    summary=shape==='Cube'?'Six equal squares fold into a cube. Dashed lines are folds; solid outside edges are cuts.':'Six rectangles fold into a cuboid. Opposite faces are equal. Dashed lines are folds.';
    steps.push(shape==='Cube'?`Each square has area ${f(w)}² = ${f(w*w)} cm².`:`The three face pairs have areas ${f(w*height)}, ${f(depth*height)} and ${f(w*depth)} cm².`);
    steps.push(shape==='Cube'?`Add six squares: 6 × ${f(w*w)} = ${f(6*w*w)} cm².`:`Add both of each pair: 2 × (${f(w*height)} + ${f(depth*height)} + ${f(w*depth)}) = ${f(2*(w*height+depth*height+w*depth))} cm².`);
  } else if(shape==='Pyramid') {
    const l=Math.hypot(w/2,h),a=w/2;
    rect('A','Square base',-a,-a,w,w,4,'s²');
    const triangles:Point2[][]=[ [[-a,-a],[a,-a],[0,-a-l]], [[a,-a],[a,a],[a+l,0]], [[a,a],[-a,a],[0,a+l]], [[-a,a],[-a,-a],[-a-l,0]] ];
    triangles.forEach((points,i)=>{
      parts.push({kind:'polygon',id:String.fromCharCode(66+i),label:`Triangular face ${i+1}`,color:i,points,centre:[points.reduce((s,p)=>s+p[0],0)/3,points.reduce((s,p)=>s+p[1],0)/3],area:w*l/2,formula:'½sℓ',substitution:`½ × ${f(w)} × √(${f(w/2)}² + ${f(h)}²) ≈ ${f(w*l/2)} cm²`,dimension:`Base s = ${f(w)} cm; slant height ℓ ≈ ${f(l)} cm`});
      folds.push([points[0],points[1]]);
    });
    formula='SA = s² + 4(½sℓ) = s² + 2sℓ';
    summary='A square base with four triangular faces. The height of each triangle in the net is the slant height ℓ, not the vertical height h.';
    steps.push(`Find the slant height: ℓ = √((${f(w)}/2)² + ${f(h)}²) ≈ ${f(l)} cm.`,`Base area = ${f(w)}² = ${f(w*w)} cm².`,`Four triangles: 4 × ½ × ${f(w)} × ℓ ≈ ${f(2*w*l)} cm².`,`Total surface area ≈ ${f(w*w+2*w*l)} cm².`);
  } else if(shape==='Cylinder') {
    const circumference=2*Math.PI*w;
    rect('A','Curved surface unrolled',0,0,circumference,h,0,'2πrh');
    parts[0].dimension=`Length 2πr ≈ ${f(circumference)} cm; height h = ${f(h)} cm`;
    parts[0].substitution=`2π × ${f(w)} × ${f(h)} ≈ ${f(circumference*h)} cm²`;
    circle('B','Top circular base',circumference/2,-w,w,1);
    circle('C','Bottom circular base',circumference/2,h+w,w,4);
    formula='SA = 2πrh + 2πr²';
    summary='The curved surface unrolls into a rectangle of length 2πr and height h. Add the two circular bases. The circles touch the rectangle as a layout guide; their full circumferences attach when assembled.';
    steps.push(`Rectangle length = 2π × ${f(w)} ≈ ${f(circumference)} cm.`,`Rectangle area = 2π × ${f(w)} × ${f(h)} ≈ ${f(circumference*h)} cm².`,`Two circles = 2π × ${f(w)}² ≈ ${f(2*Math.PI*w*w)} cm².`,`Total surface area ≈ ${f(circumference*h+2*Math.PI*w*w)} cm².`);
  } else if(shape==='Cone') {
    const l=Math.hypot(w,h),angle=2*Math.PI*w/l;
    parts.push({kind:'sector',id:'A',label:'Curved surface as a sector',color:0,radius:l,angle,centre:[0,0],area:Math.PI*w*l,formula:'½ℓ²θ = πrℓ',substitution:`π × ${f(w)} × √(${f(w)}² + ${f(h)}²) ≈ ${f(Math.PI*w*l)} cm²`,dimension:`Sector radius ℓ ≈ ${f(l)} cm; angle θ ≈ ${f(angle*180/Math.PI)}°`});
    circle('B','Circular base',0,l+w,w,4);
    formula='SA = πrℓ + πr²';
    summary='The curved surface opens into a circular sector, not a triangle. Its arc length equals the base circumference 2πr. The sector radius is the slant height ℓ.';
    steps.push(`Slant height: ℓ = √(${f(w)}² + ${f(h)}²) ≈ ${f(l)} cm.`,`Sector angle = 360° × r/ℓ ≈ ${f(360*w/l)}° (${f(angle)} radians).`,`Sector area = πrℓ ≈ ${f(Math.PI*w*l)} cm².`,`Base area = π × ${f(w)}² ≈ ${f(Math.PI*w*w)} cm².`,`Add the sector and base: SA ≈ ${f(Math.PI*w*(l+w))} cm².`);
  } else {
    formula='SA = 4πr²';
    summary='A sphere has no exact flat net. Its surface curves in two directions, so it cannot be flattened without stretching, tearing or distortion.';
    steps.push(`Radius r = ${f(w)} cm.`,`Use the exact sphere formula: SA = 4π × ${f(w)}² ≈ ${f(4*Math.PI*w*w)} cm².`,`The familiar orange-peel strips are approximations, not exact nets.`);
  }
  const points:Point2[]=parts.flatMap(p=>p.kind==='polygon'?p.points:p.kind==='circle'?[[p.centre[0]-p.radius,p.centre[1]-p.radius],[p.centre[0]+p.radius,p.centre[1]+p.radius]] as Point2[]:[[0,0],...Array.from({length:101},(_,i)=>{const t=-p.angle/2+p.angle*i/100;return [p.radius*Math.sin(t),p.radius*Math.cos(t)] as Point2})]);
  const bounds:[number,number,number,number]=points.length?[Math.min(...points.map(p=>p[0])),Math.min(...points.map(p=>p[1])),Math.max(...points.map(p=>p[0])),Math.max(...points.map(p=>p[1]))]:[-1,-1,1,1];
  return {parts,folds,bounds,formula,summary,steps};
}
