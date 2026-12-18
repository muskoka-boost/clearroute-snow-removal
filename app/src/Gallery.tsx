import {useState,useRef} from 'react'
import {publicAsset} from './site-path'
import './gallery.css'
const files=import.meta.glob('./jobs/*/*.webp',{eager:true,query:'?url',import:'default'}) as Record<string,string>
const stages=['Before','In progress','After']
const jobs=[
 ['lane','Country lane','Fresh snow covers the lane ahead of the plow.','The angled blade pushes snow to the side.','A clear lane runs between the snowbanks.'],
 ['residential','Residential driveways','Fresh snow covers the driveway.','The plow opens a path to the garage.','The driveway is clear from the garage to the street.'],
 ['commercial','Commercial parking lots','Snow covers the parking spaces and driving lanes.','Snow is pushed away from the parking spaces.','Parking lines are visible across the cleared lot.'],
 ['sidewalk','Sidewalks','Deep snow covers the walkway.','Snow is moved off the pedestrian path.','A clear walking path runs between the snowbanks.']
].map(([id,name,...captions])=>({id,name,photos:stages.map((label,i)=>({label,alt:captions[i],src:id==='lane'?publicAsset(`assets/pass-${[1,6,14][i]}.webp`):files[`./jobs/${id}/${['before','during','after'][i]}.webp`]})).filter(photo=>photo.src)})).filter(job=>job.photos[0]?.label==='Before'&&job.photos.at(-1)?.label==='After')
export function Gallery(){
 const [active,setActive]=useState(0)
 const [index,select]=useState(0)
 const start=useRef<number|null>(null)
 const {name,photos}=jobs[active]
 const move=(by:number)=>select(i=>(i+by+photos.length)%photos.length)
 return <section id="gallery" aria-labelledby="gallery-title" aria-roledescription="carousel">
 <h2 id="gallery-title">Before <span>&amp;</span> after</h2>
 <p>{name} • AI-generated example, not a customer job.</p>
 {jobs.length>1&&<div className="jobPicker" role="group" aria-label="Job type">{jobs.map((job,i)=><button key={job.id} aria-pressed={active===i} onClick={()=>{select(0);setActive(i)}}>{job.name}</button>)}</div>}
 <div onKeyDown={e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}}}>
 <div className="passPhotos" onTouchStart={e=>{start.current=e.touches[0].clientX}} onTouchEnd={e=>{if(start.current===null)return;const shift=e.changedTouches[0].clientX-start.current;if(Math.abs(shift)>45)move(shift<0?1:-1);start.current=null}} onTouchCancel={()=>{start.current=null}}>
 {photos.map(({label,alt,src},i)=><button key={src} aria-pressed={index===i} aria-label={`View ${label.toLowerCase()} photo`} onClick={()=>select(i)}><img width="1280" height="720" loading="lazy" src={src} alt={alt}/><strong>{label}</strong></button>)}
 </div><div className="passControls"><div aria-live="polite" aria-atomic="true"><b>0{index+1} / 0{photos.length}</b> {photos[index].alt}</div><button aria-label="Previous photo" onClick={()=>move(-1)}>←</button><button aria-label="Next photo" onClick={()=>move(1)}>→</button></div></div>
 </section>
}
