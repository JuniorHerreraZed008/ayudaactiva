/* amistades.js — Chat + activación de racha + soporte móvil */
const USERS = [
  {id:1,name:'Carlos Mamani',city:'Santa Cruz',age:67,av:'CM',color:'#7C3AED',online:true,msgs:['¡Buenos días! ¿Cómo amaneció hoy?','¿Ya vio los nuevos empleos publicados?','Yo encontré trabajo de tutor la semana pasada 😊']},
  {id:2,name:'Rosa Gutierrez',city:'La Paz',age:61,av:'RG',color:'#059669',online:true,msgs:['¿Ya hizo los juegos de hoy?','Yo ya llevo 5 días de racha 🔥','La sopa de letras es mi favorita']},
  {id:3,name:'Eduardo Torrez',city:'Cochabamba',age:58,av:'ET',color:'#EA580C',online:false,msgs:['Hasta mañana, buenas noches','Mañana nos vemos en el grupo de cocina']},
  {id:4,name:'Lucía Pérez',city:'Santa Cruz',age:64,av:'LP',color:'#DB2777',online:true,msgs:['¡Hola! ¿Cómo está?','Vi el taller de manualidades, se ve muy bien','¿Quiere ir al grupo de tejido?']},
  {id:5,name:'Antonio Flores',city:'Oruro',age:72,av:'AF',color:'#0891B2',online:false,msgs:['Gracias por el consejo de la semana pasada','Mi nieto me enseñó a usar la app 😄']},
];
const RESPONSES = [
  '¡Qué bueno saber de usted! 😊','Sí, estoy de acuerdo.','¡Interesante! Cuénteme más.',
  'Hoy hice los juegos mentales, muy entretenidos.','¿Usted también usa la app todos los días?',
  '¡Claro que sí! Con mucho gusto.','¡Qué bien que esté activo hoy!','Yo también pienso lo mismo 👍',
  '¡Nos vemos pronto en algún taller!','Ayuda Activa es muy buena para conocer gente 😊',
];

let currentUser = null, chatHistory = {}, firstMessageSent = false;

const Amistades = {
  init() { this.renderContacts(); },

  renderContacts() {
    const list = document.getElementById('contact-list');
    if (!list) return;
    list.innerHTML = USERS.map(u => `
      <div class="contact-item" id="ci-${u.id}" onclick="Amistades.openChat(${u.id})">
        <div class="ci-av" style="background:${u.color}">${u.av}${u.online ? '<span class="online-dot"></span>' : ''}</div>
        <div class="ci-info">
          <div class="ci-name">${u.name}</div>
          <div class="ci-preview">${u.msgs[0]}</div>
        </div>
        <div class="ci-time">${u.online ? 'Ahora' : ['hace 2h','ayer','hace 3h'][Math.floor(Math.random()*3)]}</div>
      </div>`).join('');
  },

  openChat(uid) {
    currentUser = USERS.find(u => u.id === uid);
    if (!currentUser) return;

    document.querySelectorAll('.contact-item').forEach(i => i.classList.remove('active'));
    document.getElementById('ci-' + uid)?.classList.add('active');

    const empty = document.getElementById('chat-empty');
    const win   = document.getElementById('chat-window');
    if (empty) empty.classList.add('hidden');
    if (win)   win.classList.remove('hidden');

    // Avatar y nombre
    const av = document.getElementById('cwh-av');
    if (av) { av.textContent = currentUser.av; av.style.background = currentUser.color; }
    const nameEl = document.getElementById('cwh-name');
    if (nameEl) nameEl.textContent = currentUser.name;
    const statusEl = document.getElementById('cwh-status');
    if (statusEl) statusEl.textContent = currentUser.online ? 'en línea' : 'desconectado · ' + currentUser.city;

    // Historial
    if (!chatHistory[uid]) {
      chatHistory[uid] = currentUser.msgs.map((m, i) => ({
        from: 'them', text: m,
        time: this.time(-currentUser.msgs.length + i)
      }));
    }
    this.renderMessages(uid);

    // Móvil: mostrar panel de chat full-screen
    if (window.innerWidth < 768) {
      const mainPanel = document.getElementById('chat-main-panel');
      if (mainPanel) mainPanel.classList.add('mobile-chat-open');
      const sidePanel = document.getElementById('chat-sidebar-panel');
      if (sidePanel) sidePanel.style.display = 'none';
    }

    document.getElementById('chat-input')?.focus();
  },

  renderMessages(uid) {
    const box = document.getElementById('chat-messages');
    if (!box) return;
    const msgs = chatHistory[uid] || [];
    box.innerHTML = msgs.map(m => `
      <div class="msg ${m.from === 'me' ? 'me' : 'them'}">
        <div class="msg-bubble">${m.text}</div>
        <div class="msg-time">${m.time}</div>
      </div>`).join('');
    box.scrollTop = box.scrollHeight;
  },

  time(offset) {
    const d = new Date(Date.now() + (offset || 0) * 60000);
    return d.getHours().toString().padStart(2,'0') + ':' + d.getMinutes().toString().padStart(2,'0');
  }
};

/* Botón volver en móvil */
function backToContacts() {
  const mainPanel = document.getElementById('chat-main-panel');
  if (mainPanel) mainPanel.classList.remove('mobile-chat-open');
  const sidePanel = document.getElementById('chat-sidebar-panel');
  if (sidePanel) sidePanel.style.display = '';
  currentUser = null;
  document.querySelectorAll('.contact-item').forEach(i => i.classList.remove('active'));
}

function sendMessage() {
  const input = document.getElementById('chat-input');
  const text = input?.value.trim();
  if (!text || !currentUser) return;
  input.value = '';

  if (!chatHistory[currentUser.id]) chatHistory[currentUser.id] = [];
  chatHistory[currentUser.id].push({ from: 'me', text, time: Amistades.time() });
  Amistades.renderMessages(currentUser.id);

  // Activar racha al primer mensaje del día
  if (!firstMessageSent) {
    firstMessageSent = true;
    Gamification.addChat();
  }

  // Respuesta automática
  const uid = currentUser.id;
  setTimeout(() => {
    if (!chatHistory[uid]) return;
    const resp = RESPONSES[Math.floor(Math.random() * RESPONSES.length)];
    chatHistory[uid].push({ from: 'them', text: resp, time: Amistades.time() });
    Amistades.renderMessages(uid);
    const prev = document.querySelector(`#ci-${uid} .ci-preview`);
    if (prev) prev.textContent = resp;
  }, 800 + Math.random() * 700);
}
