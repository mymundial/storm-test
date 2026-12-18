// Pass 8: Jingle Beams' clamp, velocity integration, mirrored rail rebounds,
// pointer-to-arena mapping and relaunch concept adapted for a two-ended rink.
// World coordinates are independent of display size. No audio dependencies.
export const W = 320, H = 480, R = 9, STRIKER = 25, GOAL = 121;
export const STEP = 1 / 120, DURATION = 60;
const MAX_PUCK = 630, LEFT = (W-GOAL)/2, RIGHT = (W+GOAL)/2;
export const clamp = (v,min,max) => Math.max(min,Math.min(max,v));
const body = (x,y) => ({x,y,vx:0,vy:0});
export function createGame() {
  return {player:body(W/2,H-60),cpu:body(W/2,60),puck:body(W/2,H/2),target:{x:W/2,y:H-60},
    goals:0,conceded:0,saves:0,elapsed:0,serve:0.55,serveDir:1,shot:false,stall:0,done:false,flash:'',flashTime:0,serveCount:0,cpuThink:0,cpuAim:{x:W/2,y:65},cpuDrive:false};
}
export function points(g, final = g.done) {
  return Math.max(0,g.goals*100 + g.saves*10 - g.conceded*50 + (final && g.goals>g.conceded ? 100 : 0));
}
export function setTarget(g,x,y) {
  g.target.x=clamp(x,STRIKER,W-STRIKER);
  g.target.y=clamp(y,H/2+STRIKER,H-STRIKER);
}
function move(b,x,y,speed,dt,top) {
  x=clamp(x,STRIKER,W-STRIKER); y=clamp(y,top?STRIKER:H/2+STRIKER,top?H/2-STRIKER:H-STRIKER);
  const dx=x-b.x,dy=y-b.y,mag=Math.hypot(dx,dy),f=mag?Math.min(1,speed*dt/mag):0;
  b.vx=dx*f/dt;b.vy=dy*f/dt;b.x+=dx*f;b.y+=dy*f;
}
function cap(p,max=MAX_PUCK) { const v=Math.hypot(p.vx,p.vy); if(v>max){p.vx*=max/v;p.vy*=max/v;} }
// Predict a trajectory including mirrored side-rail reflections.
function foldedX(x) {
  const width=W-2*R, f=(((x-R)%(2*width))+2*width)%(2*width);
  return R+(f>width?2*width-f:f);
}
function atY(p,y) { return foldedX(p.x+p.vx*(y-p.y)/p.vy); }
function threatensGoal(p) {
  if(p.vy<90) return false;
  const x=atY(p,H-R);
  return x>=LEFT+R && x<=RIGHT-R;
}
// Choose a direct or banked shot with the greatest clearance from the defender.
function shotDirection(g,x,y) {
  let best=-Infinity, dir={x:0,y:1};
  for(const goalX of [LEFT+R+4,W/2,RIGHT-R-4]) {
    for(const unfolded of [goalX,2*R-goalX,2*(W-R)-goalX]) {
      // Small deterministic aiming error; repeatable between competition attempts.
      const error=[0,7,-7,4,-4,9,-9][g.serveCount%7];
      const dx=unfolded+error-x,dy=H+R-y,len=Math.hypot(dx,dy);
      let clearance=Infinity;
      for(let off=-34;off<=34;off+=8){
        const t=clamp((g.player.y+off-y)/dy,0,1);
        clearance=Math.min(clearance,Math.hypot(foldedX(x+dx*t)-g.player.x,y+dy*t-g.player.y));
      }
      const score=Math.min(clearance,95)-Math.abs(dx/dy)*13-(unfolded===goalX?0:9);
      // The striker needs room behind the puck to make the shot.
      const bx=x-dx/len*(R+STRIKER+7),by=y-dy/len*(R+STRIKER+7);
      const penalty=Math.hypot(bx-clamp(bx,STRIKER,W-STRIKER),by-clamp(by,STRIKER,H/2-STRIKER));
      if(score-penalty*2>best){best=score-penalty*2;dir={x:dx/len,y:dy/len};}
    }
  }
  return dir;
}
function updateCPU(g,dt) {
  const p=g.puck,b=g.cpu;
  g.cpuThink-=dt;
  if(g.cpuThink<=0){
    g.cpuThink=.22;
    let x=W/2,y=62;g.cpuDrive=false;
    // Intercept an incoming shot rather than chasing it behind the puck.
    if(g.serve<=0&&p.vy< -65&&p.y>y+R){
      const goalX=atY(p,R);
      x=goalX>=LEFT-STRIKER&&goalX<=RIGHT+STRIKER?W/2+(atY(p,y)-W/2)*.78:clamp(atY(p,y),LEFT,RIGHT);
      y=62;
    }else if(g.serve<=0&&p.y<H/2-12){
      const px=foldedX(p.x+p.vx*.065),py=clamp(p.y+p.vy*.065,R,H/2-12);
      const d=shotDirection(g,px,py),dist=R+STRIKER+7;
      const bx=clamp(px-d.x*dist,STRIKER,W-STRIKER),by=clamp(py-d.y*dist,STRIKER,H/2-STRIKER);
      if(Math.hypot(b.x-bx,b.y-by)<25 || (b.y<py-12&&Math.hypot(b.x-px,b.y-py)<65)){
        x=px+d.x*18;y=py+d.y*18;g.cpuDrive=true;
      }else{x=bx;y=by;}
    }else if(p.vy< -30&&p.y>H/2){x=clamp(atY(p,62),LEFT-10,RIGHT+10);}
    else{x=clamp(W/2+(p.x-W/2)*.22,LEFT,RIGHT);}
    g.cpuAim={x,y};
  }
  move(b,g.cpuAim.x,g.cpuAim.y,g.cpuDrive?285:156,dt,true);
}
function strike(g,b,isPlayer) {
  const p=g.puck,dx=p.x-b.x,dy=p.y-b.y,dist=Math.hypot(dx,dy),min=R+STRIKER;
  if(dist>=min) return;
  const nx=dist>1e-6?dx/dist:0, ny=dist>1e-6?dy/dist:(isPlayer?-1:1);
  const rel=(p.vx-b.vx)*nx+(p.vy-b.vy)*ny;
  const save=isPlayer&&g.shot&&p.y>H*.65&&threatensGoal(p);
  p.x=b.x+nx*(min+.01);p.y=b.y+ny*(min+.01);
  if(rel>=0) return;
  // A stationary striker absorbs much more energy than a deliberate swing.
  const active= Math.max(0,b.vx*nx+b.vy*ny);
  const restitution=isPlayer ? .32+.50*clamp(active/300,0,1) : .72;
  const boost=isPlayer ? 1+.10*clamp(active/300,0,1) : 1;
  p.vx-=(1+restitution)*rel*nx*boost;p.vy-=(1+restitution)*rel*ny*boost;cap(p);
  if(isPlayer){if(save&&p.vy<0)g.saves++;g.shot=false;}
  else g.shot=p.vy>90;
}
function post(p,x,y) {
  const dx=p.x-x,dy=p.y-y,d=Math.hypot(dx,dy),min=R+3;
  if(d>=min||d<1e-6)return;
  const nx=dx/d,ny=dy/d,rel=p.vx*nx+p.vy*ny;
  p.x=x+nx*(min+.01);p.y=y+ny*(min+.01);
  if(rel<0){p.vx-=1.9*rel*nx;p.vy-=1.9*rel*ny;}
}
function resetPuck(g,dir) {
  g.puck=body(W/2,H/2);g.serve=.55;g.serveDir=dir;g.shot=false;g.stall=0;g.serveCount++;g.cpuThink=0;
}
function goal(g,player) {
  if(player)g.goals++;else g.conceded++;
  g.flash=player?'GOAL':'GOAL CONCEDED';g.flashTime=.55;
  resetPuck(g,player?-1:1);
}
export function stepGame(g,dt=STEP) {
  if(g.done)return;
  dt=Math.min(dt,DURATION-g.elapsed);g.elapsed+=dt;
  if(g.elapsed>=DURATION-1e-8){g.elapsed=DURATION;g.done=true;return;}
  g.flashTime=Math.max(0,g.flashTime-dt);
  move(g.player,g.target.x,g.target.y,1560,dt,false);
  const p=g.puck;
  updateCPU(g,dt);
  if(g.serve>0){g.serve-=dt;if(g.serve<=0){
    // A repeatable sequence gives all players the same variety of serves.
    const angles=[.42,-.61,.24,-.39,.67,-.27];
    const angle=angles[g.serveCount%angles.length];
    p.vx=Math.sin(angle)*250;p.vy=g.serveDir*Math.cos(angle)*250;
  }return;}
  p.x+=p.vx*dt;p.y+=p.vy*dt;
  strike(g,g.player,true);strike(g,g.cpu,false);
  // Mirrored overrun rebound as in Jingle Beams.
  if(p.x<R){p.x=R+Math.max(0,R-p.x);p.vx=Math.abs(p.vx)*.98;}
  if(p.x>W-R){p.x=W-R-Math.max(0,p.x-(W-R));p.vx=-Math.abs(p.vx)*.98;}
  for(const y of [0,H])for(const x of [LEFT,RIGHT])post(p,x,y);
  const inGoal=p.x>=LEFT+R&&p.x<=RIGHT-R;
  if(inGoal&&p.y<=-R){goal(g,true);return;}
  if(inGoal&&p.y>=H+R){goal(g,false);return;}
  if(!inGoal&&p.y<R){p.y=R+Math.max(0,R-p.y);p.vy=Math.abs(p.vy)*.98;}
  if(!inGoal&&p.y>H-R){p.y=H-R-Math.max(0,p.y-(H-R));p.vy=-Math.abs(p.vy)*.98;}
  cap(p);const drag=Math.exp(-.10*dt);p.vx*=drag;p.vy*=drag;
  // Relaunch a stranded puck rather than letting a match stall indefinitely.
  g.stall=Math.hypot(p.vx,p.vy)<35?g.stall+dt:0;
  if(g.stall>1.25)resetPuck(g,p.y<H/2?-1:1);
}
