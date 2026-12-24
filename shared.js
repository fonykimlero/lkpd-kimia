/* ============================================================
 * shared.js — Kimiaero Mini-LMS
 * Berisi: Auth, Progress tracking, Auto-submit ke spreadsheet
 * Dipakai oleh: index.html + 5 modul HTML
 * ============================================================ */

// === KONFIGURASI ===
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzgjxcnMfEXBqxtFuvrnaKuNdh3mpTAcg1Ge2-b_2F-CoyUxPaIlcWn_a4ivF6AwLhU/exec";  // <-- PASTE URL DI SINI

const MODULES = [
    { id: 'm1', code: 'modul-1-konsep.html',     name: 'Konsep Reaksi Dinamis',     icon: 'fa-atom',           color: 'blue'   },
    { id: 'm2', code: 'modul-2-kc-kp.html',       name: 'Tetapan Kc & Kp',           icon: 'fa-calculator',     color: 'teal'   },
    { id: 'm3', code: 'modul-3-chatelier.html',   name: 'Asas Le Chatelier',         icon: 'fa-scale-balanced', color: 'orange' },
    { id: 'm4', code: 'modul-4-aplikasi.html',    name: 'Aplikasi di Dunia Nyata',   icon: 'fa-industry',       color: 'purple' },
    { id: 'm5', code: 'modul-5-evaluasi.html',    name: 'Evaluasi & Refleksi',       icon: 'fa-clipboard-check',color: 'rose'   }
];

// === AUTH ===
const STORAGE_USER_KEY = 'kimiero_user';

function login(nama, kelas, absen, nis) {
    const user = {
        nama: nama.trim(),
        kelas: kelas.trim(),
        absen: absen.trim(),
        nis: nis.trim(),
        loginAt: new Date().toISOString()
    };
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(user));
    return user;
}

function logout() {
    localStorage.removeItem(STORAGE_USER_KEY);
    window.location.href = 'index.html';
}

function getCurrentUser() {
    try {
        const raw = localStorage.getItem(STORAGE_USER_KEY);
        if (!raw) return null;
        return JSON.parse(raw);
    } catch (e) { return null; }
}

function isLoggedIn() {
    return getCurrentUser() !== null;
}

function requireLogin() {
    if (!isLoggedIn()) {
        alert('Kamu harus login dulu untuk mengakses modul.');
        window.location.href = 'index.html';
        return false;
    }
    return true;
}

// === PROGRESS TRACKING (USER-AWARE) ===
// Key sekarang include NIS user supaya progress tidak bocor antar akun
const STORAGE_PROGRESS_PREFIX = 'kimiero_progress_';
const STORAGE_INPUT_PREFIX = 'kimiero_inputs_';

function getProgressKey(moduleId) {
    const user = getCurrentUser();
    if (!user || !user.nis) return null;
    return STORAGE_PROGRESS_PREFIX + user.nis + '_' + moduleId;
}

function getInputKey(moduleId) {
    const user = getCurrentUser();
    if (!user || !user.nis) return null;
    return STORAGE_INPUT_PREFIX + user.nis + '_' + moduleId;
}

function getModuleProgress(moduleId) {
    const key = getProgressKey(moduleId);
    if (!key) return null;
    try {
        const raw = localStorage.getItem(key);
        if (!raw) return null;
        return JSON.parse(raw);
    } catch (e) { return null; }
}

function isModuleCompleted(moduleId) {
    const p = getModuleProgress(moduleId);
    return p && p.completed === true;
}

function isModuleUnlocked(moduleId) {
    if (moduleId === 'm1') return true;
    const idx = MODULES.findIndex(m => m.id === moduleId);
    if (idx <= 0) return true;
    const prevModule = MODULES[idx - 1];
    return isModuleCompleted(prevModule.id);
}

function markModuleComplete(moduleId, scoreData) {
    const key = getProgressKey(moduleId);
    if (!key) return null;
    const progress = {
        completed: true,
        score: scoreData?.totalScore ?? null,
        pgScore: scoreData?.pgScore ?? null,
        essayScore: scoreData?.essayScore ?? null,
        detail: scoreData?.detail ?? '',
        completedAt: new Date().toISOString()
    };
    localStorage.setItem(key, JSON.stringify(progress));
    return progress;
}

function getOverallProgress() {
    const completed = MODULES.filter(m => isModuleCompleted(m.id)).length;
    return {
        completed: completed,
        total: MODULES.length,
        percentage: Math.round(completed / MODULES.length * 100)
    };
}

// === AUTO-SUBMIT KE SPREADSHEET ===
async function submitToSpreadsheet(scoreData) {
    if (!GOOGLE_SCRIPT_URL || GOOGLE_SCRIPT_URL.trim() === "") {
        return { success: false, reason: "not_configured" };
    }
    const user = getCurrentUser();
    if (!user) {
        return { success: false, reason: "not_logged_in" };
    }
    const payload = {
        waktu: new Date().toLocaleString('id-ID'),
        nama: user.nama,
        kelas: user.kelas,
        absen: user.absen,
        nis: user.nis,
        modul: scoreData.moduleId,
        modulNama: scoreData.moduleName,
        skorPG: scoreData.pgScore ?? 0,
        skorEssay: scoreData.essayScore ?? 0,
        skorTotal: scoreData.totalScore ?? 0,
        detail: scoreData.detail ?? ''
    };
    try {
        await fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams(payload).toString()
        });
        return { success: true };
    } catch (err) {
        console.error('Submit error:', err);
        return { success: false, reason: "network_error", error: err.message };
    }
}

// === AUTO-SAVE INPUT (USER-AWARE) ===
function saveModuleInputs(moduleId) {
    const key = getInputKey(moduleId);
    if (!key) return;
    const data = {};
    document.querySelectorAll('input[type="text"], input[type="number"], textarea, select').forEach(el => {
        const id = el.id || el.name;
        if (!id) return;
        if (el.type === 'radio') {
            if (el.checked) data['radio_' + el.name] = el.value;
            return;
        }
        if (el.type === 'checkbox') {
            const cbKey = 'cb_' + (el.id || el.name);
            data[cbKey] = el.checked;
            return;
        }
        data[id] = el.value;
    });
    localStorage.setItem(key, JSON.stringify(data));
}

function restoreModuleInputs(moduleId) {
    const key = getInputKey(moduleId);
    if (!key) return false;
    try {
        const raw = localStorage.getItem(key);
        if (!raw) return false;
        const data = JSON.parse(raw);
        let count = 0;
        document.querySelectorAll('input[type="text"], input[type="number"], textarea, select').forEach(el => {
            const id = el.id || el.name;
            if (!id) return;
            if (el.type === 'radio') {
                const rk = 'radio_' + el.name;
                if (data[rk] !== undefined && el.value === data[rk]) {
                    el.checked = true;
                    count++;
                }
                return;
            }
            if (el.type === 'checkbox') return;
            if (data[id] !== undefined && data[id] !== '') {
                el.value = data[id];
                count++;
            }
        });
        document.querySelectorAll('input[type="checkbox"]').forEach(el => {
            const cbKey = 'cb_' + (el.id || el.name);
            if (cbKey && data[cbKey] !== undefined) el.checked = data[cbKey];
        });
        return count > 0;
    } catch (e) { return false; }
}

// === HELPER UI ===
function showToast(message, type = 'success') {
    const colors = {
        success: 'bg-emerald-600',
        error: 'bg-rose-600',
        info: 'bg-blue-600'
    };
    const toast = document.createElement('div');
    toast.className = `fixed bottom-4 right-4 ${colors[type]} text-white px-4 py-2 rounded-lg shadow-lg text-sm font-semibold opacity-0 translate-y-2 transition-all duration-300 z-[200]`;
    toast.innerHTML = message;
    document.body.appendChild(toast);
    setTimeout(() => {
        toast.classList.remove('opacity-0', 'translate-y-2');
        toast.classList.add('opacity-100', 'translate-y-0');
    }, 10);
    setTimeout(() => {
        toast.classList.add('opacity-0', 'translate-y-2');
        toast.classList.remove('opacity-100', 'translate-y-0');
        setTimeout(() => toast.remove(), 300);
    }, 2500);
}

// === INIT: Pasang auto-save listener di modul pages ===
window.addEventListener('DOMContentLoaded', () => {
    const body = document.body;
    const moduleId = body?.dataset?.module;
    if (!moduleId) return;
    
    if (!requireLogin()) return;
    
    const restored = restoreModuleInputs(moduleId);
    if (restored) {
        setTimeout(() => showToast('Progress tersimpan sebelumnya dipulihkan', 'info'), 800);
    }
    
    document.addEventListener('input', (e) => {
        if (e.target.matches('input, textarea, select')) {
            saveModuleInputs(moduleId);
        }
    });
    document.addEventListener('change', (e) => {
        if (e.target.matches('input[type="radio"], input[type="checkbox"], select')) {
            saveModuleInputs(moduleId);
        }
    });
});
