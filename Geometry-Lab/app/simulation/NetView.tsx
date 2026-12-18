"use client";
import {useEffect,useRef,useState} from 'react';
import {Button} from '@/components';
import {Lightbulb} from 'lucide-react';
import {type Shape,type Dimensions,measures} from './geometry';
import {makeNet,number,type NetPart,type Point2} from './nets';
const colors=['var(--blue-400)','var(--orange-300)','var(--green-300)','var(--pink-400)','var(--purple-400)','var(--yellow-400)'];
export default function NetView({shape,dimensions}:{shape:Shape,dimensions:Dimensions}) {
  const [selected,setSelected]=useState('A');
  const svg=useRef<SVGSVGElement>(null);
  const [labelScale,setLabelScale]=useState(1);
  useEffect(()=>{
    const el=svg.current;if(!el)return;
    const observer=new ResizeObserver(()=>{const w=el.getBoundingClientRect().width;if(w>0)setLabelScale(Math.max(1,640/w))});
    observer.observe(el);return()=>observer.disconnect();
  },[]);
  const net=makeNet(shape,dimensions),metrics=measures(shape,dimensions);
  const [minX,minY,maxX,maxY]=net.bounds;
  const scale=Math.min(540/(maxX-minX||1),340/(maxY-minY||1));
  const xy=([x,y]:Point2):Point2=>[320+(x-(minX+maxX)/2)*scale,215+(y-(minY+maxY)/2)*scale];
  const label=(part:NetPart)=>part.kind==='sector'?xy([0,part.radius*.6]):xy(part.centre);
  const chosen=net.parts.find(p=>p.id===selected)??net.parts[0];
  function surface(part:NetPart) {
    const props={fill:`color-mix(in srgb, ${colors[part.color]} 75%, var(--background))`,stroke:chosen?.id===part.id?'var(--foreground)':'var(--background)',strokeWidth:chosen?.id===part.id?2.5:1.5};
    if(part.kind==='polygon')return <polygon points={part.points.map(xy).map(p=>p.join(',')).join(' ')} {...props}/>;
    if(part.kind==='circle'){const [cx,cy]=xy(part.centre);return <circle cx={cx} cy={cy} r={part.radius*scale} {...props}/>}
    const start:Point2=[-part.radius*Math.sin(part.angle/2),part.radius*Math.cos(part.angle/2)];
    const end:Point2=[part.radius*Math.sin(part.angle/2),part.radius*Math.cos(part.angle/2)];
    const c=xy([0,0]),a=xy(start),b=xy(end),r=part.radius*scale;
    return <path d={`M${c.join(' ')} L${a.join(' ')} A${r} ${r} 0 ${part.angle>Math.PI?1:0} 0 ${b.join(' ')} Z`} {...props}/>;
  }
  return <div className="net-content">
    <div className="stage-top"><strong>{shape} · flat net</strong><span className="stage-meta">Same dimensions · same surface area</span></div>
    {shape==='Sphere'?<div className="sphere-net"><Lightbulb size={36}/><h3>A sphere has no exact flat net</h3><p>{net.summary}</p><p>Choose another solid to explore its net.</p></div>:<>
      <svg ref={svg} className="net-diagram" viewBox="0 0 640 450" role="img" aria-label={`${shape} net with ${net.parts.length} labeled pieces. Choose a piece below for its dimensions and area.`}>
        {net.parts.map(p=>{const [x,y]=label(p);return <g key={p.id} onClick={()=>setSelected(p.id)} className="net-piece"><title>{p.id}: {p.label}. {p.dimension}. Area {number(p.area)} square centimetres.</title>{surface(p)}<circle cx={x} cy={y} r={13*labelScale} className="net-letter-bg"/><text x={x} y={y+5*labelScale} textAnchor="middle" className="net-letter" style={{fontSize:14*labelScale}}>{p.id}</text></g>})}
        {net.folds.map(([a,b],i)=><line key={i} x1={xy(a)[0]} y1={xy(a)[1]} x2={xy(b)[0]} y2={xy(b)[1]} stroke="var(--foreground)" strokeWidth="1.5" strokeDasharray="6 5" pointerEvents="none"/>)}
      </svg>
      <p className="net-caption">{net.folds.length?'Dashed lines = folds · Solid outer lines = cut edges. ':''}Tap a piece, or choose its letter below.</p>
      <div className="net-parts" aria-label="Net pieces">{net.parts.map(p=><Button key={p.id} size="sm" variant={p.id===chosen?.id?'secondary':'outline'} aria-pressed={p.id===chosen?.id} onClick={()=>setSelected(p.id)}><span className="net-swatch" style={{background:colors[p.color]}}/>{p.id} · {p.label}</Button>)}</div>
      {chosen&&<div className="net-piece-detail" role="status"><strong>{chosen.id} · {chosen.label}</strong><p>{chosen.dimension}</p><p>Area = {chosen.formula}</p><p>{chosen.substitution}</p></div>}
    </>}
    <div className="net-lesson"><span className="eyebrow">FROM NET TO FORMULA</span><h3>{net.formula}</h3><p>{net.summary}</p><div className="net-example"><h4>Worked example · your current dimensions</h4><p>{shape==='Cube'?`s = ${number(dimensions.width)} cm`:['Cylinder','Cone','Sphere'].includes(shape)?`r = ${number(dimensions.width)} cm${shape==='Sphere'?'':`, h = ${number(dimensions.height)} cm`}`:shape==='Cuboid'?`l = ${number(dimensions.width)} cm, w = ${number(dimensions.depth)} cm, h = ${number(dimensions.height)} cm`:`s = ${number(dimensions.width)} cm, h = ${number(dimensions.height)} cm`}</p><ol>{net.steps.map(step=><li key={step}>{step}</li>)}</ol><p>The net measures the surface area. Folding it encloses a volume of {number(metrics.volume)} cm³.</p><strong>Total surface area {shape==='Cube'||shape==='Cuboid'?'=':'≈'} {number(metrics.area)} cm²</strong><p className="net-rounding">Calculations use full precision; displayed values are rounded to two decimal places.</p></div></div>
  </div>;
}
