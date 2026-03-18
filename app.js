// app.js
import { auth } from './firebase.js';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

/* ── STATE ── */
const hr = new Date().getHours();
let isNight = hr >= 20 || hr < 6;

/* ── REFS ── */
const stageStart = document.getElementById('stage-start');
const stageNc    = document.getElementById('stage-nc');
const stageRoom  = document.getElementById('stage-room');
const veil       = document.getElementById('veil');
const modeTog    = document.getElementById('mode-tog');
const card       = document.getElementById('card');
const cL         = document.getElementById('cL');
const cR         = document.getElementById('cR');
const fabL       = document.getElementById('fabL');
const fabR       = document.getElementById('fabR');
const rod        = document.getElementById('rod');
const beam       = document.getElementById('beam');
const phNight    = document.getElementById('ph-night');
const phDay      = document.getElementById('ph-day');
const phTint     = document.getElementById('ph-tint');
const success    = document.getElementById('success');
const slMain     = document.getElementById('sl-main');
const slSub      = document.getElementById('sl-sub');
const dashboard  = document.getElementById('dashboard');
const formLogin  = document.getElementById('form-login');
const formReg    = document.getElementById('form-register');

/* ── CLOCK ── */
function tick() {
  const n = new Date();
  const el = document.getElementById('s-clock');
  if(el) el.textContent = String(n.getHours()).padStart(2,'0') + ':' + String(n.getMinutes()).padStart(2,'0');
}
tick(); setInterval(tick, 30000);

/* ── TIME HELPERS ── */
function timePart() {
  const h = new Date().getHours();
  if(h < 12) return 'Good Morning';
  if(h < 17) return 'Good Afternoon';
  return 'Good Evening';
}
function buildGreeting(name) {
  const h = new Date().getHours();
  const part = h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening';
  return `Good ${part}, ${name}. The city awaits.`;
}

/* ── APPLY MODE ── */
function applyMode(night) {
  isNight = night;
  const sClock   = document.getElementById('s-clock');
  const sGreet   = document.getElementById('s-greeting');
  const sBtn     = document.getElementById('s-btn');
  if(sClock)   sClock.className   = night ? 'night' : '';
  if(sGreet)   { sGreet.className = night ? 'night' : ''; sGreet.textContent = timePart(); }
  if(sBtn)     sBtn.className     = night ? 'night' : '';
  rod.className   = night ? 'night' : '';
  beam.className  = night ? 'night' : '';
  phNight.className = night ? 'show' : '';
  phDay.className   = night ? 'dim'  : '';
  phTint.className  = night ? 'night': '';
  fabL.className = night ? 'fab-n' : 'fab-d';
  fabR.className = night ? 'fab-n' : 'fab-d';
  const showing = card.classList.contains('show');
  card.className = [showing ? 'show' : '', night ? 'nc' : ''].filter(Boolean).join(' ');
  slMain.className = night ? 'night' : '';
  slSub.className  = night ? 'night' : '';
}
applyMode(isNight);
if(isNight) { stageStart.style.display='none'; stageNc.classList.add('show'); }

/* ── VEIL ── */
function flashVeil(cb, inMs=660, outMs=1050) {
  veil.style.transition = `opacity ${inMs/1000}s ease`;
  veil.classList.add('show');
  setTimeout(() => { cb(); veil.style.transition = `opacity ${outMs/1000}s ease`; veil.classList.remove('show'); }, inMs+80);
}

/* ── ENTER ROOM ── */
function enterRoom() {
  stageRoom.classList.add('show');
  modeTog.classList.add('show');
  setTimeout(() => card.classList.add('show'), 280);
}

/* ── RESET ── */
function reset() {
  cL.classList.remove('open'); cR.classList.remove('open');
  beam.classList.remove('show'); success.classList.remove('show');
  dashboard.classList.remove('show');
  card.style.transition=''; card.style.opacity=''; card.style.transform='';
  card.className = isNight ? 'nc' : '';
  showLoginForm(); clearFields(); clearErrors();
  document.getElementById('sign-btn').textContent='Sign In';
  document.getElementById('sign-btn').disabled=false;
  stageRoom.classList.remove('show');
  modeTog.classList.remove('show');
  document.querySelectorAll('.dash-card, .skill-card, .contact-card, .project-card').forEach(c => c.classList.remove('in'));
}

/* ── FORM HELPERS ── */
function showLoginForm()    { formLogin.style.display='block'; formReg.style.display='none'; }
function showRegisterForm() { formLogin.style.display='none'; formReg.style.display='block'; }
function clearFields() {
  ['login-email','login-password','reg-name','reg-email','reg-password'].forEach(id => {
    const el = document.getElementById(id); if(el) el.value='';
  });
}
function clearErrors() {
  ['login-error','reg-error'].forEach(id => { const el=document.getElementById(id); if(el) el.textContent=''; });
}
function setError(id, msg) { const el=document.getElementById(id); if(el) el.textContent=msg; }

/* ── DASHBOARD ── */
function showSuccess(name) {
  slMain.textContent = buildGreeting(name);
  success.classList.add('show');
  setTimeout(() => {
    flashVeil(() => {
      success.classList.remove('show');
      showDashboard(name);
    }, 700, 1000);
  }, 3200);
}

function showDashboard(name) {
  const h = new Date().getHours();
  const part = h<12?'morning':h<17?'afternoon':'evening';
  const greetEl = document.getElementById('dash-greeting');
  if(greetEl) greetEl.textContent = `Good ${part}, ${name}.`;
  dashboard.classList.add('show');

  // Set active section to home
  setActiveSection('home');

  // Stagger in home stats
  setTimeout(() => {
    document.querySelectorAll('.stat-card').forEach((c,i) => {
      setTimeout(() => c.style.opacity='1', i*80);
    });
  }, 300);
}

/* ── NAVIGATION ── */
function setActiveSection(name) {
  document.querySelectorAll('.nav-item').forEach(n => {
    n.classList.toggle('active', n.dataset.section === name);
  });
  document.querySelectorAll('.dash-section').forEach(s => {
    s.classList.toggle('active', s.id === `section-${name}`);
  });

  // Animate items into view
  setTimeout(() => {
    if(name === 'projects') {
      document.querySelectorAll('.project-card').forEach((c,i) => {
        setTimeout(() => c.classList.add('in'), i*120);
      });
    }
    if(name === 'skills') {
      document.querySelectorAll('.skill-card').forEach((c,i) => {
        setTimeout(() => { c.classList.add('in'); const fill=c.querySelector('.skill-fill'); if(fill) fill.style.width=fill.style.width; }, i*100);
      });
    }
    if(name === 'contact') {
      document.querySelectorAll('.contact-card').forEach((c,i) => {
        setTimeout(() => c.classList.add('in'), i*100);
      });
    }
  }, 50);
}

document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', () => setActiveSection(item.dataset.section));
});

/* ── SIGN IN ── */
document.getElementById('sign-btn').addEventListener('click', async () => {
  const email    = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value.trim();
  clearErrors();
  if(!email || !password) { card.classList.add('shake'); setTimeout(()=>card.classList.remove('shake'),400); return; }
  const btn = document.getElementById('sign-btn');
  btn.textContent='Signing in…'; btn.disabled=true;
  try {
    const result = await signInWithEmailAndPassword(auth, email, password);
    const name = result.user.displayName || email.split('@')[0];
    const dn = name.charAt(0).toUpperCase() + name.slice(1);
    cL.classList.add('open'); cR.classList.add('open'); beam.classList.add('show');
    card.style.transition='opacity .85s .2s, transform .85s .2s';
    card.style.opacity='0'; card.style.transform='translateY(-10px) scale(.98)';
    showSuccess(dn);
  } catch(err) {
    btn.textContent='Sign In'; btn.disabled=false;
    if(err.code==='auth/user-not-found')      setError('login-error','No account found with that email.');
    else if(err.code==='auth/wrong-password') setError('login-error','Incorrect password. Try again.');
    else if(err.code==='auth/invalid-email')  setError('login-error','Please enter a valid email address.');
    else if(err.code==='auth/invalid-credential') setError('login-error','Email or password is incorrect.');
    else setError('login-error','Something went wrong. Please try again.');
  }
});

/* ── REGISTER ── */
document.getElementById('reg-btn').addEventListener('click', async () => {
  const name     = document.getElementById('reg-name').value.trim();
  const email    = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value.trim();
  clearErrors();
  if(!name||!email||!password) { card.classList.add('shake'); setTimeout(()=>card.classList.remove('shake'),400); return; }
  if(password.length<6) { setError('reg-error','Password must be at least 6 characters.'); return; }
  const btn = document.getElementById('reg-btn');
  btn.textContent='Creating account…'; btn.disabled=true;
  try {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(result.user, { displayName: name });
    const dn = name.charAt(0).toUpperCase() + name.slice(1);
    cL.classList.add('open'); cR.classList.add('open'); beam.classList.add('show');
    card.style.transition='opacity .85s .2s, transform .85s .2s';
    card.style.opacity='0'; card.style.transform='translateY(-10px) scale(.98)';
    showSuccess(dn);
  } catch(err) {
    btn.textContent='Create Account'; btn.disabled=false;
    if(err.code==='auth/email-already-in-use') setError('reg-error','An account with this email already exists.');
    else if(err.code==='auth/invalid-email')   setError('reg-error','Please enter a valid email address.');
    else if(err.code==='auth/weak-password')   setError('reg-error','Password must be at least 6 characters.');
    else setError('reg-error','Something went wrong. Please try again.');
  }
});

/* ── TOGGLE FORMS ── */
document.getElementById('go-register').addEventListener('click', () => { clearErrors(); showRegisterForm(); });
document.getElementById('go-login').addEventListener('click',    () => { clearErrors(); showLoginForm(); });

/* ── LOGOUT ── */
document.getElementById('logout-btn').addEventListener('click', async () => {
  await signOut(auth);
  flashVeil(() => {
    reset();
    if(isNight) { stageNc.classList.remove('out'); stageNc.classList.add('show'); }
    else        { stageStart.style.display=''; stageStart.classList.remove('out'); }
  });
});

/* ── GET STARTED ── */
document.getElementById('s-btn').addEventListener('click', () => {
  flashVeil(() => {
    stageStart.classList.add('out');
    setTimeout(() => stageStart.style.display='none', 1300);
    enterRoom();
  });
});
document.getElementById('nc-btn').addEventListener('click', () => {
  flashVeil(() => {
    stageNc.classList.add('out');
    setTimeout(() => stageNc.classList.remove('show'), 900);
    enterRoom();
  });
});

/* ── MODE TOGGLE ── */
document.getElementById('mode-tog').addEventListener('click', () => {
  flashVeil(() => {
    reset(); applyMode(!isNight);
    if(isNight) { stageNc.classList.remove('out'); stageNc.classList.add('show'); }
    else        { stageStart.style.display=''; stageStart.classList.remove('out'); }
  });
});

/* ── AUTO LOGIN ── */
onAuthStateChanged(auth, (user) => {
  if(user) {
    const name = user.displayName || user.email.split('@')[0];
    const dn   = name.charAt(0).toUpperCase() + name.slice(1);
    stageStart.style.display='none';
    stageNc.classList.remove('show');
    stageRoom.classList.add('show');
    cL.classList.add('open'); cR.classList.add('open');
    beam.classList.add('show');
    modeTog.classList.add('show');
    showDashboard(dn);
  }
});

/* ── PARALLAX ── */
let tx=0, ty=0, cx=0, cy=0;
document.addEventListener('mousemove', e => {
  tx=(e.clientX/window.innerWidth -.5)*22;
  ty=(e.clientY/window.innerHeight-.5)*12;
});
(function loop() {
  requestAnimationFrame(loop);
  cx+=(tx-cx)*.055; cy+=(ty-cy)*.055;
  const p=document.getElementById('px');
  if(p) p.style.transform=`translate(${cx}px,${cy}px)`;
})();
window.addEventListener('deviceorientation', e => {
  if(e.gamma!=null) tx=e.gamma*.55;
  if(e.beta !=null) ty=(e.beta-45)*.32;
}, {passive:true});