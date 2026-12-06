import { useState } from 'react'
import { Plus, Search, Target } from 'lucide-react'
import { baseGoals, baseTransactions, eventDate, money, savedAmount, sum, type Goal, type Plan, type Profile, type Transaction } from './model'
import { Progress } from './progress'
import { Blank, Heading, Metric, Modal, Numeric } from './ui'

type Props={p:Profile;plan:Plan;update:(patch:Partial<Plan>)=>void;notify:(message:string)=>void}
const categories=['Income','Groceries','Utilities','Dining','Transport','Rent','EMIs','Subscriptions','Insurance','Family','Transfer','Uncategorised']

export function Transactions({p,plan,update,notify}:Props) {
  const [query,setQuery]=useState('')
  const [category,setCategory]=useState('')
  const [draft,setDraft]=useState<Transaction>()
  const [deleting,setDeleting]=useState<Transaction>()
  const rows=plan.transactions??baseTransactions(p)
  const view=rows.filter(x=>(!category||x.category===category)&&x.name.toLowerCase().includes(query.toLowerCase())).sort((a,b)=>b.day-a.day)
  const spending=view.filter(x=>x.value<0&&x.category!=='Transfer')
  const income=sum(view.filter(x=>x.category!=='Transfer'&&x.value>0).map(x=>x.value))
  return <><Heading label="CASSANDRÉ PERSONAL" title="Transactions" description="Review and categorise fictional account activity." action={<button className="primary" onClick={()=>setDraft({id:crypto.randomUUID(),name:'',value:-100,day:7,category:'Uncategorised',recurring:false})}><Plus size={16}/> Add transaction</button>}/>
    <div className="metrics three"><Metric title="Filtered expenses" value={money(-sum(spending.map(x=>x.value)))} note="Excludes transfers and card settlements"/><Metric title="Filtered income" value={money(income)}/><Metric title="Needs categorisation" value={view.filter(x=>x.category==='Uncategorised').length}/></div>
    <section className="card"><div className="card-head"><h2>Account activity</h2><div className="button-row"><label className="search-input"><Search size={16}/><input aria-label="Search merchants" placeholder="Search merchants" value={query} onChange={e=>setQuery(e.target.value)}/></label><select aria-label="Filter category" value={category} onChange={e=>setCategory(e.target.value)}><option value="">All categories</option>{categories.map(x=><option key={x}>{x}</option>)}</select></div></div>
    {view.length?<div className="table-scroll"><table><thead><tr><th>Merchant</th><th>Date</th><th>Category</th><th>Amount</th><th>Actions</th></tr></thead><tbody>{view.map(x=><tr key={x.id}><td><strong>{x.name}</strong>{x.recurring&&<small>Recurring</small>}</td><td>{eventDate(x.day)}</td><td>{x.category}</td><td className={x.value>0?'green-text':''}>{money(x.value)}</td><td><div className="button-row"><button className="text-button" onClick={()=>setDraft(x)}>Edit<span className="sr-only"> {x.name}</span></button><button className="text-button" onClick={()=>setDeleting(x)}>Delete<span className="sr-only"> {x.name}</span></button></div></td></tr>)}</tbody></table></div>:<Blank>No transactions match the selected filters.</Blank>}</section>
    {spending.length>0&&<section className="card"><h2>Expenses by category</h2>{categories.filter(key=>spending.some(x=>x.category===key)).map(key=><div className="list-row" key={key}><div>{key}</div><b>{money(-sum(spending.filter(x=>x.category===key).map(x=>x.value)))}</b></div>)}</section>}
    {draft&&<Modal title={rows.some(x=>x.id===draft.id)?'Edit transaction':'Add transaction'} onClose={()=>setDraft(undefined)}><form onSubmit={e=>{e.preventDefault();update({transactions:[...rows.filter(x=>x.id!==draft.id),{...draft,name:draft.name.trim()}]});setDraft(undefined);notify('Transaction saved')}}><div className="form-grid"><label className="field">Merchant<input required value={draft.name} onChange={e=>setDraft({...draft,name:e.target.value})}/></label><label className="field">Category<select value={draft.category} onChange={e=>setDraft({...draft,category:e.target.value})}>{categories.map(x=><option key={x}>{x}</option>)}</select></label><Numeric label="Signed amount (₹)" value={draft.value} min={-1e8} onChange={value=>setDraft({...draft,value})}/><Numeric label="Day in December" value={draft.day} min={1} max={31} onChange={day=>setDraft({...draft,day})}/></div><label className="check"><input type="checkbox" checked={draft.recurring} onChange={e=>setDraft({...draft,recurring:e.target.checked})}/> Mark as recurring</label><button className="primary" disabled={!draft.name.trim()||!draft.value} type="submit">Save transaction</button></form></Modal>}
    {deleting&&<Modal title="Delete transaction?" onClose={()=>setDeleting(undefined)}><p>Remove {deleting.name} from this profile’s demo history.</p><div className="button-row"><button className="outline" onClick={()=>setDeleting(undefined)}>Cancel</button><button className="primary" onClick={()=>{update({transactions:rows.filter(x=>x.id!==deleting.id)});setDeleting(undefined);notify('Transaction deleted')}}>Delete transaction</button></div></Modal>}
  </>
}
export function Goals({p,plan,update,notify}:Props) {
  const goals=plan.goals??baseGoals(p)
  const [draft,setDraft]=useState<Goal>()
  const applied=savedAmount(p,plan)
  const skipped=Boolean(plan.caseInputs.skipContribution)
  return <><Heading label="CASSANDRÉ PERSONAL" title="Savings & goals" description="Track earmarked money and test future contributions." action={<button className="primary" onClick={()=>setDraft({id:crypto.randomUUID(),name:'',saved:0,target:50000,months:12,contribution:0})}><Plus size={16}/> New goal</button>}/>
    {p.id==='suresh'&&<div className="card card-head"><div><h2>Education contribution scenario</h2><p>Illustrative insurance renewal: {money(9000)} due 29 December.</p></div><label className="check"><input type="checkbox" checked={skipped} onChange={e=>update({caseInputs:{...plan.caseInputs,skipContribution:Number(e.target.checked)}})}/> Skip this month’s contribution</label></div>}
    <div className="metrics two">{goals.map(g=>{
      const remaining=Math.max(0,g.target-g.saved), percent=Math.min(100,g.saved/g.target*100)
      const periods=Math.max(1,g.months-(g.id==='education'&&skipped?1:0))
      const allocation=plan.allocation===g.id?applied:0
      const contribution=g.contribution+allocation
      return <section className="card goal-card" key={g.id}><div className="card-head"><div className="inline"><span className="icon-box green"><Target size={17}/></span><h2>{g.name}</h2></div><button className="outline" onClick={()=>setDraft(g)}>Edit goal</button></div><div className="goal-display">{money(g.saved)} <small>of {money(g.target)}</small></div><Progress aria-label={g.name+' progress'} value={percent}/><dl className="loan-data"><dt>Remaining target</dt><dd>{money(remaining)}</dd><dt>Target date</dt><dd>{new Date(2026,11+g.months,7).toLocaleDateString('en-IN',{month:'short',year:'numeric'})}</dd><dt>Required per contribution</dt><dd>{money(remaining/periods)}</dd><dt>Projected completion</dt><dd>{remaining===0?'Reached':contribution>0?Math.ceil(remaining/contribution)+' months':'Set a contribution'}</dd></dl>{applied>0&&<><label className="check"><input type="checkbox" checked={Boolean(allocation)} onChange={e=>update({allocation:e.target.checked?g.id:''})}/> Allocate {money(applied)} monthly subscription savings here</label>{allocation>0&&<p>Planned additions of {money(allocation*6)} over 6 months and {money(allocation*12)} over 12 months reduce the room available for a new loan.</p>}</>}</section>
    })}</div>
    {draft&&<Modal title="Goal details" onClose={()=>setDraft(undefined)}><form onSubmit={e=>{e.preventDefault();update({goals:goals.some(x=>x.id===draft.id)?goals.map(x=>x.id===draft.id?draft:x):[...goals,draft]});setDraft(undefined);notify('Savings goal saved')}}><div className="form-grid"><label className="field">Goal name<input required value={draft.name} onChange={e=>setDraft({...draft,name:e.target.value})}/></label><Numeric label="Target (₹)" value={draft.target} min={1} onChange={target=>setDraft({...draft,target})}/><Numeric label="Already saved (₹)" value={draft.saved} onChange={saved=>setDraft({...draft,saved})}/><Numeric label="Target months from today" value={draft.months} min={1} max={120} onChange={months=>setDraft({...draft,months})}/><Numeric label="Planned monthly contribution (₹)" value={draft.contribution} onChange={contribution=>setDraft({...draft,contribution})}/></div><button className="primary" disabled={!draft.name.trim()}>Save goal</button></form></Modal>}
  </>
}
