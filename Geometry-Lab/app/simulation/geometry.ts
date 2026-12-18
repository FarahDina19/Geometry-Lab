export type Vec3 = [number, number, number];
export type Shape = 'Cube' | 'Cuboid' | 'Pyramid' | 'Cylinder' | 'Cone' | 'Sphere';
export type Dimensions = { width: number; height: number; depth: number };
export type Face = { points: Vec3[]; label: string; color: number };
export const SHAPES: Shape[] = ['Cube', 'Cuboid', 'Pyramid', 'Cylinder', 'Cone', 'Sphere'];
export const add = (a: Vec3, b: Vec3): Vec3 => a.map((v, i) => v + b[i]) as Vec3;
export const sub = (a: Vec3, b: Vec3): Vec3 => a.map((v, i) => v - b[i]) as Vec3;
export const mul = (a: Vec3, s: number): Vec3 => a.map(v => v * s) as Vec3;
export const dot = (a: Vec3, b: Vec3) => a.reduce((sum, v, i) => sum + v * b[i], 0);
export const cross = (a: Vec3, b: Vec3): Vec3 => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
export const centre = (points: Vec3[]) => mul(points.reduce(add, [0,0,0]), 1/points.length);
export function normal(points: Vec3[]): Vec3 {
  const n = cross(sub(points[1], points[0]), sub(points[2], points[0]));
  const length = Math.hypot(...n);
  return length > 1e-10 ? mul(n, 1/length) : [0,0,0];
}
export function rotate([x,y,z]: Vec3, yaw: number, pitch: number): Vec3 {
  const u = x*Math.cos(yaw) + z*Math.sin(yaw);
  const v = -x*Math.sin(yaw) + z*Math.cos(yaw);
  return [u, y*Math.cos(pitch)-v*Math.sin(pitch), y*Math.sin(pitch)+v*Math.cos(pitch)];
}
export function project([x,y,z]: Vec3, zoom: number): [number,number] {
  const perspective = 8/(8-z);
  return [320 + x*100*zoom*perspective, 220 - y*100*zoom*perspective];
}
export function measures(shape: Shape, {width:w,height:h,depth:d}: Dimensions) {
  switch(shape) {
    case 'Cube': return { volume:w**3, area:6*w*w, formula:'V = s³ · SA = 6s²', substitution:`${w}³ · 6 × ${w}²`, detail:'Six equal square faces. Every edge has the same length.' };
    case 'Cuboid': return { volume:w*h*d, area:2*(w*h+w*d+h*d), formula:'V = lwh · SA = 2(lw + lh + wh)', substitution:`${w} × ${h} × ${d} · 2(${w}×${h} + ${w}×${d} + ${h}×${d})`, detail:'Opposite rectangular faces have equal areas. All six faces count.' };
    case 'Pyramid': return { volume:w*w*h/3, area:w*w+2*w*Math.hypot(w/2,h), formula:'V = ⅓s²h · SA = s² + 2sℓ', substitution:`⅓ × ${w}² × ${h} · ${w}² + 2 × ${w} × √((${w}/2)² + ${h}²)`, detail:'A square base and four triangular faces. ℓ is the slant height, not the vertical height.' };
    case 'Cylinder': return { volume:Math.PI*w*w*h, area:2*Math.PI*w*(w+h), formula:'V = πr²h · SA = 2πr(r + h)', substitution:`π × ${w}² × ${h} · 2π × ${w} × (${w} + ${h})`, detail:'Two circular bases and one curved surface. Radius is half the diameter.' };
    case 'Cone': return { volume:Math.PI*w*w*h/3, area:Math.PI*w*(w+Math.hypot(w,h)), formula:'V = ⅓πr²h · SA = πr(r + ℓ)', substitution:`⅓π × ${w}² × ${h} · π × ${w} × (${w} + √(${w}² + ${h}²))`, detail:'One circular base and one curved surface. ℓ = √(r² + h²) is the slant height.' };
    case 'Sphere': return { volume:4*Math.PI*w**3/3, area:4*Math.PI*w*w, formula:'V = ⁴⁄₃πr³ · SA = 4πr²', substitution:`⁴⁄₃π × ${w}³ · 4π × ${w}²`, detail:'One continuous curved surface. Colored patches help you track the rotation; they are not separate faces.' };
  }
}
export function makeMesh(shape: Shape, {width:w,height:h,depth:d}: Dimensions): Face[] {
  const faces: Face[] = [];
  const face = (points: Vec3[], label: string, color: number) => {
    if(Math.hypot(...normal(points))<.1) return;
    if(dot(normal(points), centre(points))<0) points.reverse();
    faces.push({points,label,color});
  };
  if(shape==='Cube'||shape==='Cuboid') {
    const x=w/2, y=(shape==='Cube'?w:h)/2, z=(shape==='Cube'?w:d)/2;
    const v: Vec3[] = [[-x,-y,-z],[x,-y,-z],[x,y,-z],[-x,y,-z],[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]];
    [[4,5,6,7],[1,0,3,2],[0,4,7,3],[5,1,2,6],[7,6,2,3],[0,1,5,4]].forEach((ids,i)=>face(ids.map(j=>v[j]),['Front face','Back face','Left face','Right face','Top face','Bottom face'][i],i));
  } else if(shape==='Pyramid') {
    const v: Vec3[] = [[-w/2,-h/2,-w/2],[w/2,-h/2,-w/2],[w/2,-h/2,w/2],[-w/2,-h/2,w/2],[0,h/2,0]];
    face(v.slice(0,4),'Square base',4);
    for(let i=0;i<4;i++) face([v[i],v[(i+1)%4],v[4]],`Triangular face ${i+1}`,i);
  } else if(shape==='Sphere') {
    const N=32,M=16;
    const p=(i:number,j:number):Vec3=>[w*Math.sin(j*Math.PI/M)*Math.cos(i*2*Math.PI/N), w*Math.cos(j*Math.PI/M), w*Math.sin(j*Math.PI/M)*Math.sin(i*2*Math.PI/N)];
    for(let j=0;j<M;j++) for(let i=0;i<N;i++) {
      const pts=j===0?[p(i,0),p(i+1,1),p(i,1)]:j===M-1?[p(i,j),p(i+1,j),p(i,M)]:[p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)];
      face(pts,'Curved surface',Math.floor(i/8)+Math.floor(j/4));
    }
  } else {
    const N=48;
    const ring=(i:number,y:number):Vec3=>[w*Math.cos(i*2*Math.PI/N), y, w*Math.sin(i*2*Math.PI/N)];
    const lower=Array.from({length:N},(_,i)=>ring(i,-h/2));
    face(lower,'Circular base',4);
    if(shape==='Cylinder') face(Array.from({length:N},(_,i)=>ring(i,h/2)),'Top circular base',1);
    for(let i=0;i<N;i++) face(shape==='Cone'?[ring(i,-h/2),ring(i+1,-h/2),[0,h/2,0]]:[ring(i,-h/2),ring(i+1,-h/2),ring(i+1,h/2),ring(i,h/2)],'Curved surface',Math.floor(i/8));
  }
  return faces;
}
export function renderFaces(mesh: Face[], yaw:number, pitch:number, zoom:number, separation:number) {
  const extent=Math.max(...mesh.flatMap(f=>f.points.map(p=>Math.hypot(...p))));
  const scale=1.9/extent;
  return mesh.map((f,index)=>{
    const offset=mul(normal(f.points),separation*.7/scale);
    const points=f.points.map(p=>rotate(mul(add(p,offset),scale),yaw,pitch));
    const n=rotate(normal(f.points),yaw,pitch);
    return {...f,index,points:points.map(p=>project(p,zoom)),depth:centre(points)[2],light:Math.max(.4,.65+.35*dot(n,[.3,.6,.74]))};
  }).sort((a,b)=>a.depth-b.depth);
}
