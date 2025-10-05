// Simple "Space Dodger" game using Canvas
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const startBtn = document.getElementById('startBtn');
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');

let cw = canvas.width, ch = canvas.height;
let keys = {};
let game = null;
let best = localStorage.getItem('sd_best') ? Number(localStorage.getItem('sd_best')) : 0;
bestEl.textContent = best;

window.addEventListener('keydown', e=>{ keys[e.key.toLowerCase()] = true; if(e.key==='p' || e.key==='P'){ if(game) game.togglePause(); } });
window.addEventListener('keyup', e=>{ keys[e.key.toLowerCase()] = false; });

class Player{
  constructor(){ this.w=36; this.h=18; this.x=(cw-this.w)/2; this.y=ch - 60; this.speed=4; this.color='#7dd3fc' }
  update(){ if(keys['arrowleft']||keys['a']) this.x-=this.speed; if(keys['arrowright']||keys['d']) this.x+=this.speed; this.x = Math.max(6, Math.min(this.x, cw - this.w -6)); }
  draw(){ ctx.fillStyle=this.color; ctx.fillRect(this.x, this.y, this.w, this.h); ctx.fillStyle='#7c3aed'; ctx.fillRect(this.x+6, this.y-8, this.w-12, 6); }
}

class Obstacle{
  constructor(x,w,spd){ this.x=x; this.w=w; this.h=18; this.y=-20; this.spd = spd; this.color='#fca5a5' }
  update(dt){ this.y += this.spd * dt; }
  draw(){ ctx.fillStyle=this.color; ctx.fillRect(this.x, this.y, this.w, this.h); }
  offScreen(){ return this.y > ch + 30; }
  hits(player){ return !(player.x + player.w < this.x || player.x > this.x + this.w || player.y > this.y + this.h || player.y + player.h < this.y); }
}

class Game{
  constructor(){ this.player = new Player(); this.obstacles = []; this.time=0; this.spawnTimer=0; this.spawnInterval=900; this.speed=0.12; this.running=false; this.paused=false; this.score=0; this.last=0; }
  start(){ this.running=true; this.paused=false; this.time=0; this.spawnTimer=0; this.obstacles=[]; this.score=0; this.last=performance.now(); this.loop(this.last); }
  togglePause(){ this.paused = !this.paused; if(!this.paused) { this.last = performance.now(); this.loop(this.last); } }
  loop(timestamp){ if(!this.running || this.paused) return; let dt = Math.min(40, timestamp - this.last); this.last = timestamp; this.update(dt); this.draw(); requestAnimationFrame(t=>this.loop(t)); }
  update(dt){ this.time += dt; this.spawnTimer += dt; if(this.spawnTimer > this.spawnInterval){ this.spawnTimer = 0; this.spawnObstacle(); if(this.spawnInterval>400) this.spawnInterval -= 8; this.speed += 0.002; }
    this.obstacles.forEach(o=>o.update(dt*this.speed)); this.obstacles = this.obstacles.filter(o=>!o.offScreen());
    this.player.update();
    // check collisions
    for(let o of this.obstacles){ if(o.hits(this.player)){ this.gameOver(); return; } }
    // score increases over time
    this.score = Math.floor(this.time/1000);
    scoreEl.textContent = this.score;
  }
  spawnObstacle(){ let w = 40 + Math.random()*80; let x = 6 + Math.random()*(cw - w - 12); let spd = 0.8 + Math.random()*1.6; this.obstacles.push(new Obstacle(x,w,spd)); }
  draw(){ ctx.clearRect(0,0,cw,ch);
    // background stars
    for(let i=0;i<60;i++){ ctx.fillStyle='rgba(255,255,255,0.02)'; ctx.fillRect((i*37)%cw, (i*53)%ch, 1,1); }
    this.player.draw();
    this.obstacles.forEach(o=>o.draw());
  }
  gameOver(){ this.running=false; alert('Game Over! Score: ' + this.score); if(this.score > best){ best = this.score; localStorage.setItem('sd_best', String(best)); bestEl.textContent = best; } }
}

startBtn.addEventListener('click', ()=>{
  if(!game) { game = new Game(); game.start(); }
  else { game.start(); }
});