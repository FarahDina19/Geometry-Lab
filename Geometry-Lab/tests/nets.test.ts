import assert from 'node:assert/strict';
import {test} from 'node:test';
import {makeNet,type Point2} from '../app/simulation/nets';
import {SHAPES,measures} from '../app/simulation/geometry';
const near=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-8,`${a} differs from ${b}`);
const area=(p:Point2[])=>Math.abs(p.reduce((sum,[x,y],i)=>sum+x*p[(i+1)%p.length][1]-y*p[(i+1)%p.length][0],0))/2;
for(const shape of SHAPES.filter(s=>s!=='Sphere')) {
  test(`${shape}: actual net geometry sums to the solid's surface area`,()=>{
    for(const dims of [{width:4,height:5,depth:3},{width:1,height:10,depth:1},{width:10,height:1,depth:10}]) {
      const net=makeNet(shape,dims);
      let total=0;
      for(const part of net.parts) {
        const geometricArea=part.kind==='polygon'?area(part.points):part.kind==='circle'?Math.PI*part.radius**2:part.radius**2*part.angle/2;
        near(geometricArea,part.area);total+=geometricArea;
      }
      near(total,measures(shape,dims).area);
      assert.ok(net.bounds.every(Number.isFinite));
    }
  });
}
test('a cone sector closes around exactly one base circumference',()=>{
  const net=makeNet('Cone',{width:3,height:4,depth:1});
  const sector=net.parts.find(p=>p.kind==='sector');
  assert.ok(sector?.kind==='sector');
  near(sector.radius,5);near(sector.angle*180/Math.PI,216);
  near(sector.radius*sector.angle,6*Math.PI);
});
test('pyramid triangle height is slant height, not vertical height',()=>{
  const net=makeNet('Pyramid',{width:6,height:4,depth:1});
  const triangle=net.parts.find(p=>p.id==='B');
  assert.ok(triangle?.kind==='polygon');near(area(triangle.points),15);
  near(net.parts.reduce((sum,p)=>sum+p.area,0),96);
});
test('fold lines join equal full edges of two polygons',()=>{
  for(const shape of ['Cube','Cuboid','Pyramid'] as const){
    const net=makeNet(shape,{width:3,height:5,depth:2});
    const same=(a:Point2,b:Point2)=>Math.hypot(a[0]-b[0],a[1]-b[1])<1e-8;
    for(const [a,b] of net.folds){
      const matches=net.parts.filter(p=>p.kind==='polygon'&&p.points.some((u,i)=>{
        const v=p.points[(i+1)%p.points.length];
        return(same(a,u)&&same(b,v))||(same(a,v)&&same(b,u));
      }));
      assert.equal(matches.length,2);
    }
  }
});
test('sphere never displays a misleading flat net',()=>{
  const net=makeNet('Sphere',{width:3,height:4,depth:1});
  assert.equal(net.parts.length,0);assert.match(net.summary,/no exact flat net/);
});
