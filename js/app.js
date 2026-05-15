/* app.js — Navegación, toasts, jobs, contenido, responsive */

/* ──────────────────────────────
   DETECCIÓN DE DISPOSITIVO
────────────────────────────── */
const isMobile = () => window.innerWidth < 768;
const isTablet = () => window.innerWidth >= 768 && window.innerWidth < 1024;

/* ──────────────────────────────
   SISTEMA DE TOASTS
────────────────────────────── */
function showToast(type, title, msg) {
  const c = document.getElementById('toast-container');
  if (!c) return;
  const icons = { success:'✅', error:'❌', warning:'⚠️', streak:'🔥', info:'ℹ️' };
  const t = document.createElement('div');
  t.className = 'toast ' + type;
  t.innerHTML = `<span class="toast-icon">${icons[type]||'ℹ️'}</span><div class="toast-body"><div class="toast-title">${title}</div>${msg ? `<div class="toast-msg">${msg}</div>` : ''}</div>`;
  c.appendChild(t);
  setTimeout(() => { t.style.animation = 'toastOut .35s ease forwards'; setTimeout(() => t.remove(), 350); }, 4000);
}

/* ──────────────────────────────
   NAVEGACIÓN DE PANTALLAS
────────────────────────────── */
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const s = document.getElementById(id);
  if (s) { s.classList.add('active'); window.scrollTo(0, 0); }
}

/* ──────────────────────────────
   NAVEGACIÓN DE MÓDULOS
────────────────────────────── */
function navigateTo(mod, el) {
  // Cerrar sidebar en móvil al navegar
  if (isMobile()) closeSidebarMobile();

  // Activar panel
  document.querySelectorAll('.mod-panel').forEach(p => p.classList.remove('active'));
  const panel = document.getElementById('mod-' + mod);
  if (panel) panel.classList.add('active');

  // Títulos
  const titles = {
    inicio: 'Inicio', trabajo: 'Oportunidades Laborales',
    juegos: 'Juegos Mentales', entrete: 'Entretenimiento', amigos: 'Amistades'
  };
  const t = document.getElementById('topbar-title');
  if (t) t.textContent = titles[mod] || '';

  // Sidebar desktop: marcar activo
  document.querySelectorAll('.sbn-item').forEach(i => i.classList.remove('active'));
  const sbItem = document.querySelector(`.sbn-item[data-mod="${mod}"]`);
  if (sbItem) sbItem.classList.add('active');

  // Bottom nav móvil: marcar activo
  document.querySelectorAll('.bn-item').forEach(i => i.classList.remove('active'));
  const bnItem = document.querySelector(`.bn-item[data-mod="${mod}"]`);
  if (bnItem) bnItem.classList.add('active');

  // Scroll al tope del contenido
  const ca = document.getElementById('content-area');
  if (ca) ca.scrollTop = 0;
}

/* ──────────────────────────────
   SIDEBAR TOGGLE (responsive)
────────────────────────────── */
function toggleSidebar() {
  const sb = document.getElementById('sidebar');
  if (!sb) return;

  if (isMobile()) {
    // Móvil: drawer lateral
    const open = sb.classList.contains('mobile-open');
    if (open) {
      closeSidebarMobile();
    } else {
      sb.classList.add('mobile-open');
      const overlay = document.getElementById('sidebar-overlay');
      if (overlay) overlay.classList.add('visible');
      document.body.style.overflow = 'hidden';
    }
  } else if (isTablet()) {
    // Tablet: toggle colapso
    sb.classList.toggle('tablet-collapsed');
  } else {
    // Desktop: colapsar/expandir
    sb.classList.toggle('collapsed');
  }
}

function closeSidebarMobile() {
  const sb = document.getElementById('sidebar');
  if (sb) sb.classList.remove('mobile-open');
  const overlay = document.getElementById('sidebar-overlay');
  if (overlay) overlay.classList.remove('visible');
  document.body.style.overflow = '';
}

// Inicializar tablet colapsado por defecto
function initSidebarState() {
  const sb = document.getElementById('sidebar');
  if (!sb) return;
  if (isTablet()) sb.classList.add('tablet-collapsed');
}

// Ajustar al redimensionar
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    const sb = document.getElementById('sidebar');
    if (!sb) return;
    if (!isMobile()) {
      sb.classList.remove('mobile-open');
      const overlay = document.getElementById('sidebar-overlay');
      if (overlay) overlay.classList.remove('visible');
      document.body.style.overflow = '';
    }
  }, 150);
});

/* ──────────────────────────────
   AUTH / SESSION
────────────────────────────── */
function logout() {
  if (confirm('¿Confirmas que deseas cerrar sesión?')) {
    Storage.clearSession();
    resetForms && resetForms();
    showScreen('screen-welcome');
  }
}
function closeModal(id) { document.getElementById(id)?.classList.add('hidden'); }
function openModal(id)  { document.getElementById(id)?.classList.remove('hidden'); }

function goToApp() {
  closeModal('modal-success');
  const s = Storage.getSession();
  if (!s) return;
  renderApp(s);
  showScreen('screen-app');
}

function renderApp(s) {
  const first = s.nombre ? s.nombre.split(' ')[0] : 'Amigo';
  const h = new Date().getHours();
  const greeting = h < 12 ? '¡Buenos días,' : h < 19 ? '¡Buenas tardes,' : '¡Buenas noches,';

  // Textos del greeting
  const set = (id, val) => { const e = document.getElementById(id); if (e) e.textContent = val; };
  set('hb-greeting', greeting);
  set('hb-name', first + '!');
  set('sb-user-name', first);
  set('sb-user-plan', 'Plan ' + (s.plan.charAt(0).toUpperCase() + s.plan.slice(1)));

  // Avatar con iniciales
  const av = document.getElementById('sb-avatar');
  if (av) av.textContent = (s.nombre || 'U').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();

  initSidebarState();
  Gamification.init();
  renderJobs();
  renderContent();
  Amistades.init();
}

/* ──────────────────────────────
   INIT
────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  // Límite de fecha de nacimiento
  const maxDob = new Date();
  maxDob.setFullYear(maxDob.getFullYear() - 1);
  const dobInput = document.getElementById('reg-nacimiento');
  if (dobInput) dobInput.max = maxDob.toISOString().split('T')[0];

  // Cerrar modales al clic exterior
  document.querySelectorAll('.modal-bg').forEach(m => {
    m.addEventListener('click', e => { if (e.target === m) m.classList.add('hidden'); });
  });

  // Sesión activa
  const s = Storage.getSession();
  if (s) { renderApp(s); showScreen('screen-app'); }
});

/* ──────────────────────────────
   JOBS — Datos y renderizado
────────────────────────────── */
const JOBS = [
  {id:1,titulo:'Tutor de Matemáticas',empresa:'Familias Santa Cruz',cat:'educacion',tipo:'Por horas',pago:'Bs 60/hora',horario:'Flexible',ubicacion:'Santa Cruz',desc:'Apoyo a estudiantes de primaria y secundaria. Horario a convenir con la familia.',icon:'📐',color:'#EDE9FE'},
  {id:2,titulo:'Cuidado de Mascotas',empresa:'PetCare Bolivia',cat:'cuidado',tipo:'Por horas',pago:'Bs 70/hora',horario:'Mañanas',ubicacion:'Santa Cruz',desc:'Paseos, alimentación y acompañamiento de mascotas. Trabajo cercano a casa.',icon:'🐾',color:'#D1FAE5'},
  {id:3,titulo:'Cocina por Encargo',empresa:'Pedidos caseros',cat:'servicio',tipo:'Independiente',pago:'Bs 60-120/pedido',horario:'Flexible',ubicacion:'Santa Cruz',desc:'Preparación de comida casera para familias. Ideal para quien disfruta cocinar.',icon:'🍲',color:'#FEF3C7'},
  {id:4,titulo:'Artesanías y Tejidos',empresa:'Feria Local',cat:'artesanal',tipo:'Independiente',pago:'A convenir',horario:'Fin de semana',ubicacion:'Santa Cruz / La Paz',desc:'Elaboración y venta de artesanías típicas en ferias y mercados.',icon:'🧶',color:'#FCE7F3'},
  {id:5,titulo:'Asistente Administrativo',empresa:'Empresa Comercial',cat:'servicio',tipo:'Medio tiempo',pago:'Bs 1,800/mes',horario:'Mañanas',ubicacion:'Santa Cruz',desc:'Atención al cliente, archivo de documentos y tareas administrativas básicas.',icon:'📋',color:'#DBEAFE'},
  {id:6,titulo:'Clases de Idiomas',empresa:'Familias e institutos',cat:'educacion',tipo:'Por horas',pago:'Bs 80/hora',horario:'Flexible',ubicacion:'Online / Presencial',desc:'Enseñanza de español, quechua u otros idiomas. Trabajo desde casa posible.',icon:'🌐',color:'#EDE9FE'},
  {id:7,titulo:'Jardinería y Plantas',empresa:'Residencias Santa Cruz',cat:'servicio',tipo:'Por horas',pago:'Bs 50/hora',horario:'Flexible',ubicacion:'Santa Cruz',desc:'Mantenimiento de jardines, riego, poda y cuidado de plantas.',icon:'🌿',color:'#D1FAE5'},
  {id:8,titulo:'Cuidado de Adultos Mayores',empresa:'Familias privadas',cat:'cuidado',tipo:'Medio tiempo',pago:'Bs 2,000/mes',horario:'Tarde-noche',ubicacion:'Santa Cruz',desc:'Acompañamiento y cuidado en hogares. Experiencia valorada.',icon:'🤝',color:'#FEF3C7'},
];

let activeJobFilter = 'todos';

function renderJobs(filter) {
  filter = filter || activeJobFilter;
  const grid = document.getElementById('job-grid');
  if (!grid) return;
  const list = filter === 'todos' ? JOBS : JOBS.filter(j => j.cat === filter);
  grid.innerHTML = list.map(j => `
    <div class="job-card">
      <div class="jc-top">
        <div class="jc-icon" style="background:${j.color}">${j.icon}</div>
        <div class="jc-meta"><div class="jc-title">${j.titulo}</div><div class="jc-empresa">${j.empresa}</div></div>
        <div class="jc-badge">${j.tipo}</div>
      </div>
      <div class="jc-desc">${j.desc}</div>
      <div class="jc-pills">
        <span class="jc-pill">⏰ ${j.horario}</span>
        <span class="jc-pill">📍 ${j.ubicacion}</span>
      </div>
      <div class="jc-footer">
        <span class="jc-pay">${j.pago}</span>
        <button class="btn-apply" onclick="openJobModal(${j.id})">Postularme</button>
      </div>
    </div>`).join('');
}

function filterJobs(cat, btn) {
  activeJobFilter = cat;
  document.querySelectorAll('#job-filters .filter-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderJobs(cat);
}

let currentJobId = null;
function openJobModal(id) {
  const j = JOBS.find(x => x.id === id);
  if (!j) return;
  currentJobId = id;
  document.getElementById('job-modal-icon').textContent = j.icon;
  document.getElementById('job-modal-title').textContent = 'Postularte: ' + j.titulo;
  document.getElementById('job-modal-desc').innerHTML = `<strong>${j.empresa}</strong> · ${j.ubicacion} · <span style="color:var(--green);font-weight:700">${j.pago}</span>`;
  document.getElementById('job-msg').value = '';
  openModal('modal-job');
}

function submitJob() {
  const msg = document.getElementById('job-msg').value.trim();
  if (!msg) { showToast('warning', 'Campo requerido', 'Escribe un mensaje para el empleador.'); return; }
  closeModal('modal-job');
  showToast('success', '¡Postulación enviada!', 'El empleador recibirá tu mensaje pronto.');
}

/* ──────────────────────────────
   CONTENIDO — Datos y renderizado
────────────────────────────── */
const CONTENT = [
  {id:1,titulo:'Cocina Boliviana Tradicional',cat:'cocina',thumb:'🍲',color:'#FEF3C7',instructor:'Doña Carmen Vargas',duracion:'45 min',nivel:'Básico',desc:'Aprende a preparar platos típicos bolivianos como el silpancho, sopa de maní y más. Clases con recetas paso a paso.'},
  {id:2,titulo:'Ejercicios Suaves para el Cuerpo',cat:'salud',thumb:'🧘',color:'#D1FAE5',instructor:'Prof. Roberto Salas',duracion:'30 min',nivel:'Básico',desc:'Rutinas de estiramiento y movilidad diseñadas para adultos mayores. Sin impacto, desde casa.'},
  {id:3,titulo:'Historia de Bolivia: Documentales',cat:'cultura',thumb:'🏛️',color:'#EDE9FE',instructor:'Museo Nacional',duracion:'60 min',nivel:'Todos',desc:'Serie de documentales sobre la historia, tradiciones y cultura boliviana con narración clara.'},
  {id:4,titulo:'Celular Paso a Paso',cat:'tecnologia',thumb:'📱',color:'#DBEAFE',instructor:'Ing. Patricia López',duracion:'40 min',nivel:'Básico',desc:'Aprende a usar tu smartphone: WhatsApp, fotos, llamadas y redes sociales. Sin tecnicismos.'},
  {id:5,titulo:'Taller de Manualidades',cat:'cocina',thumb:'🎨',color:'#FCE7F3',instructor:'Artesanas de Santa Cruz',duracion:'90 min',nivel:'Básico',desc:'Aprende técnicas de tejido, bordado y decoración con materiales simples que encuentras en casa.'},
  {id:6,titulo:'Música y Danzas Folklóricas',cat:'cultura',thumb:'🎵',color:'#FEF9C3',instructor:'Grupo Folklore Bolivia',duracion:'50 min',nivel:'Todos',desc:'Historia y práctica de la música boliviana: morenada, tinkus, caporales. Pasos básicos.'},
  {id:7,titulo:'Alimentación Saludable',cat:'salud',thumb:'🥗',color:'#D1FAE5',instructor:'Nutricionista Ana Cruz',duracion:'35 min',nivel:'Básico',desc:'Guía práctica sobre alimentación para adultos mayores: qué comer y cómo planificar comidas nutritivas.'},
  {id:8,titulo:'Internet Seguro y Redes',cat:'tecnologia',thumb:'🌐',color:'#EDE9FE',instructor:'Ing. Carlos Mamani',duracion:'45 min',nivel:'Básico',desc:'Navega internet de forma segura, identifica fraudes y usa el correo electrónico con confianza.'},
];

function renderContent(filter) {
  filter = filter || 'todos';
  const grid = document.getElementById('content-grid');
  if (!grid) return;
  const list = filter === 'todos' ? CONTENT : CONTENT.filter(c => c.cat === filter);
  grid.innerHTML = list.map(c => `
    <div class="content-card" onclick="openContentModal(${c.id})">
      <div class="cc-thumb" style="background:${c.color}">${c.thumb}</div>
      <div class="cc-body">
        <div class="cc-cat">${c.cat}</div>
        <div class="cc-title">${c.titulo}</div>
        <div class="cc-desc">${c.desc.substring(0, 85)}...</div>
        <div class="cc-foot">
          <div class="cc-meta"><span>⏱ ${c.duracion}</span><span>📶 ${c.nivel}</span></div>
          <button class="btn-cc">Ver</button>
        </div>
      </div>
    </div>`).join('');
}

function filterContent(cat, btn) {
  document.querySelectorAll('.filter-bar .filter-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderContent(cat);
}

function openContentModal(id) {
  const c = CONTENT.find(x => x.id === id);
  if (!c) return;
  const thumb = document.getElementById('cm-thumb');
  thumb.style.background = c.color;
  thumb.textContent = c.thumb;
  document.getElementById('cm-title').textContent = c.titulo;
  document.getElementById('cm-desc').textContent = c.desc;
  const badge = (txt) => `<span style="background:var(--bg);border:1px solid var(--border);border-radius:100px;padding:4px 10px;font-size:.78rem;color:var(--text-muted)">${txt}</span>`;
  document.getElementById('cm-meta').innerHTML = badge('⏱ ' + c.duracion) + badge('👤 ' + c.instructor) + badge('📶 ' + c.nivel);
  openModal('modal-content');
}
