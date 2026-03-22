// Data models + Firebase - COMPLETE FIREBASE IMPLEMENTATION
let students = [];
let attendance = [];

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyBO5_0gqXZfEr8ryB_4hFv74OtLP5LLp8k",
  authDomain: "mina-70ecf.firebaseapp.com",
  projectId: "mina-70ecf",
  storageBucket: "mina-70cef.firebasestorage.app",
  messagingSenderId: "826492545457",
  appId: "1:826492545457:web:6fc429260fd5e0c625f590",
  measurementId: "G-H6WPMRMYSH"
};

// Global Firebase ready promise
window.firebaseReady = new Promise((resolve) => {
  try {
  (async () => {
    const { initializeApp } = await import('https://www.gstatic.com/firebasejs/10.13.1/firebase-app.js');
    const { getFirestore, collection, addDoc, getDocs, query, where, doc, deleteDoc } = await import('https://www.gstatic.com/firebasejs/10.13.1/firebase-firestore.js');
    
    const app = initializeApp(firebaseConfig);
    window.db = getFirestore(app);
    
    resolve();
  })();
    
    const app = initializeApp(firebaseConfig);
    window.db = getFirestore(app);
    
    // Define all functions
    window.loadStudents = async () => {
      try {
        const snapshot = await getDocs(collection(window.db, 'students'));
        return snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      } catch (e) {
        console.error('loadStudents:', e);
        return [];
      }
    };
    
    window.loadAttendance = async () => {
      try {
        const snapshot = await getDocs(collection(window.db, 'attendance'));
        return snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      } catch (e) {
        console.error('loadAttendance:', e);
        return [];
      }
    };
    
    window.saveStudent = async (student) => {
      try {
        await addDoc(collection(window.db, 'students'), student);
        console.log('✅ Student saved:', student.code);
        return true;
      } catch (e) {
        console.error('saveStudent:', e);
        throw e;
      }
    };
    
    window.saveAttendance = async (record) => {
      try {
        await addDoc(collection(window.db, 'attendance'), record);
        return true;
      } catch (e) {
        console.error('saveAttendance:', e);
        throw e;
      }
    };
    
    console.log('✅ Firebase fully loaded in data.js');
    resolve();
  } catch (error) {
    console.error('Firebase init failed:', error);
    resolve(); // Continue without Firebase
  }
});


// Firebase functions (imported automatically)
async function loadData() {
  try {
    await window.firebaseReady;
    students = await window.loadStudents?.() || [];
    attendance = await window.loadAttendance?.() || [];
  } catch (error) {
    console.error('Firebase load error:', error);
    // Fallback to localStorage
    const studentsData = localStorage.getItem('attendance_students');
    const attendanceData = localStorage.getItem('attendance_records');
    if (studentsData) students = JSON.parse(studentsData);
    if (attendanceData) attendance = JSON.parse(attendanceData);
  }
}

async function saveData() {
  // No need, individual saves handle it
}

// Get current week number (ISO week)
function getWeekNumber(date = new Date()) {
  date = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  return Math.ceil((((date - yearStart) / 86400000) + 1) / 7);
}

// Month helpers
function getMonthNum(date = new Date()) {
  return date.getMonth() + 1; // 1-12
}

function getMonthName(monthNum, year) {
  const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  return months[monthNum - 1];
}

// Get part Arabic name
function getPartName(part) {
  const parts = {
    1: 'تسبحة',
    2: 'محاضرة 1',
    3: 'النوتة الروحية',
    4: 'قداس',
    5: 'محاضرة 2'
  };
  return parts[part] || `الجزء ${part}`;
}

// Group attendance by month/week/part - 5 parts support
function groupAttendanceByMonth(studentId) {
  const records = attendance.filter(r => r.studentId === studentId);
  const groups = {};
  records.forEach(r => {
    const monthKey = `${r.year}-${String(r.monthNum).padStart(2, '0')}`;
    if (!groups[monthKey]) groups[monthKey] = { monthName: r.monthName, weeks: {} };
    const weekKey = r.weekNum;
    if (!groups[monthKey].weeks[weekKey]) groups[monthKey].weeks[weekKey] = {1: false, 2: false, 3: false, 4: false, 5: false};
    groups[monthKey].weeks[weekKey][r.part] = r.status === 'present';
  });
  return groups;
}

// Get monthly stats - 5 parts, dynamic max
function getMonthlyStats(studentId, monthKey) {
  const groups = groupAttendanceByMonth(studentId);
  const monthData = groups[monthKey];
  if (!monthData) return { part1: 0, part2: 0, part3: 0, part4: 0, part5: 0, total: 0, overallPct: 0, expected: 0 };
  
  let part1 = 0, part2 = 0, part3 = 0, part4 = 0, part5 = 0;
  Object.values(monthData.weeks).forEach(week => {
    if (week[1]) part1++;
    if (week[2]) part2++;
    if (week[3]) part3++;
    if (week[4]) part4++;
    if (week[5]) part5++;
  });
  
  const total = part1 + part2 + part3 + part4 + part5;
  const [year, monthStr] = monthKey.split('-');
  const expectedSessions = generateExpectedMonthlySessions(parseInt(monthStr), parseInt(year)).length;
  const overallPct = expectedSessions > 0 ? Math.round((total / expectedSessions) * 100) : 0;
  return { part1, part2, part3, part4, part5, total, overallPct, expected: expectedSessions };
}

// Generate expected sessions dynamically - all Thursdays in month × 5 parts
function generateExpectedMonthlySessions(monthNum, year) {
  const sessions = [];
  const monthStart = new Date(year, monthNum - 1, 1);
  const monthEnd = new Date(year, monthNum, 0); // Last day of month
  
  let currentThu = new Date(monthStart);
  // Find first Thursday or Friday (Thu=4, Fri=5 in 0=Sun)
  const firstThuOffset = (4 - monthStart.getDay() + 7) % 7;
  currentThu.setDate(monthStart.getDate() + firstThuOffset);
  
  while (currentThu <= monthEnd) {
    const thuDate = currentThu.toISOString().split('T')[0];
    const thuDayNum = currentThu.getDay(); // 0=Sun, 4=Thu, 5=Fri
    const weekNum = getWeekNumber(currentThu);
    
    // Thursday (dayNum 4): parts 1-3
    if (thuDayNum === 4) {
      sessions.push({ date: thuDate, weekNum, dayName: 'الخميس', dayNum: 5, part: 1 }); // تسبحة
      sessions.push({ date: thuDate, weekNum, dayName: 'الخميس', dayNum: 5, part: 2 }); // محاضرة 1
      sessions.push({ date: thuDate, weekNum, dayName: 'الخميس', dayNum: 5, part: 3 }); // النوتة
    }
    // Friday (dayNum 5): parts 4-5 (+ part 3 نوتة)
    else if (thuDayNum === 5) {
      sessions.push({ date: thuDate, weekNum, dayName: 'الجمعة', dayNum: 6, part: 3 }); // النوتة
      sessions.push({ date: thuDate, weekNum, dayName: 'الجمعة', dayNum: 6, part: 4 }); // قداس
      sessions.push({ date: thuDate, weekNum, dayName: 'الجمعة', dayNum: 6, part: 5 }); // محاضرة 2
    }
    
    // Next Thu/Fri (+7 days)
    currentThu.setDate(currentThu.getDate() + 7);
  }
  
  console.log(`Generated ${sessions.length} expected Thu/Fri sessions for ${monthNum}/${year}`);
  return sessions; // Exact Thu/Fri only, correct dates/parts
}

function getDetailedMonthlyAttendance(studentId, monthNum, year) {
  const expected = generateExpectedMonthlySessions(monthNum, year);
  const records = attendance.filter(r => r.studentId === studentId && r.monthNum === monthNum && r.year == year);
  
  return expected.map(session => {
    const present = records.some(r => 
      r.date === session.date && 
      r.part === session.part && 
      r.weekNum === session.weekNum
    );
    return { ...session, status: present ? 'حاضر' : 'غائب' };
  });
}

// Day name from number (Thu=5, Fri=6)
function getDayNameFromNum(dayNum) {
  const dayMap = {
    5: 'الخميس',
    6: 'الجمعة'
  };
  return dayMap[dayNum] || 'غير محدد';
}

// Get Arabic day name
function getCurrentDay() {
  const date = new Date();
  const formatter = new Intl.DateTimeFormat('ar-SA', { weekday: 'long' });
  const dayName = formatter.format(date);
  
  const dayMap = {
    'الأحد': 1, 'الإثنين': 2, 'الثلاثاء': 3, 'الأربعاء': 4,
    'الخميس': 5, 'الجمعة': 6, 'السبت': 7
  };
  const dayNum = dayMap[dayName] || 1;
  
  return { dayName, dayNum, allowed: dayNum === 5 || dayNum === 6 };
}

// Generate unique ID
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Calculate student stats
function getStudentStats(studentId) {
  const records = attendance.filter(r => r.studentId === studentId);
  const totalDays = new Set(records.map(r => `${r.weekNum}-${r.day}-${r.part}`)).size;
  const present = records.filter(r => r.status === 'present').length;
  const absent = totalDays - present;
  const percentage = totalDays > 0 ? Math.round((present / totalDays) * 100) : 0;
  return { totalDays, present, absent, percentage };
}

// Validate part registration rules - for 5 parts (prevent duplicates only)
async function validateRegistration(studentId, part, weekNum, dayNum) {
  const todayRecords = attendance.filter(r => 
    r.studentId === studentId && 
    r.weekNum === weekNum && 
    r.day === dayNum && 
    r.part === part
  );
  return todayRecords.length === 0;
}

// Get today's stats
function getTodayStats() {
  const today = getCurrentDay();
  if (!today.allowed) return { present: 0, absent: 0 };
  
  const todayKey = `${getWeekNumber()}-${today.dayNum}`;
  const todayAttendance = attendance.filter(r => 
    `${r.weekNum}-${r.day}-${r.part}`.startsWith(todayKey)
  );
  
  const presentStudents = new Set(todayAttendance.filter(r => r.status === 'present').map(r => r.studentId));
  const totalStudents = students.length;
  const present = presentStudents.size;
  const absent = totalStudents - present;
  return { present, absent };
}

function getAllowedParts(dayNum) {
  if (dayNum === 5) return [1,2,3]; // Thu: تسبحة, محاضرة1, نوتة
  if (dayNum === 6) return [3,4,5]; // Fri: نوتة, قداس, محاضرة2
  return [];
}

// Top absentee
function getTopAbsentee() {
  const stats = students.map(s => ({...getStudentStats(s.id), ...s}));
  return stats.sort((a, b) => b.absent - a.absent)[0] || {name: '--'};
}

