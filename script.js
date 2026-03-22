// Main script - login first, data later
// loadData(); MOVED - prevents login blocking

// Login functions
const ADMIN_USER = 'admin';
const ADMIN_PASS = '123456';

function checkLogin() {
  console.log('🔍 checkLogin called');
  
  let isLoggedIn = sessionStorage.getItem('isLoggedIn') === 'true';
  
  // Fallback to localStorage
  if (!isLoggedIn) {
    isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    if (isLoggedIn) {
      console.log('✅ Using localStorage login');
      // Sync to sessionStorage
      try {
        sessionStorage.setItem('isLoggedIn', 'true');
      } catch(e) {
        console.log('⚠️ Cannot sync to sessionStorage');
      }
    }
  }
  
  const mainContent = document.getElementById('main-content');
  const loginSection = document.getElementById('login-section');
  
  console.log('Login status:', isLoggedIn, 'Elements:', !!mainContent, !!loginSection);
  
  if (isLoggedIn && mainContent && loginSection) {
    mainContent.classList.remove('hidden');
    loginSection.classList.add('hidden');
    showSection('dashboard');
    updateDashboard();
    console.log('✅ Login success - dashboard shown');
  } else if (!isLoggedIn && loginSection) {
    mainContent?.classList.add('hidden');
    loginSection.classList.remove('hidden');
    console.log('📱 Showing login screen');
  } else {
    console.error('❌ DOM elements missing - retrying...');
    setTimeout(checkLogin, 500);
  }
}

function handleLogin(e) {
  e.preventDefault();
  console.log('🔑 handleLogin called');
  
  const usernameEl = document.getElementById('login-username');
  const passwordEl = document.getElementById('login-password');
  
  if (!usernameEl || !passwordEl) {
    console.error('❌ Login inputs missing!');
    alert('خطأ في النموذج!');
    return;
  }
  
  const username = usernameEl.value.trim();
  const password = passwordEl.value.trim();
  
  console.log('Login attempt:', username, password);
  
  if (username === ADMIN_USER && password === ADMIN_PASS) {
    try {
      // Try sessionStorage first
      sessionStorage.setItem('isLoggedIn', 'true');
      console.log('✅ sessionStorage set');
    } catch (e) {
      // Fallback to localStorage
      localStorage.setItem('isLoggedIn', 'true');
      console.log('✅ localStorage fallback set');
    }
    
    // Clear form + hide any error
    usernameEl.value = '';
    passwordEl.value = '';
    hideLoginError();
    
    checkLogin();
    console.log('🎉 Login success - redirecting');

  } else {
    // Shake animation + sound
    const form = e.target;
    form.style.animation = 'shake 0.5s';
    setTimeout(() => form.style.animation = '', 500);
    showLoginError();
    console.log('❌ Login failed');
  }
}

function showLoginError()
 {
  const errorDiv = document.getElementById('login-error');
  if (errorDiv) {
    errorDiv.classList.remove('hidden');
    // Shake form
    const form = document.querySelector('#login-form');
    form.classList.add('animate-pulse');
    setTimeout(() => form.classList.remove('animate-pulse'), 500);
    // Auto-hide after 5s
    setTimeout(() => {
      errorDiv.classList.add('hidden');
    }, 5000);
  }
}

function hideLoginError() {
  const errorDiv = document.getElementById('login-error');
  if (errorDiv) errorDiv.classList.add('hidden');
}



function logout() {
  if (confirm('هل تريد تسجيل الخروج؟')) {
    sessionStorage.removeItem('isLoggedIn');
    checkLogin();
  }
}

// 🔧 FIXED LOGIN INIT - PRIORITY: Attach listeners FIRST
document.addEventListener('DOMContentLoaded', async () => {
  console.log('🚀 DOMContentLoaded - Starting login fix init');
  
  // STEP 1: ATTACH LOGIN FORM FIRST - CRITICAL
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', handleLogin);
    console.log('✅ Login form listener attached');
  } else {
    console.error('❌ login-form NOT FOUND!');
  }
  
  // STEP 2: SessionStorage check + warning banner
  let sessionStorageOK = true;
  try {
    sessionStorage.setItem('test', 'test');
    sessionStorage.removeItem('test');
    console.log('✅ sessionStorage working');
  } catch (e) {
    console.error('❌ sessionStorage BLOCKED:', e);
    sessionStorageOK = false;
    showStorageWarning();
  }

  
  // STEP 3: Safe Firebase load (non-blocking for login)
  (async () => {
    try {
      await window.firebaseReady;
      await loadData();
      console.log('✅ Firebase data loaded');
    } catch (e) {
      console.error('⚠️ Firebase failed, using fallback:', e);
    }
  })();
  
  // STEP 4: Safe checkLogin with visual debug
  setTimeout(() => {
    checkLogin();
    console.log('✅ Initial checkLogin called');
  }, 100);
  
  // STEP 5: Other listeners
  setupEventListeners();
  console.log('🎉 Login-ready app fully initialized');
});

// Storage warning banner function
function showStorageWarning() {
  const loginContainer = document.querySelector('#login-section .bg-white\\/30');
  if (loginContainer && !loginContainer.querySelector('.storage-warning')) {
    const warning = document.createElement('div');
    warning.className = 'storage-warning bg-yellow-500/90 text-black p-3 rounded-xl mb-4 text-sm font-bold animate-pulse border-2 border-yellow-400/70';
    warning.innerHTML = '⚠️ <strong>ملاحظة:</strong> المتصفح يحظر sessionStorage، يتم استخدام localStorage بدلاً منه (قد يستمر تسجيل الدخول عبر جلسات متعددة)';
    loginContainer.insertBefore(warning, loginContainer.firstChild.nextSibling);
  }
}




function initApp() {
  showSection('dashboard');
  updateDashboard();
  setupEventListeners();
  updateStudentsList();
}

function setupEventListeners() {
  // Login - already attached in DOMContentLoaded, but safe re-attach
  const loginForm = document.getElementById('login-form');
  if (loginForm && !loginForm.hasAttribute('data-listener-attached')) {
    loginForm.addEventListener('submit', handleLogin);
    loginForm.setAttribute('data-listener-attached', 'true');
    console.log('🔗 Login listener re-attached');
  }
  
  // Add student
  document.getElementById('add-student-form').addEventListener('submit', addStudent);

  
  // Attendance
  document.getElementById('attendance-form').addEventListener('submit', registerAttendance);
  
  // Students management search
  document.getElementById('students-search').addEventListener('input', handleStudentsSearch);
  
  // Search
  document.getElementById('search-input').addEventListener('input', handleSearch);
  
  // Mobile sidebar
  document.querySelectorAll('button[onclick^="showSection"]').forEach(btn => {
    btn.addEventListener('click', toggleSidebar);
  });
}


function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('overlay');
  sidebar.classList.toggle('translate-x-full');
  overlay.classList.toggle('invisible');
  overlay.classList.toggle('opacity-0');
}

function showSection(sectionName) {
  if (sessionStorage.getItem('isLoggedIn') !== 'true') {
    alert('يرجى تسجيل الدخول أولاً!');
    return;
  }
  
  document.querySelectorAll('.section:not(#login-section)').forEach(s => s.classList.add('hidden'));
  const targetSection = document.getElementById(`${sectionName}-section`);
  if (targetSection) {
    targetSection.classList.remove('hidden');
  }
  toggleSidebar(); // Close on mobile
  
  if (sectionName === 'attendance') checkDayStatus();
  if (sectionName === 'barcode-page') resetBarcodePartButtons();
  if (sectionName === 'dashboard') updateDashboard();
  if (sectionName === 'students-management') updateStudentsManagementList();
  if (sectionName === 'reports') {
    populateFixedMonths();
    populateYears();
    setupReportsListeners();
  }
}



async function addStudent(e) {
  e.preventDefault();
  const name = document.getElementById('student-name').value.trim();
  const code = parseInt(document.getElementById('student-code').value);
  
  if (!name || isNaN(code)) {
    alert('خطأ: اسم أو كود غير صالح!');
    return;
  }
  
  // Check duplicate code (client-side)
  const existing = students.find(s => s.code === code);
  if (existing) {
    alert('كود الطالب موجود بالفعل!');
    return;
  }
  
  const student = {
    id: generateId(),
    name,
    code,
    createdAt: new Date().toISOString()
  };
  
  try {
    await window.saveStudent(student);
    await loadData(); // Refresh from Firebase
    updateStudentsList();
    updateStudentsManagementList();
    e.target.reset();
    alert('✅ تم إضافة الطالب بنجاح!');
  } catch (error) {
    console.error('Add student error:', error);
    alert('خطأ في الحفظ: ' + error.message + '\nتحقق من Firebase config');
  }
}




function updateStudentsList() {
  const list = document.getElementById('students-list');
  list.innerHTML = students.map(s => `
    <div class="bg-white/20 backdrop-blur-lg rounded-2xl p-6 shadow-xl text-center">
      <h4 class="text-xl font-bold mb-2">${s.name}</h4>
      <p class="text-2xl font-black text-blue-300">كود: ${s.code}</p>
    </div>
  `).join('');
}

let selectedPart = null;

function checkDayStatus() {
  const {dayName, dayNum, allowed} = getCurrentDay();
  const now = new Date();
  const fullDate = now.toISOString().split('T')[0];
  document.getElementById('current-day').textContent = `${dayName} (${fullDate})`;
  const dateEl = document.getElementById('current-date');
  if (dateEl) dateEl.textContent = fullDate;
  
  const allowedEl = document.getElementById('attendance-allowed');
  const blockedEl = document.getElementById('attendance-blocked');
  const partSelector = document.getElementById('part-selector');
  const form = document.getElementById('attendance-form');
  
  if (allowed) {
    allowedEl.classList.remove('hidden');
    blockedEl.classList.add('hidden');
    partSelector.classList.remove('hidden');
    form.classList.add('hidden');
    
    // Show only allowed parts for day
    const allowedParts = getAllowedParts(dayNum);
    ['1','2','3','4','5'].forEach(p => {
      const btn = document.getElementById(`part${p}-btn`);
      if (btn) btn.classList.add('hidden');
    });
    allowedParts.forEach(p => {
      const btn = document.getElementById(`part${p}-btn`);
      if (btn) btn.classList.remove('hidden');
    });
  } else {
    allowedEl.classList.add('hidden');
    blockedEl.classList.remove('hidden');
    partSelector.classList.add('hidden');
    form.classList.add('hidden');
  }
}

function selectPart(part) {
  selectedPart = part;
// Reset all buttons (5 parts)
  ['part1-btn', 'part2-btn', 'part3-btn', 'part4-btn', 'part5-btn'].forEach(id => {
    if (document.getElementById(id)) document.getElementById(id).classList.remove('bg-green-600');
  });
  document.getElementById(`part${part}-btn`).classList.add('bg-green-600');
  document.getElementById('attendance-form').classList.remove('hidden');
}


let selectedStudent = null; // Global for attendance
let selectedReportStudent = null; // Global for reports

function fuzzySearch(query, maxResults = 8) {
  const q = query.toLowerCase().trim();
  if (q.length < 2) return [];

  return students
    .map(student => {
      const name = student.name.toLowerCase();
      let score = 0;

      if (name === q) return { student, score: 100 }; // Exact match

      if (name.startsWith(q)) score += 50;
      if (name.includes(q)) score += 30;
      
      // Bonus for length match
      const lengthDiff = Math.abs(name.length - q.length);
      score += Math.max(0, 20 - lengthDiff);

      return { student, score };
    })
    .filter(({score}) => score > 10)
    .sort((a, b) => b.score - a.score)
    .slice(0, maxResults);
}

// Toggle name search


// Name search handler
async function quickRegisterOnEnter(e) {
}

// Reports Name Search - COPIED FROM ATTENDANCE, NAME-ONLY FUZZY
function handleReportsNameSearch(e) {
  const query = e.target.value.toLowerCase().trim();
  const resultsDiv = document.getElementById('report-name-results');
  
  if (query.length < 2) {
    resultsDiv.innerHTML = '';
    resultsDiv.classList.add('hidden');
    return;
  }
  
  const matches = fuzzySearch(query, 8).map(m => m.student);
  
  if (matches.length === 0) {
    resultsDiv.innerHTML = '<p class="p-4 text-gray-300 text-center">لا توجد نتائج</p>';
    resultsDiv.classList.remove('hidden');
    return;
  }
  
  resultsDiv.innerHTML = matches.map(s => {
    const stats = getStudentStats(s.id);
    return `
      <div class="p-4 bg-white/20 hover:bg-white/40 rounded-xl cursor-pointer border border-white/30 transition-all hover:scale-105 flex items-center space-x-3 space-x-reverse" onclick="selectReportsStudent(${JSON.stringify(s)})">
        <span class="font-bold text-lg">${s.name}</span>

        <span class="text-sm opacity-75">${stats.percentage}% حضور</span>
      </div>
    `;
  }).join('');
  resultsDiv.classList.remove('hidden');
}

// Select student for reports - INSTANT REPORT OPEN
function selectReportsStudent(student) {
  selectedReportStudent = student;
  document.getElementById('selected-report-student-info').textContent = `${student.name}`;
  document.getElementById('selected-report-student-display').classList.remove('hidden');
  document.getElementById('report-name-results').innerHTML = '';
  document.getElementById('report-name-results').classList.add('hidden');
  document.getElementById('report-student-name').value = student.name;
  
  // Enable button
  const btn = document.getElementById('generate-report-btn');
  btn.disabled = false;
  btn.classList.remove('opacity-50', 'cursor-not-allowed');
  btn.style.pointerEvents = 'auto';
  
  // IMMEDIATELY show preview with current month
  updateReportsPreview();
  
  // Auto-generate Word after preview (with confirm)
  setTimeout(() => {
    if (confirm(`فتح تقرير ${student.name}؟ (الشهر الحالي)`)) {
      generateStudentWordReport();
    }
  }, 1000);
}

function clearReportsStudent() {
  selectedReportStudent = null;
  document.getElementById('selected-report-student-display').classList.add('hidden');
  document.getElementById('report-name-results').classList.add('hidden');
  document.getElementById('generate-report-btn').disabled = true;
  document.getElementById('generate-report-btn').classList.add('opacity-50', 'cursor-not-allowed');
  document.getElementById('generate-report-btn').style.pointerEvents = 'none';
  document.getElementById('reports-preview').classList.add('hidden');
}
  if (e.key !== 'Enter') return;

  const input = document.getElementById('student-name-search');
  const query = input.value.toLowerCase().trim();
  if (query.length < 2) {
    alert('اكتب اسم الطالب أولاً!');
    return;
  }

  // Find exact match first
  const exact = students.find(s => s.name.toLowerCase() === query);
  if (exact && selectedPart) {
    selectedStudent = exact;
    await registerAttendance({preventDefault: () => {}});
    input.value = '';
    input.focus();
    return;
  }

  // Fuzzy top match
  const fuzzy = fuzzySearch(query, 1);
  if (fuzzy.length === 1 && fuzzy[0].score > 70 && selectedPart) {
    selectedStudent = fuzzy[0].student;
    await registerAttendance({preventDefault: () => {}});
    input.value = '';
    input.focus();
    return;
  }

  // No good match
  const suggestions = fuzzySearch(query, 3);
  const suggNames = suggestions.map(s => s.student.name).join(', ');
  alert(`الاسم "${query}" غير موجود!\nاقتراحات: ${suggNames}`);



function handleNameSearchAttendance(e) {
  const query = e.target.value.toLowerCase().trim();
  const resultsDiv = document.getElementById('name-search-results');
  
  if (query.length < 2) {
    resultsDiv.innerHTML = '';
    return;
  }
  
const matches = fuzzySearch(query, 8).map(m => m.student);
  
  if (matches.length === 0) {
    resultsDiv.innerHTML = '<p class="p-4 text-gray-300 text-center">لا توجد نتائج</p>';
    return;
  }
  
  resultsDiv.innerHTML = matches.map(s => {
    const stats = getStudentStats(s.id);
    return `
      <div class="p-4 bg-white/20 hover:bg-white/40 rounded-xl cursor-pointer border border-white/30 transition-all hover:scale-105 flex items-center space-x-3 space-x-reverse" onclick="selectStudentForAttendance(${JSON.stringify(s).replace(/"/g, '"')})">
        <span class="font-bold text-xl">${s.name}</span>
        <span class="text-sm opacity-75">${stats.percentage}% حضور</span>
      </div>
    `;
  }).join('');
}

function selectStudentForAttendance(student) {
  selectedStudent = student;
  document.getElementById('selected-student-info').textContent = `${student.name} (${student.code})`;
  document.getElementById('selected-student-display').classList.remove('hidden');
  document.getElementById('name-search-results').innerHTML = '';
  document.getElementById('student-name-search').value = '';
}

function clearSelectedStudent() {
  selectedStudent = null;
  document.getElementById('selected-student-display').classList.add('hidden');
}

async function registerAttendance(e) {
  e.preventDefault();
  if (!selectedPart) return;
  
  let student = selectedStudent; // Name-selected student
  
  // Require name selection
  if (!student) {
    showResult('يرجى اختيار طالب بالاسم أولاً!', 'error');
    return;
  }
  
  const now = new Date();
  const fullDate = now.toISOString().split('T')[0];
  const today = getCurrentDay();
  const weekNum = getWeekNumber(now);
  const monthNum = getMonthNum(now);
  const year = now.getFullYear();
  const monthName = getMonthName(monthNum, year);
  const dayNum = today.dayNum;
  const dayName = today.dayName;
  
  // Check allowed for day
  const allowedParts = getAllowedParts(dayNum);
  if (!allowedParts.includes(selectedPart)) {
    showResult(`خطأ: الجزء ${getPartName(selectedPart)} غير مسموح يوم ${dayName}!`, 'error');
    return;
  }
  
  // Check duplicate
  const duplicate = attendance.some(r => 
    r.studentId === student.id && r.weekNum === weekNum && r.day === dayNum && r.part === selectedPart
  );
  
  if (duplicate) {
    showResult('تم تسجيل هذا الجزء بالفعل اليوم!', 'error');
    return;
  }
  
  const record = {
    studentId: student.id,
    studentName: student.name,
    studentCode: student.code,
    fullDate,
    year,
    monthNum,
    dayNum,
    dayName,
    weekNum,
    part: selectedPart,
    date: fullDate,
    time: now.toLocaleTimeString('ar-SA'),
    status: 'present',
    monthName
  };
  
  try {
    await window.saveAttendance(record);
    await loadData();
    playSuccessSound();
    showResult(`✅ تم تسجيل ${getPartName(selectedPart)} لـ ${student.name} (${student.code})`, 'success');
    
    // Reset form
    e.target.reset();
    selectedStudent = null;
    document.getElementById('selected-student-display').classList.add('hidden');
// Quick register always shows input
    updateDashboard();
  } catch (error) {
    console.error('Register error:', error);
    showResult('خطأ في التسجيل: ' + error.message, 'error');
  }
}



// getPartName moved to data.js - use window.getPartName(part)



function showResult(message, type) {
  const result = document.getElementById('attendance-result');
  const msgEl = document.getElementById('result-message');
  msgEl.textContent = message;
  msgEl.className = `text-2xl font-bold ${type === 'success' ? 'text-green-300' : 'text-red-300'}`;
  result.classList.remove('hidden');
  setTimeout(() => result.classList.add('hidden'), 5000);
}

function playSuccessSound() {
  const audioContext = new (window.AudioContext || window.webkitAudioContext)();
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  oscillator.frequency.value = 800;
  oscillator.type = 'sine';
  
  gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
  
  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + 0.5);
}

function updateDashboard() {
  document.getElementById('total-students').textContent = students.length;
  const todayStats = getTodayStats();
  document.getElementById('today-present').textContent = todayStats.present;
  document.getElementById('today-absent').textContent = todayStats.absent;
  const top = getTopAbsentee();
  document.getElementById('top-absentee').textContent = top.name || '--';
  
// Recent attendance
  const recent = attendance
    .slice(-10)
    .reverse()
    .map(r => {
      const student = students.find(s => s.id === r.studentId);
  const partName = getPartName(r.part);
      return `
        <div class="flex justify-between items-center p-4 bg-white/10 rounded-xl">
          <span>${student ? student.name : 'غير معروف'}</span>
          <span class="text-sm opacity-75">${r.time} - ${partName} - ${r.dayName}</span>
        </div>
      `;
    }).join('');
  document.getElementById('recent-attendance').innerHTML = recent || '<p class="text-center opacity-75">لا توجد سجلات</p>';

}

function handleSearch(e) {
  const query = e.target.value.toLowerCase();
  const results = students.filter(s => 
    s.name.toLowerCase().includes(query) || s.code.toString().includes(query)
  );
  
  const resultEl = document.getElementById('search-result');
  if (results.length === 0) {
    resultEl.innerHTML = '<p class="text-center text-xl py-12 opacity-75">لا توجد نتائج</p>';
    return;
  }
  
  if (results.length === 1) {
    showStudentDetails(results[0]);
  } else {
    resultEl.innerHTML = results.map(s => {
      const stats = getStudentStats(s.id);
      return `
        <div class="bg-white/20 backdrop-blur-lg rounded-2xl p-6 mb-4 shadow-xl cursor-pointer hover:scale-105 transition-all" onclick="showStudentDetails(${JSON.stringify(s).replace(/"/g, '"')})">
          <h3 class="text-2xl font-bold mb-2">${s.name}</h3>
          <p class="text-xl mb-2">كود: ${s.code}</p>
          <p>الحضور: ${stats.percentage}% (${stats.present}/${stats.totalDays})</p>
        </div>
      `;
    }).join('');
  }
}

function showStudentDetails(student) {
  const stats = getStudentStats(student.id);
  const records = attendance.filter(r => r.studentId === student.id)
    .sort((a,b) => new Date(b.date) - new Date(a.date));
  
  document.getElementById('search-result').innerHTML = `
    <div class="bg-white/20 backdrop-blur-lg rounded-2xl p-8 shadow-xl mb-8">
      <h3 class="text-3xl font-bold mb-4">${student.name}</h3>
      <p class="text-2xl mb-2">كود: ${student.code}</p>
      <div class="grid grid-cols-2 gap-4 text-xl">
        <span>الحضور: <span class="font-black text-green-300">${stats.present}</span></span>
        <span>الغياب: <span class="font-black text-red-300">${stats.absent}</span></span>
        <span>النسبة: <span class="font-black text-blue-300">${stats.percentage}%</span></span>
        <span>الأيام الكلية: <span class="font-black">${stats.totalDays}</span></span>
      </div>
    </div>
    <div class="bg-white/10 backdrop-blur-lg rounded-2xl p-6 shadow-xl overflow-x-auto">
      <h4 class="text-2xl font-bold mb-4">سجل الحضور</h4>
      <table>
        <thead>
          <tr>
            <th>التاريخ</th>
            <th>الوقت</th>
            <th>اليوم</th>
            <th>الجزء</th>
            <th>الحالة</th>
          </tr>
        </thead>
        <tbody>
          ${records.map(r => `
            <tr>
              <td>${r.date}</td>
              <td>${r.time}</td>
              <td>${r.dayName || getDayNameFromNum(r.day)}</td>
              <td>${r.part === 1 ? 'الجزء 1' : 'الجزء 2'}</td>
              <td class="${r.status === 'present' ? 'text-green-300 font-bold' : 'text-red-300 font-bold'}">${r.status === 'present' ? 'حاضر' : 'غائب'}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      ${records.length === 0 ? '<p class="text-center py-8 opacity-75">لا توجد سجلات</p>' : ''}
    </div>
  `;
}

function populateFixedMonths() {
  const months = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
  const currentYear = new Date().getFullYear();
  
  // Fixed 12 months × 10 years (current to current+10)
  for (let y = currentYear; y <= currentYear + 10; y++) {
    for (let m = 1; m <= 12; m++) {
      const monthKey = `${y}-${m.toString().padStart(2, '0')}`;
      const monthName = months[m - 1];
      
      // Student reports month select
      const studentSelect = document.getElementById('report-student-month');
      if (studentSelect && !studentSelect.querySelector(`[value="${monthKey}"]`)) {
        studentSelect.innerHTML += `<option value="${monthKey}">${monthName} ${y}</option>`;
      }
      
      // Main reports month select  
      const mainSelect = document.getElementById('report-month');
      if (mainSelect && !mainSelect.querySelector(`[value="${monthKey}"]`)) {
        mainSelect.innerHTML += `<option value="${monthKey}">${monthName} ${y}</option>`;
      }
    }
  }
  
  // Set current month as default
  const now = new Date();
  const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  
  // Restore persisted OR set current
  const lastMonth = sessionStorage.getItem('lastStudentMonth');
  const targetMonth = lastMonth && document.getElementById('report-student-month').querySelector(`[value="${lastMonth}"]`) 
    ? lastMonth : currentMonthKey;
  
  if (document.getElementById('report-student-month').querySelector(`[value="${targetMonth}"]`)) {
    document.getElementById('report-student-month').value = targetMonth;
    sessionStorage.setItem('lastStudentMonth', targetMonth);
  }
}

function populateYears() {
  const currentYear = new Date().getFullYear();
  const yearSelect = document.getElementById('report-year');
  if (!yearSelect) return;
  
  yearSelect.innerHTML = '';
  for (let y = currentYear; y <= currentYear + 10; y++) {
    yearSelect.innerHTML += `<option value="${y}">${y}</option>`;
  }
  
  // Restore persisted year
  const lastYear = sessionStorage.getItem('lastYear');
  if (lastYear && yearSelect.querySelector(`[value="${lastYear}"]`)) {
    yearSelect.value = lastYear;
  }
}

function setupReportsListeners() {
const nameInput = document.getElementById('report-student-name');
  const studentMonth = document.getElementById('report-student-month');
  const mainMonth = document.getElementById('report-month');
  const yearSelect = document.getElementById('report-year');
  
  if (studentMonth) {
    studentMonth.onchange = () => { 
      sessionStorage.setItem('lastStudentMonth', studentMonth.value);
      syncReportSelects(); 
      updateReportsPreview(); 
    };
  }
  
  if (mainMonth) {
    mainMonth.onchange = () => { 
      sessionStorage.setItem('lastStudentMonth', mainMonth.value);
      syncReportSelects(); 
      updateReportsPreview(); 
    };
  }
  
  if (yearSelect) {
    yearSelect.onchange = () => { 
      sessionStorage.setItem('lastYear', yearSelect.value);
      populateFixedMonths(); // Refresh months for new year
      syncReportSelects(); 
      updateReportsPreview(); 
    };
  }
}

function syncReportSelects() {
  const studentMonth = document.getElementById('report-student-month');
  const mainMonth = document.getElementById('report-month');
  const yearSelect = document.getElementById('report-year');
  
  if (!studentMonth || !mainMonth || !yearSelect) return;
  
  const studentVal = studentMonth.value;
  const mainVal = mainMonth.value;
  
  if (studentVal && !mainVal) {
    mainMonth.value = studentVal;
  } else if (mainVal && !studentVal) {
    studentMonth.value = mainVal;
  }
  
  // Update year from selected month
  if (studentVal || mainVal) {
    const year = (studentVal || mainVal).split('-')[0];
    if (yearSelect.value !== year) {
      yearSelect.value = year;
      sessionStorage.setItem('lastYear', year);
    }
  }
}

function syncReportSelects() {
  const studentMonth = document.getElementById('report-student-month');
  const mainMonth = document.getElementById('report-month');
  const yearSelect = document.getElementById('report-year');
  
  if (!studentMonth || !mainMonth || !yearSelect) return;
  
  const studentVal = studentMonth.value;
  const mainVal = mainMonth.value;
  
  if (studentVal && !mainVal) {
    mainMonth.value = studentVal;
  } else if (mainVal && !studentVal) {
    studentMonth.value = mainVal;
  }
  
  // Update year from selected month
  if (studentVal || mainVal) {
    const year = (studentVal || mainVal).split('-')[0];
    if (yearSelect.value !== year) yearSelect.value = year;
  }
}

async function updateReportsPreview() {
  const preview = document.getElementById('reports-preview');
  const previewStats = document.getElementById('preview-stats');
  const previewTableBody = document.querySelector('#preview-table tbody');
  const noDataMsg = document.getElementById('no-data-msg');
  
  if (!selectedReportStudent) {
    alert('يرجى اختيار طالب بالاسم أولاً!');
    return;
  
  const student = selectedReportStudent;
  const code = student.code;
  const monthVal = document.getElementById('report-student-month').value || getCurrentMonthKey();
  }
  if (!code || !monthVal) {
    preview.classList.add('hidden');
    return;
  }
  
  const student = students.find(s => s.code === code);
  if (!student) {
    preview.classList.add('hidden');
    return;
  }
  
  const monthKey = monthVal;
  const [yearStr, monthNumStr] = monthKey.split('-');
  const year = parseInt(yearStr);
  const monthNum = parseInt(monthNumStr);
  
  // Use data.js functions
  const detailedAttendance = getDetailedMonthlyAttendance(student.id, monthNum, year);
  const stats = getMonthlyStats(student.id, monthVal);
  
  preview.classList.remove('hidden');
  
  // Stats
  previewStats.innerHTML = `
    <div class="p-4 bg-blue-500/30 rounded-xl"><strong>تسبحة:</strong> ${stats.part1}/4</div>
    <div class="p-4 bg-purple-500/30 rounded-xl"><strong>محاضرة 1:</strong> ${stats.part2}/4</div>
    <div class="p-4 bg-green-500/30 rounded-xl"><strong>النوتة:</strong> ${stats.part3}/4</div>
    <div class="p-4 bg-orange-500/30 rounded-xl"><strong>قداس:</strong> ${stats.part4}/4</div>
    <div class="p-4 bg-indigo-500/30 rounded-xl"><strong>محاضرة 2:</strong> ${stats.part5}/4</div>
    <div class="p-4 bg-emerald-500/30 rounded-xl font-black text-2xl"><strong>الإجمالي:</strong> ${stats.total}/20 (${stats.overallPct}%)</div>
  `;
  
  // Table
  if (detailedAttendance.length === 0) {
    previewTableBody.innerHTML = '';
    noDataMsg.classList.remove('hidden');
    return;
  }
  
  noDataMsg.classList.add('hidden');
  previewTableBody.innerHTML = detailedAttendance.map((session, index) => {
    const statusClass = session.status === 'حاضر' ? 'text-green-400 font-bold' : 'text-red-400 font-bold';
    const statusIcon = session.status === 'حاضر' ? '✅' : '❌';
    const dayIcon = session.dayNum === 5 ? '🟡 الخميس' : '🔵 الجمعة';
    const dayClass = session.dayNum === 5 ? 'text-yellow-400' : 'text-blue-400';
    return `
      <tr class="hover:bg-white/10 transition-colors border-b border-white/10 ${session.dayNum === 5 ? 'border-yellow-500/30' : 'border-blue-500/30'}">
        <td class="p-3 font-bold">${index + 1}</td>
        <td class="p-3">${session.date}</td>
        <td class="p-3 ${dayClass} font-bold">${dayIcon}</td>
        <td class="p-3">${getPartName(session.part)}</td>
        <td class="p-3 ${statusClass}">${statusIcon} ${session.status}</td>
      </tr>
    `;
  }).join('');
}


async function generateStudentWordReport() {
  if (!selectedReportStudent) {
    alert('يرجى اختيار طالب أولاً!');
    return;
  }
  const code = selectedReportStudent.code;
  const monthVal = document.getElementById('report-student-month').value || getCurrentMonthKey();
  const year = document.getElementById('report-year').value;
  
  if (!code || !monthVal || !year) {
    alert('يرجى اختيار كود الطالب والشهر أولاً!');
    return;
  }
  
  const [yearStr, monthNumStr] = monthVal.split('-');
  const monthNum = parseInt(monthNumStr);
  
  const student = students.find(s => s.code === code);
  if (!student) {
    alert('لا يوجد طالب بهذا الكود!');
    return;
  }
  
  const monthName = getMonthName(monthNum, year);
  const filename = `تقرير_${student.name.replace(/\\s/g, '_')}_${monthName}_${year}`;
  
  showDownloadToast('جاري تحضير تقرير Word...', 'info');
  await generateWordReport(student, monthNum, parseInt(year), filename);
}



// Enhanced Word report helpers with mobile-safe download + HTML fallback
async function downloadBlob(blob, filename) {
  try {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename + '.docx';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showDownloadToast(`✅ تم تنزيل ${filename}.docx`, 'success');
  } catch (error) {
    console.error('Word download failed:', error);
    downloadHtmlFallback(filename.replace('.docx', ''), 'Word download failed');
  }
}

function showDownloadToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `fixed top-4 right-4 z-50 p-4 rounded-xl shadow-2xl text-xl font-bold ${
    type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
  } animate-slide-in`;
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 4000);
}

function downloadHtmlFallback(content, filename) {
  const html = `
<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head><meta charset="UTF-8"><title>${filename}</title></head>
<body style="font-family:Arial;padding:20px;">
<h1>${filename}</h1>
${content}
</body>
</html>`;
  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename + '.html';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showDownloadToast(`📄 تم تنزيل ${filename}.html (نسخة احتياطية)`, 'info');
}



// Weekly Word report
async function generateWeeklyReport(weekNum) {
  const weekAttendance = attendance.filter(r => r.weekNum == weekNum);
  const weekData = students.map(student => {
    const studentRecords = weekAttendance.filter(r => r.studentId === student.id);
    return {
      name: student.name,
      code: student.code,
      records: studentRecords
    };
  });
  
  await generateWordReportForAll(weekData, `تقرير_الأسبوع_${weekNum}`);
}

// Full Word report
async function generateFullReport() {
  const monthSelectVal = document.getElementById('report-month').value;
  const year = document.getElementById('report-year').value || new Date().getFullYear().toString();
  
  let filteredAttendance = attendance;
  if (monthSelectVal) {
    const [selectedYear, monthNum] = monthSelectVal.split('-');
    filteredAttendance = attendance.filter(r => r.year == selectedYear && r.monthNum == monthNum);
  }
  
  const fullData = students.map(student => {
    const studentRecords = filteredAttendance.filter(r => r.studentId === student.id);
    return {
      name: student.name,
      code: student.code,
      records: studentRecords
    };
  }).filter(data => data.records.length > 0); // Only students with records in period
  
  const monthName = monthSelectVal ? getMonthName(parseInt(monthSelectVal.split('-')[1]), year) : 'كامل';
  const filename = `تقرير_شامل_${monthName}_${year}`;
  await generateWordReportForAll(fullData, filename);
}

async function generateWordReport(student, monthNum, year, filename) {  // records no longer needed, use data.js functions

  try {
    const { Document, Packer, Paragraph, Table, TableRow, TableCell, TextRun, Header, AlignmentType } = docx;
    
    const monthKey = monthNum ? `${year}-${monthNum}` : null;
    const stats = monthKey ? getMonthlyStats(student.id, monthKey) : getStudentStats(student.id);
    const monthData = monthKey ? groupAttendanceByMonth(student.id)[monthKey] || {} : null;
    
    const monthName = monthNum ? getMonthName(monthNum, year) : 'جميع الشهور';
    
    // ✅ Detailed table data using new functions
    const detailedAttendance = monthKey ? getDetailedMonthlyAttendance(student.id, monthNum, year) : [];
    
    const weeks = Object.keys(monthData.weeks || {}).sort((a,b) => a - b).slice(0,4);
    
    // Header
    const doc = new Document({
      sections: [{
        headers: {
          default: new Header({
            children: [new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [new TextRun("تقرير حضور الطالب الشهري")],
              styling: { headingLevel: 1 }
            })]
          })
        },
        properties: {},
        children: [
          new Paragraph({
            children: [
              new TextRun(`الطالب: ${student.name}`),
              new TextRun({ break: 1 }),
              new TextRun(`الكود: ${student.code}`),
              new TextRun({ break: 1 }),
              new TextRun(`الشهر: ${monthName}`),
            ],
            alignment: AlignmentType.CENTER
          }),
          // Stats summary
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun(`الجزء1: ${stats.part1}/4 (${Math.round(stats.part1/4*100)}%)`),
              new TextRun({ break: 1 }),
              new TextRun(`الجزء2: ${stats.part2}/4 (${Math.round(stats.part2/4*100)}%)`),
              new TextRun({ break: 1 }),
              new TextRun(`النوتة: ${stats.part3}/4 (${Math.round(stats.part3/4*100)}%)`),
              new TextRun({ break: 1 }),
              new TextRun(`الإجمالي: ${stats.total}/20 (${stats.overallPct}%)`)
            ]
          }),
          new Paragraph({ text: '' }) // Space
        ]
      }]
    });

    // ✅ 1. Detailed table: التاريخ | الأسبوع | اليوم | الجزء | الحالة
    if (detailedAttendance.length > 0) {
      const detailRows = [
        new TableRow({
          children: [
            new TableCell({ children: [new Paragraph("التاريخ")] }),
            new TableCell({ children: [new Paragraph("الأسبوع")] }),
            new TableCell({ children: [new Paragraph("اليوم")] }),
            new TableCell({ children: [new Paragraph("الجزء")] }),
            new TableCell({ children: [new Paragraph("الحالة")] })
          ]
        })
      ];
      
      detailedAttendance.forEach(session => {
        const partName = getPartName(session.part);
        const statusIcon = session.status === 'حاضر' ? '✅' : '❌';
        detailRows.push(new TableRow({
          children: [
            new TableCell({ children: [new Paragraph(session.date)] }),
            new TableCell({ children: [new Paragraph(`الأسبوع ${session.weekNum}`)] }),
            new TableCell({ children: [new Paragraph(session.dayName)] }),
            new TableCell({ children: [new Paragraph(partName)] }),
            new TableCell({ children: [new Paragraph(statusIcon)] })
          ]
        }));
      });
      
      doc.sections[0].children.push(
        new Paragraph({
          children: [new TextRun("📋 جدول الحضور التفصيلي")],
          styling: { headingLevel: 2 }
        }),
        new Table({ rows: detailRows }),
        new Paragraph({ text: '' })
      );
    }

    // 2. Weekly summary table (existing)
    const summaryRows = [
      new TableRow({
        children: [
          new TableCell({ children: [new Paragraph("الأسبوع")] }),
          new TableCell({ children: [new Paragraph("اليوم")] }),
          new TableCell({ children: [new Paragraph("الجزء1")] }),
          new TableCell({ children: [new Paragraph("الجزء2")] }),
          new TableCell({ children: [new Paragraph("النوتة")] })
        ]
      })
    ];
    
    weeks.forEach(weekNum => {
      const week = monthData.weeks[weekNum];
      if (week) {
        ['الخميس','الجمعة'].forEach(dayName => {
          const hasPart1 = week[1] ? '✅' : '❌';
          const hasPart2 = week[2] ? '✅' : '❌';
          const hasNote = week[3] ? '✅' : '❌';
          
          summaryRows.push(new TableRow({
            children: [
              new TableCell({ children: [new Paragraph(`الأسبوع ${weekNum}`)] }),
              new TableCell({ children: [new Paragraph(dayName)] }),
              new TableCell({ children: [new Paragraph(hasPart1)] }),
              new TableCell({ children: [new Paragraph(hasPart2)] }),
              new TableCell({ children: [new Paragraph(hasNote)] })
            ]
          }));
        });
      }
    });
    
    doc.sections[0].children.push(
      new Paragraph({
        children: [new TextRun("📊 ملخص أسبوعي")],
        styling: { headingLevel: 2 }
      }),
      new Table({ rows: summaryRows }),
      new Paragraph({
        children: [new TextRun("ملاحظات: كل أسبوع يحتوي على خميس (الجزء1 + النوتة) وجمعة (الجزء2)")],
        alignment: AlignmentType.RIGHT
      })
    );
    
    const blob = await Packer.toBlob(doc);
    downloadBlob(blob, filename);
    
  } catch (error) {
    console.error('Word generation failed:', error);
    
    // Enhanced HTML fallback with detailed table
    const detailedAttendance = monthKey ? getDetailedMonthlyAttendance(student.id, monthNum, year) : [];
    const htmlContent = `
      <h1>تقرير ${student.name} - ${monthName}</h1>
      <h2>الإحصائيات</h2>
      <p><strong>الجزء1:</strong> ${stats.part1}/4 (${Math.round(stats.part1/4*100)}%)</p>
      <p><strong>الجزء2:</strong> ${stats.part2}/4 (${Math.round(stats.part2/4*100)}%)</p>
      <p><strong>النوتة:</strong> ${stats.part3}/4 (${Math.round(stats.part3/4*100)}%)</p>
      <p><strong>الإجمالي:</strong> ${stats.total}/20 (${stats.overallPct}%)</p>
      
      <h2>التفاصيل</h2>
      <table border="1" dir="rtl">
        <tr><th>التاريخ</th><th>الأسبوع</th><th>اليوم</th><th>الجزء</th><th>الحالة</th></tr>
        ${detailedAttendance.map(s => `<tr><td>${s.date}</td><td>الأسبوع ${s.weekNum}</td><td>${s.dayName}</td><td>${getPartName(s.part)}</td><td>${s.status}</td></tr>`).join('')}
      </table>
    `;
    downloadHtmlFallback(htmlContent, filename);
  }
}


async function generateWordReportForAll(data, filename) {
  try {
    const { Document, Packer, Paragraph, Table, TableRow, TableCell, TextRun, Header, AlignmentType } = docx;
    
    const allRows = [];
    data.forEach(({ name, code, records }) => {
      records.forEach(r => {
        allRows.push(new TableRow({
          children: [
            new TableCell({ children: [new Paragraph({ children: [new TextRun(name)] })] }),
            new TableCell({ children: [new Paragraph({ children: [new TextRun(code.toString()) ] })] }),
            new TableCell({ children: [new Paragraph({ children: [new TextRun(r.dayName)] })] }),
            new TableCell({ children: [new Paragraph({ children: [new TextRun(getPartName(r.part)) ] })] }),
            new TableCell({ children: [new Paragraph({ children: [new TextRun(r.date)] })] }),
            new TableCell({ children: [new Paragraph({ children: [new TextRun(r.time)] })] }),
            new TableCell({ children: [new Paragraph({ children: [new TextRun(r.status === 'present' ? 'حاضر' : 'غائب')] })] })
          ]
        }));
      });
    });
    
    const doc = new Document({
      sections: [{
        headers: {
          default: new Header({
            children: [new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [new TextRun("تقرير الحضور الشامل")],
              styling: { headingLevel: 1 }
            })]
          })
        },
        properties: {},
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new TextRun(filename)]
          }),
          new Table({
            rows: [
              new TableRow({
                children: [
                  new TableCell({ children: [new Paragraph("اسم الطالب")] }),
                  new TableCell({ children: [new Paragraph("الكود")] }),
                  new TableCell({ children: [new Paragraph("اليوم")] }),
                  new TableCell({ children: [new Paragraph("الجزء")] }),
                  new TableCell({ children: [new Paragraph("التاريخ")] }),
                  new TableCell({ children: [new Paragraph("الوقت")] }),
                  new TableCell({ children: [new Paragraph("الحالة")] })
                ]
              }),
              ...allRows
            ]
          })
        ]
      }]
    });
    
    const blob = await Packer.toBlob(doc);
    downloadBlob(blob, filename);
  } catch (error) {
    console.error('Word generation failed:', error);
    const htmlContent = `<h2>${filename}</h2><table border="1"><tr><th>الاسم</th><th>الكود</th><th>اليوم</th><th>الجزء</th><th>التاريخ</th><th>الوقت</th><th>الحالة</th></tr>${data.flatMap(({name, code, records}) => records.map(r => `<tr><td>${name}</td><td>${code}</td><td>${r.dayName}</td><td>${getPartName(r.part)}</td><td>${r.date}</td><td>${r.time}</td><td>${r.status === 'present' ? 'حاضر' : 'غائب'}</td></tr>`)).join('')}</table>`;
    downloadHtmlFallback(htmlContent, filename);
  }
}




/* PDF functions removed per user request - Word only with HTML fallback */



// Students Management Functions
let studentsSearchQuery = '';

function updateStudentsManagementList() {
  const list = document.getElementById('students-management-list');
  const searchInput = document.getElementById('students-search').value.toLowerCase();
  studentsSearchQuery = searchInput;
  
  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchInput) || 
    s.code.toString().includes(searchInput)
  );
  
  if (filteredStudents.length === 0) {
    list.innerHTML = '<p class="col-span-full text-center text-2xl py-12 opacity-75">لا توجد طلاب مطابقة للبحث</p>';
    return;
  }
  
  list.innerHTML = filteredStudents.map(s => {
    const stats = getStudentStats(s.id);
    const percentageClass = stats.percentage > 80 ? 'text-green-400' : stats.percentage > 50 ? 'text-yellow-400' : 'text-red-400';
    return `
      <div class="bg-white/20 backdrop-blur-lg rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-[1.02] border border-white/20 group">
        <h4 class="text-2xl font-bold mb-2 text-center">${s.name}</h4>
        <p class="text-xl mb-4 text-center font-black text-blue-300">كود: ${s.code}</p>
        <div class="space-y-3 mb-6">
          <div class="flex justify-between text-lg">
            <span>الحضور:</span>
            <span class="font-black ${percentageClass}">${stats.percentage}%</span>
          </div>
          <div class="flex justify-between text-lg">
            <span>الأيام:</span>
            <span class="font-bold">${stats.present}/${stats.totalDays}</span>
          </div>
        </div>
        <div class="flex gap-3 pt-4 border-t border-white/20">
          <button onclick="showStudentModal('${s.id}')" class="flex-1 bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-6 rounded-xl shadow-lg transition-all duration-200 text-sm">👁️ تفاصيل</button>
          <button onclick="deleteStudent('${s.id}')" class="flex-1 bg-red-500 hover:bg-red-600 text-white font-bold py-3 px-6 rounded-xl shadow-lg transition-all duration-200 text-sm">🗑️ حذف</button>
        </div>
      </div>
    `;
  }).join('');
}

function handleStudentsSearch(e) {
  updateStudentsManagementList();
}

function showStudentModal(studentId) {
  const student = students.find(s => s.id === studentId);
  if (!student) return;
  
  document.getElementById('modal-student-name').textContent = student.name;
  const stats = getStudentStats(student.id);
  const records = attendance.filter(r => r.studentId === student.id)
    .sort((a,b) => new Date(b.date) - new Date(a.date));
  
  document.getElementById('modal-student-content').innerHTML = `
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 p-6 bg-white/10 rounded-2xl">
      <div>
        <p class="text-xl mb-2"><strong>الكود:</strong> ${student.code}</p>
        <p class="text-xl mb-4"><strong>إجمالي الأيام:</strong> ${stats.totalDays}</p>
      </div>
      <div class="space-y-2">
        <p><strong>الحضور:</strong> <span class="text-2xl font-black text-green-400">${stats.present}</span></p>
        <p><strong>الغياب:</strong> <span class="text-2xl font-black text-red-400">${stats.absent}</span></p>
        <p><strong>النسبة:</strong> <span class="text-2xl font-black ${stats.percentage > 80 ? 'text-green-400' : stats.percentage > 50 ? 'text-yellow-400' : 'text-red-400'}">${stats.percentage}%</span></p>
      </div>
    </div>
    <div class="overflow-x-auto">
      <table class="w-full bg-white/10 rounded-2xl overflow-hidden">
        <thead>
          <tr class="bg-white/20">
            <th class="p-4 text-right">التاريخ</th>
            <th class="p-4 text-right">الوقت</th>
            <th class="p-4 text-right">اليوم</th>
            <th class="p-4 text-right">الجزء</th>
            <th class="p-4 text-right">الحالة</th>
          </tr>
        </thead>
        <tbody>
          ${records.slice(0, 20).map(r => `
            <tr class="hover:bg-white/10 transition-colors border-b border-white/10">
              <td class="p-4">${r.date}</td>
              <td class="p-4">${r.time}</td>
              <td class="p-4">${r.dayName || getDayNameFromNum(r.day)}</td>
              <td class="p-4">${r.part === 1 ? 'الجزء 1' : 'الجزء 2'}</td>
              <td class="p-4 font-bold ${r.status === 'present' ? 'text-green-400' : 'text-red-400'}">${r.status === 'present' ? '✅ حاضر' : '❌ غائب'}</td>
            </tr>
          `).join('')}
          ${records.length === 0 ? '<tr><td colspan="5" class="p-12 text-center text-xl opacity-75">لا توجد سجلات حضور</td></tr>' : records.length > 20 ? '<tr><td colspan="5" class="p-4 text-center text-sm opacity-75 bg-white/10">... و ${records.length - 20} سجل آخر</td></tr>' : ''}
        </tbody>
      </table>
    </div>
  `;
  
  document.getElementById('student-modal').classList.remove('hidden');
}

function closeStudentModal() {
  document.getElementById('student-modal').classList.add('hidden');
}

function deleteStudent(studentId) {
  if (!confirm('هل أنت متأكد من حذف هذا الطالب؟\\nالسجلات ستظل محفوظة.')) return;
  
  students = students.filter(s => s.id !== studentId);
  saveData();
  updateStudentsManagementList();
  updateStudentsList();
  updateDashboard();
  alert('تم حذف الطالب بنجاح!');
}

// Service Worker for PWA (optional beneficial feature)
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js');
}

// Barcode Full Screen Functions - Complete Implementation
let currentScannerMode = 'normal'; // 'normal' or 'full'
let barcodeSelectedPart = null;
let quaggaInstance = null;
let isScanning = false;

// Show dedicated full-screen barcode page
function showBarcodePage() {
  if (sessionStorage.getItem('isLoggedIn') !== 'true') {
    alert('يرجى تسجيل الدخول أولاً!');
    return;
  }
  
  document.querySelectorAll('.section:not(#login-section)').forEach(s => s.classList.add('hidden'));
  document.getElementById('barcode-page-section').classList.remove('hidden');
  toggleSidebar(); // Close sidebar
  
  // Reset state
  barcodeSelectedPart = null;
  resetBarcodePartButtons();
  updateBarcodeStatus('اختر الجزء ثم اضغط ابدأ المسح', 'yellow');
  document.getElementById('barcode-result-full').classList.add('hidden');
  currentScannerMode = 'full';
  
  if (quaggaInstance) stopBarcodeFullScanner();
}

// Reset barcode part buttons
function resetBarcodePartButtons() {
  ['barcode-part1-btn', 'barcode-part2-btn', 'barcode-part3-btn'].forEach(id => {
    const btn = document.getElementById(id);
    if (btn) {
      btn.classList.remove('bg-green-600', 'ring-4', 'ring-green-400/50');
      btn.classList.add('shadow-xl');
    }
  });
}

// Select part for barcode page
function selectBarcodePart(part) {
  barcodeSelectedPart = part;
  resetBarcodePartButtons();
  const btn = document.getElementById(`barcode-part${part}-btn`);
  btn.classList.add('bg-green-600', 'ring-4', 'ring-green-400/50');
  btn.classList.remove('shadow-xl');
  
  updateBarcodeStatus('اضغط ابدأ المسح لقراءة الباركود', 'green');
  document.getElementById('start-scan-full-btn').classList.remove('hidden');
}

// Update barcode status helper
function updateBarcodeStatus(message, color = 'yellow') {
  const status = document.getElementById('barcode-status');
  status.textContent = message;
  const colors = {
    'green': 'text-green-300 animate-pulse',
    'yellow': 'text-yellow-300',
    'red': 'text-red-300 animate-shake'
  };
  status.className = `text-2xl font-bold py-4 px-8 bg-black/50 rounded-2xl ${colors[color] || colors.yellow}`;
}

// Start full screen scanner
async function startBarcodeFullScanner() {
  if (!barcodeSelectedPart) {
    alert('يرجى اختيار الجزء أولاً!');
    return;
  }
  
  updateBarcodeStatus('جاري تشغيل الكاميرا...', 'yellow');
  
  try {
    await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 }, focusMode: 'continuous' }
    });
  } catch (err) {
    console.error('Camera permission denied:', err);
    updateBarcodeStatus('يجب السماح بالكاميرا! 🎥', 'red');
    setTimeout(() => updateBarcodeStatus('اختر الجزء ثم اضغط ابدأ المسح', 'yellow'), 2000);
    return;
  }
  
  const container = document.getElementById('barcode-scanner-full');
  const startBtn = document.getElementById('start-scan-full-btn');
  const stopBtn = document.getElementById('stop-scan-full-btn');
  
  updateBarcodeStatus('جاري المسح... وجه الباركود للإطار الأخضر 🎯', 'blue');
  startBtn.classList.add('hidden');
  stopBtn.classList.remove('hidden');
  document.getElementById('scan-line').classList.remove('opacity-0');
  
  let scanned = false;
  let lastCode = null;
  let lastTime = 0;
  
  try {
    quaggaInstance = Quagga.init({
      inputStream: {
        type: "LiveStream",
        target: container,
        constraints: {
          facingMode: "environment",
          focusMode: "continuous",
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      },
      locator: {
        patchSize: "large",
        halfSample: false
      },
      numOfWorkers: navigator.hardwareConcurrency || 4,
      frequency: 10,
      decoder: {
        readers: [
          "code_128_reader",
          "ean_reader",
          "ean_8_reader"
        ],
        multiple: false
      },
      locate: true
    }, function(err) {
      if (err) {
        throw err;
      }
      Quagga.start();
      isScanning = true;
      console.log("Enhanced full screen scanner started");
    });
    
    Quagga.onDetected(function(result) {
      const code = result.codeResult.code;
      const now = Date.now();
      
      if (scanned || !code) return;
      
      if (code !== lastCode || now - lastTime > 2000) {
        lastCode = code;
        lastTime = now;
        scanned = true;
        onBarcodeDetected(result);
      }
    });
  } catch (err) {
    console.error('Quagga failed:', err);
    updateBarcodeStatus('خطأ في الماسح! حاول مرة أخرى 🔄', 'red');
    startBtn.classList.remove('hidden');
    stopBtn.classList.add('hidden');
    document.getElementById('scan-line').classList.add('opacity-0');
    scanned = false;
  }
}


// Stop full screen scanner
function stopBarcodeFullScanner() {
  if (Quagga.hasListeners()) {
    Quagga.offDetected(onBarcodeDetected);
    Quagga.stop();
  }
  quaggaInstance = null;
  isScanning = false;
  
  const status = document.getElementById('barcode-status');
  const startBtn = document.getElementById('start-scan-full-btn');
  const stopBtn = document.getElementById('stop-scan-full-btn');
  
  updateBarcodeStatus('تم إيقاف المسح');
  startBtn.classList.remove('hidden');
  stopBtn.classList.add('hidden');
  document.getElementById('scan-line').classList.add('opacity-0');
}

// Barcode detection handler
async function onBarcodeDetected(result) {
  if (!isScanning || !barcodeSelectedPart) return;
  
  const code = result.codeResult.code;
  console.log('Barcode detected:', code);
  
  stopBarcodeFullScanner();
  
  // Create or find student (allow new students from barcode)
  let student = students.find(s => s.code.toString() === code);
  if (!student) {
    // Create new student with code as name (placeholder)
    student = {
      id: generateId(),
      name: `طالب ${code}`,
      code: parseInt(code),
      createdAt: new Date().toISOString()
    };
    // Save new student
    try {
      await window.saveStudent(student);
      await loadData(); // Refresh students list
      updateStudentsList();
      updateStudentsManagementList();
      updateDashboard();
    } catch (error) {
      console.error('New student error:', error);
      updateBarcodeStatus(`❌ خطأ في إضافة الطالب: ${code}`, 'red');
      setTimeout(() => document.getElementById('start-scan-full-btn').classList.remove('hidden'), 2500);
      return;
    }
  }
  
  // Register attendance
  await registerBarcodeAttendance(student);
}

// Register barcode attendance
async function registerBarcodeAttendance(student) {
  const now = new Date();
  const today = getCurrentDay();
  const weekNum = getWeekNumber(now);
  const monthNum = getMonthNum(now);
  const year = now.getFullYear();
  const monthName = getMonthName(monthNum, year);
  
  // Validate rules
  const valid = await window.validateRegistration(student.id, barcodeSelectedPart, weekNum, today.dayNum);
  if (!valid) {
    updateBarcodeStatus('❌ خطأ في الجزء المختار!', 'red');
    setTimeout(startBarcodeFullScanner, 2000);
    return;
  }
  
  // Check duplicate
  const duplicate = attendance.some(r => 
    r.studentId === student.id && 
    r.weekNum === weekNum && 
    r.day === today.dayNum && 
    r.part === barcodeSelectedPart
  );
  
  if (duplicate) {
    updateBarcodeStatus(`⚠️ ${student.name} مسجل ${getPartName(barcodeSelectedPart)} اليوم`, 'yellow');
    setTimeout(startBarcodeFullScanner, 2000);
    return;
  }
  
  const record = {
    studentId: student.id,
    studentName: student.name,
    studentCode: student.code,
    weekNum,
    day: today.dayNum,
    dayName: today.dayName,
    part: barcodeSelectedPart,
    date: now.toISOString().split('T')[0],
    time: now.toLocaleTimeString('ar-SA'),
    status: 'present',
    monthNum,
    monthName,
    year
  };
  
  try {
    await window.saveAttendance(record);
    await loadData();
    playSuccessSound();
    
    const result = document.getElementById('barcode-result-full');
    result.innerHTML = `✅ نجح!<br>${student.name}<br>${getPartName(barcodeSelectedPart)}<br>${record.time}`;
    result.className = 'text-3xl font-black text-green-400 py-8 px-12 bg-green-500/30 rounded-3xl animate-bounce';
    result.classList.remove('hidden');
    
    updateDashboard();
    
    // Return to attendance after success
    setTimeout(() => showSection('attendance'), 3000);
  } catch (error) {
    console.error('Save error:', error);
    updateBarcodeStatus('❌ خطأ في الحفظ!', 'red');
    setTimeout(startBarcodeFullScanner, 2000);
  }
}


// Legacy functions (redirect to new page)
function toggleBarcodeScanner() { showBarcodePage(); }
function startBarcodeScanner() { showBarcodePage(); }
function initQuaggaScanner() { console.log('Use full screen scanner'); }
function stopBarcodeScanner() { console.log('Use full screen scanner'); }

function fillMonthSelect() {
  const select = document.getElementById("report-month");
  if (!select) return;

  const months = [
    "يناير","فبراير","مارس","ابريل",
    "مايو","يونيو","يوليو","اغسطس",
    "سبتمبر","اكتوبر","نوفمبر","ديسمبر"
  ];

  months.forEach((month, i) => {
    const option = document.createElement("option");
    option.value = i + 1;
    option.textContent = month;
    select.appendChild(option);
  });
}

setTimeout(fillMonthSelect, 500);

