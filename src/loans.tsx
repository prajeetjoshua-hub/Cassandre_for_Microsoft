import { useState } from 'react'
import { ArrowRight, BadgeCheck, CircleAlert, Landmark, SlidersHorizontal } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { amortise, emi, eventDate, forecast, lakh, money, monthlyRoom, offers, potential, savedAmount, type Plan, type Profile } from './model'
import { FlowChart, Heading, LinkButton, Metric, NumberFlow, Numeric } from './ui'

export function Loans({p,plan,update,go}:{p:Profile;plan:Plan;update:(patch:Partial<Plan>)=>void;go:(name:string)=>void}) {
  const reduced = useReducedMotion()
  const afterCar = Boolean(plan.caseInputs.carEnded)
  const target = plan.caseInputs.loanTarget ?? 10000
  const base = monthlyRoom(p,{...plan,applied:[]})+(afterCar?p.debt:0)
  const room = monthlyRoom(p,plan)+(afterCar?p.debt:0)
  const terms = offers.map((offer,index)=>({...offer,rate:p.id==='arjun'?8.5:offer.rate,fee:p.id==='arjun'?0:offer.fee,lender:index?'Lower monthly EMI':'Shorter tenure'}))
  const results = terms.map(offer=>{
    const payment=emi(offer.principal,offer.rate,offer.months)
    return {...offer,payment,remaining:room-payment,total:payment*offer.months+offer.fee,schedule:amortise(offer.principal,offer.rate,offer.months)}
  })
  const difference = results[1].total-results[0].total
  const chart = Array.from({length:26},(_,y)=>({label:y+'y',balance:y===0?results[0].principal:results[0].schedule[y*12-1]?.balance??0,other:y===0?results[1].principal:results[1].schedule[y*12-1]?.balance??0}))
  const [a,b] = results
  const qualified = [a,b].filter(x=>x.remaining>=target).sort((x,y)=>x.total-y.total)[0]
  const scenario = savedAmount(p,plan)
  const limit = Math.max(1,target*1.45,...results.map(offer=>offer.remaining*1.16))
  return <>
    <Heading label="CASSANDRÉ CONNECT" title="Compare loan offers" description="See what two illustrative home-loan offers leave you each month." action={<button className="outline" onClick={()=>go('What-If Simulator')}><SlidersHorizontal size={16}/> Open what-if lab</button>}/>
    <div className="metrics three"><Metric title="Available before new EMI" value={<NumberFlow value={room} from={scenario?base:undefined}/>} note={scenario?'Baseline '+money(base):'Current monthly plan'} icon={<Landmark size={17}/>}/><Metric title="Selected monthly buffer" value={money(target)} note="Remaining-income target"/><Metric title="Lifetime repayment difference" value={lakh(difference)} note="Offer B minus Offer A, including fees" tone="red"/></div>
    <div className="card loan-controls"><Numeric label="Monthly target (₹)" value={target} onChange={loanTarget=>update({caseInputs:{...plan.caseInputs,loanTarget}})}/>{p.debt>0&&<label className="check"><input type="checkbox" checked={afterCar} onChange={e=>update({caseInputs:{...plan.caseInputs,carEnded:Number(e.target.checked)}})}/> Compare after existing EMI ends</label>}</div>
    <div className="metrics two">
      {results.map(offer=>{
        const ok=offer.remaining>=target
        const baselineRemaining=base-offer.payment
        const crossed=Boolean(scenario)&&baselineRemaining<target&&ok
        return <motion.article className="card loan-card" key={offer.name} initial={false} animate={crossed&&!reduced?{borderColor:['var(--line)','#66a786','var(--line)']}:{}} transition={{duration:.85}}>
          <div className="card-head"><div><h2>{offer.name}</h2><p>{offer.lender}</p></div><span className={'pill '+(ok?'positive':'amber')}>{ok?'Meets monthly target':'Below monthly target'}</span></div>
          <div className="loan-number">{money(offer.payment)}<small> / month EMI</small></div>
          <p>{money(offer.principal)} principal · {offer.rate.toFixed(2)}% annual rate · {offer.months/12} years</p>
          <div className="remaining"><span>Monthly room left</span><strong className={ok?'green-text':'red-text'}><NumberFlow value={offer.remaining} from={scenario?baselineRemaining:undefined}/></strong></div>
          <div className="affordability"><motion.div initial={crossed&&!reduced?{width:Math.max(0,baselineRemaining)/limit*100+'%'}:false} animate={{width:Math.max(0,offer.remaining)/limit*100+'%'}} transition={{duration:reduced?0:.6}} className={ok?'ok':''}/><i style={{left:target/limit*100+'%'}} title="Monthly target"/></div>
          <p>{money(Math.abs(offer.remaining-target))} {ok?'above':'below'} target {scenario>0&&'· Baseline '+money(base-offer.payment)}</p>
          <dl className="loan-data"><dt>Upfront fee</dt><dd>{money(offer.fee)}</dd><dt>Total interest</dt><dd>{lakh(offer.total-offer.principal-offer.fee)}</dd><dt>Total repayment, incl. fee</dt><dd>{lakh(offer.total)}</dd></dl>
        </motion.article>
      })}
    </div>
    <section className={'notice loan-insight '+(qualified?'success':'')} >{qualified?<BadgeCheck size={22}/>:<CircleAlert size={22}/>}<div><strong>{qualified?qualified.name+' is the lowest-cost option that meets your monthly target':'Neither offer meets your monthly target'}</strong><p>{scenario>0?'This result assumes subscription savings continue, loan terms remain available and other affordability constraints are met.':'The longer tenure lowers the monthly EMI and increases estimated lifetime interest. Calculations assume constant rates and no prepayments.'}</p></div>{p.id==='flag'&&!scenario&&<button className="outline" onClick={()=>go('Subscriptions & Autopay')}>Explore subscription savings <ArrowRight size={15}/></button>}</section>
    <div className="dashboard-grid"><section className="card"><h2>Outstanding principal</h2><p>Offer A in vermilion · Offer B in green</p><FlowChart data={chart} secondary="Offer B balance"/></section><section className="card"><h2>Repayment composition</h2><p>Principal, interest and upfront fee</p>{results.map(o=><div className="composition" key={o.name}><div className="remaining"><strong>{o.name}</strong><span>{lakh(o.total)}</span></div><div className="stack"><i style={{width:o.principal/o.total*100+'%'}}/><i style={{width:(o.total-o.principal-o.fee)/o.total*100+'%'}}/><i style={{width:o.fee/o.total*100+'%'}}/></div></div>)}<details><summary>Amortisation schedule · first 12 months</summary><div className="table-scroll"><table><thead><tr><th>Month</th><th>A interest</th><th>A balance</th><th>B balance</th></tr></thead><tbody>{a.schedule.slice(0,12).map((row,i)=><tr key={row.month}><td>{row.month}</td><td>{money(row.interest)}</td><td>{money(row.balance)}</td><td>{money(b.schedule[i].balance)}</td></tr>)}</tbody></table></div></details></section></div>
  </>
}

export function Simulator({p,plan,go}:{p:Profile;plan:Plan;go:(name:string)=>void}) {
  const defaults={principal:4000000,rate:8.5,months:240,salary:p.salary,expenses:p.salary-monthlyRoom(p,plan)-p.debt,target:10000,existing:p.debt,end:6,purchase:1,upfront:20000,savings:0,delay:0}
  const [draft,setDraft]=useState<Partial<typeof defaults>>({})
  const data={...defaults,...draft}
  const gap=data.salary-data.expenses-(data.purchase<=data.end?data.existing:0)+data.savings
  const payment=emi(data.principal,data.rate,data.months)
  const left=gap-payment
  const flow=forecast(p,{...plan,delay:data.delay},Math.round(payment))
  const presets=[['Borrow less',{principal:3917000}],['Extend tenure',{months:254}],['Wait for car EMI to end',{purchase:data.end+1}],['Optimise subscriptions',{savings:p.id==='flag'?Math.max(0,potential-savedAmount(p,plan)):0}],['Rate increase',{rate:9.5}],['Salary delay',{delay:12}]] as const
  return <><Heading label="CASSANDRÉ CONNECT" title="What-if simulator" description="Test changes against the current plan in a hypothetical workspace." action={<button className="outline" onClick={()=>setDraft({})}>Reset scenario</button>}/>
    <div className="button-row preset-row">{presets.map(([name,patch])=><button className="outline" key={name} onClick={()=>setDraft(patch)}>{name}</button>)}</div>
    <div className="metrics three"><Metric title="Estimated EMI" value={<NumberFlow value={payment}/>}/><Metric title="Monthly room left" value={<NumberFlow value={left}/>} note={money(Math.abs(left-data.target))+(left>=data.target?' above target':' below target')}/><Metric title="Projected repayment" value={lakh(payment*data.months+data.upfront)} note="Includes upfront costs entered below"/></div>
    <div className="dashboard-grid"><section className="card"><h2>Scenario assumptions</h2><div className="form-grid">{([
      ['principal','Loan principal (₹)',0,1e8,1000],['rate','Annual interest (%)',0,50,.01],['months','Tenure (months)',1,480,1],['salary','Monthly income (₹)',0,1e8,1000],['expenses','Expenses and planned savings (₹)',0,1e8,1000],['target','Monthly buffer (₹)',0,1e8,100],['existing','Existing EMI (₹)',0,1e8,100],['end','Existing EMI ends (month)',0,120,1],['purchase','Purchase month',1,120,1],['upfront','Upfront costs (₹)',0,1e8,500],['savings','Additional subscription savings (₹)',0,1e8,1],['delay','Income delay (days)',0,45,1],
      ] as const).map(([id,label,min,max,step])=><Numeric key={id} label={label} value={data[id]} min={min} max={max} step={step} onChange={value=>setDraft({...draft,[id]:value})}/>)}</div></section>
      <section className="card"><h2>Timing preview</h2><p>Uses the current dated payments with the hypothetical home EMI and income delay.</p><FlowChart data={flow.map(e=>({label:eventDate(e.day),balance:e.balance}))} zero/><p>Lowest projected balance <strong>{money(Math.min(...flow.map(x=>x.balance)))}</strong></p><LinkButton onClick={()=>go('Loan Comparison')}>Return to quoted offers</LinkButton></section></div></>
}
