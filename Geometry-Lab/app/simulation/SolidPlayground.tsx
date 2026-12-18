"use client";
import {useEffect,useMemo,useRef,useState} from 'react';
import {Button,Slider,Field} from '@/components';
import {Box,Hand,Pause,Play,RotateCcw,ZoomIn,ZoomOut,Lightbulb} from 'lucide-react';
import {makeMesh,measures,renderFaces,SHAPES,type Shape} from './geometry';
import './playground.css';
import NetView from './NetView';
const colors=['var(--blue-400)','var(--orange-300)','var(--green-300)','var(--pink-400)','var(--purple-400)','var(--yellow-400)'];
const pretty=(n:number)=>n.toLocaleString(undefined,{maximumFractionDigits:2});
function Control({label,value,onChange,min=1,max=10,step=.5,unit='cm'}:{label:string,value:number,onChange:(v:number)=>void,min?:number,max?:number,step?:number,unit?:string}) {
  return <div className="solid-control"><Field label={`${label}: ${pretty(value)} ${unit}`}>
    {props=><Slider.Root {...props} value={[value]} onValueChange={v=>onChange(v[0])} min={min} max={max} step={step}><Slider.Track><Slider.Range/></Slider.Track><Slider.Thumb aria-label={label}/></Slider.Root>}
  </Field></div>;
}
export default function SolidPlayground({active}:{active:boolean}) {
  const [shape,setShape]=useState<Shape>('Cube');
  const [netMode,setNetMode]=useState(false);
  const [width,setWidth]=useState(4),[height,setHeight]=useState(5),[depth,setDepth]=useState(3);
  const [rotation,setRotation]=useState({yaw:.65,pitch:.38}),[zoom,setZoom]=useState(1),[spin,setSpin]=useState(false);
  const [wire,setWire]=useState(false),[separation,setSeparation]=useState(0),[selected,setSelected]=useState('');
  const [rainbow,setRainbow]=useState(true),[dragging,setDragging]=useState(false);
  const surface=useRef<SVGSVGElement>(null);
  const pointers=useRef(new Map<number,{x:number,y:number}>());
  const gesture=useRef({x:0,y:0,moved:false});
  const mesh=useMemo(()=>makeMesh(shape,{width,height,depth}),[shape,width,height,depth]);
  const metrics=measures(shape,{width,height,depth});
  const faces=useMemo(()=>renderFaces(mesh,rotation.yaw,rotation.pitch,zoom,separation),[mesh,rotation,zoom,separation]);
  const canSeparate=['Cube','Cuboid','Pyramid'].includes(shape);
  const radius=['Cylinder','Cone','Sphere'].includes(shape);
  const hasHeight=!['Cube','Sphere'].includes(shape);
  useEffect(()=>{
    if(!spin||!active||netMode) return;
    let frame=0,last=0;
    const tick=(time:number)=>{if(last){const delta=Math.min((time-last)/1000,.05);setRotation(r=>({...r,yaw:r.yaw+delta*.4}))}last=time;frame=requestAnimationFrame(tick)};
    frame=requestAnimationFrame(tick);
    return()=>cancelAnimationFrame(frame);
  },[spin,active,netMode]);
  useEffect(()=>{
    const el=surface.current;
    if(!el||!active||netMode) return;
    const wheel=(e:WheelEvent)=>{e.preventDefault();setZoom(z=>Math.max(.6,Math.min(1.65,z*Math.exp(-e.deltaY*.001))))};
    el.addEventListener('wheel',wheel,{passive:false});
    return()=>el.removeEventListener('wheel',wheel);
  },[active,netMode]);
  useEffect(()=>{
    if(!active||netMode){pointers.current.clear();setDragging(false)}
  },[active,netMode]);
  function choose(next:Shape) {setShape(next);setSelected('');setSeparation(0);}
  function reset() {setRotation({yaw:.65,pitch:.38});setZoom(1);setSeparation(0);setSpin(false);setSelected('');setWire(false);}
  function rotateBy(yaw:number,pitch:number) {setSpin(false);setRotation(r=>({yaw:r.yaw+yaw,pitch:r.pitch+pitch}));}
  return <section className="solid-lab" aria-label="Interactive 3D geometry playground">
    <div className="solid-heading"><div><span className="eyebrow">TOUCH · ROTATE · DISCOVER</span><h2 className="heading-md">Geometry you can get your hands on</h2><p>Turn a shape around. Change its dimensions. See the maths come alive.</p></div><span className="solid-chip"><Box size={16}/> 3D playground</span></div>
    <div className="solid-shapes" aria-label="Choose a solid">{SHAPES.map(s=><Button key={s} aria-pressed={shape===s} variant={shape===s?'default':'outline'} onClick={()=>choose(s)}>{s}</Button>)}</div>
    <div className="net-switch" aria-label="Solid representation"><Button variant={!netMode?'default':'outline'} aria-pressed={!netMode} onClick={()=>setNetMode(false)}>3D solid</Button><Button variant={netMode?'default':'outline'} aria-pressed={netMode} onClick={()=>{setNetMode(true);setSpin(false)}}>Show flat net</Button><p>Unfold the surfaces to understand the formula.</p></div>
    <div className="solid-workspace">
      <div className="solid-stage">{netMode?<NetView key={shape} shape={shape} dimensions={{width,height,depth}}/>:<>
        <div className="stage-top"><span>{shape} <span className="stage-meta">/ drag to rotate</span></span><span className="stage-meta">Auto-fit model · {Math.round(zoom*100)}% zoom</span></div>
        <svg ref={surface} viewBox="0 0 640 440" className={dragging?'solid-view dragging':'solid-view'} tabIndex={0} role="group" aria-label={`Rotatable ${shape}. Drag to rotate, pinch or scroll to zoom. Arrow keys rotate, plus and minus zoom, space starts or pauses rotation.`} aria-describedby="solid-gestures"
          onKeyDown={e=>{
            if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-',' '].includes(e.key))e.preventDefault();
            if(e.key==='ArrowLeft')rotateBy(-.15,0);if(e.key==='ArrowRight')rotateBy(.15,0);
            if(e.key==='ArrowUp')rotateBy(0,.15);if(e.key==='ArrowDown')rotateBy(0,-.15);
            if(['+','='].includes(e.key))setZoom(z=>Math.min(1.65,z+.1));if(e.key==='-')setZoom(z=>Math.max(.6,z-.1));
            if(e.key===' ')setSpin(v=>!v);
          }}
          onPointerDown={e=>{
            e.currentTarget.setPointerCapture(e.pointerId);setSpin(false);setDragging(true);
            pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});
            if(pointers.current.size===1)gesture.current={x:e.clientX,y:e.clientY,moved:false};
            else gesture.current.moved=true;
          }}
          onPointerMove={e=>{
            const old=pointers.current.get(e.pointerId);if(!old)return;
            const next={x:e.clientX,y:e.clientY};
            if(Math.hypot(next.x-gesture.current.x,next.y-gesture.current.y)>5)gesture.current.moved=true;
            if(pointers.current.size===2){
              const other=[...pointers.current.entries()].find(([id])=>id!==e.pointerId)![1];
              const before=Math.hypot(old.x-other.x,old.y-other.y),after=Math.hypot(next.x-other.x,next.y-other.y);
              if(before>0)setZoom(z=>Math.max(.6,Math.min(1.65,z*after/before)));
            } else if(pointers.current.size===1) {
              setRotation(r=>({yaw:r.yaw+(next.x-old.x)*.009,pitch:r.pitch+(next.y-old.y)*.009}));
            }
            pointers.current.set(e.pointerId,next);
          }}
          onPointerUp={e=>{
            if(!gesture.current.moved&&pointers.current.size===1){
              const el=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-face]');
              if(el)setSelected(el.getAttribute('data-face')||'');
            }
            pointers.current.delete(e.pointerId);if(!pointers.current.size)setDragging(false);
          }}
          onPointerCancel={e=>{pointers.current.delete(e.pointerId);setDragging(false);gesture.current.moved=true}}
          onLostPointerCapture={e=>{pointers.current.delete(e.pointerId);if(!pointers.current.size)setDragging(false)}}>
          <defs><pattern id="solid-grid" width="32" height="32" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="currentColor" opacity=".14"/></pattern></defs>
          <rect width="640" height="440" fill="url(#solid-grid)"/>
          <ellipse cx="320" cy="392" rx="125" ry="15" className="solid-shadow"/>
          {faces.map(f=><polygon key={f.index} data-face={f.label} points={f.points.map(p=>p.map(n=>n.toFixed(2)).join(',')).join(' ')}
            fill={wire?'none':`color-mix(in srgb, ${rainbow?colors[f.color%colors.length]:'var(--blue-400)'} ${Math.round(f.light*100)}%, var(--background))`} stroke={selected===f.label?'var(--foreground)':wire?'var(--ring)':'var(--background)'}
            strokeWidth={selected===f.label?2:wire?1:.7} strokeLinejoin="round"><title>{f.label} — tap to inspect</title></polygon>)}
        </svg>
        <div className="solid-toolbar"><div><Button size="icon" variant="outline" aria-label="Zoom out" disabled={zoom<=.6} onClick={()=>setZoom(z=>Math.max(.6,z-.1))}><ZoomOut size={18}/></Button><Button size="icon" variant="outline" aria-label="Zoom in" disabled={zoom>=1.65} onClick={()=>setZoom(z=>Math.min(1.65,z+.1))}><ZoomIn size={18}/></Button></div><Button variant={spin?'default':'outline'} aria-pressed={spin} onClick={()=>setSpin(!spin)}>{spin?<Pause size={17}/>:<Play size={17}/>} {spin?'Pause rotation':'Auto rotate'}</Button><Button variant="outline" onClick={reset}><RotateCcw size={17}/> Reset view</Button></div>
        <p id="solid-gestures" className="solid-help"><Hand size={16}/> Drag to turn · Pinch or scroll to zoom · Tap a surface to inspect</p>
        <div className="solid-selection" role="status">{selected?<><strong>{selected}</strong><span>{metrics.detail}</span></>:<span>Tap a colored surface to learn about it. You can also use the surface inspector.</span>}</div>
      </>}</div>
      <div className="solid-settings"><h3 className="heading-sm">Experiment with the shape</h3><p>Dimensions in centimetres. The model fits automatically as it changes.</p>
        <Control label={radius?'Radius r':shape==='Cuboid'?'Length l':'Side s'} value={width} onChange={setWidth}/>
        {hasHeight&&<Control label="Vertical height h" value={height} onChange={setHeight}/>}
        {shape==='Cuboid'&&<Control label="Width w" value={depth} onChange={setDepth}/>}
        <div className="solid-divider"/>
        {!netMode&&<><div className="solid-toggle-row"><Button variant={rainbow?'secondary':'outline'} aria-pressed={rainbow} onClick={()=>setRainbow(!rainbow)}>Colorful faces</Button><Button variant={wire?'secondary':'outline'} aria-pressed={wire} onClick={()=>setWire(!wire)}>Wireframe</Button></div>
        {canSeparate&&<Control label="Separate faces" value={separation} onChange={setSeparation} min={0} max={1} step={.05} unit=""/>}
        <Control label="Turn left / right" value={Math.round(((rotation.yaw*180/Math.PI)%360+360)%360)} onChange={v=>{setSpin(false);setRotation(r=>({...r,yaw:v*Math.PI/180}))}} min={0} max={360} step={1} unit="°"/>
        <Control label="Tilt up / down" value={Math.round(((rotation.pitch*180/Math.PI)%360+360)%360)} onChange={v=>{setSpin(false);setRotation(r=>({...r,pitch:v*Math.PI/180}))}} min={0} max={360} step={1} unit="°"/>
        <div className="solid-inspector"><h4>Surface inspector</h4><div>{[...new Set(mesh.map(f=>f.label))].map(label=><Button size="sm" variant={selected===label?'secondary':'ghost'} key={label} onClick={()=>setSelected(label)}>{label}</Button>)}</div></div></>}
      </div>
    </div>
    <div className="solid-results" aria-live="polite"><div><span>VOLUME · SPACE INSIDE</span><strong>{pretty(metrics.volume)} <small>cm³</small></strong></div><div><span>TOTAL SURFACE AREA</span><strong>{pretty(metrics.area)} <small>cm²</small></strong></div><div className="solid-equation"><span>THE FORMULA IN ACTION</span><strong>{metrics.formula}</strong><p>{metrics.substitution}</p></div></div>
    <div className="solid-explain"><Lightbulb size={21}/><div><h3>Try a discovery</h3><p>{shape==='Sphere'?'Double the radius: the surface area becomes 4 times larger and the volume becomes 8 times larger. Can you explain why?':shape==='Cube'?'Double the side length. The surface area grows by 4, but the volume grows by 8. Separate the faces to see all six squares.':shape==='Cone'||shape==='Pyramid'?'Compare with a cylinder or cuboid using the same base and height. This solid has one third of its volume.': 'Hold the base dimensions fixed and double the height. What happens to the volume? Does surface area double too?'}</p><p className="solid-small">{canSeparate?'Separating faces is a viewing aid; it does not change the solid’s measurements.':'The curved surface is drawn with small colored patches for visualization; calculations use the exact formulas.'} Values are rounded to two decimal places.</p></div></div>
  </section>;
}
