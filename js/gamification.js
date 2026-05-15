/* gamification.js — Sistema de rachas, XP y logros */
const Gamification={
  state:null,
  init(){this.state=Storage.getStreakState();this.updateUI()},
  addGame(){
    this.state=Storage.getStreakState();
    this.state.gamesPlayed=Math.min(this.state.gamesPlayed+1,10);
    if(!this.state.streakActivated&&this.state.gamesPlayed>=3){this.activateStreak('juegos');}
    this.state.totalXP=(this.state.totalXP||0)+20;
    Storage.saveStreakState(this.state);
    Storage.updateSession({xp:this.state.totalXP,streak:this.state.currentStreak});
    this.updateUI();
    this.updateGameBadge();
  },
  addChat(){
    this.state=Storage.getStreakState();
    if(!this.state.chattedToday){
      this.state.chattedToday=true;
      if(!this.state.streakActivated){this.activateStreak('chat');}
      this.state.totalXP=(this.state.totalXP||0)+10;
      Storage.saveStreakState(this.state);
      Storage.updateSession({xp:this.state.totalXP,streak:this.state.currentStreak});
      this.updateUI();
    }
  },
  activateStreak(via){
    this.state.streakActivated=true;
    this.state.currentStreak=(this.state.currentStreak||0)+1;
    this.state.lastStreakDate=new Date().toDateString();
    this.state.totalXP=(this.state.totalXP||0)+50;
    const logros=this.state.logros||0;
    if([7,30,100].includes(this.state.currentStreak)){this.state.logros=logros+1;this.showLogroToast(this.state.currentStreak);}
    Storage.saveStreakState(this.state);
    Storage.updateSession({streak:this.state.currentStreak,xp:this.state.totalXP,logros:this.state.logros||0});
    const msg=via==='juegos'?'¡Completaste 3 juegos hoy!':'¡Enviaste un mensaje hoy!';
    this.showStreakToast(this.state.currentStreak,msg);
    this.updateUI();
    // mark opts as done
    const optGames=document.getElementById('spc-opt-games');
    const optChat=document.getElementById('spc-opt-chat');
    if(via==='juegos'&&optGames)optGames.classList.add('done');
    if(via==='chat'&&optChat)optChat.classList.add('done');
    const fill=document.getElementById('spc-fill');
    if(fill){fill.style.width='100%';fill.classList.add('done');}
  },
  showStreakToast(n,reason){
    showToast('streak','🔥 ¡Racha activada!',`${reason} · Día ${n} consecutivo · +50 XP`);
    this.animateNum('tb-streak',n);this.animateNum('sb-streak-num',n);
  },
  showLogroToast(n){
    const msgs={7:'¡7 días seguido! Eres constante 🏅',30:'¡Un mes activo! Increíble 🥇',100:'¡100 días! Leyenda de Ayuda Activa 👑'};
    showToast('success','🏆 ¡Nuevo logro desbloqueado!',msgs[n]||`${n} días de racha`);
  },
  updateUI(){
    if(!this.state)return;
    const s=this.state;
    const els={
      'tb-streak':s.currentStreak,'sb-streak-num':s.currentStreak,
      'tb-xp':s.totalXP,'sb-xp-num':s.totalXP,
      's-streak':s.currentStreak,'s-xp':s.totalXP,'s-logros':s.logros||0,'g-count':s.gamesPlayed,
    };
    for(const[id,val]of Object.entries(els)){const el=document.getElementById(id);if(el)el.textContent=val;}
    // progress bar
    const pct=Math.min((s.gamesPlayed/3)*100,100);
    const fill=document.getElementById('spc-fill');if(fill)fill.style.width=pct+'%';
    const pill=document.getElementById('spc-pill');if(pill)pill.textContent=`${s.gamesPlayed} / 3 juegos`;
    if(s.chattedToday){const opt=document.getElementById('spc-opt-chat');if(opt)opt.classList.add('done');}
    if(s.gamesPlayed>=3){const opt=document.getElementById('spc-opt-games');if(opt)opt.classList.add('done');}
  },
  updateGameBadge(){
    const s=Storage.getStreakState();
    const b=document.getElementById('sb-game-badge');if(b)b.textContent=s.gamesPlayed+'/3';
    const gpp=document.getElementById('gpp-text');if(gpp)gpp.textContent=`${s.gamesPlayed} de 3 completados hoy`;
    const fill=document.getElementById('gpp-fill');if(fill)fill.style.width=Math.min((s.gamesPlayed/3)*100,100)+'%';
    const cnt=document.getElementById('g-count');if(cnt)cnt.textContent=s.gamesPlayed;
  },
  animateNum(id,target){
    const el=document.getElementById(id);if(!el)return;
    el.style.transform='scale(1.4)';el.style.color='#F59E0B';
    setTimeout(()=>{el.style.transform='scale(1)';el.style.color='';},500);
  }
};
