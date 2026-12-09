import { useMemo, useState } from 'react'
import {
  Activity, AlertTriangle, ArrowDownRight, ArrowUpRight, Bell, Check,
  ChevronDown, Clock3, CloudRain, Crosshair, Droplets, Gauge, Layers3,
  MapPin, Menu, Moon, Radio, RefreshCw, ShieldCheck, Siren, Sun,
  Waves, Wind, X, Zap
} from 'lucide-react'

type Risk = 'Low' | 'Elevated' | 'High' | 'Critical'
type Scenario = 'normal' | 'rain' | 'surge'
type Sensor = {
  id: string; name: string; area: string; x: number; y: number;
  level: number; rate: number; risk: Risk; battery: number; signal: string;
  updated: string; history: number[]
}

const baseSensors: Sensor[] = [
  { id:'FW-001', name:'Nairobi River · Museum Hill', area:'Westlands', x:49, y:18, level:31, rate:0.4, risk:'Low', battery:96, signal:'Strong', updated:'14 sec ago', history:[25,26,25,27,26,28,29,31] },
  { id:'FW-002', name:'Nairobi River · Gikomba', area:'Kamukunji', x:58, y:39, level:68, rate:2.8, risk:'High', battery:88, signal:'Strong', updated:'8 sec ago', history:[37,39,42,48,53,59,64,68] },
  { id:'FW-003', name:'Mathare River · Mlango', area:'Mathare', x:67, y:24, level:54, rate:1.7, risk:'Elevated', battery:91, signal:'Good', updated:'21 sec ago', history:[32,34,37,40,44,47,51,54] },
  { id:'FW-004', name:'Ngong River · Mukuru', area:'Embakasi South', x:63, y:70, level:82, rate:4.6, risk:'Critical', battery:73, signal:'Good', updated:'5 sec ago', history:[43,45,48,54,62,69,77,82] },
  { id:'FW-005', name:'Nairobi River · Kibera', area:'Kibra', x:34, y:65, level:47, rate:1.1, risk:'Elevated', battery:84, signal:'Fair', updated:'34 sec ago', history:[29,30,32,35,38,41,44,47] },
  { id:'FW-006', name:'Kawangware drainage', area:'Dagoretti North', x:22, y:47, level:22, rate:0.2, risk:'Low', battery:98, signal:'Strong', updated:'18 sec ago', history:[20,19,21,20,21,21,22,22] },
  { id:'FW-007', name:'Ruai channel · Eastern', area:'Njiru', x:83, y:52, level:39, rate:0.8, risk:'Low', battery:89, signal:'Good', updated:'42 sec ago', history:[25,27,28,30,32,34,37,39] },
]

const riskOrder: Risk[] = ['Low','Elevated','High','Critical']
const riskClass = (risk: Risk) => risk.toLowerCase()
const riskFor = (n: number): Risk => n >= 80 ? 'Critical' : n >= 65 ? 'High' : n >= 42 ? 'Elevated' : 'Low'

function buildSensors(scenario: Scenario, tick: number): Sensor[] {
  return baseSensors.map((s, i) => {
    const ramp = scenario === 'normal' ? [0,0,0,0,0,0,0][i] : scenario === 'rain' ? [9,17,13,20,12,7,10][i] : [4,24,16,26,8,2,12][i]
    const wave = scenario === 'normal' ? Math.sin(tick / 2 + i) * 1.5 : Math.sin(tick / 2 + i) * 3
    const level = Math.max(8, Math.min(98, Math.round(s.level + ramp + wave)))
    const rate = Number(Math.max(0.1, s.rate + (scenario === 'normal' ? 0 : scenario === 'rain' ? [0.5,1.2,0.9,1.4,0.7,0.3,0.6][i] : [0.2,2.4,1.5,3.1,0.5,0.1,1.2][i]) + Math.sin(tick + i) * .18).toFixed(1))
    const history = [...s.history.slice(1), level]
    return { ...s, level, rate, risk:riskFor(level), history, updated: tick % 2 === 0 ? 'just now' : s.updated }
  })
}

function Sparkline({ values, danger=false }: {values:number[]; danger?:boolean}) {
  const max = Math.max(...values, 1), min = Math.min(...values)
  const points = values.map((v,i) => `${(i/(values.length-1))*100},${30-((v-min)/(max-min || 1))*24}`).join(' ')
  return <svg className="sparkline" viewBox="0 0 100 34" preserveAspectRatio="none" aria-label="Recent water level trend"><polyline points={points} fill="none" stroke={danger?'#f18a5c':'#56c7b5'} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
}

function MapPanel({ sensors, selected, onSelect }: {sensors:Sensor[]; selected:string; onSelect:(id:string)=>void}) {
  return <div className="map-wrap">
    <div className="map-grid" />
    <svg className="city-map" viewBox="0 0 700 460" role="img" aria-label="Illustrative Nairobi monitoring map">
      <defs>
        <pattern id="blocks" width="44" height="36" patternUnits="userSpaceOnUse"><path d="M4 5h26v19H4z M34 28h7" fill="none" stroke="currentColor" strokeOpacity=".13" strokeWidth="1.2"/></pattern>
        <linearGradient id="river" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#4ca9ba" stopOpacity=".75"/><stop offset="1" stopColor="#4ca9ba" stopOpacity=".25"/></linearGradient>
      </defs>
      <path d="M-20 0H720V480H-20Z" fill="url(#blocks)" />
      <path d="M-30 90 C90 120 100 45 190 90 S310 180 390 130 S530 100 730 165" className="road" />
      <path d="M40 0 C100 90 170 150 210 220 S310 320 390 480" className="road secondary" />
      <path d="M-10 350 C100 300 180 320 270 280 S460 230 710 300" className="road secondary" />
      <path d="M250 -20 C220 70 270 100 300 160 S350 240 320 300 S360 390 430 490" fill="none" stroke="url(#river)" strokeWidth="14" strokeLinecap="round" opacity=".8"/>
      <path d="M250 -20 C220 70 270 100 300 160 S350 240 320 300 S360 390 430 490" fill="none" stroke="#9ce3e5" strokeWidth="1.5" strokeDasharray="4 8" opacity=".9"/>
      <path d="M470 -10 C450 70 500 110 470 180 S500 280 570 470" fill="none" stroke="#4ca9ba" strokeWidth="8" opacity=".48"/>
      <g className="map-labels">
        <text x="68" y="82">WESTLANDS</text><text x="355" y="90">PARKLANDS</text>
        <text x="395" y="198">CBD</text><text x="475" y="250">MATHARE</text>
        <text x="390" y="360">MUKURU</text><text x="150" y="315">KIBRA</text>
        <text x="560" y="360">EMBAKASI</text><text x="78" y="220">KAWANGWARE</text>
      </g>
      {sensors.map(s => {
        const color = s.risk === 'Critical' ? '#f18a5c' : s.risk === 'High' ? '#e8b75e' : s.risk === 'Elevated' ? '#7e9edb' : '#56c7b5'
        return <g key={s.id} transform={`translate(${s.x*7},${s.y*4.6})`} onClick={()=>onSelect(s.id)} className="map-marker" role="button" aria-label={`${s.area}, ${s.risk} risk`}>
          {s.risk !== 'Low' && <circle r="16" fill={color} opacity=".13"><animate attributeName="r" values="12;21;12" dur="3s" repeatCount="indefinite"/></circle>}
          <circle r={selected===s.id?10:7} fill={color} stroke="#0b1720" strokeWidth="3"/>
          {selected===s.id && <circle r="15" fill="none" stroke={color} strokeWidth="1.5"/>}
        </g>
      })}
    </svg>
    <div className="map-legend"><span><i className="dot low"/>Low</span><span><i className="dot elevated"/>Elevated</span><span><i className="dot high"/>High</span><span><i className="dot critical"/>Critical</span></div>
    <div className="map-credit">SCHEMATIC CITY VIEW · NOT A SURVEY MAP</div>
  </div>
}

function App() {
  const [scenario,setScenario] = useState<Scenario>('normal')
  const [tick,setTick] = useState(0)
  const [selected,setSelected] = useState('FW-004')
  const [activeTab,setActiveTab] = useState('Overview')
  const [showAlerts,setShowAlerts] = useState(true)
  const [dark,setDark] = useState(true)
  const [mobileNav,setMobileNav] = useState(false)
  const sensors = useMemo(()=>buildSensors(scenario,tick),[scenario,tick])
  const selectedSensor = sensors.find(s=>s.id===selected) ?? sensors[0]
  const counts = useMemo(()=>riskOrder.reduce((acc,r)=>({...acc,[r]:sensors.filter(s=>s.risk===r).length}),{} as Record<Risk,number>),[sensors])
  const critical = sensors.filter(s=>s.risk==='Critical' || s.risk==='High').length
  const alerts = sensors.filter(s=>s.risk==='Critical' || s.risk==='High' || (scenario!=='normal' && s.risk==='Elevated'))
  const runScenario = (next:Scenario) => { setScenario(next); setTick(v=>v+1) }

  return <div className={`app-shell ${dark?'theme-dark':'theme-light'}`}>
    <aside className={`sidebar ${mobileNav?'mobile-open':''}`}>
      <div className="brand"><div className="brand-mark"><Waves size={22}/></div><div><strong>floodwatch<span>.</span></strong><small>URBAN RESILIENCE SYSTEM</small></div><button className="mobile-close" onClick={()=>setMobileNav(false)}><X size={18}/></button></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav className="nav-list">
        {[
          {name:'Overview',icon:Layers3},{name:'Live monitoring',icon:Activity,badge:'07'},
          {name:'Alert centre',icon:Bell,badge:String(alerts.length)},{name:'Sensor network',icon:Radio},
          {name:'Response zones',icon:Crosshair}
        ].map(item=><button key={item.name} className={`nav-item ${activeTab===item.name?'active':''}`} onClick={()=>{setActiveTab(item.name);setMobileNav(false)}}><item.icon size={17}/><span>{item.name}</span>{item.badge&&<em>{item.badge}</em>}</button>)}
      </nav>
      <div className="sidebar-spacer"/>
      <div className="system-card"><div className="system-top"><span className="pulse-dot"/> SYSTEM NOMINAL</div><p>All monitoring services operational.</p><div className="system-meta"><span>API latency</span><b>84 ms</b></div><div className="system-meta"><span>Last sync</span><b>Live simulation</b></div></div>
      <div className="profile"><div className="avatar">NC</div><div><b>Nairobi Control</b><small>Operations team</small></div><ChevronDown size={15}/></div>
    </aside>

    <main className="main-area">
      <header className="topbar"><div className="top-left"><button className="menu-button" onClick={()=>setMobileNav(true)}><Menu size={20}/></button><div className="crumb">Operations <span>/</span> <b>{activeTab}</b></div></div><div className="top-actions"><div className="demo-pill"><span/> SIMULATION MODE</div><button className="icon-button" title="Toggle theme" onClick={()=>setDark(v=>!v)}>{dark?<Sun size={17}/>:<Moon size={17}/>}</button><button className="icon-button notification-button" title="Notifications" onClick={()=>setShowAlerts(v=>!v)}><Bell size={17}/><i/></button><div className="top-date"><Clock3 size={14}/> <span>DEMO ENVIRONMENT</span></div></div></header>

      <div className="page-content">
        <section className="page-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> NAIROBI CITY COUNTY · KENYA</div><h1>{activeTab==='Overview'?'Flood intelligence,':'Operational view,'} <span>in real time.</span></h1><p>Monitor river levels, detect rising water and coordinate early response across the city.</p></div><div className="heading-actions"><button className="outline-button" onClick={()=>{setTick(v=>v+1)}}><RefreshCw size={15}/> Refresh readings</button><button className="primary-button" onClick={()=>setShowAlerts(true)}><Siren size={15}/> View active alerts</button></div></section>

        <section className="scenario-bar"><div className="scenario-intro"><div className="scenario-icon"><Zap size={17}/></div><div><b>Scenario simulator</b><small>Change conditions to see the network respond</small></div></div><div className="scenario-controls"><button className={scenario==='normal'?'chosen':''} onClick={()=>runScenario('normal')}><span className="scenario-dot normal"/> Normal conditions</button><button className={scenario==='rain'?'chosen':''} onClick={()=>runScenario('rain')}><span className="scenario-dot rain"/> Heavy rainfall</button><button className={scenario==='surge'?'chosen':''} onClick={()=>runScenario('surge')}><span className="scenario-dot surge"/> River surge</button></div><div className="scenario-state"><span className="pulse-dot"/>{scenario==='normal'?'BASELINE':scenario==='rain'?'RAINFALL EVENT':'UPSTREAM SURGE'}</div></section>

        <section className="metrics-grid">
          <div className="metric-card"><div className="metric-head"><span>NETWORK STATUS</span><Radio size={16}/></div><div className="metric-value">07<span className="metric-unit">/ 07</span></div><div className="metric-foot"><span className="good-text"><Check size={13}/> All sensors online</span><span>100% uptime</span></div><div className="metric-line"><i style={{width:'100%'}}/></div></div>
          <div className="metric-card"><div className="metric-head"><span>HIGH / CRITICAL ZONES</span><AlertTriangle size={16}/></div><div className="metric-value">{String(critical).padStart(2,'0')}<span className="metric-unit"> zones</span></div><div className="metric-foot"><span className={critical?'warning-text':'good-text'}>{critical?'Requires attention':'No immediate risk'}</span><span>of 7 monitored</span></div><div className="metric-line warning"><i style={{width:`${critical/7*100}%`}}/></div></div>
          <div className="metric-card"><div className="metric-head"><span>PEAK WATER LEVEL</span><Waves size={16}/></div><div className="metric-value">{Math.max(...sensors.map(s=>s.level))}<span className="metric-unit"> cm</span></div><div className="metric-foot"><span>Across monitored points</span><span className="trend-up"><ArrowUpRight size={13}/> {scenario==='normal'?'Stable':'Rising'}</span></div><Sparkline values={sensors.find(s=>s.id==='FW-004')!.history} danger/></div>
          <div className="metric-card"><div className="metric-head"><span>ACTIVE WARNINGS</span><Bell size={16}/></div><div className="metric-value">{String(alerts.length).padStart(2,'0')}<span className="metric-unit"> alerts</span></div><div className="metric-foot"><span>{scenario==='normal'?'Monitoring baseline':'Scenario-generated alerts'}</span><span className="trend-up"><Activity size={13}/> Live</span></div><div className="metric-mini-bars">{[25,42,34,62,50,80,68,95,75,100,82,92].map((v,i)=><i key={i} style={{height:`${scenario==='normal'?v*.45:v}%`}}/>)}</div></div>
        </section>

        <section className="content-grid">
          <div className="panel map-panel"><div className="panel-heading"><div><div className="panel-kicker">GEOSPATIAL OVERVIEW</div><h2>City monitoring network</h2><p>Sensor distribution across priority response corridors</p></div><button className="subtle-button"><MapPin size={14}/> Nairobi, KE <ChevronDown size={13}/></button></div><MapPanel sensors={sensors} selected={selected} onSelect={setSelected}/><div className="map-bottom"><div><span className="live-indicator"/> <b>7 monitoring points</b><small> · illustrative locations</small></div><span>Updated moments ago</span></div></div>

          <div className="panel sensor-panel"><div className="panel-heading"><div><div className="panel-kicker">NETWORK TELEMETRY</div><h2>Sensor readings</h2><p>Latest water-level measurements</p></div><button className="more-button">•••</button></div><div className="sensor-list">{sensors.slice().sort((a,b)=>b.level-a.level).map(s=><button key={s.id} className={`sensor-row ${selected===s.id?'selected':''}`} onClick={()=>setSelected(s.id)}><span className={`sensor-status ${riskClass(s.risk)}`}/><span className="sensor-info"><b>{s.area}</b><small>{s.name}</small></span><span className="sensor-reading"><b>{s.level}<small> cm</small></b><Sparkline values={s.history} danger={s.risk==='High'||s.risk==='Critical'}/></span><span className={`risk-tag ${riskClass(s.risk)}`}>{s.risk}</span></button>)}</div><button className="view-all" onClick={()=>setActiveTab('Sensor network')}>View sensor network <ArrowUpRight size={14}/></button></div>
        </section>

        <section className="lower-grid">
          <div className="panel detail-panel"><div className="panel-heading"><div><div className="panel-kicker">SELECTED MONITORING POINT</div><h2>{selectedSensor.area} <span className={`risk-tag ${riskClass(selectedSensor.risk)}`}>{selectedSensor.risk} risk</span></h2><p>{selectedSensor.name} · {selectedSensor.id}</p></div><button className="subtle-button"><Crosshair size={14}/> Locate</button></div><div className="detail-stats"><div><small>WATER LEVEL</small><strong>{selectedSensor.level}<em>cm</em></strong><span>Threshold: 65 cm</span></div><div><small>RATE OF RISE</small><strong>{selectedSensor.rate}<em>cm/min</em></strong><span className="trend-up"><ArrowUpRight size={13}/> {selectedSensor.rate>1.5?'Rapid increase':'Gradual change'}</span></div><div><small>DEVICE BATTERY</small><strong>{selectedSensor.battery}<em>%</em></strong><span>{selectedSensor.signal} signal</span></div></div><div className="chart-area"><div className="chart-top"><span>WATER LEVEL · RECENT SAMPLES</span><span>SIMULATED TELEMETRY</span></div><div className="chart"><div className="chart-guides"><i>100</i><i>75</i><i>50</i><i>25</i><i>0</i></div><svg viewBox="0 0 600 150" preserveAspectRatio="none"><defs><linearGradient id="areaFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#56c7b5" stopOpacity=".22"/><stop offset="100%" stopColor="#56c7b5" stopOpacity="0"/></linearGradient></defs><path d={`M ${selectedSensor.history.map((v,i)=>`${i*85.7},${145-v*1.35}`).join(' L ')} L 600 150 L 0 150 Z`} fill="url(#areaFill)"/><polyline points={selectedSensor.history.map((v,i)=>`${i*85.7},${145-v*1.35}`).join(' ')} fill="none" stroke="#56c7b5" strokeWidth="2.5" vectorEffect="non-scaling-stroke"/>{selectedSensor.history.map((v,i)=><circle key={i} cx={i*85.7} cy={145-v*1.35} r="3" fill="#56c7b5"/>)}</svg></div><div className="chart-x"><span>−35 min</span><span>−25 min</span><span>−15 min</span><span>−5 min</span><span>NOW</span></div></div></div>
          <div className="panel alert-panel"><div className="panel-heading"><div><div className="panel-kicker">RESPONSE QUEUE</div><h2>Priority alerts <span className="count-badge">{alerts.length}</span></h2><p>Generated from current simulation state</p></div><button className="more-button" onClick={()=>setShowAlerts(v=>!v)}>{showAlerts?'−':'+'}</button></div>{showAlerts?<div className="alert-list">{alerts.length?alerts.slice(0,4).map((s,i)=><div className="alert-row" key={s.id}><div className={`alert-icon ${riskClass(s.risk)}`}><AlertTriangle size={16}/></div><div className="alert-copy"><b>{s.risk} water level detected</b><small>{s.area} · {s.id}</small><span>{s.level} cm · rising at {s.rate} cm/min</span></div><span className="alert-time">{i===0?'NOW':`${i*3+2}m`}</span></div>):<div className="empty-alert"><ShieldCheck size={25}/><b>No active priority alerts</b><span>Network is within baseline thresholds.</span></div>}</div>:<div className="alerts-collapsed">Alert queue hidden. Open to inspect active simulated events.</div>}<div className="alert-footer"><span><span className="pulse-dot"/> Rules engine active</span><button onClick={()=>setActiveTab('Alert centre')}>Open alert centre <ArrowUpRight size={13}/></button></div></div>
        </section>

        <footer className="page-footer"><span>FLOODWATCH <b>·</b> NAIROBI DEMONSTRATION BUILD</span><span><ShieldCheck size={13}/> Synthetic readings · Not an operational warning service</span></footer>
      </div>
    </main>
  </div>
}

export default App