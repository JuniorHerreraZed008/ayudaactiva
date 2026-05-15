/* auth.js — Registro, login, validación de edad */
let currentStep=1,formData={};
function calcAge(dob){const d=new Date(dob),n=new Date();let a=n.getFullYear()-d.getFullYear();if(n.getMonth()<d.getMonth()||(n.getMonth()===d.getMonth()&&n.getDate()<d.getDate()))a--;return a;}
function validateStep1(){
  const nombre=document.getElementById('reg-nombre').value.trim();
  const ci=document.getElementById('reg-ci').value.trim();
  const genero=document.getElementById('reg-genero').value;
  const dob=document.getElementById('reg-nacimiento').value;
  const dep=document.getElementById('reg-departamento').value;
  const ciudad=document.getElementById('reg-ciudad').value.trim();
  if(!nombre||nombre.length<3)return showErr('Ingresa tu nombre completo.',true,'reg-nombre');
  if(!ci||ci.length<5)return showErr('Ingresa un número de carnet válido.',true,'reg-ci');
  if(!genero)return showErr('Selecciona tu género.');
  if(!dob)return showErr('Ingresa tu fecha de nacimiento.',true,'reg-nacimiento');
  const edad=calcAge(dob);
  if(edad<50){
    document.getElementById('modal-edad-msg').textContent=`Tienes ${edad} año${edad!==1?'s':''}. Ayuda Activa está diseñada exclusivamente para personas de 50 años o más.`;
    document.getElementById('modal-edad-detail').innerHTML=`<strong>Tu edad:</strong> ${edad} años<br><strong>Edad mínima:</strong> 50 años<br><br>Te invitamos a regresar cuando tengas 50 o más años.`;
    openModal('modal-edad');return;
  }
  const hint=document.getElementById('age-hint');
  hint.textContent=`✓ Edad verificada: ${edad} años — Apto para Ayuda Activa`;
  hint.className='fhint ok';
  if(!dep)return showErr('Selecciona tu departamento.');
  if(!ciudad||ciudad.length<2)return showErr('Ingresa tu ciudad.',true,'reg-ciudad');
  Object.assign(formData,{nombre,ci,genero,fechaNacimiento:dob,edad,departamento:dep,ciudad});
  goToStep(2);
}
function validateStep2(){
  const email=document.getElementById('reg-email').value.trim();
  const tel=document.getElementById('reg-telefono').value.trim().replace(/\s/g,'');
  const ocu=document.getElementById('reg-ocupacion').value;
  const emg=document.getElementById('reg-emergencia').value.trim();
  if(!email||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return showErr('Ingresa un correo válido.',true,'reg-email');
  if(!tel||!/^[678]\d{7}$/.test(tel))return showErr('Ingresa un celular boliviano válido (8 dígitos).',true,'reg-telefono');
  Object.assign(formData,{email,telefono:tel,ocupacion:ocu||null,emergencia:emg||null});
  goToStep(3);
}
function registerUser(){
  const username=document.getElementById('reg-username').value.trim();
  const pw=document.getElementById('reg-password').value;
  const pw2=document.getElementById('reg-password2').value;
  const terms=document.getElementById('reg-terms').checked;
  const news=document.getElementById('reg-news').checked;
  if(!username||!/^[a-zA-Z0-9_]{3,30}$/.test(username))return showErr('Usuario inválido: letras, números y _ (3-30 caracteres).',true,'reg-username');
  if(!Storage.isUsernameAvailable(username))return showErr('Este nombre de usuario ya está en uso.',true,'reg-username');
  if(!pw||pw.length<8)return showErr('La contraseña debe tener al menos 8 caracteres.',true,'reg-password');
  if(pw!==pw2)return showErr('Las contraseñas no coinciden.',true,'reg-password2');
  if(!terms)return showErr('Debes aceptar los términos y condiciones.');
  Object.assign(formData,{username,password:pw,newsletter:news});
  const r=Storage.register(formData);
  if(!r.ok)return showErr(r.error);
  Storage.saveSession(r.user);
  const first=formData.nombre.split(' ')[0];
  document.getElementById('modal-success-msg').innerHTML=`¡Hola <strong>${first}</strong>! Tu cuenta fue creada. Bienvenido/a a la comunidad. 🎉`;
  openModal('modal-success');
}
function loginUser(){
  const id=document.getElementById('login-id').value.trim();
  const pw=document.getElementById('login-pw').value;
  const err=document.getElementById('login-err');
  err.classList.add('hidden');
  if(!id||!pw){err.textContent='Completa todos los campos.';err.classList.remove('hidden');return;}
  const r=Storage.login(id,pw);
  if(!r.ok){
    err.textContent='❌ '+r.error;err.classList.remove('hidden');
    const box=document.querySelector('#screen-login .auth-form-inner');
    box.style.animation='shake .4s ease';setTimeout(()=>box.style.animation='',400);
    return;
  }
  Storage.saveSession(r.user);renderApp(r.user);showScreen('screen-app');
}
function goToStep(n){
  document.querySelectorAll('.form-step').forEach(s=>s.classList.remove('active'));
  document.getElementById('step-'+n).classList.add('active');
  for(let i=1;i<=3;i++){
    const el=document.getElementById('sti-'+i);
    el.classList.remove('active','done');
    if(i<n)el.classList.add('done');
    else if(i===n)el.classList.add('active');
  }
  currentStep=n;
  document.querySelector('.auth-form-area').scrollTop=0;
}
let uTimeout;
function checkUsername(v){
  clearTimeout(uTimeout);
  const s=document.getElementById('username-status');
  if(!v){s.textContent='Solo letras, números y _ (mínimo 3 caracteres)';s.className='fhint';return;}
  if(!/^[a-zA-Z0-9_]{3,30}$/.test(v)){s.textContent='❌ Solo letras, números y guión bajo';s.className='fhint err';return;}
  s.textContent='Verificando...';s.className='fhint';
  uTimeout=setTimeout(()=>{
    if(Storage.isUsernameAvailable(v)){s.textContent='✓ Disponible';s.className='fhint ok';}
    else{s.textContent='❌ Ya en uso, prueba otro';s.className='fhint err';}
  },600);
}
function checkPasswordStrength(pw){
  const fill=document.getElementById('pw-fill'),lbl=document.getElementById('pw-label');
  if(!pw){fill.style.width='0';lbl.textContent='Ingresa una contraseña segura';return;}
  let sc=0;
  if(pw.length>=8)sc++;if(pw.length>=12)sc++;if(/[A-Z]/.test(pw))sc++;if(/[0-9]/.test(pw))sc++;if(/[^A-Za-z0-9]/.test(pw))sc++;
  const lvl=[{w:'20%',c:'#DC2626',t:'Muy débil'},{w:'40%',c:'#EA580C',t:'Débil'},{w:'60%',c:'#D97706',t:'Regular'},{w:'80%',c:'#16A34A',t:'Fuerte'},{w:'100%',c:'#047857',t:'Muy fuerte'}];
  const l=lvl[Math.min(sc-1,4)]||lvl[0];
  fill.style.width=l.w;fill.style.background=l.c;lbl.textContent=l.t;
}
function togglePassword(id,btn){
  const i=document.getElementById(id);i.type=i.type==='password'?'text':'password';
  btn.querySelector('svg circle').setAttribute('r',i.type==='text'?'0':'2.5');
}
function showErr(msg,highlight,fieldId){
  if(highlight&&fieldId){const el=document.getElementById(fieldId);if(el){el.classList.add('err');el.focus();setTimeout(()=>el.classList.remove('err'),2000);}}
  document.getElementById('modal-err-title').textContent='Campo requerido';
  document.getElementById('modal-err-msg').textContent=msg;
  openModal('modal-error');
}
const shakeCSS=document.createElement('style');
shakeCSS.textContent='@keyframes shake{0%,100%{transform:translateX(0)}20%{transform:translateX(-8px)}40%{transform:translateX(8px)}60%{transform:translateX(-5px)}80%{transform:translateX(5px)}}';
document.head.appendChild(shakeCSS);
