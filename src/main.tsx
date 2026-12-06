import { useCallback, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowDownUp, ArrowLeft, ArrowRight, ArrowUpRight, Bell, CalendarDays, Check, ChevronDown, CircleHelp,
  Clapperboard, Command, CreditCard, FlaskConical, House, LayoutDashboard, Landmark, Menu, Moon,
  PanelLeftClose, PanelLeftOpen, Play, RotateCcw, Search, Settings2, Sparkles, Sun, Target, Users, Volume2, VolumeX, X
} from 'lucide-react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import '@fontsource-variable/manrope'
import '@fontsource-variable/inter'
import './styles.css'
import { baseGoals, beforePayday, emi, emptyPlan, forecast, lakh, money, monthlyRoom, offers, potential, profiles, savedAmount, type Plan, type Profile } from './model'
import { Overview } from './overview'
import { Subscriptions } from './subscriptions'
import { Loans, Simulator } from './loans'
import { CashFlow, Debt, Home, Insights } from './cases'
import { Goals, Transactions } from './records'
import { Heading, LinkButton, Mark, Modal } from './ui'

const personal=[['Overview',LayoutDashboard],['Transactions',ArrowDownUp],['Subscriptions & Autopay',CreditCard],['Savings & Goals',Target],['Cash Flow Calendar',CalendarDays],['Financial Insights',Sparkles]] as const
const connect=[['My Home',House],['Loan Comparison',Landmark],['What-If Simulator',FlaskConical],['Debt Management',CreditCard]] as const
const scenes=['Overview','Subscriptions & Autopay','My Home','Loan Comparison','What-If Simulator','Demo Profiles']
const sceneTips=['Introduce the monthly plan.','Run analysis, review each benefit and apply the verified scenario.','Show the four moments of purchase.','Compare remaining income and lifetime repayment.','Test a change to loan terms.','Switch to a different customer workflow.']
const storageKey='cassandre-demo-v1'
type Workspace={profile:string;plans:Record<string,Plan>;view:string;dark:boolean;sound:boolean;collapsed:boolean;read:string[]}
const initial:Workspace={profile:'flag',plans:{},view:'Overview',dark:false,sound:false,collapsed:false,read:[]}

function load():Workspace {
  try {
    const stored=localStorage.getItem(storageKey)
    return stored?{...initial,...JSON.parse(stored)}:initial
  } catch {return initial}
}
let audio:AudioContext|undefined
function tone(success=false) {
  try {
    audio??=new AudioContext()
    void audio.resume().catch(()=>undefined)
    const osc=audio.createOscillator(), gain=audio.createGain(), time=audio.currentTime
    osc.type='sine'; osc.frequency.setValueAtTime(success?490:335,time)
    osc.frequency.exponentialRampToValueAtTime(success?660:420,time+.095)
    gain.gain.setValueAtTime(.035,time);gain.gain.exponentialRampToValueAtTime(.0001,time+.16)
    osc.connect(gain).connect(audio.destination);osc.start(time);osc.stop(time+.17)
  } catch { /* Audio is optional in the demo. */ }
}
const initials=(name:string)=>name.split(' ').map(x=>x[0]).slice(0,2).join('')

function Assistant({p,plan,go,onClose}:{p:Profile;plan:Plan;go:(view:string)=>void;onClose:()=>void}) {
  const [query,setQuery]=useState('')
  const [asked,setAsked]=useState('')
  const q=asked.toLowerCase()
  const a=offers[0],b=offers[1]
  const aEmi=emi(a.principal,a.rate,a.months)
  const applied=savedAmount(p,plan)
  const room=monthlyRoom(p,plan)+(plan.caseInputs.carEnded?p.debt:0)
  const target=plan.caseInputs.loanTarget??10000
  const low=Math.min(...forecast(p,plan).map(e=>e.balance))
  const payday=beforePayday(p,plan)
  const goal=(plan.goals??baseGoals(p))[0]
  const model=/netflix|canva|gemini|autopay|subscription|wast|twice|overlap/.test(q)?
    {screen:'Subscriptions & Autopay',title:'Review recurring payments',text:p.id==='flag'?applied?'Your shared plan reflects '+money(applied)+' of monthly simulated savings. Remaining room is '+money(room)+'.':'Three standalone payments potentially overlap with fictional telecom benefits. Verify tier, eligibility and duration before planning for '+money(potential)+' per month in savings.':p.id==='dev'?'Removing the unused subscription in the plan could save '+money(399)+' per month or '+money(399*12)+' over a year.':'No overlapping benefits are recorded for this profile.'}:
    /loan|tenure|offer|afford|shorter|car emi/.test(q)?{screen:'Loan Comparison',title:'Test the monthly buffer',text:'Offer A’s estimated EMI of '+money(aEmi)+' leaves '+money(room-aEmi)+' per month in this plan. That is '+money(Math.abs(room-aEmi-target))+(room-aEmi>=target?' above':' below')+' the '+money(target)+' target. '+(p.debt?'When the existing EMI ends the plan releases '+money(p.debt)+' each month. ':'')+(p.id==='flag'?'Offer B costs an estimated '+lakh(emi(b.principal,b.rate,b.months)*b.months+b.fee-aEmi*a.months-a.fee)+' more over its term. ': '')+'This assumes constant quoted rates and the current plan.'}:
    /educat|school|goal|save|emergency/.test(q)&&p.id!=='priya'?{screen:'Savings & Goals',title:goal.name,text:money(Math.max(0,goal.target-goal.saved))+' remains. Spread over '+Math.max(1,goal.months-(plan.caseInputs.skipContribution?1:0))+' contributions, that is '+money(Math.max(0,goal.target-goal.saved)/Math.max(1,goal.months-(plan.caseInputs.skipContribution?1:0)))+' per contribution under the current assumptions.'}:
    /refinanc|switch/.test(q)?{screen:'Debt Management',title:'Compare fees and remaining payments',text:p.id==='ravi'?(()=>{const delta=(plan.caseInputs.oldEmi??22000)-(plan.caseInputs.newEmi??19000);return delta>0?'At '+money(delta)+' in monthly savings, the switching fee takes '+Math.ceil((plan.caseInputs.switchFee??24000)/delta)+' months to recover. Compare remaining repayment before deciding.':'The proposed payment produces no monthly savings.'})():'Compare switching fees with expected payment savings and remaining tenure.'}:
    {screen:'Cash Flow Calendar',title:'Check the timing of your cash flow',text:p.id==='priya'?'Accessible savings of '+money(p.balance)+' cover approximately '+(p.balance/p.fixed).toFixed(2)+' months of essential expenses before reserves and one-off costs.':'Cash before the next expected income is projected at '+money(payday)+'. The lowest balance across the full forecast is '+money(low)+'. '+(low<0?'The plan shows a shortfall of '+money(-low)+'. ':'')+'Monthly financial room is '+money(room)+'. Inspect dated obligations before making an extra commitment.'}
  const prompts=p.id==='flag'?['Am I paying twice for Netflix?','Can I afford the shorter loan?','Why does Offer B cost more?']:p.id==='ravi'?['Should I refinance?','How much room is in my plan?']:p.id==='suresh'?['Can I reach my education goal?','What’s coming up?']:p.id==='priya'?['How long will my emergency fund last?','What happens if income is delayed?']:['What happens if my income is delayed?',p.id==='dev'?'How much can I save on subscriptions?':'Can I afford a home loan?']
  return <Modal title="Ask Cassandré" onClose={onClose}><div className="assistant-intro"><span className="orb"><Mark size={34}/></span><div><span className="kicker">SIMULATED FINANCIAL ASSISTANT</span><h3>Explore {p.name.split(' ')[0]}’s plan</h3></div></div><div className="button-row prompts">{prompts.map(x=><button key={x} className="outline" onClick={()=>setAsked(x)}>{x}</button>)}</div><form className="assistant-form" onSubmit={event=>{event.preventDefault();if(query.trim())setAsked(query.trim())}}><input aria-label="Ask a question" placeholder="Ask about this financial plan" value={query} onChange={e=>setQuery(e.target.value)}/><button className="primary" aria-label="Send question"><ArrowRight size={17}/></button></form>
    {asked&&<motion.div key={asked} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} className="assistant-answer" aria-live="polite"><small>{asked}</small><h3>{model.title}</h3><p>{model.text}</p><LinkButton onClick={()=>{onClose();go(model.screen)}}>Open {model.screen.toLowerCase()}</LinkButton></motion.div>}</Modal>
}

function App() {
  const [state,setState]=useState(load)
  const [dialog,setDialog]=useState('')
  const [toast,setToast]=useState('')
  const [search,setSearch]=useState('')
  const [mobile,setMobile]=useState(false)
  const [scene,setScene]=useState(-1)
  const [intro,setIntro]=useState(false)
  const [replay,setReplay]=useState(0)
  const [resetKey,setResetKey]=useState(0)
  const p=profiles.find(x=>x.id===state.profile)??profiles[0]
  const plan=state.plans[p.id]??emptyPlan
  const view=state.view
  const change=(patch:Partial<Workspace>)=>setState(s=>({...s,...patch}))
  const update=(patch:Partial<Plan>)=>setState(s=>({...s,plans:{...s.plans,[p.id]:{...(s.plans[p.id]??emptyPlan),...patch}}}))
  useEffect(()=>{try {localStorage.setItem(storageKey,JSON.stringify(state))} catch { /* In-memory workspace still works. */ }},[state])
  useEffect(()=>{document.documentElement.dataset.theme=state.dark?'dark':'light'},[state.dark])
  useEffect(()=>{if(toast){const timer=window.setTimeout(()=>setToast(''),3100);return ()=>window.clearTimeout(timer)}},[toast])
  useEffect(()=>{if(intro){const timer=window.setTimeout(()=>setIntro(false),1850);return ()=>window.clearTimeout(timer)}},[intro])
  useEffect(()=>{
    const listener=(e:KeyboardEvent)=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();setDialog(prev=>prev==='search'?'':'search');setSearch('')}}
    document.addEventListener('keydown',listener)
    return ()=>document.removeEventListener('keydown',listener)
  },[])
  const go=useCallback((name:string)=>{setState(s=>({...s,view:name}));setMobile(false);window.scrollTo(0,0);if(state.sound)tone()},[state.sound])
  const notify=(message:string)=>{setToast(message);if(state.sound)tone(true)}
  const choose=(profile:Profile)=>{change({profile:profile.id,view:profile.view});setDialog('');setMobile(false);window.scrollTo(0,0)}
  const soundToggle=()=>{if(!state.sound)tone();change({sound:!state.sound})}
  const present=()=>{setState(s=>({...s,view:'Overview',profile:'flag',plans:{...s.plans,flag:emptyPlan}}));setResetKey(x=>x+1);setReplay(0);setScene(0);setIntro(true);setDialog('');window.scrollTo(0,0)}
  const navigateScene=(n:number)=>{setScene(n);go(scenes[n])}
  const props={p,plan,update,go,notify}
  const notices=[
    ...(p.id==='flag'?[{id:'renew',title:'Netflix renewal is approaching',caption:'10 December · recurring Google Pay payment',view:'Subscriptions & Autopay'},{id:'sub',title:plan.applied.length?'Plan savings are reflected in Connect':'Review possible subscription overlaps',caption:'Fictional entitlement details are available',view:plan.applied.length?'Loan Comparison':'Subscriptions & Autopay'}]:[]),
    {id:'cash',title:Math.min(...forecast(p,plan).map(x=>x.balance))<0?'Projected cash shortfall':'Your cash-flow forecast is ready',caption:'Review dated commitments and expected payments',view:'Cash Flow Calendar'},
    ...(p.debt?[{id:'emi',title:'An existing EMI is on your plan',caption:money(p.debt)+' monthly commitment',view:'Debt Management'}]:[])
  ]
  const unread=notices.filter(x=>!state.read.includes(p.id+x.id))
  const screens:Record<string,React.ReactNode>={
    'Overview':<Overview {...props}/>,Transactions:<Transactions {...props}/>,
    'Subscriptions & Autopay':<Subscriptions {...props} replay={replay}/>,
    'Savings & Goals':<Goals {...props}/>, 'Cash Flow Calendar':<CashFlow {...props}/>,
    'Financial Insights':<Insights {...props}/>, 'My Home':<Home {...props}/>,
    'Loan Comparison':<Loans {...props}/>, 'What-If Simulator':<Simulator {...props}/>, 'Debt Management':<Debt {...props}/>,
    'Demo Profiles':<><Heading label="TEAM ATHENA" title="Demo profiles" description="Choose a fictional customer and explore their financial decision." action={<button className="outline" onClick={()=>setDialog('settings')}><Settings2 size={16}/> Demo settings</button>}/><div className="profile-grid">{profiles.map(item=><article className="card profile-card" key={item.id}><div className="card-head"><div className="inline"><span className="avatar">{initials(item.name)}</span><div><h2>{item.name}</h2><small>{item.type}</small></div></div>{p.id===item.id&&<span className="pill positive">Active</span>}</div><p>{item.issue}</p><div className="profile-facts"><span>Income <strong>{money(item.salary)}</strong></span><span>Accessible cash <strong>{money(item.balance)}</strong></span></div><LinkButton onClick={()=>choose(item)}>Open demo</LinkButton>{item.id==='dev'&&<LinkButton onClick={()=>{change({profile:'flag',view:'Subscriptions & Autopay'});window.scrollTo(0,0)}}>Open advanced subscription demo</LinkButton>}</article>)}</div></>,
  }
  return <MotionConfig reducedMotion="user"><div className={'shell '+(state.collapsed?'collapsed ':'')+(mobile?'mobile-open':'')}>
    <aside className="sidebar"><div className="brand"><button className="brand-home" aria-label="Cassandré overview" onClick={()=>go('Overview')}><Mark size={31}/><span>Cassandré<small>FINANCIAL WORKSPACE</small></span></button><button className="rail-toggle" aria-label={state.collapsed?'Expand sidebar':'Collapse sidebar'} onClick={()=>{if(window.innerWidth<=730)setMobile(false);else change({collapsed:!state.collapsed})}}>{state.collapsed?<PanelLeftOpen size={17}/>:<PanelLeftClose size={17}/>}</button></div>
      <div className="sidebar-main"><div className="workspace-label">WORKSPACE</div>
        {[['Personal',personal],['Connect',connect]] .map(([group,items])=><nav key={String(group)} aria-label={String(group)}><div className="nav-title">{String(group)}</div>{(items as typeof personal | typeof connect).map(([label,Icon])=><button title={label} aria-current={view===label?'page':undefined} className={'nav-item '+(view===label?'active':'')} key={label} onClick={()=>go(label)}>{view===label&&<motion.i layoutId="nav-highlight"/>}<Icon size={17}/><span>{label}</span></button>)}</nav>)}
        <nav aria-label="Demo"><div className="nav-title">Demo tools</div><button title="Demo profiles" className={'nav-item '+(view==='Demo Profiles'?'active':'')} onClick={()=>go('Demo Profiles')}><Users size={17}/><span>Demo profiles</span></button><button title="Presentation mode" className="nav-item" onClick={()=>setDialog('present')}><Clapperboard size={17}/><span>Presentation mode</span></button></nav>
      </div>
      <div className="sidebar-footer"><button className="nav-item" title="Settings" onClick={()=>setDialog('settings')}><Settings2 size={17}/><span>Settings</span></button><div className="team"><span className="team-icon">A</span><div><b>Team Athena</b><small>Imagine Cup 2027</small></div></div></div>
    </aside>
    {mobile&&<button className="mobile-backdrop" aria-label="Close navigation" onClick={()=>setMobile(false)}/>}
    <div className="main-shell"><header className="topbar"><div className="breadcrumbs"><button className="icon-button mobile-menu" onClick={()=>setMobile(!mobile)} aria-label="Open navigation"><Menu size={20}/></button><span>{connect.some(([name])=>name===view)?'Connect':view==='Demo Profiles'?'Demo':'Personal'}</span><span className="slash">/</span><b>{view}</b></div>
      <div className="top-actions"><button className="search-trigger" onClick={()=>{setSearch('');setDialog('search')}} aria-label="Search workspace"><Search size={16}/><span>Search</span><kbd><Command size={11}/> K</kbd></button><button className="icon-button" aria-label={state.dark?'Use light theme':'Use dark theme'} onClick={()=>change({dark:!state.dark})}>{state.dark?<Sun size={18}/>:<Moon size={18}/>}</button><button className="icon-button sound-top" aria-label={state.sound?'Mute sound':'Enable sound'} onClick={soundToggle}>{state.sound?<Volume2 size={18}/>:<VolumeX size={18}/>}</button><button className="icon-button notification-button" aria-label="Notifications" onClick={()=>setDialog('notices')}><Bell size={18}/>{unread.length>0&&<i/>}</button><span className="toolbar-divider"/><button className="profile-trigger" onClick={()=>setDialog('profile')} aria-label="Switch demo customer"><span className="avatar">{initials(p.name)}</span><div><b>{p.name}</b><small>Demo customer</small></div><ChevronDown size={14}/></button></div>
    </header>
    {scene>=0&&<div className="presentation-bar"><div><strong>Presentation · {scene+1}/{scenes.length}</strong><small>{sceneTips[scene]}</small></div><div className="button-row"><button className="icon-button" aria-label="Previous scene" disabled={!scene} onClick={()=>navigateScene(scene-1)}><ArrowLeft size={17}/></button><button className="outline" onClick={()=>{if(scene===1){if(view!=='Subscriptions & Autopay')go('Subscriptions & Autopay');setTimeout(()=>setReplay(r=>r+1),view==='Subscriptions & Autopay'?0:100)}else setIntro(true)}}><RotateCcw size={15}/> Replay</button><button className="outline" disabled={scene===scenes.length-1} onClick={()=>navigateScene(scene+1)}>Next <ArrowRight size={15}/></button><button className="icon-button" aria-label="Exit presentation" onClick={()=>setScene(-1)}><X size={17}/></button></div></div>}
    <main className="content" id="main-content"><div className="context-row"><span><i/> SIMULATED WORKSPACE</span><button onClick={()=>go('Demo Profiles')}>{p.type} <ArrowUpRight size={13}/></button></div>
    <motion.div key={p.id+view+resetKey} className="screen" initial={{opacity:.4,y:5}} animate={{opacity:1,y:0}} transition={{duration:.2}}>{screens[view]??screens.Overview}</motion.div>
    <footer className="main-footer"><span>Cassandré · Team Athena</span><span>Fictional data for demonstration</span></footer></main></div>
    <button className="ask-button" onClick={()=>{if(state.sound)tone();setDialog('ask')}}><Sparkles size={16}/><span>Ask Cassandré</span></button>
    <AnimatePresence>{toast&&<motion.div role="status" className="toast" initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0}}><Check size={17}/>{toast}</motion.div>}</AnimatePresence>
    {dialog==='ask'&&<Assistant p={p} plan={plan} go={go} onClose={()=>setDialog('')}/>}
    {dialog==='profile'&&<Modal title="Switch demo customer" onClose={()=>setDialog('')}><div className="profile-picker">{profiles.map(item=><button className="list-row event-row" key={item.id} onClick={()=>choose(item)}><span className="avatar">{initials(item.name)}</span><div><strong>{item.name}</strong><small>{item.type}</small></div>{p.id===item.id?<Check size={17}/>:<ArrowRight size={15}/>}</button>)}</div></Modal>}
    {dialog==='search'&&<Modal title="Search workspace" onClose={()=>setDialog('')}><label className="search-input wide"><Search size={16}/><input autoFocus aria-label="Search screens and customers" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search screens and customers"/></label><div className="profile-picker">{[...personal,...connect,['Demo Profiles',Users] as const].filter(([item])=>item.toLowerCase().includes(search.toLowerCase())).map(([item,Icon])=><button className="list-row event-row" key={item} onClick={()=>{go(item);setDialog('')}}><Icon size={17}/><div>{item}</div><ArrowRight size={15}/></button>)}{search&&profiles.filter(item=>item.name.toLowerCase().includes(search.toLowerCase())).map(item=><button className="list-row event-row" key={item.id} onClick={()=>choose(item)}><Users size={17}/><div>{item.name}</div><ArrowRight size={15}/></button>)}</div></Modal>}
    {dialog==='notices'&&<Modal title="Notifications" onClose={()=>setDialog('')}><div className="card-head"><p>{unread.length} unread</p><button className="text-button" onClick={()=>change({read:[...new Set([...state.read,...notices.map(x=>p.id+x.id)])]})}>Mark all read</button></div>{notices.map(x=><button className="list-row event-row" key={x.id} onClick={()=>{change({read:[...new Set([...state.read,p.id+x.id])]});setDialog('');go(x.view)}}><span className={'icon-box '+(unread.includes(x)?'red':'')}><Bell size={15}/></span><div><strong>{x.title}</strong><small>{x.caption}</small></div><ArrowRight size={15}/></button>)}</Modal>}
    {dialog==='settings'&&<Modal title="Demo settings" onClose={()=>setDialog('')}><div className="list-row"><Sun size={17}/><div><strong>Appearance</strong><small>Change the workspace theme</small></div><button className="outline" onClick={()=>change({dark:!state.dark})}>{state.dark?'Use light':'Use dark'}</button></div><div className="list-row"><Volume2 size={17}/><div><strong>Interface sounds</strong><small>Optional tones for key actions</small></div><button className="outline" onClick={soundToggle}>{state.sound?'Mute':'Enable'}</button></div><div className="list-row"><CircleHelp size={17}/><div><strong>Scenario assumptions</strong><small>7 December 2026 · INR · monthly figures</small></div></div><p>Income, loans, accounts, autopay, benefits and assistant responses use local fictional data.</p><div className="button-row"><button className="outline" onClick={()=>setDialog('reset-profile')}>Reset this customer</button><button className="outline" onClick={()=>setDialog('reset-all')}>Reset entire demo</button></div></Modal>}
    {(dialog==='reset-profile'||dialog==='reset-all')&&<Modal title={dialog==='reset-all'?'Reset entire demo?':'Reset '+p.name+'?'} onClose={()=>setDialog('')}><p>{dialog==='reset-all'?'Restore all customer plans and workspace settings to their defaults.':'Restore this customer’s original scenario inputs and plan.'}</p><div className="button-row"><button className="outline" onClick={()=>setDialog('settings')}>Keep changes</button><button className="primary" onClick={()=>{if(dialog==='reset-all'){setState(initial);setScene(-1)}else update(emptyPlanWithRecords());setResetKey(k=>k+1);setDialog('');notify('Demo state restored')}}>Reset demo</button></div></Modal>}
    {dialog==='present'&&<Modal title="Presentation mode" onClose={()=>setDialog('')}><p>Start from Aarav’s original flagship plan. Use the scene controls to move through the same live workspace.</p><label className="check"><input type="checkbox" checked={state.sound} onChange={soundToggle}/> Play interface sounds</label><button className="primary" onClick={present}><Play size={16}/> Start presentation</button></Modal>}
    <AnimatePresence>{intro&&<motion.div role="dialog" aria-label="Cassandré introduction" className="intro" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}><motion.div initial={{opacity:0,scale:.8}} animate={{opacity:1,scale:1}} transition={{type:'spring',duration:.6}}><Mark size={90}/><h1>Cassandré</h1><p>Your financial life, simplified.</p></motion.div><button className="outline" autoFocus onClick={()=>setIntro(false)}>Skip intro</button></motion.div>}</AnimatePresence>
  </div></MotionConfig>
}

function emptyPlanWithRecords():Plan {return {...emptyPlan,transactions:undefined,goals:undefined}}
createRoot(document.getElementById('root')!).render(<App/>)
