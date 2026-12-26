import { useEffect, useMemo, useState } from 'react'
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Lightbulb, RotateCcw, Volume2, VolumeX, Trophy, Sparkles, ChevronLeft, LockKeyhole, Check } from 'lucide-react'

type Dir = 'up'|'down'|'left'|'right'
type Tile = { id:number; x:number; y:number; dir:Dir; kind?:'normal'|'gold'|'ice'|'portal' }
type Level = { size:number; tiles:Tile[]; title:string; }
const icon = {up:ArrowUp,down:ArrowDown,left:ArrowLeft,right:ArrowRight}
const levels: Level[] = [
 {size:5,title:'First Light',tiles:[
  {id:1,x:0,y:0,dir:'left'},{id:2,x:2,y:0,dir:'up'},{id:3,x:4,y:0,dir:'right'},
  {id:4,x:1,y:1,dir:'up'},{id:5,x:3,y:1,dir:'right'},{id:6,x:0,y:2,dir:'down'},
  {id:7,x:2,y:2,dir:'left'},{id:8,x:4,y:2,dir:'down'},{id:9,x:1,y:3,dir:'left'},
  {id:10,x:3,y:3,dir:'down'},{id:11,x:0,y:4,dir:'left'},{id:12,x:2,y:4,dir:'down'},{id:13,x:4,y:4,dir:'right'}]},
 {size:5,title:'Cross Current',tiles:[
  {id:1,x:0,y:0,dir:'up'},{id:2,x:2,y:0,dir:'left'},{id:3,x:4,y:0,dir:'right'},
  {id:4,x:1,y:1,dir:'left'},{id:5,x:3,y:1,dir:'up'},{id:6,x:0,y:2,dir:'down'},
  {id:7,x:2,y:2,dir:'right'},{id:8,x:4,y:2,dir:'down'},{id:9,x:1,y:3,dir:'down'},
  {id:10,x:3,y:3,dir:'right'},{id:11,x:0,y:4,dir:'left'},{id:12,x:2,y:4,dir:'down'},{id:13,x:4,y:4,dir:'right'}]},
 {size:6,title:'Neon Drift',tiles:[
  {id:1,x:0,y:0,dir:'left'},{id:2,x:2,y:0,dir:'up'},{id:3,x:4,y:0,dir:'right'},{id:4,x:5,y:1,dir:'right'},
  {id:5,x:1,y:1,dir:'up'},{id:6,x:3,y:1,dir:'right'},{id:7,x:0,y:2,dir:'down'},{id:8,x:2,y:2,dir:'left'},
  {id:9,x:4,y:2,dir:'down'},{id:10,x:1,y:3,dir:'left'},{id:11,x:3,y:3,dir:'down'},{id:12,x:5,y:3,dir:'right'},
  {id:13,x:0,y:4,dir:'left'},{id:14,x:2,y:4,dir:'down'},{id:15,x:4,y:4,dir:'right'},{id:16,x:1,y:5,dir:'down'}]}
]
function blocked(tile:Tile, tiles:Tile[]) {
 return tiles.some(other => other.id!==tile.id && (
  (tile.dir==='left' && other.y===tile.y && other.x<tile.x) ||
  (tile.dir==='right' && other.y===tile.y && other.x>tile.x) ||
  (tile.dir==='up' && other.x===tile.x && other.y<tile.y) ||
  (tile.dir==='down' && other.x===tile.x && other.y>tile.y)
 ))
}
function playTone(freq:number, enabled:boolean) {
 if(!enabled) return
 try { const ctx=new AudioContext(), osc=ctx.createOscillator(), gain=ctx.createGain(); osc.frequency.value=freq; osc.type='sine'; gain.gain.setValueAtTime(.045,ctx.currentTime); gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.16); osc.connect(gain); gain.connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime+.17); osc.onended=()=>ctx.close() } catch {}
}
export default function App(){
 const [level,setLevel]=useState(()=>Number(localStorage.getItem('av-level')||0))
 const [cleared,setCleared]=useState<number[]>(()=>JSON.parse(localStorage.getItem('av-cleared')||'[0]'))
 const [tiles,setTiles]=useState<Tile[]>(levels[Math.min(level,levels.length-1)].tiles)
 const [mistakes,setMistakes]=useState(0), [hints,setHints]=useState(3), [hintId,setHintId]=useState<number|null>(null)
 const [sound,setSound]=useState(true), [showWin,setShowWin]=useState(false), [showMenu,setShowMenu]=useState(true)
 const current=levels[Math.min(level,levels.length-1)]
 const size=current.size
 const available=useMemo(()=>tiles.filter(t=>!blocked(t,tiles)),[tiles])
 const progress=current.tiles.length-tiles.length
 const hearts=Math.max(0,3-mistakes)
 useEffect(()=>{localStorage.setItem('av-level',String(level));localStorage.setItem('av-cleared',JSON.stringify(cleared))},[level,cleared])
 useEffect(()=>{setTiles(current.tiles);setMistakes(0);setHintId(null);setShowWin(false)},[level])
 function tap(t:Tile){
  if(showWin)return
  if(blocked(t,tiles)){setMistakes(v=>Math.min(3,v+1));playTone(125,sound);return}
  const next=tiles.filter(x=>x.id!==t.id);setTiles(next);setHintId(null);playTone(520,sound)
  if(next.length===0){setShowWin(true);setCleared(v=>Array.from(new Set([...v,level+1])));playTone(780,sound)}
 }
 function hint(){
  if(hints<=0)return
  const safe=available[0];if(safe){setHints(v=>v-1);setHintId(safe.id);playTone(680,sound)}
 }
 function restart(){setTiles(current.tiles);setMistakes(0);setHintId(null);setShowWin(false)}
 function next(){setLevel(v=>Math.min(v+1,levels.length-1));setHints(v=>Math.min(5,v+1))}
 const adaptiveLabel=mistakes===0?'FLOW STATE':mistakes===1?'FIND YOUR RHYTHM':'GENTLE ASSIST'
 return <main className="app-shell">
  <div className="ambient ambient-a"/><div className="ambient ambient-b"/>
  <header className="topbar">
   <button className="back-btn" onClick={()=>setShowMenu(true)} aria-label="Open menu"><ChevronLeft size={20}/></button>
   <div className="brand"><span className="brand-mark">A</span><span>ARROW<span className="brand-light">VERSE</span></span></div>
   <button className="sound-btn" onClick={()=>setSound(v=>!v)} aria-label="Toggle sound">{sound?<Volume2 size={19}/>:<VolumeX size={19}/>}</button>
  </header>
  <section className="level-head">
   <div><div className="eyebrow">SECTOR 01 <span>•</span> LEVEL {String(level+1).padStart(2,'0')}</div><h1>{current.title}</h1></div>
   <div className="level-count"><Trophy size={15}/><span>{cleared.length-1} CLEARED</span></div>
  </section>
  <div className="progress-wrap"><div className="progress-track"><div className="progress-fill" style={{width:`${progress/current.tiles.length*100}%`}}/></div><span>{progress}/{current.tiles.length}</span></div>
  <div className="adaptive"><span className="pulse-dot"/><span>{adaptiveLabel}</span><span className="adaptive-note">ADAPTIVE PUZZLE</span></div>
  <section className="board-wrap">
   <div className="board" style={{'--size':size} as React.CSSProperties}>
    {Array.from({length:size*size},(_,i)=><div className="cell" key={i}/>)}
    {tiles.map(t=>{const Icon=icon[t.dir];return <button key={t.id} onClick={()=>tap(t)} className={`tile ${hintId===t.id?'hinted':''}`} style={{left:`${t.x/size*100}%`,top:`${t.y/size*100}%`,width:`${100/size}%`,height:`${100/size}%`}} aria-label={`Arrow ${t.dir}`}>
      <span className="tile-inner"><Icon size="58%" strokeWidth={3.1}/></span>
    </button>})}
   </div>
   {showWin&&<div className="win-overlay"><div className="win-card"><div className="win-icon"><Sparkles size={30}/></div><div className="eyebrow">SECTOR CLEARED</div><h2>Beautifully done.</h2><p>You found the path. Ready for the next one?</p><div className="win-stats"><span>PERFECT MOVES</span><strong>{mistakes===0?'YES':'KEEP GOING'}</strong></div><button className="primary-btn" onClick={next}>NEXT LEVEL <ArrowRight size={17}/></button></div></div>}
  </section>
  <div className="status-row"><div className="lives"><span className="status-label">FOCUS</span>{[0,1,2].map(i=><span key={i} className={`heart ${i<hearts?'active':''}`}>◆</span>)}</div><div className="moves"><span className="status-label">MOVES</span><strong>{progress}</strong></div></div>
  <div className="controls"><button className="tool-btn" onClick={restart}><RotateCcw size={17}/><span>RESTART</span></button><button className="hint-btn" onClick={hint} disabled={hints===0||available.length===0}><Lightbulb size={18}/><span>HINT</span><b>{hints}</b></button></div>
  <p className="microcopy">One clear path is all it takes. Think ahead.</p>
  {showMenu&&<div className="menu-overlay"><div className="menu-card"><div className="menu-logo">A</div><div className="eyebrow">A NEW KIND OF FOCUS</div><h2>Find your flow.</h2><p>Clear the grid. Follow the arrows. Let the noise fade away.</p><div className="menu-levels">{levels.map((l,i)=><button key={i} disabled={i>0&&!cleared.includes(i)} onClick={()=>{setLevel(i);setShowMenu(false)}} className={i===level?'selected':''}><span>{i>0&&!cleared.includes(i)?<LockKeyhole size={15}/>:<span className="level-num">{String(i+1).padStart(2,'0')}</span>}</span><span>{l.title}</span>{cleared.includes(i+1)&&<Check size={15} className="check"/>}</button>)}</div><button className="primary-btn" onClick={()=>setShowMenu(false)}>CONTINUE <ArrowRight size={17}/></button><div className="menu-foot">ARROWVERSE <span>•</span> BUILD 0.1</div></div></div>}
 </main>
}
