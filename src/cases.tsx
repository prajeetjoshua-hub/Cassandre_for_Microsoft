import { useState } from 'react'
import { CalendarDays, Check, House, Wallet } from 'lucide-react'
import { amortise, baseGoals, emi, eventDate, forecast, money, monthlyRoom, savedAmount, type Plan, type Profile } from './model'
import { Blank, FlowChart, Heading, LinkButton, Metric, Numeric } from './ui'

type Props={p:Profile;plan:Plan;update:(patch:Partial<Plan>)=>void;go:(name:string)=>void}

export function Home({p,plan,update,go}:Props) {
  const [stage,setStage]=useState(0)
  const c=plan.caseInputs
  const set=(key:string,n:number)=>update({caseInputs:{...c,[key]:n}})
  const property=c.property??5200000, principal=c.homePrincipal??4000000, closing=c.closing??280000, fee=c.homeFee??20000, reserve=c.reserve??150000
  const goals=plan.goals??baseGoals(p)
  const savings=goals.find(g=>g.id==='home')?.saved??0
  const down=Math.max(0,property-principal)
  const projectedSavings=savings+(goals.find(g=>g.id==='home')?.contribution??0)*(c.homeMonth??6)
  const left=p.balance+projectedSavings-down-closing-fee
  const room=monthlyRoom(p,plan)
  const homeEmi=emi(principal,8.5,240)
  const home= [
    {name:'Today',title:'Build the down payment',values:[['Monthly room',room],['Earmarked home savings',savings],['Down payment required',down]]},
    {name:'Closing day',title:'Account for cash due at purchase',values:[['Cash needed at closing',down+closing+fee],['Cash left after closing',left],['Cash above reserve',left-reserve]]},
    {name:'EMI overlap',title:'Plan for both payments',values:[['Existing EMI',p.debt],['Proposed home EMI',homeEmi],['Monthly room left',room-homeEmi]]},
    {name:'After existing EMI',title:'See room after the existing loan ends',values:[['Existing EMI released',p.debt],['Proposed home EMI',homeEmi],['Monthly room left',room+p.debt-homeEmi]]},
  ]
  const months=c.overlap??3
  return <><Heading label="CASSANDRÉ CONNECT" title="My home" description="Plan the cash you’ll need before, during and after purchase." action={<button className="outline" onClick={()=>go('Loan Comparison')}>Compare loan offers</button>}/>
    {p.id==='meera'&&<section className="card"><div className="card-head"><div><h2>Before possession</h2><p>Rent remains due for {months} months after the home EMI begins.</p></div><label className="check"><input type="checkbox" checked={Boolean(c.singleIncome)} onChange={e=>set('singleIncome',Number(e.target.checked))}/> Preview one income this month</label></div><div className="metrics three"><Metric title="Monthly housing cost during overlap" value={money(24000+38000)}/><Metric title="Overlapping rent" value={money(months*24000)}/><Metric title="Room after both housing payments" value={money(room+(p.fixed>=24000?24000:0)-62000-(c.singleIncome?60000:0))}/></div><Numeric label="Months until possession after first EMI" value={months} max={60} onChange={n=>set('overlap',n)}/></section>}
    <section className="card"><div className="card-head"><div><h2>Four financial moments</h2><p>Each stage uses the current plan and the assumptions below.</p></div><House size={20}/></div>
    <div className="timeline">{home.map((x,i)=><button key={x.name} onClick={()=>setStage(i)} className={stage===i?'active':''} aria-pressed={stage===i}><span>{i+1}</span>{x.name}</button>)}</div>
    <h3>{home[stage].title}</h3><div className="metrics three">{home[stage].values.map(([name,amount])=><Metric key={name} title={String(name)} value={money(Number(amount))}/>)}</div></section>
    <section className="card"><div className="card-head"><div><h2>Purchase assumptions</h2><p>Illustrative costs. Closing cash combines current accessible cash and projected home savings.</p></div><LinkButton onClick={()=>go('Savings & Goals')}>Edit home savings</LinkButton></div><div className="form-grid three-form">
      <Numeric label="Property price (₹)" value={property} onChange={n=>set('property',n)}/><Numeric label="Proposed principal (₹)" value={principal} onChange={n=>set('homePrincipal',n)}/><Numeric label="Registration and closing (₹)" value={closing} onChange={n=>set('closing',n)}/><Numeric label="Lender fee (₹)" value={fee} onChange={n=>set('homeFee',n)}/><Numeric label="Protected reserve (₹)" value={reserve} onChange={n=>set('reserve',n)}/><Numeric label="Purchase in (months)" value={c.homeMonth??6} max={120} onChange={n=>set('homeMonth',n)}/>
    </div><p>Projected home savings at purchase after {c.homeMonth??6} months: <strong>{money(projectedSavings)}</strong>.</p></section>
  </>
}

export function CashFlow({p,plan,update}:Props) {
  const [includeLoan,setIncludeLoan]=useState(false)
  const [selected,setSelected]=useState('')
  const [chartMode,setChartMode]=useState('Events')
  const c=plan.caseInputs
  const set=(key:string,n:number)=>update({caseInputs:{...c,[key]:n}})
  const flow=forecast(p,plan,includeLoan?Math.round(emi(4000000,8.5,240)):0)
  const low=flow.reduce((min,x)=>x.balance<min.balance?x:min)
  const day=flow.find(x=>x.id===selected)
  const balanceBeforeExtra=p.balance-(c.split?4000:8000)
  const costs=p.fixed+(c.cutFlexible?0:(c.transitionFlexible??0))
  const runway=p.balance/costs
  const salaryStart=c.newSalary??5
  const transition=Array.from({length:7},(_,i)=>({label:eventDate(7+i*30),balance:p.balance-costs*i+Math.max(0,i-salaryStart+1)*(c.transitionPay??40000)}))
  const firstLow=transition.find(x=>x.balance<0)
  const chart= p.id==='priya'?transition:chartMode==='Daily'?Array.from({length:Math.max(31,...flow.map(e=>e.day))-6},(_,index)=>{
    const d=index+7;return {label:eventDate(d),balance:flow.filter(e=>e.day<=d).at(-1)?.balance??p.balance}
  }):flow.map(e=>({label:eventDate(e.day),balance:e.balance}))
  return <><Heading label="CASSANDRÉ PERSONAL" title="Cash flow calendar" description="Inspect the dates incoming money and commitments hit your plan." action={<span className="date-tag"><CalendarDays size={15}/> December 2026</span>}/>
    {p.id==='neha'&&<div className="card inline wrap"><strong>Freelance invoice</strong><div className="segmented"><button className={!plan.delay?'selected':''} onClick={()=>update({delay:0})}>On time</button><button className={plan.delay?'selected':''} onClick={()=>update({delay:10})}>Delayed invoice</button></div><span>{plan.delay?'The invoice lands after rent and essentials.':'The invoice lands before rent and essentials.'}</span></div>}
    {p.id==='farah'&&<section className="card"><div className="card-head"><div><h2>Additional family support</h2><p>Regular transfer {money(12000)} monthly. This simulation sends no money.</p></div><div className="segmented"><button className={!c.split?'selected':''} onClick={()=>set('split',0)}>Send ₹8,000 now</button><button className={c.split?'selected':''} onClick={()=>set('split',1)}>Split around payday</button></div></div><strong className={balanceBeforeExtra<0?'red-text':'green-text'}>{money(Math.abs(balanceBeforeExtra))} {balanceBeforeExtra<0?'gap':'left before payday'}</strong>{Boolean(c.split)&&<p>Schedule ₹4,000 after payday.</p>}</section>}
    {p.id==='priya'&&<section className="card"><div className="metrics three"><Metric title="Simple savings runway" value={runway.toFixed(2)+' months'} note="At the monthly costs below, before any reserve"/><Metric title="Essential monthly costs" value={money(p.fixed)}/><Metric title="First projected low-balance date" value={firstLow?.label??'None in 6 months'}/></div><div className="form-grid three-form"><Numeric label="Next salary starts in month" value={salaryStart} min={1} max={12} onChange={n=>set('newSalary',n)}/><Numeric label="Optional flexible costs (₹)" value={c.transitionFlexible??0} onChange={n=>set('transitionFlexible',n)}/><label className="check"><input type="checkbox" checked={Boolean(c.cutFlexible)} onChange={e=>set('cutFlexible',Number(e.target.checked))}/> Remove flexible spending</label></div></section>}
    <div className="metrics three"><Metric title="Opening accessible balance" value={money(p.balance)} icon={<Wallet size={16}/>}/><Metric title="Lowest projected balance" value={money(p.id==='priya'?Math.min(...transition.map(x=>x.balance)):low.balance)} note={p.id==='priya'?'Over the six-month transition':eventDate(low.day)}/><Metric title="Near-term cash shortfall" value={money(Math.max(0,-(p.id==='priya'?Math.min(...transition.map(x=>x.balance)):low.balance)))}/></div>
    <div className="dashboard-grid">
      <section className="card"><div className="card-head"><div><h2>Projected balance</h2><p>Income, scheduled payments and estimated spending</p></div>{p.id!=='priya'&&<div className="segmented">{['Events','Daily'].map(x=><button className={chartMode===x?'selected':''} key={x} onClick={()=>setChartMode(x)}>{x}</button>)}</div>}</div><FlowChart data={chart} zero/><div className="form-grid"><Numeric label="Delay expected income (days)" value={plan.delay} max={45} onChange={delay=>update({delay})}/><Numeric label="Flexible spending day" value={plan.flexibleDay} min={7} max={31} onChange={flexibleDay=>update({flexibleDay})}/></div><label className="check"><input type="checkbox" checked={includeLoan} onChange={e=>setIncludeLoan(e.target.checked)}/> Include hypothetical home EMI</label></section>
      <section className="card"><h2>Dated events</h2>{flow.slice(1).map(e=><button className="list-row event-row" key={e.id} onClick={()=>setSelected(e.id)}><span className="icon-box"><CalendarDays size={15}/></span><div><strong>{e.name}</strong><small>{eventDate(e.day)} · {e.kind}</small></div><b className={e.amount>0?'green-text':''}>{money(e.amount)}</b></button>)}
      {day&&<div className="event-detail"><strong>{day.name}</strong><p>Projected balance after event: {money(day.balance)}</p>{day.amount<0&&day.kind!=='Hypothetical'&&<button className="outline" onClick={()=>{update({paid:[...plan.paid,day.id]});setSelected('')}}><Check size={15}/> Mark paid</button>}{day.kind==='Autopay'&&<Numeric label="Renewal day" min={7} max={31} value={day.day} onChange={n=>update({renewals:{...plan.renewals,[day.id]:n}})}/>}</div>}
      {plan.paid.length>0&&<button className="text-button" onClick={()=>update({paid:plan.paid.slice(0,-1)})}>Undo last marked payment</button>}</section>
    </div>
  </>
}

export function Debt({p,plan,update,go}:Props) {
  const c=plan.caseInputs
  const set=(key:string,n:number)=>update({caseInputs:{...c,[key]:n}})
  const field=(key:string,label:string,initial:number,min=0,max=1e8,step=1)=><Numeric key={key} label={label} value={c[key]??initial} min={min} max={max} step={step} onChange={n=>set(key,n)}/>
  const statement=c.statement??42000, fee=c.cardFee??500, cardMonths=c.cardMonths??6, cardRate=c.cardRate??18
  const card=emi(statement,cardRate,cardMonths)
  const allocation=c.bonusMode??0, emergency=110000+(allocation===2?40000:0), prepay=allocation===1?75000:allocation===2?35000:0
  const principal=c.bonusPrincipal??400000, rate=c.bonusRate??10, tenure=c.bonusMonths??48
  const interest=(value:number)=>amortise(value,rate,tenure).reduce((total,row)=>total+row.interest,0)
  const monthly=(c.oldEmi??22000)-(c.newEmi??19000)
  const switching=c.switchFee??24000, oldTotal=(c.oldEmi??22000)*(c.oldMonths??48), newTotal=(c.newEmi??19000)*(c.newMonths??60)+switching
  const intro=p.id==='ishaan'?'Compare full repayment and fictional instalments.':p.id==='ananya'?'Test how a bonus changes emergency savings and loan costs.':p.id==='ravi'?'Compare the cost of keeping a loan with refinancing.':'Review existing debt in your financial plan.'
  return <><Heading label="CASSANDRÉ CONNECT" title="Debt management" description={intro}/>
    {p.id==='ishaan'?<><div className="metrics three"><Metric title="Statement balance" value={money(statement)}/><Metric title="Full-payment gap" value={money(Math.max(0,statement-p.balance))} note={money(p.balance)+' available'}/><Metric title="Illustrative instalment" value={money(card)} note={money(card*cardMonths+fee)+' total with fee'}/></div><section className="card"><h2>Instalment terms</h2><div className="form-grid">{field('statement','Statement (₹)',42000)}{field('cardRate','Illustrative annual rate (%)',18,0,60,.1)}{field('cardMonths','Tenure (months)',6,1,120)}{field('cardFee','Upfront fee (₹)',500)}</div><p className="notice">Illustrative terms for comparison. Confirm issuer terms before considering an instalment plan.</p></section></>:
    p.id==='ananya'?<><div className="button-row preset-row">{['Retain bonus','Prepay loan','Split allocation'].map((x,i)=><button className={allocation===i?'primary':'outline'} key={x} onClick={()=>set('bonusMode',i)}>{x}</button>)}</div><div className="metrics three"><Metric title="Emergency savings" value={money(emergency)} note={emergency>=150000?'Target reached':'Target '+money(150000)}/><Metric title="Bonus applied to debt" value={money(prepay)} note={money(75000-prepay-(allocation===2?40000:0))+' remaining unallocated'}/><Metric title="Illustrative interest reduction" value={money(interest(principal)-interest(Math.max(0,principal-prepay)))} note="Assumes unchanged remaining tenure"/></div><section className="card"><h2>Illustrative current loan</h2><div className="form-grid three-form">{field('bonusPrincipal','Balance (₹)',400000)}{field('bonusRate','Rate (%)',10,0,60,.1)}{field('bonusMonths','Remaining months',48,1,480)}</div></section></>:
    p.id==='ravi'?<><div className="metrics three"><Metric title="Monthly EMI reduction" value={money(monthly)}/><Metric title="Simple fee break-even" value={monthly>0?Math.ceil(switching/monthly)+' months':'No break-even'}/><Metric title="Change in remaining repayment" value={money(newTotal-oldTotal)} note={newTotal<=oldTotal?'Estimated reduction':'Estimated additional cost'}/></div><section className="card"><h2>Compare repayment terms</h2><div className="form-grid">{field('oldEmi','Existing EMI (₹)',22000)}{field('oldMonths','Existing remaining months',48,1,480)}{field('newEmi','Proposed EMI (₹)',19000)}{field('newMonths','Proposed tenure (months)',60,1,480)}{field('switchFee','Upfront switching costs (₹)',24000)}</div><p>Lower monthly payments can raise lifetime cost if the new tenure is longer. This comparison uses constant payments.</p></section></>:
    p.debt?<div className="metrics two"><Metric title="Existing monthly EMI" value={money(p.debt)}/><article className="card"><h2>Borrowing against this plan</h2><LinkButton onClick={()=>go('Loan Comparison')}>Compare offers</LinkButton></article></div>:<Blank>This profile has no existing debt in the demo plan.</Blank>}
  </>
}

export function Insights({p,plan,go}:Props) {
  const flow=forecast(p,plan)
  const minimum=Math.min(...flow.map(x=>x.balance))
  const applied=savedAmount(p,plan)
  const goals=plan.goals??baseGoals(p)
  const goal=goals[0]
  return <><Heading label="CASSANDRÉ PERSONAL" title="Financial insights" description="Opportunities, upcoming commitments and risks in this customer’s plan."/>
    <div className="metrics two">
      {[{title:p.type,kind:'PROFILE SCENARIO',body:p.issue,view:p.view},
      {title:minimum<0?'Projected cash shortfall':'Upcoming commitments',kind:'CASH FLOW',body:'The lowest projected account balance is '+money(minimum)+' based on dated demo cash flows.',view:'Cash Flow Calendar'},
      {title:'Progress toward '+goal.name.toLowerCase(),kind:'GOAL PROGRESS',body:money(Math.max(0,goal.target-goal.saved))+' remains to reach the goal. Compare upcoming contributions with the target date.',view:'Savings & Goals'},
      ...(p.id==='flag'?[{title:applied?'Savings applied to your plan':'Possible duplicated benefits',kind:'SAVINGS OPPORTUNITY',body:applied?money(applied)+' in monthly savings is reflected in the shared plan.':'Three fictional bundle matches need eligibility review before any planning change.',view:'Subscriptions & Autopay'}]:[]),
      ...(p.debt?[{title:'Existing EMI affects borrowing room',kind:'BORROWING DECISION',body:money(p.debt)+' per month is already committed to debt payments.',view:'Loan Comparison'}]:[])].map(x=><section className="card" key={x.title}><div className="kicker">{x.kind}</div><h2>{x.title}</h2><p>{x.body}</p><LinkButton onClick={()=>go(x.view)}>Open {x.view.toLowerCase()}</LinkButton></section>)}
    </div></>
}
