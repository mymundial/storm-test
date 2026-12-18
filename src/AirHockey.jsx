import React from 'react';
import BorderShine from './BorderShine.jsx';
import { Icon } from './Icons.jsx';
import { W,H,R,STRIKER,GOAL,STEP,DURATION,createGame,stepGame,setTarget,points } from './airHockeyEngine.js';
import './AirHockey.css';

export default class AirHockey extends React.Component {
  constructor(props){super(props);this.game=createGame();this.state={countdown:0,remaining:60,goals:0,conceded:0,points:0,done:false,flash:''};this.rink=React.createRef();this.player=React.createRef();this.cpu=React.createRef();this.puck=React.createRef();this.result=React.createRef();this.startDialog=React.createRef();this.started=false;this.keys=new Set();this.pointer=null;this.grab={x:0,y:0};this.previous=null;this.acc=0;this.count=0;this.last=null;}
  componentDidMount(){this.raf=requestAnimationFrame(this.tick);document.addEventListener('visibilitychange',this.visibility);window.addEventListener('blur',this.blur);this.draw();for(const [name,fn] of this.pointerEvents())this.rink.current.addEventListener(name,fn);this.startDialog.current.showModal();}
  pointerEvents=()=>[['pointerdown',this.down],['pointermove',this.move],['pointerup',this.up],['pointercancel',this.up],['lostpointercapture',this.up]];
  componentWillUnmount(){cancelAnimationFrame(this.raf);for(const [name,fn] of this.pointerEvents())this.rink.current?.removeEventListener(name,fn);document.removeEventListener('visibilitychange',this.visibility);window.removeEventListener('blur',this.blur);}
  blur=()=>{this.keys.clear();this.pointer=null;this.previous=null;this.last=null;};
  visibility=()=>{this.blur();this.acc=0;};
  snapshot=()=>[this.game.player,this.game.cpu,this.game.puck].map(b=>({body:b,x:b.x,y:b.y}));
  draw=()=>{
    const alpha=Math.min(1,this.acc/STEP);
    for(const [i,[ref,b]] of [[this.player,this.game.player],[this.cpu,this.game.cpu],[this.puck,this.game.puck]].entries()){
      const prev=this.previous?.[i];
      // Never interpolate across a goal/relaunch (a new puck object).
      const x=prev?.body===b?prev.x+(b.x-prev.x)*alpha:b.x;
      const y=prev?.body===b?prev.y+(b.y-prev.y)*alpha:b.y;
      ref.current?.setAttribute('transform',`translate(${x} ${y})`);
    }
  };
  tick=now=>{
    if(this.last===null)this.last=now;
    const dt=document.hidden?0:Math.min(.1,Math.max(0,(now-this.last)/1000));this.last=now;
    if(this.started&&!this.game.done){
      if(this.count>0){this.count=Math.max(0,this.count-dt);}
      else{this.acc+=dt;while(this.acc>=STEP&&!this.game.done){
        if(this.keys.size){let dx=0,dy=0;if(this.keys.has('ArrowLeft'))dx--;if(this.keys.has('ArrowRight'))dx++;if(this.keys.has('ArrowUp'))dy--;if(this.keys.has('ArrowDown'))dy++;if(dx||dy)setTarget(this.game,this.game.target.x+dx*440*STEP,this.game.target.y+dy*440*STEP);}
        this.previous=this.snapshot();stepGame(this.game);this.acc-=STEP;
      }}
      this.draw();const g=this.game,next={countdown:Math.ceil(this.count),remaining:Math.ceil(DURATION-g.elapsed),goals:g.goals,conceded:g.conceded,points:points(g),done:g.done,flash:g.flashTime>0?g.flash:''};
      if(Object.keys(next).some(k=>next[k]!==this.state[k]))this.setState(next,()=>{if(g.done&&this.result.current&&!this.result.current.open)this.result.current.showModal();});
    }
    this.raf=requestAnimationFrame(this.tick);
  };
  worldPoint=e=>{const box=this.rink.current.getBoundingClientRect();return {x:(e.clientX-box.left)*W/box.width,y:(e.clientY-box.top)*H/box.height};};
  aim=e=>{const p=this.worldPoint(e);setTarget(this.game,p.x+this.grab.x,p.y+this.grab.y);};
  down=e=>{if(!this.started||this.game.done||this.count>0||this.pointer!==null||e.button>0)return;const box=this.rink.current.getBoundingClientRect();if(e.clientY<box.top+box.height/2)return;this.pointer=e.pointerId;const p=this.worldPoint(e),b=this.game.player;
    // Grabbing the edge of the striker keeps the same finger offset.
    this.grab=Math.hypot(p.x-b.x,p.y-b.y)<=STRIKER?{x:b.x-p.x,y:b.y-p.y}:{x:0,y:0};e.preventDefault();e.currentTarget.focus({preventScroll:true});e.currentTarget.setPointerCapture(e.pointerId);this.aim(e);};
  move=e=>{if(this.pointer===e.pointerId&&!this.game.done)this.aim(e);};
  up=e=>{if(this.pointer===e.pointerId)this.pointer=null;};
  keydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();if(this.started&&!this.game.done&&this.count===0)this.keys.add(e.key);}};
  keyup=e=>{this.keys.delete(e.key);};
  start=()=>{this.startDialog.current?.close();this.started=true;this.count=3;this.last=null;this.acc=0;this.setState({countdown:3});this.rink.current?.focus({preventScroll:true});};
  replay=()=>{this.result.current?.close();this.started=true;this.game=createGame();this.previous=null;this.count=3;this.acc=0;this.last=null;this.pointer=null;this.keys.clear();this.setState({countdown:3,remaining:60,goals:0,conceded:0,points:0,done:false,flash:''});this.draw();this.rink.current?.focus({preventScroll:true});};
  render(){const s=this.state;return <>
    <header className="fixtures-header ah-header"><a className="back-link" href="#/" aria-label="Back to Game Day Hub"><Icon name="chevron"/></a><h1 id="hockey-title" tabIndex={-1}>AIR HOCKEY CHALLENGE</h1><img className="page-header-crest" src="/assets/storm.webp" alt="Manchester Storm"/></header>
    <div className="hazard" aria-hidden="true"/>
    <main className="ah-main" aria-labelledby="hockey-title">
      <section className="fixture ah-scoreboard" aria-label="Match scoreboard"><div className={s.flash==='GOAL'?'ah-score-flash ah-score-home':''}><span>STORM</span><strong>{s.goals}</strong></div><div><span>TIME LEFT</span><strong className="ah-time">{String(Math.floor(s.remaining/60)).padStart(2,'0')}:{String(s.remaining%60).padStart(2,'0')}</strong></div><div className={s.flash==='GOAL CONCEDED'?'ah-score-flash ah-score-away':''}><span>CPU</span><strong>{s.conceded}</strong></div></section>
      <div className="ah-table"><svg ref={this.rink} className="ah-rink" viewBox={`0 0 ${W} ${H}`} tabIndex={0} aria-label="Air hockey rink. Drag your yellow-trimmed striker in the lower half or use arrow keys." onKeyDown={this.keydown} onKeyUp={this.keyup} onBlur={()=>this.keys.clear()}>
        <defs>
          <linearGradient id="ah-ice-fill" x1="0%" y1="0%" x2="100%" y2="100%"><stop stopColor="#ffffff"/><stop offset=".55" stopColor="#f5f9fd"/><stop offset="1" stopColor="#e5edf6"/></linearGradient>
          <radialGradient id="ah-striker-body" cx="35%" cy="25%" r="85%"><stop stopColor="#45434d"/><stop offset=".58" stopColor="#26252d"/><stop offset="1" stopColor="#111016"/></radialGradient>
          <radialGradient id="ah-striker-handle" cx="32%" cy="22%" r="78%"><stop stopColor="#5a5863"/><stop offset=".45" stopColor="#34323b"/><stop offset="1" stopColor="#141318"/></radialGradient>
          <linearGradient id="ah-rim-light" x1="0%" y1="0%" x2="0%" y2="100%"><stop stopColor="#ffffff" stopOpacity=".7"/><stop offset="1" stopColor="#ffffff" stopOpacity="0"/></linearGradient>
          <linearGradient id="ah-puck-fill" x1="0%" y1="0%" x2="0%" y2="100%"><stop stopColor="#3b3b41"/><stop offset=".45" stopColor="#202025"/><stop offset="1" stopColor="#0c0c10"/></linearGradient>
          <linearGradient id="ah-goal-fill" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#a8cce6" stopOpacity=".65"/><stop offset="1" stopColor="#bcdaf0" stopOpacity=".3"/></linearGradient>
        </defs><rect className="ah-ice" width={W} height={H}/>
        <g className="ah-creases" fill="url(#ah-goal-fill)" stroke="#b94652" strokeWidth="1.5"><path d={`M${W/2-37} 0 V14 A37 37 0 0 0 ${W/2+37} 14 V0Z`}/><path d={`M${W/2-37} ${H} V${H-14} A37 37 0 0 1 ${W/2+37} ${H-14} V${H}Z`}/></g><g className="ah-markings"><path d={`M0 ${H/2}H${W}`} stroke="#c32e43" strokeWidth="3"/><path d={`M0 155H${W} M0 325H${W}`} stroke="#245cbd" strokeWidth="3"/><circle cx={W/2} cy={H/2} r="55" stroke="#285ab4" strokeWidth="2"/><circle cx={W/2} cy={H/2} r="3" fill="#c32e43" stroke="none"/>{[82,398].map(y=>[78,242].map(x=><g key={`${x}-${y}`}><circle cx={x} cy={y} r="27" stroke="#c32e43"/><circle cx={x} cy={y} r="2" fill="#c32e43" stroke="none"/></g>))}</g>
        {/* Centre the visible crest, not the transparent padding of the source image. */}
        <svg className="ah-centre-crest" x={W/2-56} y={H/2-56*610/576} width="112" height={112*610/576} viewBox="12 27 576 610" overflow="hidden" stroke="none" aria-hidden="true"><image href="/assets/storm.webp" width="600" height="687" opacity=".65"/></svg>
        <g className="ah-goals" aria-hidden="true">{[0,H].map((y,i)=><g key={y} className={`ah-goal ${s.flash===(i===0?'GOAL':'GOAL CONCEDED')?'ah-goal-lit':''}`}>
          <path className="ah-goal-mouth" d={`M${(W-GOAL)/2} ${y}H${(W+GOAL)/2}`} strokeWidth="13" strokeLinecap="butt"/>
          <path className="ah-goal-led" d={`M${(W-GOAL)/2+5} ${y+(i===0?5:-5)}H${(W+GOAL)/2-5}`} strokeWidth="2" strokeLinecap="round"/>
          {[(W-GOAL)/2,(W+GOAL)/2].map(x=><circle key={x} cx={x} cy={y} r="3" fill="#24212d" stroke="#9982ba" strokeWidth="1"/>)}
        </g>)}</g>
        {[[this.cpu,'ah-cpu'],[this.player,'ah-player']].map(([ref,cls])=><g key={cls} ref={ref} className={`ah-striker ${cls}`}>
          <circle className="ah-piece-shadow" cy="2" r={STRIKER}/>
          <circle className="ah-striker-rim" r={STRIKER-1}/>
          <circle className="ah-striker-body" r={STRIKER-4.5}/>
          <circle className="ah-striker-inner" r="17.5"/>
          <circle className="ah-handle-shadow" cy="1.6" r="13.4"/>
          <circle className="ah-grip" r="11.8"/>
          <path d="M-8 -7 A10.5 10.5 0 0 1 8 -7" fill="none" stroke="url(#ah-rim-light)" strokeWidth="1.2"/>
        </g>)}
        <g ref={this.puck} className="ah-puck"><circle className="ah-piece-shadow" cy="2" r={R}/><circle className="ah-puck-edge" r={R-.45}/><circle className="ah-puck-face" r={R-1.35}/><circle className="ah-puck-stamp-ring" r={R*.34}/><circle className="ah-puck-stamp-core" r={R*.16}/><path className="ah-puck-stamp-arc" d={`M ${-R*.2} ${-R*.08} A ${R*.28} ${R*.28} 0 0 1 ${R*.2} ${-R*.08}`}/></g>
      </svg>{s.countdown>0&&<div className="ah-overlay" aria-hidden="true"><span className="ah-countdown-number">{s.countdown}</span><div className="ah-countdown-lights">{[1,2,3].map(n=><i key={n} className={n<=s.countdown?'is-on':''}/>)}</div></div>}</div>
    </main>
    <dialog ref={this.startDialog} className="ah-start shine-host" aria-labelledby="ah-start-title" onCancel={e=>{e.preventDefault();window.location.hash='#/';}}><a className="close ah-close" href="#/" aria-label="Back to Game Day Hub">×</a><img className="ah-start-wordmark" src="/assets/storm-wordmark.webp" alt="Manchester Storm"/><h2 id="ah-start-title">AIR HOCKEY CHALLENGE</h2><button className="ah-replay" onClick={this.start}>START GAME</button><BorderShine /></dialog>
    <dialog ref={this.result} className="ah-result shine-host" aria-labelledby="ah-result-title" onCancel={e=>{e.preventDefault();window.location.hash='#/';}}><a className="close ah-close" href="#/" aria-label="Back to Game Day Hub">×</a><h2 id="ah-result-title">CHALLENGE OVER</h2><div className="ah-result-grid"><div><span>POSITION</span><strong>—</strong></div><div><span>POINTS</span><strong>{s.points}</strong></div></div><button className="ah-replay" onClick={this.replay}>PLAY AGAIN</button><BorderShine /></dialog>
  </>;}
}
