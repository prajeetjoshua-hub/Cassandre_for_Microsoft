import { useEffect, useState } from 'react'
import { ArrowRight, Check, CircleAlert, CreditCard, RefreshCw, ScanLine, ShieldCheck, Smartphone, Sparkles } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { baseGoals, emi, eventDate, forecast, money, monthlyRoom, offers, profileSubscriptions, savedAmount, sum, type Plan, type Profile } from './model'
import { Blank, FlowChart, Heading, Mark, Metric, Modal, NumberFlow } from './ui'

const toggle = (items:string[], id:string)=>items.includes(id)?items.filter(x=>x!==id):[...items,id]
export function Subscriptions({p,plan,update,go,notify,replay}:{p:Profile;plan:Plan;update:(patch:Partial<Plan>)=>void;go:(name:string)=>void;notify:(message:string)=>void;replay:number}) {
  const [compare,setCompare] = useState('')
  const [preview,setPreview] = useState(false)
  const [scanning,setScanning] = useState(false)
  const [lastReplay,setLastReplay] = useState(replay)
  const homeGoal = (plan.goals ?? baseGoals(p)).find(goal => goal.id === 'home')
  const reduce = useReducedMotion()
  const rows = profileSubscriptions(p)
  const candidates = rows.filter(x=>x.provider || x.id==='video')
  const selected = candidates.filter(x=>plan.selected.includes(x.id))
  const current = sum(rows.map(x=>x.price))
  const possible = sum(candidates.map(x=>x.price))
  const annual = sum(candidates.map(x=>x.price*x.eligibleMonths))
  const selection = sum(selected.map(x=>x.price))
  const applied = savedAmount(p,plan)
  const next = {...plan,applied:selected.map(x=>x.id)}
  const beforeFlow = forecast(p,plan)
  const afterFlow = forecast(p,next)
  const cashPreview = [...new Set([...beforeFlow,...afterFlow].map(e=>e.day))].sort((a,b)=>a-b).map(day=>({
    label:eventDate(day),
    balance:afterFlow.filter(e=>e.day<=day).at(-1)?.balance??p.balance,
    other:beforeFlow.filter(e=>e.day<=day).at(-1)?.balance??p.balance,
  }))
  const item = rows.find(x=>x.id===compare)
  const eligible = candidates.map(x=>x.id)
  const canApply = selected.length>0 && selected.every(x=>plan.verified.includes(x.id))
  useEffect(()=>{
    if(replay!==lastReplay){setLastReplay(replay);setScanning(true)}
  },[replay,lastReplay])
  useEffect(()=>{
    if(!scanning) return
    const timer = window.setTimeout(()=>{update({analysed:true});setScanning(false);notify('Subscription analysis completed')},reduce?0:850)
    return ()=>window.clearTimeout(timer)
  // Complete once per scan, even when other workspace controls change.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[scanning,reduce])
  return <>
    <Heading label="CASSANDRÉ PERSONAL" title="Subscriptions & Autopay" description="See recurring payments, review bundled benefits and preview changes to your plan." action={rows.length>0&&<button className="primary" onClick={()=>setScanning(true)} disabled={scanning}><ScanLine size={16}/>{scanning?'Analysing…':'Run analysis'}</button>}/>
    {!rows.length ? <Blank>This customer has no recurring subscriptions in the demo dataset.</Blank> : <>
      <div className="metrics four">
        <Metric title="Monthly subscription spend" value={<NumberFlow value={current-applied}/>} note={money((current-applied)*12)+' annualised'} icon={<CreditCard size={17}/>} />
        <Metric title="Standalone subscriptions" value={rows.length} note={rows.length+' recurring payments tracked'} icon={<RefreshCw size={16}/>} />
        <Metric title="Potential monthly savings" value={<NumberFlow value={plan.analysed?possible:0}/>} note="Requires review and confirmation" icon={<Sparkles size={16}/>} tone="red"/>
        <Metric title="Potential annual savings" value={<NumberFlow value={plan.analysed?annual:0}/>} note="Assumes equivalent access and no fees" icon={<ShieldCheck size={17}/>} tone="green"/>
      </div>
      {p.id==='flag' && <section className="card network-card"><div className="card-head"><div><h2>Subscription intelligence</h2><p>Fictional telecom entitlements and standalone payments</p></div><span className="pill amber">Simulated data</span></div>
        <div className={'network '+(scanning?'scanning':'')+(plan.analysed?' analysed':'')}>
          <div className="network-col"><small>TELECOM PACKAGES</small>{['Airtel','Jio'].map(x=><div className="network-node" key={x}><span className="icon-box red"><Smartphone size={17}/></span><div><strong>{x}</strong><small>{x==='Airtel'?'Entertainment bundle':'Partner benefits'}</small></div></div>)}</div>
          <svg className="beams" viewBox="0 0 600 200" preserveAspectRatio="none" aria-hidden="true">{['M0 70 C140 70 170 100 300 100 S470 40 600 40','M0 142 C150 142 170 100 300 100 H600','M300 100 C450 100 470 160 600 160'].map((d,i)=><path key={d} style={{animationDelay:i*.13+'s'}} d={d}/>)}</svg>
          <div className="network-engine"><span><Mark size={41}/></span><strong>Cassandré Intelligence</strong><small>{scanning?'Matching demo benefits…':plan.analysed?'3 potential matches':'Ready for analysis'}</small></div>
          <div className="network-col"><small>STANDALONE PAYMENTS</small>{rows.map((x,i)=><motion.button initial={false} animate={scanning&&!reduce?{opacity:[.55,1],scale:[.98,1]}:{opacity:1}} transition={{delay:i*.12}} className="network-node" key={x.id} onClick={()=>setCompare(x.id)}><span className={'service-icon '+x.id}>{x.short}</span><div><strong>{x.name}</strong><small>{money(x.price)} / month</small></div><ArrowRight size={14}/></motion.button>)}</div>
        </div>
      </section>}
      <section className="card"><div className="card-head"><div><h2>{plan.analysed?'Review recurring payments':'Standalone payments'}</h2><p>{plan.analysed?'Review each match before including it in the plan.':'Run analysis to identify opportunities.'}</p></div>{plan.analysed&&<button className="outline" onClick={()=>update({selected:plan.selected.length?[]:eligible})}>{plan.selected.length?'Clear selection':'Select opportunities'}</button>}</div>
      {rows.map(x=><div className="list-row subscription-row" key={x.id}>
        {plan.analysed&&eligible.includes(x.id)&&<input type="checkbox" aria-label={'Preview '+x.name} checked={plan.selected.includes(x.id)} onChange={()=>update({selected:toggle(plan.selected,x.id)})}/>}
        <span className={'service-icon '+x.id}>{x.short}</span><div><strong>{x.name}</strong><small>{x.method} · Renews {eventDate(plan.renewals[x.id]??x.day)}</small></div>
        <b>{money(x.price)}<small>/ month</small></b>
        {plan.analysed&&eligible.includes(x.id)&&<span className={'pill '+(plan.verified.includes(x.id)?'positive':'amber')}>{plan.applied.includes(x.id)?'Removed in plan':plan.verified.includes(x.id)?'Verified in demo':x.provider?'Potential overlap':'Unused subscription'}</span>}
        <button className="outline" onClick={()=>setCompare(x.id)}>{x.provider?'Compare benefits':'View payment'}</button>
      </div>)}</section>
      {plan.analysed&&<section className="card optimization"><div><span className="kicker">PLAN OPTIMISATION</span><h2>Put {money(selection)} back into your month</h2><p>Preview only. Existing telecom plans stay active.</p></div><div className="button-row">{applied>0&&<button className="outline" onClick={()=>{update({applied:[]});notify('Original subscription plan restored')}}>Restore baseline</button>}<button className="primary" onClick={()=>setPreview(true)} disabled={!selection}>Preview savings <ArrowRight size={16}/></button>{applied>0&&<button className="outline" onClick={()=>go('Loan Comparison')}>View loan impact</button>}</div></section>}
      {item&&<Modal title={item.name+' · benefit review'} onClose={()=>setCompare('')}>
        <div className="metrics two compare-benefits"><article className="card"><h3>Standalone payment</h3><dl><dt>Tier</dt><dd>{item.tier}</dd><dt>Price</dt><dd>{money(item.price)} / month</dd><dt>Activation</dt><dd>Active</dd><dt>Payment</dt><dd>{item.method}</dd><dt>Renewal</dt><dd>{eventDate(plan.renewals[item.id]??item.day)}</dd></dl></article>
        <article className="card"><h3>{item.provider?item.provider+' bundle':'Usage review'}</h3><dl><dt>Tier</dt><dd>{item.provider?item.tier:'Standalone only'}</dd><dt>Price</dt><dd>{item.provider?'Included in demo package':'No replacement benefit'}</dd><dt>Status</dt><dd>{plan.verified.includes(item.id)?'Confirmed in simulation':'Verification required'}</dd><dt>Duration</dt><dd>{item.provider?item.eligibleMonths+' months from demo date':'Monthly renewal'}</dd><dt>Access</dt><dd>{item.provider?'Same account and device access assumed':'Confirm service is unused'}</dd></dl></article></div>
        <p className="notice"><CircleAlert size={18}/> {item.provider?'Confirm tier, activation, eligibility, access and duration under the fictional offer.':'Confirm the recurring service can be removed from the demo plan.'}</p>
        <div className="button-row"><button className="outline" onClick={()=>{update({selected:plan.selected.filter(x=>x!==item.id)});setCompare('')}}>Keep subscription</button>{eligible.includes(item.id)&&<button className="primary" onClick={()=>{update({analysed:true,verified:[...new Set([...plan.verified,item.id])],selected:[...new Set([...plan.selected,item.id])]});setCompare('');notify('Eligibility confirmed in simulation')}}><Check size={16}/> Confirm eligibility</button>}</div>
      </Modal>}
      {preview&&<Modal title="Preview subscription savings" onClose={()=>setPreview(false)}>
        <div className="metrics two"><Metric title="Current subscription spend" value={money(current-applied)}/><Metric title="Proposed subscription spend" value={money(current-selection)}/><Metric title="Monthly financial room" value={money(monthlyRoom(p,next))} note={'Current plan: '+money(monthlyRoom(p,plan))}/><Metric title="Eligible-period savings" value={money(sum(selected.map(x=>x.price*x.eligibleMonths)))} note="Assumes continuous equivalent access with no extra charges"/></div>
        {p.id==='flag'&&<p>Offer A would leave <strong>{money(monthlyRoom(p,next)-emi(offers[0].principal,offers[0].rate,offers[0].months))}</strong> per month. Redirecting the selected savings to a goal could add {money(selection*6)} over six months, with the same amount deducted from available room each month.{homeGoal&&' That would bring '+homeGoal.name.toLowerCase()+' savings to '+money(homeGoal.saved+(homeGoal.contribution+selection)*6)+' in six months, assuming planned contributions continue.'}</p>}
        <h3>Cash-flow preview</h3><p>Vermilion shows the proposed plan. The dashed line shows the current plan.</p>
        <FlowChart data={cashPreview} secondary="Current plan" compact zero/>
        <ol className="checklist"><li>Verify included access and eligibility.</li><li>Activate the bundled benefit where required.</li><li>Review tier, expiry and restrictions.</li><li>Review provider cancellation, autopay and effective dates.</li><li>Confirm the simulated planning change.</li></ol>
        <p className="notice"><CircleAlert size={18}/> Demo simulation — no subscription or autopay has been cancelled.</p>
        <div className="button-row"><button className="outline" onClick={()=>setPreview(false)}>Back to review</button><button className="primary" disabled={!canApply} onClick={()=>{update({applied:next.applied});setPreview(false);notify('Subscription savings applied to the plan')}}>Confirm planning change</button></div>
        {!canApply&&<small className="muted">Confirm eligibility for each selected payment to apply the change.</small>}
      </Modal>}
    </>}
  </>
}
