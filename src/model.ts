export const money = (amount: number) => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 0,
}).format(amount)
export const lakh = (amount: number) => '₹' + (amount / 100000).toFixed(2) + ' lakh'
export const sum = (amounts: number[]) => amounts.reduce((total, amount) => total + amount, 0)
export const emi = (principal: number, annualRate: number, months: number) => {
  const rate = annualRate / 1200
  return rate ? principal * rate / -Math.expm1(-months * Math.log1p(rate)) : principal / months
}

export function amortise(principal: number, rate: number, months: number) {
  const payment = emi(principal, rate, months)
  let balance = principal
  return Array.from({ length: months }, (_, index) => {
    const interest = balance * rate / 1200
    const advance = Math.min(balance, payment - interest)
    balance -= advance
    return { month: index + 1, principal: advance, interest, balance: Math.max(0, balance) }
  })
}

export const offers = [
  { name: 'Offer A', lender: 'Shorter tenure', principal: 4000000, rate: 8.5, months: 240, fee: 20000 },
  { name: 'Offer B', lender: 'Lower monthly EMI', principal: 4000000, rate: 8.6, months: 300, fee: 30000 },
]

export const subscriptions = [
  { id: 'netflix', name: 'Netflix', short: 'N', price: 649, provider: 'Airtel', tier: 'Premium', method: 'Google Pay autopay', day: 10, eligibleMonths: 12 },
  { id: 'canva', name: 'Canva Pro', short: 'C', price: 499, provider: 'Jio', tier: 'Individual Pro', method: 'Recurring card', day: 14, eligibleMonths: 12 },
  { id: 'gemini', name: 'Gemini', short: 'G', price: 1700, provider: 'Jio', tier: 'AI Pro', method: 'Direct recurring', day: 18, eligibleMonths: 12 },
]
export const devSubscriptions = [
  { ...subscriptions[0], id: 'video', name: 'Streamline Video', short: 'S', price: 399, provider: '', tier: 'Standard', day: 10 },
  { ...subscriptions[1], id: 'music', name: 'Tempo Music', short: 'T', price: 350, provider: '', tier: 'Individual', day: 12 },
  { ...subscriptions[2], id: 'cloud', name: 'Cloud Archive', short: 'C', price: 500, provider: '', tier: 'Plus', day: 18 },
]
export const potential = sum(subscriptions.map(item => item.price))
export const profiles = [
  { id: 'flag', name: 'Aarav Mehta', type: 'Flagship Homebuyer', issue: 'Connect subscription savings to a home-loan decision.', view: 'Overview', salary: 125000, balance: 182500, fixed: 34000, flexible: 16152, debt: 14000, saving: 14000 },
  { id: 'arjun', name: 'Arjun Rao', type: 'Existing EMI & home purchase', issue: 'Compare two tenures and see how the car EMI changes the outcome.', view: 'Loan Comparison', salary: 110000, balance: 85000, fixed: 41000, flexible: 15000, debt: 14000, saving: 10000 },
  { id: 'meera', name: 'Meera Shah', type: 'Rent & EMI overlap', issue: 'Plan around rent and a home EMI before possession.', view: 'My Home', salary: 135000, balance: 115000, fixed: 48000, flexible: 14000, debt: 0, saving: 16000 },
  { id: 'dev', name: 'Dev Patel', type: 'Subscription optimisation', issue: 'Find and remove an unused recurring subscription.', view: 'Subscriptions & Autopay', salary: 78000, balance: 56000, fixed: 28000, flexible: 19000, debt: 0, saving: 8000 },
  { id: 'neha', name: 'Neha Iyer', type: 'Delayed freelance payment', issue: 'See which bills are affected when an invoice arrives late.', view: 'Cash Flow Calendar', salary: 45000, balance: 17000, fixed: 22000, flexible: 0, debt: 0, saving: 0 },
  { id: 'ishaan', name: 'Ishaan Das', type: 'Credit-card repayment', issue: 'Compare full repayment with an illustrative instalment plan.', view: 'Debt Management', salary: 72000, balance: 28000, fixed: 28000, flexible: 16000, debt: 0, saving: 4000 },
  { id: 'ananya', name: 'Ananya Sen', type: 'Bonus allocation', issue: 'Balance emergency savings and a loan prepayment.', view: 'Debt Management', salary: 95000, balance: 110000, fixed: 32000, flexible: 18000, debt: 12000, saving: 7000 },
  { id: 'suresh', name: 'Suresh Nair', type: 'Education savings', issue: 'Keep a school-fee goal on track through an insurance renewal.', view: 'Savings & Goals', salary: 82000, balance: 52000, fixed: 31000, flexible: 15000, debt: 8000, saving: 11000 },
  { id: 'priya', name: 'Priya Menon', type: 'Employment transition', issue: 'Estimate how long accessible savings will cover expenses.', view: 'Cash Flow Calendar', salary: 0, balance: 105000, fixed: 32000, flexible: 0, debt: 0, saving: 0 },
  { id: 'farah', name: 'Farah Khan', type: 'Family support', issue: 'Compare sending family support now with splitting it around payday.', view: 'Cash Flow Calendar', salary: 63000, balance: 5000, fixed: 26000, flexible: 17000, debt: 5000, saving: 3000 },
  { id: 'ravi', name: 'Ravi Kumar', type: 'Refinancing', issue: 'Test how long it takes lower EMIs to recover switching fees.', view: 'Debt Management', salary: 97000, balance: 90000, fixed: 23000, flexible: 12000, debt: 22000, saving: 9000 },
] as const
export type Profile = typeof profiles[number]
export type Subscription = typeof subscriptions[number]
export type Transaction = { id: string; name: string; category: string; value: number; day: number; recurring: boolean }
export type Goal = { id: string; name: string; target: number; saved: number; months: number; contribution: number }
export type CaseInputs = Record<string, number>
export type Plan = {
  verified: string[]; selected: string[]; applied: string[]; analysed: boolean
  delay: number; flexibleDay: number; paid: string[]; renewals: Record<string, number>
  transactions?: Transaction[]; goals?: Goal[]; allocation: string; caseInputs: CaseInputs
}
export const emptyPlan: Plan = {
  verified: [], selected: [], applied: [], analysed: false, delay: 0, flexibleDay: 22,
  paid: [], renewals: {}, allocation: '', caseInputs: {},
}
export const profileSubscriptions = (p: Profile) => p.id === 'flag' ? subscriptions : p.id === 'dev' ? devSubscriptions : []
export const savedAmount = (p: Profile, plan: Plan) => sum(profileSubscriptions(p).filter(x => plan.applied.includes(x.id)).map(x => x.price))
export const goalAllocation = (p: Profile, plan: Plan) => plan.allocation ? savedAmount(p, plan) : 0
export const coreExpenses = (p: Profile, plan: Plan) => p.fixed + p.flexible + p.debt + sum(profileSubscriptions(p).map(x=>x.price)) - savedAmount(p, plan)
export const plannedSavings = (p: Profile, plan: Plan) => {
  const goals = plan.goals ?? baseGoals(p)
  return sum(goals.filter(g => g.id !== 'education' || !plan.caseInputs.skipContribution).map(g => g.contribution)) + goalAllocation(p, plan)
}
export const monthlyRoom = (p: Profile, plan: Plan) => p.salary - coreExpenses(p, plan) - plannedSavings(p, plan)
export const baseGoals = (p: Profile): Goal[] => [
  ...(p.id === 'suresh' ? [{ id: 'education', name: 'School fees', target: 90000, saved: 24000, months: 6, contribution: 11000 }] : []),
  { id: 'home', name: 'Home down payment', target: 1200000, saved: p.id === 'flag' ? 840000 : 240000, months: 18, contribution: p.id === 'suresh' ? 0 : p.saving },
  { id: 'reserve', name: 'Emergency fund', target: 150000, saved: p.id === 'ananya' ? 110000 : 112000, months: 12, contribution: 0 },
]

export type FlowEvent = { id: string; day: number; name: string; amount: number; kind: string }
export const eventDate = (day: number) => new Date(Date.UTC(2026, 11, day)).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' })
export function forecast(p: Profile, plan: Plan, loan = 0) {
  const events: FlowEvent[] = p.id === 'neha' ? [
    { id:'salary', day: 9 + plan.delay, name:'Client invoice', amount: 45000, kind:'Expected income' },
    { id:'rent', day: 11, name:'Rent', amount:-15500, kind:'Scheduled' },
    { id:'bills', day: 15, name:'Essential bills', amount:-6500, kind:'Scheduled' },
  ] : p.id === 'farah' ? [
    { id:'extra-now', day:7, name:'Illustrative extra family support', amount:plan.caseInputs.split?-4000:-8000, kind:'Hypothetical' },
    { id:'salary', day:25+plan.delay, name:'Salary', amount:p.salary, kind:'Expected income' },
    { id:'family', day:26+plan.delay, name:'Regular family support', amount:-12000, kind:'Scheduled' },
    { id:'extra-later', day:26+plan.delay, name:'Illustrative second family transfer', amount:plan.caseInputs.split?-4000:0, kind:'Hypothetical' },
    { id:'renewal', day:27+plan.delay, name:'Insurance premium (illustrative)', amount:-4000, kind:'Scheduled' },
    { id:'bills', day:28+plan.delay, name:'Other essentials', amount:-(p.fixed-16000), kind:'Scheduled' },
  ] : [
    { id:'bills', day: 8, name:'Utilities & rent', amount:-p.fixed, kind:'Scheduled' },
    { id:'car', day: 12, name:'Existing EMI', amount:-p.debt, kind:'Scheduled' },
    { id:'flex', day:plan.flexibleDay, name:'Flexible household spending', amount:-p.flexible, kind:'Estimate' },
    { id:'salary', day:25 + plan.delay, name:'Salary', amount:p.salary, kind:'Expected income' },
    { id:'goal', day:28, name:'Goal contribution', amount:-plannedSavings(p, plan), kind:'Planned' },
  ]
  if (p.id === 'suresh') events.push({ id:'insurance', day:29, name:'Insurance renewal (illustrative)', amount:-9000, kind:'Scheduled' })
  if (loan) events.push({ id:'home-loan', day:16, name:'Proposed home EMI', amount:-loan, kind:'Hypothetical' })
  profileSubscriptions(p).filter(x=>!plan.applied.includes(x.id)).forEach(x=>events.push({id:x.id,day:plan.renewals[x.id] ?? x.day,name:x.name+' renewal',amount:-x.price,kind:'Autopay'}))
  const active = events.filter(e=>e.amount !== 0).sort((a,b)=>a.day-b.day)
  const opening = p.balance + sum(active.filter(e=>plan.paid.includes(e.id)).map(e=>e.amount))
  let balance = opening
  return [{ id:'opening',day:7,name:'Opening balance',amount:0,kind:'Balance',balance },
    ...active.filter(e=>!plan.paid.includes(e.id)).map(e=>({ ...e, balance: balance += e.amount }))]
}

export function beforePayday(p: Profile, plan: Plan) {
  const flow = forecast(p, plan)
  const nextIncome = flow.findIndex(event => event.kind === 'Expected income')
  const preceding = nextIncome < 0 ? flow : flow.slice(0, nextIncome)
  return Math.min(...preceding.map(event => event.balance))
}

export const baseTransactions = (p: Profile): Transaction[] => [
  {id:'salary',name:p.id === 'neha' ? 'Pine Studio invoice' : 'Monthly salary',category:'Income',value:p.salary,day:5,recurring:true},
  {id:'grocery',name:'Nature’s Basket',category:'Groceries',value:-2140,day:6,recurring:false},
  {id:'utility',name:'City Electricity',category:'Utilities',value:-1860,day:5,recurring:true},
  {id:'cafe',name:'Blue Tokai',category:'Dining',value:-650,day:4,recurring:false},
  {id:'transfer',name:'Transfer to savings',category:'Transfer',value:-p.saving,day:4,recurring:true},
  {id:'card',name:'Credit-card settlement',category:'Transfer',value:-8000,day:3,recurring:true},
  ...profileSubscriptions(p).map(x=>({id:x.id,name:x.name,category:'Subscriptions',value:-x.price,day:2,recurring:true})),
].filter(row=>row.value !== 0)
