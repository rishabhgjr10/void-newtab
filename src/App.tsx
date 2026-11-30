import { useEffect, useMemo, useState } from 'react'
import { Search, Settings2, CloudSun, Cloud, Sun, CloudRain, Plus, X, Check, Globe, Code2, Play, ExternalLink, Pin, PinOff, RotateCcw, Image, Quote, ListTodo, StickyNote, Clock3, CloudMoon, CloudDrizzle } from 'lucide-react'

type LinkItem = { id: string; title: string; url: string; icon: string }
type Task = { id: string; text: string; done: boolean }
type Settings = { name: string; city: string; lat: number; lon: number; accent: string; format24: boolean; showSeconds: boolean; wallpaper: string; searchEngine: string }
const defaults: LinkItem[] = [
  { id:'portfolio', title:'Portfolio', url:'https://rishabhgjr.vercel.app', icon:'globe' },
  { id:'github', title:'GitHub', url:'https://github.com', icon:'github' },
  { id:'linkedin', title:'LinkedIn', url:'https://linkedin.com', icon:'linkedin' },
  { id:'leetcode', title:'LeetCode', url:'https://leetcode.com', icon:'code' },
  { id:'youtube', title:'YouTube', url:'https://youtube.com', icon:'youtube' },
]
const quotes = [
  ['The secret of getting ahead is getting started.','Mark Twain'],
  ['Great things are done by a series of small things brought together.','Vincent van Gogh'],
  ['Simplicity boils down to two steps: identify the essential. Eliminate the rest.','Leo Babauta'],
  ['First, solve the problem. Then, write the code.','John Johnson'],
  ['It always seems impossible until it is done.','Nelson Mandela'],
]
const initialSettings: Settings = { name:'', city:'Pindwara', lat:24.7890, lon:73.0375, accent:'orange', format24:true, showSeconds:false, wallpaper:'none', searchEngine:'google' }
const read = <T,>(key:string, fallback:T):T => { try { const v=localStorage.getItem('void:'+key); return v ? JSON.parse(v) as T : fallback } catch { return fallback } }
const save = (key:string, value:unknown) => localStorage.setItem('void:'+key, JSON.stringify(value))
const id = () => Math.random().toString(36).slice(2,9)
function Icon({name}:{name:string}) {
  const props={size:19,strokeWidth:1.8}
  switch(name) {
  case 'github': return <Code2 {...props}/>;
  case 'linkedin': return <Globe {...props}/>;
  case 'code': return <Code2 {...props}/>;
  case 'youtube': return <Play {...props}/>;
  default: return <Globe {...props}/>;
}
}
function App(){
  const [now,setNow]=useState(new Date())
  const [links,setLinks]=useState<LinkItem[]>(()=>read('links',defaults))
  const [tasks,setTasks]=useState<Task[]>(()=>read('tasks',[]))
  const [note,setNote]=useState(()=>read('note',''))
  const [settings,setSettings]=useState<Settings>(()=>read('settings',initialSettings))
  const [weather,setWeather]=useState<{temp:number;code:number}|null>(null)
  const [weatherError,setWeatherError]=useState(false)
  const [quoteIndex,setQuoteIndex]=useState(()=>Math.floor(Date.now()/86400000)%quotes.length)
  const [query,setQuery]=useState('')
  const [taskInput,setTaskInput]=useState('')
  const [showSettings,setShowSettings]=useState(false)
  const [showAdd,setShowAdd]=useState(false)
  const [newTitle,setNewTitle]=useState('')
  const [newUrl,setNewUrl]=useState('')
  const [activePanel,setActivePanel]=useState<'tasks'|'notes'>('tasks')
  const [editingLink,setEditingLink]=useState<string|null>(null)

  useEffect(()=>{const t=setInterval(()=>setNow(new Date()),settings.showSeconds?1000:15000);return()=>clearInterval(t)},[settings.showSeconds])
  useEffect(()=>{save('links',links)},[links])
  useEffect(()=>{save('tasks',tasks)},[tasks])
  useEffect(()=>{save('note',note)},[note])
  useEffect(()=>{save('settings',settings)},[settings])
  useEffect(()=>{let live=true;const load=async()=>{try{const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${settings.lat}&longitude=${settings.lon}&current=temperature_2m,weather_code&temperature_unit=celsius`);if(!r.ok)throw new Error();const d=await r.json();if(live)setWeather({temp:Math.round(d.current.temperature_2m),code:d.current.weather_code})}catch{if(live)setWeatherError(true)}};load();const t=setInterval(load,30*60*1000);return()=>{live=false;clearInterval(t)}},[settings.lat,settings.lon])
  useEffect(()=>{const onKey=(e:KeyboardEvent)=>{if(e.key==='/' && !['INPUT','TEXTAREA'].includes((e.target as HTMLElement)?.tagName)){e.preventDefault();document.getElementById('search')?.focus()}if(e.key==='Escape'){setShowSettings(false);setShowAdd(false)}};window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey)},[])
  const time=useMemo(()=>now.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit',...(settings.showSeconds?{second:'2-digit'}:{}),hour12:!settings.format24}),[now,settings])
  const date=now.toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).toUpperCase()
  const greeting=now.getHours()<12?'GOOD MORNING':now.getHours()<17?'GOOD AFTERNOON':now.getHours()<21?'GOOD EVENING':'GOOD NIGHT'
  const weatherIcon=weather?.code===0?<Sun size={18}/>:weather&&[1,2,3].includes(weather.code)?<CloudSun size={18}/>:weather&&[51,53,55,61,63,65,80,81,82].includes(weather.code)?<CloudDrizzle size={18}/>:weather?<Cloud size={18}/>:<CloudSun size={18}/>
  const search=()=>{const q=query.trim();if(!q)return;const url=settings.searchEngine==='duckduckgo'?`https://duckduckgo.com/?q=${encodeURIComponent(q)}`:`https://www.google.com/search?q=${encodeURIComponent(q)}`;window.location.href=url}
  const addTask=()=>{if(!taskInput.trim())return;setTasks(v=>[{id:id(),text:taskInput.trim(),done:false},...v]);setTaskInput('')}
  const addLink=()=>{if(!newTitle.trim()||!newUrl.trim())return;let url=newUrl.trim();if(!/^https?:\/\//i.test(url))url='https://'+url;setLinks(v=>[...v,{id:id(),title:newTitle.trim(),url,icon:'globe'}]);setNewTitle('');setNewUrl('');setShowAdd(false)}
  const update=(patch:Partial<Settings>)=>setSettings(v=>({...v,...patch}))
  return <main className={`app accent-${settings.accent} wallpaper-${settings.wallpaper}`}>
    <header className="topbar">
      <a className="brand" href="#" aria-label="VOID home"><span className="brand-mark"><span/></span><span>VOID</span><small>PERSONAL SPACE</small></a>
      <div className="top-right">
        <div className="weather">{weatherIcon}<span>{weather?`${weather.temp}°`:'--°'}</span><span className="weather-city">{settings.city}</span></div>
        <button className="icon-button" onClick={()=>setShowSettings(true)} aria-label="Open settings"><Settings2 size={19}/></button>
      </div>
    </header>
    <section className="hero">
      <div className="eyebrow"><span className="live-dot"/> {date}</div>
      <div className="clock">{time}</div>
      <div className="greeting">{greeting}{settings.name?`, ${settings.name}`:''}<span className="period">.</span></div>
      <div className="search-wrap">
        <Search size={19}/>
        <input id="search" value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>e.key==='Enter'&&search()} placeholder="Search anything..." autoComplete="off"/>
        <button onClick={search} className="search-submit">SEARCH <span>↵</span></button>
      </div>
      <div className="search-hint"><kbd>/</kbd> TO SEARCH <span>·</span> PRESS ENTER TO GO</div>
    </section>
    <section className="links-section">
      <div className="section-heading"><span>YOUR LINKS</span><button className="text-button" onClick={()=>setShowAdd(true)}><Plus size={14}/> ADD LINK</button></div>
      <div className="link-grid">
        {links.map(link=><div className="link-card" key={link.id}>
          <a href={link.url} title={link.url}><span className="link-icon"><Icon name={link.icon}/></span><span className="link-title">{link.title}</span><ExternalLink className="external" size={13}/></a>
          <button className="link-remove" title="Remove link" onClick={()=>setLinks(v=>v.filter(x=>x.id!==link.id))}><X size={13}/></button>
        </div>)}
        <button className="link-card add-card" onClick={()=>setShowAdd(true)}><span className="link-icon"><Plus size={19}/></span><span className="link-title">Add shortcut</span></button>
      </div>
    </section>
    <section className="workspace">
      <div className="widget">
        <div className="widget-head"><div><ListTodo size={15}/><span>TODAY</span></div><span className="count">{tasks.filter(t=>t.done).length}/{tasks.length}</span></div>
        <form className="task-add" onSubmit={e=>{e.preventDefault();addTask()}}><input value={taskInput} onChange={e=>setTaskInput(e.target.value)} placeholder="Add a task..." aria-label="New task"/><button aria-label="Add task"><Plus size={17}/></button></form>
        <div className="task-list">{tasks.length===0?<p className="empty">Nothing on the list. Keep it that way, or add a task.</p>:tasks.map(t=><div className={`task ${t.done?'done':''}`} key={t.id}><button className="check" onClick={()=>setTasks(v=>v.map(x=>x.id===t.id?{...x,done:!x.done}:x))} aria-label="Toggle task">{t.done?<Check size={13}/>:null}</button><span>{t.text}</span><button className="delete-task" onClick={()=>setTasks(v=>v.filter(x=>x.id!==t.id))} aria-label="Delete task"><X size={13}/></button></div>)}</div>
      </div>
      <div className="widget notes-widget">
        <div className="widget-head"><div><StickyNote size={15}/><span>QUICK NOTES</span></div><span className="saved">SAVED LOCALLY</span></div>
        <textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="Capture a thought before it disappears..." />
        <div className="note-foot">{note.length} CHARACTERS <span>·</span> STORED ON THIS DEVICE</div>
      </div>
    </section>
    <footer className="footer"><div className="quote"><Quote size={14}/><span>{quotes[quoteIndex][0]}</span><b>— {quotes[quoteIndex][1]}</b><button onClick={()=>setQuoteIndex(v=>(v+1)%quotes.length)} title="Next quote"><RotateCcw size={13}/></button></div><span className="footer-brand">DESIGNED FOR FOCUS <i>●</i> VOID 1.0</span></footer>

    {showSettings&&<div className="overlay" onMouseDown={e=>e.target===e.currentTarget&&setShowSettings(false)}><aside className="drawer">
      <div className="drawer-head"><div><span className="drawer-kicker">PREFERENCES</span><h2>Settings</h2></div><button className="icon-button" onClick={()=>setShowSettings(false)}><X size={19}/></button></div>
      <label className="field">YOUR NAME<input value={settings.name} onChange={e=>update({name:e.target.value})} placeholder="What should VOID call you?"/></label>
      <label className="field">WEATHER CITY<input value={settings.city} onChange={e=>update({city:e.target.value})} placeholder="City name"/></label>
      <div className="field">WEATHER COORDINATES<div className="two-fields"><input type="number" step="0.0001" value={settings.lat} onChange={e=>update({lat:Number(e.target.value)})}/><input type="number" step="0.0001" value={settings.lon} onChange={e=>update({lon:Number(e.target.value)})}/></div><small>Use latitude and longitude for accurate weather.</small></div>
      <div className="field">ACCENT COLOR<div className="swatches">{['orange','amber','red'].map(c=><button key={c} className={`swatch ${c} ${settings.accent===c?'selected':''}`} onClick={()=>update({accent:c})} aria-label={c}/>)}</div></div>
      <label className="field">SEARCH ENGINE<select value={settings.searchEngine} onChange={e=>update({searchEngine:e.target.value})}><option value="google">Google</option><option value="duckduckgo">DuckDuckGo</option></select></label>
      <div className="setting-row"><div><b>24-hour clock</b><small>Use 00:00 instead of AM/PM</small></div><input type="checkbox" checked={settings.format24} onChange={e=>update({format24:e.target.checked})}/></div>
      <div className="setting-row"><div><b>Show seconds</b><small>Add seconds to the clock</small></div><input type="checkbox" checked={settings.showSeconds} onChange={e=>update({showSeconds:e.target.checked})}/></div>
      <div className="field">BACKGROUND<div className="wallpapers">{['none','grain','grid'].map(w=><button key={w} className={settings.wallpaper===w?'chosen':''} onClick={()=>update({wallpaper:w})}>{w.toUpperCase()}</button>)}</div></div>
      <button className="reset" onClick={()=>{if(confirm('Reset VOID settings and shortcuts to defaults?')){setSettings(initialSettings);setLinks(defaults);setTasks([]);setNote('')}}}><RotateCcw size={14}/> RESET ALL SETTINGS</button>
      <p className="privacy-note">VOID stores your shortcuts, tasks, notes and preferences locally in this browser. Weather is fetched from Open-Meteo. No account or tracking.</p>
    </aside></div>}
    {showAdd&&<div className="overlay" onMouseDown={e=>e.target===e.currentTarget&&setShowAdd(false)}><div className="modal">
      <div className="drawer-head"><div><span className="drawer-kicker">SHORTCUTS</span><h2>Add a link</h2></div><button className="icon-button" onClick={()=>setShowAdd(false)}><X size={19}/></button></div>
      <label className="field">DISPLAY NAME<input autoFocus value={newTitle} onChange={e=>setNewTitle(e.target.value)} placeholder="e.g. GitHub"/></label>
      <label className="field">URL<input value={newUrl} onChange={e=>setNewUrl(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addLink()} placeholder="https://example.com"/></label>
      <button className="primary-button" onClick={addLink}>ADD SHORTCUT <Plus size={15}/></button>
    </div></div>}
  </main>
}
export default App
