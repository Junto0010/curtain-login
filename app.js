// app.js
// ─────────────────────────────────────────────────────────────
// Import Firebase auth functions
// ─────────────────────────────────────────────────────────────
import { auth } from './firebase.js';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

// ─────────────────────────────────────────────────────────────
// STATE
// ─────────────────────────────────────────────────────────────
const hr = new Date().getHours();
let isNight = hr >= 20 || hr < 6;

// ─────────────────────────────────────────────────────────────
// ELEMENT REFS
// ─────────────────────────────────────────────────────────────
const stageStart  = document.getElementById('stage-start');
const stageNc     = document.getElementById('stage-nc');
const stageRoom   = document.getElementById('stage-room');
const veil        = document.getElementById('veil');
const modeTog     = document.getElementById('mode-tog');
const card        = document.getElementById('card');
const cL          = document.getElementById('cL');
const cR          = document.getElementById('cR');
const fabL        = document.getElementById('fabL');
const fabR        = document.getElementById('fabR');
const rod         = document.getElementById('rod');
const beam        = document.getElementById('beam');
const phNight     = document.getElementById('ph-night');
const phDay       = document.getElementById('ph-day');
const phTint      = document.getElementById('ph-tint');
const success     = document.getElementById('success');
const slMain      = document.getElementById('sl-main');
const slSub       = document.getElementById('sl-sub');
const dashboard   = document.getElementById('dashboard');
const formLogin   = document.getElementById('form-login');
const formReg     = document.getElementById('form-register');

// ─────────────────────────────────────────────────────────────
// CLOCK — updates every 30s
// ─────────────────────────────────────────────────────────────
function tick() {
  const n = new Date();
  document.getElementById('s-clock').textContent =
    String(n.getHours()).padStart(2, '0') + ':' +
    String(n.getMinutes()).padStart(2, '0');
}
tick();
setInterval(tick, 30000);

// ─────────────────────────────────────────────────────────────
// TIME OF DAY HELPERS
// ─────────────────────────────────────────────────────────────
function timePart() {
  const h = new Date().getHours();
  if (h < 12) return 'Good Morning';
  if (h < 17) return 'Good Afternoon';
  return 'Good Evening';
}

function buildGreeting(name) {
  const h = new Date().getHours();
  const part = h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening';
  return `Good ${part}${name ? ', ' + name : ''}. The city awaits.`;
}

// ─────────────────────────────────────────────────────────────
// APPLY DAY / NIGHT MODE
// ─────────────────────────────────────────────────────────────
function applyMode(night) {
  isNight = night;

  // Start screen
  const sClock   = document.getElementById('s-clock');
  const sGreeting = document.getElementById('s-greeting');
  const sBtn      = document.getElementById('s-btn');
  sClock.className    = night ? 'night' : '';
  sGreeting.className = night ? 'night' : '';
  sGreeting.textContent = timePart();
  sBtn.className      = night ? 'night' : '';

  // Room elements
  rod.className   = night ? 'night' : '';
  beam.className  = night ? 'night' : '';

  // Photo
  phNight.className = night ? 'show' : '';
  phDay.className   = night ? 'dim'  : '';
  phTint.className  = night ? 'night': '';

  // Curtain fabric
  fabL.className = night ? 'fab-n' : 'fab-d';
  fabR.className = night ? 'fab-n' : 'fab-d';

  // Card — keep 'show' class if it's already showing
  const isShowing = card.classList.contains('show');
  card.className = [isShowing ? 'show' : '', night ? 'nc' : ''].filter(Boolean).join(' ');

  // Success message colours
  slMain.className = night ? 'night' : '';
  slSub.className  = night ? 'night' : '';
}

// Run on load
applyMode(isNight);

// Night skips the day start screen
if (isNight) {
  stageStart.style.display = 'none';
  stageNc.classList.add('show');
}

// ─────────────────────────────────────────────────────────────
// VEIL TRANSITION HELPER
// Fades to black, runs callback, fades back in
// ─────────────────────────────────────────────────────────────
function flashVeil(callback, inMs = 660, outMs = 1050) {
  veil.style.transition = `opacity ${inMs / 1000}s ease`;
  veil.classList.add('show');
  setTimeout(() => {
    callback();
    veil.style.transition = `opacity ${outMs / 1000}s ease`;
    veil.classList.remove('show');
  }, inMs + 80);
}

// ─────────────────────────────────────────────────────────────
// ENTER ROOM
// ─────────────────────────────────────────────────────────────
function enterRoom() {
  stageRoom.classList.add('show');
  modeTog.classList.add('show');
  setTimeout(() => card.classList.add('show'), 280);
}

// ─────────────────────────────────────────────────────────────
// RESET — go back to start
// ─────────────────────────────────────────────────────────────
function reset() {
  cL.classList.remove('open');
  cR.classList.remove('open');
  beam.classList.remove('show');
  success.classList.remove('show');
  dashboard.classList.remove('show');

  // Reset card
  card.style.transition = '';
  card.style.opacity    = '';
  card.style.transform  = '';
  card.className = isNight ? 'nc' : '';

  // Reset form
  showLoginForm();
  clearFields();
  clearErrors();

  // Reset button
  document.getElementById('sign-btn').textContent = 'Sign In';
  document.getElementById('sign-btn').disabled = false;

  stageRoom.classList.remove('show');
  modeTog.classList.remove('show');
}

// ─────────────────────────────────────────────────────────────
// FORM HELPERS
// ─────────────────────────────────────────────────────────────
function showLoginForm() {
  formLogin.style.display = 'block';
  formReg.style.display   = 'none';
}

function showRegisterForm() {
  formLogin.style.display = 'none';
  formReg.style.display   = 'block';
}

function clearFields() {
  document.getElementById('login-email').value    = '';
  document.getElementById('login-password').value = '';
  document.getElementById('reg-name').value       = '';
  document.getElementById('reg-email').value      = '';
  document.getElementById('reg-password').value   = '';
}

function clearErrors() {
  document.getElementById('login-error').textContent = '';
  document.getElementById('reg-error').textContent   = '';
}

function setError(elId, msg) {
  document.getElementById(elId).textContent = msg;
}

// ─────────────────────────────────────────────────────────────
// SUCCESS + DASHBOARD
// ─────────────────────────────────────────────────────────────
function showSuccess(name) {
  slMain.textContent = buildGreeting(name);
  success.classList.add('show');

  // After success message, fade to dashboard
  setTimeout(() => {
    flashVeil(() => {
      success.classList.remove('show');
      showDashboard(name);
    }, 700, 1000);
  }, 3200);
}

function showDashboard(name) {
  // Personalise
  const h = new Date().getHours();
  const part = h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening';
  document.getElementById('dash-greeting').textContent =
    `Good ${part}, ${name}.`;
  document.getElementById('dash-name').textContent = name;

  dashboard.classList.add('show');

  // Stagger cards in
  setTimeout(() => {
    document.querySelectorAll('.dash-card').forEach((c, i) => {
      setTimeout(() => c.classList.add('in'), i * 100);
    });
  }, 300);
}

// ─────────────────────────────────────────────────────────────
// FIREBASE AUTH — SIGN IN
// ─────────────────────────────────────────────────────────────
document.getElementById('sign-btn').addEventListener('click', async () => {
  const email    = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value.trim();

  clearErrors();

  if (!email || !password) {
    card.classList.add('shake');
    setTimeout(() => card.classList.remove('shake'), 400);
    return;
  }

  const btn = document.getElementById('sign-btn');
  btn.textContent = 'Signing in…';
  btn.disabled    = true;

  try {
    const result = await signInWithEmailAndPassword(auth, email, password);
    const user   = result.user;
    const name   = user.displayName || email.split('@')[0];
    const displayName = name.charAt(0).toUpperCase() + name.slice(1);

    // Open curtains
    cL.classList.add('open');
    cR.classList.add('open');
    beam.classList.add('show');

    // Fade out card
    card.style.transition = 'opacity .85s .2s, transform .85s .2s';
    card.style.opacity    = '0';
    card.style.transform  = 'translateY(-10px) scale(.98)';

    // Show success then dashboard
    showSuccess(displayName);

  } catch (err) {
    btn.textContent = 'Sign In';
    btn.disabled    = false;

    // Friendly error messages
    if (err.code === 'auth/user-not-found')      setError('login-error', 'No account found with that email.');
    else if (err.code === 'auth/wrong-password')  setError('login-error', 'Incorrect password. Try again.');
    else if (err.code === 'auth/invalid-email')   setError('login-error', 'Please enter a valid email address.');
    else if (err.code === 'auth/invalid-credential') setError('login-error', 'Email or password is incorrect.');
    else setError('login-error', 'Something went wrong. Please try again.');
  }
});

// ─────────────────────────────────────────────────────────────
// FIREBASE AUTH — REGISTER
// ─────────────────────────────────────────────────────────────
document.getElementById('reg-btn').addEventListener('click', async () => {
  const name     = document.getElementById('reg-name').value.trim();
  const email    = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value.trim();

  clearErrors();

  if (!name || !email || !password) {
    card.classList.add('shake');
    setTimeout(() => card.classList.remove('shake'), 400);
    return;
  }

  if (password.length < 6) {
    setError('reg-error', 'Password must be at least 6 characters.');
    return;
  }

  const btn = document.getElementById('reg-btn');
  btn.textContent = 'Creating account…';
  btn.disabled    = true;

  try {
    const result = await createUserWithEmailAndPassword(auth, email, password);

    // Save display name to Firebase
    await updateProfile(result.user, { displayName: name });

    const displayName = name.charAt(0).toUpperCase() + name.slice(1);

    // Open curtains
    cL.classList.add('open');
    cR.classList.add('open');
    beam.classList.add('show');

    // Fade out card
    card.style.transition = 'opacity .85s .2s, transform .85s .2s';
    card.style.opacity    = '0';
    card.style.transform  = 'translateY(-10px) scale(.98)';

    // Show success then dashboard
    showSuccess(displayName);

  } catch (err) {
    btn.textContent = 'Create Account';
    btn.disabled    = false;

    if (err.code === 'auth/email-already-in-use') setError('reg-error', 'An account with this email already exists.');
    else if (err.code === 'auth/invalid-email')   setError('reg-error', 'Please enter a valid email address.');
    else if (err.code === 'auth/weak-password')   setError('reg-error', 'Password must be at least 6 characters.');
    else setError('reg-error', 'Something went wrong. Please try again.');
  }
});

// ─────────────────────────────────────────────────────────────
// TOGGLE LOGIN / REGISTER
// ─────────────────────────────────────────────────────────────
document.getElementById('go-register').addEventListener('click', () => {
  clearErrors();
  showRegisterForm();
});

document.getElementById('go-login').addEventListener('click', () => {
  clearErrors();
  showLoginForm();
});

// ─────────────────────────────────────────────────────────────
// LOGOUT
// ─────────────────────────────────────────────────────────────
document.getElementById('logout-btn').addEventListener('click', async () => {
  await signOut(auth);
  flashVeil(() => {
    // Reset dashboard cards
    document.querySelectorAll('.dash-card').forEach(c => c.classList.remove('in'));
    reset();

    // Go back to appropriate start screen
    if (isNight) {
      stageNc.classList.remove('out');
      stageNc.classList.add('show');
    } else {
      stageStart.style.display = '';
      stageStart.classList.remove('out');
    }
  });
});

// ─────────────────────────────────────────────────────────────
// GET STARTED BUTTONS
// ─────────────────────────────────────────────────────────────
document.getElementById('s-btn').addEventListener('click', () => {
  flashVeil(() => {
    stageStart.classList.add('out');
    setTimeout(() => stageStart.style.display = 'none', 1300);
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

// ─────────────────────────────────────────────────────────────
// MODE TOGGLE (day / night)
// ─────────────────────────────────────────────────────────────
document.getElementById('mode-tog').addEventListener('click', () => {
  const goNight = !isNight;
  flashVeil(() => {
    reset();
    applyMode(goNight);
    if (goNight) {
      stageNc.classList.remove('out');
      stageNc.classList.add('show');
    } else {
      stageStart.style.display = '';
      stageStart.classList.remove('out');
    }
  });
});

// ─────────────────────────────────────────────────────────────
// FIREBASE AUTH STATE — auto-login if user is already signed in
// ─────────────────────────────────────────────────────────────
onAuthStateChanged(auth, (user) => {
  if (user) {
    // User is already logged in (e.g. page refresh)
    const name = user.displayName || user.email.split('@')[0];
    const displayName = name.charAt(0).toUpperCase() + name.slice(1);

    // Skip animation — go straight to dashboard
    stageStart.style.display = 'none';
    stageNc.classList.remove('show');
    stageRoom.classList.add('show');
    cL.classList.add('open');
    cR.classList.add('open');
    beam.classList.add('show');
    modeTog.classList.add('show');

    showDashboard(displayName);
  }
});

// ─────────────────────────────────────────────────────────────
// MOUSE PARALLAX
// ─────────────────────────────────────────────────────────────
let tx = 0, ty = 0, cx = 0, cy = 0;

document.addEventListener('mousemove', e => {
  tx = (e.clientX / window.innerWidth  - 0.5) * 22;
  ty = (e.clientY / window.innerHeight - 0.5) * 12;
});

(function loop() {
  requestAnimationFrame(loop);
  cx += (tx - cx) * 0.055;
  cy += (ty - cy) * 0.055;
  const p = document.getElementById('px');
  if (p) p.style.transform = `translate(${cx}px, ${cy}px)`;
})();

// Gyroscope for mobile
window.addEventListener('deviceorientation', e => {
  if (e.gamma != null) tx = e.gamma * 0.55;
  if (e.beta  != null) ty = (e.beta - 45) * 0.32;
}, { passive: true });