import assert from 'node:assert/strict';
import {test} from 'node:test';
import {SHAPES,makeMesh,measures,normal,centre,dot,cross,renderFaces,rotate,project,type Vec3} from '../app/simulation/geometry';
const dims={width:4,height:6,depth:3};
const near=(actual:number,expected:number,relative=1e-10)=>assert.ok(Math.abs(actual-expected)<=Math.max(1,Math.abs(expected))*relative,`${actual} ≠ ${expected}`);
for(const shape of SHAPES) {
  test(`${shape}: closed outward mesh agrees with its exact volume`,()=>{
    const mesh=makeMesh(shape,dims);
    let volume=0;
    for(const face of mesh) {
      assert.ok(dot(normal(face.points),centre(face.points))>0,'face points outward');
      for(let i=1;i<face.points.length-1;i++)volume+=dot(face.points[0],cross(face.points[i],face.points[i+1]))/6;
    }
    // Curved meshes approximate exact solids. The displayed formulas remain exact.
    near(volume,measures(shape,dims).volume,.03);
  });
  test(`${shape}: scaling dimensions distinguishes area from volume`,()=>{
    const base=measures(shape,dims),double=measures(shape,{width:8,height:12,depth:6});
    near(double.volume,base.volume*8);near(double.area,base.area*4);
  });
  test(`${shape}: all rotations, separations and zoom levels stay finite`,()=>{
    for(const yaw of [0,.7,Math.PI,5.8])for(const pitch of [-1.5,0,1.3]){
      const faces=renderFaces(makeMesh(shape,dims),yaw,pitch,1.65,1);
      for(let i=0;i<faces.length;i++){
        assert.ok(faces[i].points.flat().every(Number.isFinite));
        if(i)assert.ok(faces[i].depth>=faces[i-1].depth);
      }
    }
  });
}
test('known measurements include every base and exposed face',()=>{
  near(measures('Cube',{width:3,height:1,depth:1}).volume,27);
  near(measures('Cuboid',{width:3,height:4,depth:5}).area,94);
  near(measures('Cylinder',{width:2,height:3,depth:1}).area,20*Math.PI);
  near(measures('Cone',{width:3,height:4,depth:1}).area,24*Math.PI);
  near(measures('Pyramid',{width:6,height:4,depth:1}).area,96);
  near(measures('Sphere',{width:3,height:1,depth:1}).volume,36*Math.PI);
});
test('rotation preserves distances and a full revolution returns to origin',()=>{
  const p:Vec3=[1,2,3];near(Math.hypot(...rotate(p,1.1,.7)),Math.hypot(...p));
  rotate(p,Math.PI*2,Math.PI*2).forEach((v,i)=>near(v,p[i]));
  assert.deepEqual(project([0,0,0],1),[320,220]);
});
