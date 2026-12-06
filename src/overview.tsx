import { ArrowDownLeft, ArrowUpRight, CalendarDays, CreditCard, House, IndianRupee, ReceiptText, Sparkles, Wallet } from 'lucide-react'
import { useState } from 'react'
import { baseGoals, beforePayday, coreExpenses, eventDate, forecast, plannedSavings, money, monthlyRoom, potential, profileSubscriptions, savedAmount, sum, type Plan, type Profile } from './model'
import { FlowChart, Heading, LinkButton, Mark, Metric, NumberFlow } from './ui'
import { Progress } from './progress'

export function Overview({ p, plan, go }: {p:Profile;plan:Plan;go:(name:string)=>void}) {
  const [mode,setMode] = useState('Forecast')
  const flow = forecast(p,plan)
  const payday = beforePayday(p,plan)
  const applied = savedAmount(p,plan)
  const subscriptions = profileSubscriptions(p)
  const [goal] = plan.goals ?? baseGoals(p)
  const chart = mode==='Forecast' ? flow.map(e=>({label:eventDate(e.day),balance:e.balance})) : [
    {label:'Income',balance:p.salary},{label:'Essentials',balance:p.fixed},{label:'Flexible',balance:p.flexible},
    {label:'EMIs',balance:p.debt},{label:'Subscriptions',balance:sum(subscriptions.map(s=>s.price))-applied},
    {label:'Goals',balance:plannedSavings(p,plan)},
  ]
  return <>
    <Heading label="CASSANDRÉ PERSONAL" title={'Good evening, '+p.name.split(' ')[0]+'.'} description="Here’s where your money stands and what’s coming next." action={<span className="date-tag"><CalendarDays size={15}/> 7 December 2026</span>}/>
    <div className="hero">
      <div className="hero-art" aria-hidden="true"><i/><i/><i/><i/></div>
      <div className="hero-inner"><div className="hero-label"><Wallet size={16}/> MONTHLY SPENDING ROOM</div><div className="hero-number"><NumberFlow value={monthlyRoom(p,plan)}/></div>
      <p>Available after expenses, existing EMIs and planned savings.</p><button className="hero-button" onClick={()=>go('Cash Flow Calendar')}>View cash flow <ArrowUpRight size={16}/></button></div>
      <div className="hero-aside"><span>Accessible balance</span><strong>{money(p.balance)}</strong></div>
    </div>
    <div className="metrics four">
      <Metric title="Monthly income" value={money(p.salary)} note="Expected this month" icon={<ArrowDownLeft size={17}/>} tone="green"/>
      <Metric title="Monthly expenses" value={<NumberFlow value={coreExpenses(p,plan)}/>} note="Includes existing EMIs" icon={<ReceiptText size={17}/>} tone="red"/>
      <Metric title="Existing EMIs" value={money(p.debt)} note={p.debt ? 'Monthly debt payments':'No scheduled EMI'} icon={<CreditCard size={17}/>} tone="gold"/>
      <Metric title="Planned savings" value={money(plannedSavings(p,plan))} note="Set aside for your goals" icon={<IndianRupee size={17}/>} tone="green"/>
    </div>
    <div className="dashboard-grid">
      <section className="card chart-card">
        <div className="card-head"><div><h2>{mode==='Forecast'?'Cash flow outlook':'Monthly commitments'}</h2><p>{mode==='Forecast'?'Projected balance by upcoming event':'Income and commitments by category'}</p></div><div className="segmented" aria-label="Chart view">{['Forecast','Breakdown'].map(x=><button key={x} onClick={()=>setMode(x)} className={mode===x?'selected':''}>{x}</button>)}</div></div>
        <FlowChart data={chart}/>
        <LinkButton onClick={()=>go('Cash Flow Calendar')}>Open cash flow calendar</LinkButton>
      </section>
      <section className="card intelligence"><div className="card-head"><div className="inline"><span className="icon-box red"><Sparkles size={16}/></span><h2>Financial intelligence</h2></div></div>
        <div className="insight-feature"><Mark size={29}/><h3>{p.id==='flag' ? (applied?'Your plan has more room':'You may be paying twice') : p.type}</h3><p>{p.id==='flag' ? (applied ? 'Your simulated subscription changes are reflected in loan affordability.' : 'Three standalone subscriptions may overlap with fictional telecom benefits.') : p.issue}</p>
        {p.id==='flag' && <div className="insight-amount">{money(applied || potential)} <small>/ month</small></div>}
        <LinkButton onClick={()=>go(p.id==='flag'?(applied?'Loan Comparison':'Subscriptions & Autopay'):p.view)}>{p.id==='flag'?(applied?'Compare offers':'Review subscriptions'):'Open customer scenario'}</LinkButton></div>
        <LinkButton onClick={()=>go('Financial Insights')}>See all insights</LinkButton>
      </section>
    </div>
    <div className="dashboard-grid secondary">
      <section className="card"><div className="card-head"><div><h2>Coming up</h2><p>{payday<0?money(-payday)+' projected gap before next income':money(payday)+' projected cash before next income'}</p></div><LinkButton onClick={()=>go('Cash Flow Calendar')}>View calendar</LinkButton></div>
      {flow.filter(e=>e.amount<0).slice(0,3).map(e=><div className="list-row" key={e.id}><span className="icon-box"><CalendarDays size={16}/></span><div><strong>{e.name}</strong><small>{eventDate(e.day)} · {e.kind}</small></div><b>{money(-e.amount)}</b></div>)}</section>
      <section className="card"><div className="card-head"><div className="inline"><span className="icon-box green"><House size={17}/></span><h2>{goal.name}</h2></div></div><div className="goal-display">{money(goal.saved)}</div><p>of {money(goal.target)} target</p><Progress aria-label={goal.name} value={Math.min(100,goal.saved/goal.target*100)}/><LinkButton onClick={()=>go('Savings & Goals')}>Open goals</LinkButton></section>
    </div>
  </>
}
