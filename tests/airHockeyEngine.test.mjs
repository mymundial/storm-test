import assert from 'node:assert/strict';
import {createGame,stepGame,setTarget,points,W,H,R,STRIKER,STEP} from '../src/airHockeyEngine.js';
const live=()=>{const g=createGame();g.serve=0;return g;};
let g=live();Object.assign(g.puck,{x:W/2,y:-R+1,vx:0,vy:-300});stepGame(g);assert.equal(g.goals,1);assert.equal(points(g),100);assert.ok(g.serve>0);
g=live();Object.assign(g.puck,{x:W/2,y:H+R-1,vx:0,vy:300});stepGame(g);assert.equal(g.conceded,1);assert.equal(points(g),0);
g=live();Object.assign(g.puck,{x:R+1,y:H/2,vx:-300,vy:10});stepGame(g);assert.ok(g.puck.vx>0);assert.ok(g.puck.x>=R);
g=live();Object.assign(g.puck,{x:W/2,y:H-60-STRIKER-R-1,vx:0,vy:300});g.shot=true;stepGame(g);assert.equal(g.saves,1);assert.ok(g.puck.vy<0);assert.equal(g.shot,false);stepGame(g);assert.equal(g.saves,1);
g=live();g.goals=6;g.conceded=2;g.saves=7;assert.equal(points(g),570);assert.equal(points(g,true),670);
g=createGame();setTarget(g,-100,-100);assert.equal(g.target.x,STRIKER);assert.equal(g.target.y,H/2+STRIKER);
for(let match=0;match<10;match++){g=createGame();for(let i=0;i<7201;i++){setTarget(g,160+Math.sin(i/(37+match))*140,350+Math.cos(i/(28+match))*130);stepGame(g);for(const b of [g.player,g.cpu,g.puck])assert.ok(Number.isFinite(b.x+b.y+b.vx+b.vy));assert.ok(g.player.y>=H/2+STRIKER-1e-6);assert.ok(g.cpu.y<=H/2-STRIKER+1e-6);}assert.equal(g.elapsed,60);assert.equal(g.done,true);}
console.log('Air hockey engine: goals, rebounds, save qualification, points, clamping and ten simulated 60-second matches passed.');
// Regression: parking the striker on the goal line must not farm wins.
for(const [x,y] of [[160,455],[160,420],[135,455],[185,455],[105,455],[215,455],[160,265]]){
  g=createGame();setTarget(g,x,y);while(!g.done)stepGame(g);
  assert.equal(g.goals,0,`stationary striker at ${x},${y} scored`);
  // A parked striker can draw 0–0, but must not score or earn points.
  assert.equal(points(g),0);
  console.log(`Stationary ${x},${y}: ${g.goals}-${g.conceded}, ${points(g)} points`);
}
// A deliberately moving striker imparts greater velocity than a passive block.
function strikeSpeed(active){const g=live();Object.assign(g.puck,{x:W/2,y:H-60-STRIKER-R-1,vx:0,vy:300});if(active)setTarget(g,W/2,H-100);stepGame(g);return -g.puck.vy;}
assert.ok(strikeSpeed(true)>strikeSpeed(false)*2);
// A simple active opponent-aware controller can beat the CPU, rather than merely parking.
function activeMatch(m){const g=createGame();let aim={x:160,y:400};for(let i=0;!g.done;i++){
  const p=g.puck,b=g.player;
  if(i%(5+m*2)===0){if(p.y>H/2+10){const px=p.x+p.vx*.035,py=p.y+p.vy*.035;
    const gx=160+(m%3-1)*32;let dx=gx-px,dy=-py,len=Math.hypot(dx,dy);dx/=len;dy/=len;
    const bx=px-dx*42,by=py-dy*42;
    aim=Math.hypot(b.x-bx,b.y-by)<36||(b.y>py+10&&Math.hypot(b.x-px,b.y-py)<75)?{x:px+dx*22,y:py+dy*22}:{x:bx,y:by};
  }else aim={x:160,y:400};}setTarget(g,aim.x,aim.y);stepGame(g);
}return [g.goals,g.conceded,g.saves,points(g)];}
const active=Array.from({length:8},(_,i)=>activeMatch(i));
assert.ok(active.filter(([a,b])=>a>b).length>=3);assert.deepEqual(activeMatch(0),active[0]);
console.log('Active controller results (goals, conceded, saves, points):',active);
let parkedWins=0,maxParkedPoints=0;
for(let x=25;x<=295;x+=15)for(let y=265;y<=455;y+=10){
  const g=createGame();setTarget(g,x,y);while(!g.done)stepGame(g);
  if(g.goals>g.conceded)parkedWins++;maxParkedPoints=Math.max(maxParkedPoints,points(g));
}
assert.equal(parkedWins,0);console.log('380 sampled stationary positions: no wins; highest score:',maxParkedPoints);
