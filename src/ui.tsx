import { useEffect, useId, useState, type ReactNode } from 'react'
import { ArrowRight, X, Sparkles } from 'lucide-react'
import { animate, useReducedMotion } from 'motion/react'
import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { money } from './model'

export function Mark({ size = 24 }: { size?: number }) {
  return <img className="mark" src={import.meta.env.BASE_URL + "cassandre-crest.svg"} width={size} height={size} alt="" aria-hidden="true"/>
}
export function NumberFlow({ value, from }: { value: number; from?: number }) {
  const [display,setDisplay] = useState(from ?? value)
  const reduce = useReducedMotion()
  useEffect(() => {
    if (reduce) { setDisplay(value); return }
    const animation = animate(display, value, {duration:.55,onUpdate:setDisplay})
    return () => animation.stop()
    // Start each change from the last rendered number.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[value, reduce])
  return <>{money(display)}</>
}
export function Heading({ label, title, description, action }: { label:string;title:string;description:string;action?:ReactNode }) {
  return <header className="page-heading"><div><div className="kicker">{label}</div><h1>{title}</h1><p>{description}</p></div>{action}</header>
}
export function Metric({ title, value, note, icon, tone='' }: { title:string;value:ReactNode;note?:ReactNode;icon?:ReactNode;tone?:string }) {
  return <article className="card metric"><div className="metric-label">{title}{icon && <span className={'icon-box '+tone}>{icon}</span>}</div><strong>{value}</strong>{note && <div className="metric-note">{note}</div>}</article>
}
export function LinkButton({ children, onClick }: {children:ReactNode;onClick:()=>void}) {
  return <button className="text-button" onClick={onClick}>{children}<ArrowRight size={15}/></button>
}
export function Blank({ children }: {children:ReactNode}) {
  return <div className="card empty"><Sparkles size={24}/><p>{children}</p></div>
}
export function Modal({ title, children, onClose }: {title:string;children:ReactNode;onClose:()=>void}) {
  const titleId = useId()
  return <dialog aria-labelledby={titleId} ref={node=>{if(node && !node.open) node.showModal()}} onCancel={onClose} onClick={e=>{if(e.target===e.currentTarget) onClose()}} className="dialog"><div className="dialog-body"><div className="card-head"><h2 id={titleId}>{title}</h2><button aria-label="Close dialog" className="icon-button" onClick={onClose}><X size={19}/></button></div>{children}</div></dialog>
}
export function Numeric({ label, value, onChange, min=0, max=1e8, step=1 }: {label:string;value:number;onChange:(n:number)=>void;min?:number;max?:number;step?:number}) {
  return <label className="field">{label}<input type="number" min={min} max={max} step={step} value={value} onChange={e=>onChange(Math.min(max,Math.max(min,e.target.valueAsNumber || 0)))}/></label>
}
export function FlowChart({ data, secondary, compact=false, zero=false }: {data:{label:string;balance:number;other?:number}[];secondary?:string;compact?:boolean;zero?:boolean}) {
  const fillId = useId()
  const reduced = useReducedMotion()
  return <div className={compact?'chart compact':'chart'} aria-label="Interactive balance chart">
    <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}><AreaChart data={data} margin={{top:12,right:10,left:0,bottom:0}}>
      <defs><linearGradient id={fillId} x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#c52b14" stopOpacity=".18"/><stop offset="100%" stopColor="#c52b14" stopOpacity=".025"/></linearGradient></defs>
      <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="4 4"/>
      <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={12} minTickGap={24} fontSize={11} tick={{fill:'var(--muted)'}}/>
      <YAxis width={52} tickLine={false} axisLine={false} tick={{fill:'var(--muted)'}} fontSize={11} tickFormatter={n=> (n/1000).toLocaleString('en-IN')+'k'}/>
      <Tooltip formatter={(value)=>money(Number(value))} contentStyle={{background:'var(--surface)',border:'1px solid var(--line)',borderRadius:9,fontSize:12}}/>
      {zero && <ReferenceLine y={0} stroke="var(--red)" strokeDasharray="5 5"/>}
      {secondary && <Area type="monotone" dataKey="other" name={secondary} stroke="#16805d" strokeWidth={2} fill="transparent" strokeDasharray="5 4" isAnimationActive={!reduced} animationDuration={450}/>}
      <Area type="monotone" dataKey="balance" name="Projected balance" stroke="#c52b14" strokeWidth={2.5} fill={'url(#'+fillId+')'} activeDot={{r:5}} isAnimationActive={!reduced} animationDuration={450}/>
    </AreaChart></ResponsiveContainer>
  </div>
}
