/* ============================================================
   ESDRS — Employee Self-Development Record System
   script.js | Main Application Logic
   Author  : Student Developer
   Version : 1.0
   ============================================================ */

"use strict";

/* ============================================================
   OOP: BASE RECORD CLASS (Inheritance Demo)
   ============================================================ */
/**
 * Base class — all records share a unique ID and a timestamp.
 * DevelopmentRecord INHERITS from this class (Inheritance).
 */
class Record {
  constructor() {
    // Generate a unique ID based on timestamp + random number
    this.id        = Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
    this.createdAt = new Date().toISOString();
  }

  // Polymorphism: base toString — overridden in child classes
  toString() {
    return `Record [${this.id}]`;
  }
}

/* ============================================================
   OOP: EMPLOYEE CLASS (Class + Encapsulation)
   ============================================================ */
/**
 * Employee class encapsulates all employee data and behaviour.
 * Encapsulation: data + methods are bundled inside this class.
 */
class Employee extends Record {
  constructor(empId, name, dept, designation, email, phone, joining, status = 'Active') {
    super();                    // calls Record constructor — sets this.id & this.createdAt
    this.empId       = empId;
    this.name        = name;
    this.dept        = dept;
    this.designation = designation;
    this.email       = email;
    this.phone       = phone;
    this.joining     = joining;
    this.status      = status;
  }

  /** Encapsulated method — returns a display-friendly full profile string */
  getProfile() {
    return `${this.name} (${this.empId}) — ${this.designation}, ${this.dept}`;
  }

  /** Polymorphism: overrides Record.toString() */
  toString() {
    return `Employee: ${this.name} | Dept: ${this.dept}`;
  }
}

/* ============================================================
   OOP: DEVELOPMENT RECORD CLASS (Inheritance + Polymorphism)
   ============================================================ */
/**
 * DevelopmentRecord INHERITS from Record.
 * Adds training-specific fields while reusing id and createdAt.
 */
class DevelopmentRecord extends Record {
  constructor(empName, course, skill, certification, hours, completion, progress, remarks) {
    super();                    // inherited ID + timestamp
    this.empName       = empName;
    this.course        = course;
    this.skill         = skill;
    this.certification = certification || '—';
    this.hours         = parseInt(hours, 10) || 0;
    this.completion    = completion;
    this.progress      = parseInt(progress, 10) || 0;
    this.remarks       = remarks || '';
  }

  /** Polymorphism: overrides Record.toString() differently */
  toString() {
    return `DevRecord: ${this.empName} — Course: ${this.course} (${this.progress}%)`;
  }

  /** Encapsulated helper */
  getProgressLabel() {
    if (this.progress >= 100) return 'Completed';
    if (this.progress >= 75)  return 'Advanced';
    if (this.progress >= 50)  return 'Intermediate';
    if (this.progress >= 25)  return 'Beginner';
    return 'Not Started';
  }
}

/* ============================================================
   LOCAL STORAGE KEYS
   ============================================================ */
const LS_EMPLOYEES = 'esdrs_employees';
const LS_RECORDS   = 'esdrs_devRecords';

/* ============================================================
   UTILITY: LOCAL STORAGE HELPERS
   ============================================================ */

/** Read and parse an array from Local Storage */
function lsGet(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
}

/** Stringify and save an array to Local Storage */
function lsSave(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

/* ============================================================
   UTILITY: TOAST NOTIFICATIONS
   ============================================================ */
/**
 * Show a toast notification.
 * @param {string} message - The message text
 * @param {'success'|'error'|'warning'|'info'} type
 */
function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  const icons = {
    success: 'fas fa-check-circle',
    error:   'fas fa-times-circle',
    warning: 'fas fa-exclamation-circle',
    info:    'fas fa-info-circle',
  };

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <i class="${icons[type] || icons.info} toast-icon"></i>
    <span>${message}</span>
  `;
  container.appendChild(toast);

  // Auto-remove after 3.5 s
  setTimeout(() => {
    toast.classList.add('fade-out');
    setTimeout(() => toast.remove(), 350);
  }, 3500);
}

/* ============================================================
   UTILITY: MODAL HELPERS
   ============================================================ */
function openModal(id) {
  const el = document.getElementById(id);
  if (el) { el.classList.add('open'); document.body.style.overflow = 'hidden'; }
}
function closeModal(id) {
  const el = document.getElementById(id);
  if (el) { el.classList.remove('open'); document.body.style.overflow = ''; }
}

/* ============================================================
   UTILITY: FORMAT DATE
   ============================================================ */
function fmtDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

/* ============================================================
   UTILITY: ESCAPE HTML (prevent XSS)
   ============================================================ */
function esc(str) {
  const d = document.createElement('div');
  d.textContent = String(str || '');
  return d.innerHTML;
}

/* ============================================================
   UTILITY: STATUS BADGE HTML
   ============================================================ */
function statusBadge(status) {
  const map = {
    'Active':   ['badge-active',   'fas fa-circle'],
    'Inactive': ['badge-inactive', 'fas fa-circle'],
    'On Leave': ['badge-leave',    'fas fa-circle'],
  };
  const [cls, icon] = map[status] || ['badge-inactive', 'fas fa-circle'];
  return `<span class="status-badge ${cls}"><i class="${icon}" style="font-size:.5rem;"></i> ${esc(status)}</span>`;
}

/* ============================================================
   FORM VALIDATION
   ============================================================ */

/** Show a field error */
function showError(fieldId, errId, message) {
  const field = document.getElementById(fieldId);
  const errEl = document.getElementById(errId);
  if (field)  field.classList.add('invalid');
  if (errEl)  { errEl.textContent = message; errEl.classList.add('visible'); }
}

/** Clear a field error */
function clearError(fieldId, errId) {
  const field = document.getElementById(fieldId);
  const errEl = document.getElementById(errId);
  if (field)  field.classList.remove('invalid');
  if (errEl)  { errEl.textContent = ''; errEl.classList.remove('visible'); }
}

/** Validate the Employee form. Returns true if valid. */
function validateEmployeeForm() {
  let valid = true;

  const fields = [
    { id: 'empId',      err: 'empIdError',      label: 'Employee ID' },
    { id: 'empName',    err: 'empNameError',     label: 'Employee Name' },
    { id: 'empDept',    err: 'empDeptError',     label: 'Department' },
    { id: 'empDesig',   err: 'empDesigError',    label: 'Designation' },
    { id: 'empEmail',   err: 'empEmailError',    label: 'Email' },
    { id: 'empPhone',   err: 'empPhoneError',    label: 'Phone Number' },
    { id: 'empJoining', err: 'empJoiningError',  label: 'Joining Date' },
  ];

  // Clear all errors first
  fields.forEach(f => clearError(f.id, f.err));

  fields.forEach(f => {
    const val = document.getElementById(f.id)?.value.trim();
    if (!val) {
      showError(f.id, f.err, `${f.label} is required.`);
      valid = false;
    }
  });

  // Email format check
  const email = document.getElementById('empEmail')?.value.trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showError('empEmail', 'empEmailError', 'Enter a valid email address.');
    valid = false;
  }

  // Phone length check
  const phone = document.getElementById('empPhone')?.value.trim();
  if (phone && (phone.length < 10 || phone.length > 15)) {
    showError('empPhone', 'empPhoneError', 'Phone must be 10–15 digits.');
    valid = false;
  }

  return valid;
}

/** Validate the Development Record form. Returns true if valid. */
function validateRecordForm() {
  let valid = true;

  const fields = [
    { id: 'recEmpName',   err: 'recEmpNameError',   label: 'Employee Name' },
    { id: 'recCourse',    err: 'recCourseError',     label: 'Course Name' },
    { id: 'recSkill',     err: 'recSkillError',      label: 'Skill' },
    { id: 'recHours',     err: 'recHoursError',      label: 'Training Hours' },
    { id: 'recCompletion',err: 'recCompletionError', label: 'Completion Date' },
  ];

  fields.forEach(f => clearError(f.id, f.err));

  fields.forEach(f => {
    const val = document.getElementById(f.id)?.value.trim();
    if (!val) {
      showError(f.id, f.err, `${f.label} is required.`);
      valid = false;
    }
  });

  const hours = parseInt(document.getElementById('recHours')?.value, 10);
  if (document.getElementById('recHours')?.value && (isNaN(hours) || hours < 1)) {
    showError('recHours', 'recHoursError', 'Enter a valid number of hours (min 1).');
    valid = false;
  }

  return valid;
}

/* ============================================================
   POPULATE EMPLOYEE DROPDOWN in Dev Record Form
   ============================================================ */
function populateEmpDropdown() {
  const employees = lsGet(LS_EMPLOYEES);
  const sel = document.getElementById('recEmpName');
  if (!sel) return;

  const currentVal = sel.value;
  sel.innerHTML = '<option value="">-- Select Employee --</option>';
  employees.forEach(emp => {
    const opt = document.createElement('option');
    opt.value = emp.name;
    opt.textContent = `${emp.name} (${emp.empId})`;
    sel.appendChild(opt);
  });
  if (currentVal) sel.value = currentVal;
}

/* ============================================================
   DASHBOARD: UPDATE STATISTICS
   ============================================================ */
function updateDashboard() {
  const employees = lsGet(LS_EMPLOYEES);
  const records   = lsGet(LS_RECORDS);

  // Totals
  const totalEmp   = employees.length;
  const totalCerts = records.filter(r => r.certification && r.certification !== '—').length;
  const totalHours = records.reduce((s, r) => s + (r.hours || 0), 0);
  const avgProg    = records.length
    ? Math.round(records.reduce((s, r) => s + (r.progress || 0), 0) / records.length)
    : 0;

  // Update stat cards
  setText('statTotalEmp',    totalEmp);
  setText('statCourses',     records.length);
  setText('statCerts',       totalCerts);
  setText('statHours',       totalHours);
  setText('statAvgProgress', avgProg + '%');

  // Hero stats
  setText('heroTotalEmp', totalEmp);
  setText('heroCourses',  records.length);
  setText('heroCerts',    totalCerts);

  // Department progress bars
  renderDeptBars(employees, records);
}

/** Animate a number counter from 0 to target */
function animateCount(elId, target) {
  const el = document.getElementById(elId);
  if (!el) return;
  const isPercent = typeof target === 'string' && target.endsWith('%');
  const num = isPercent ? parseInt(target) : parseInt(target, 10);
  if (isNaN(num)) { el.textContent = target; return; }

  let current = 0;
  const step = Math.max(1, Math.floor(num / 40));
  const interval = setInterval(() => {
    current = Math.min(current + step, num);
    el.textContent = isPercent ? current + '%' : current;
    if (current >= num) clearInterval(interval);
  }, 30);
}

function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

/** Render department-level progress bars */
function renderDeptBars(employees, records) {
  const container = document.getElementById('deptProgressBars');
  if (!container) return;

  if (!employees.length) {
    container.innerHTML = '<p class="empty-state-inline">Add employees to see department stats.</p>';
    return;
  }

  // Group employees by department
  const depts = {};
  employees.forEach(emp => {
    if (!depts[emp.dept]) depts[emp.dept] = [];
    depts[emp.dept].push(emp.name);
  });

  let html = '';
  const colors = [
    'var(--primary)', 'var(--accent-green)', 'var(--accent-orange)',
    'var(--accent-purple)', 'var(--accent-teal)', 'var(--accent-pink)',
  ];
  let ci = 0;

  Object.entries(depts).forEach(([dept, names]) => {
    // Average progress across this dept's employees
    const deptRecords = records.filter(r => names.includes(r.empName));
    const avg = deptRecords.length
      ? Math.round(deptRecords.reduce((s, r) => s + r.progress, 0) / deptRecords.length)
      : 0;

    const color = colors[ci % colors.length];
    ci++;

    html += `
      <div class="dept-bar-wrap">
        <div class="dept-bar-label">
          <span>${esc(dept)} (${names.length} employee${names.length > 1 ? 's' : ''})</span>
          <span>${avg}% avg progress</span>
        </div>
        <div class="dept-bar-track">
          <div class="dept-bar-fill" style="width:${avg}%; background: linear-gradient(90deg, ${color}, var(--accent-teal));"></div>
        </div>
      </div>`;
  });

  container.innerHTML = html;
}

/* ============================================================
   EMPLOYEE TABLE RENDERER
   ============================================================ */
function renderEmployeeTable(data) {
  const tbody      = document.getElementById('employeeTableBody');
  const emptyState = document.getElementById('empEmptyState');
  const table      = document.getElementById('employeeTable');
  if (!tbody) return;

  if (!data || data.length === 0) {
    tbody.innerHTML = '';
    if (table)      table.style.display = 'none';
    if (emptyState) emptyState.classList.add('visible');
    return;
  }

  if (table)      table.style.display = '';
  if (emptyState) emptyState.classList.remove('visible');

  tbody.innerHTML = data.map((emp, idx) => `
    <tr>
      <td>${idx + 1}</td>
      <td><strong>${esc(emp.empId)}</strong></td>
      <td>${esc(emp.name)}</td>
      <td>${esc(emp.dept)}</td>
      <td>${esc(emp.designation)}</td>
      <td><a href="mailto:${esc(emp.email)}" style="color:var(--primary);">${esc(emp.email)}</a></td>
      <td>${statusBadge(emp.status)}</td>
      <td>
        <div class="action-btns">
          <button class="action-btn action-btn-view" title="View Profile" onclick="viewEmployee('${esc(emp.id)}')">
            <i class="fas fa-eye"></i>
          </button>
          <button class="action-btn action-btn-edit" title="Edit" onclick="editEmployee('${esc(emp.id)}')">
            <i class="fas fa-edit"></i>
          </button>
          <button class="action-btn action-btn-delete" title="Delete" onclick="confirmDeleteEmployee('${esc(emp.id)}')">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}

/* ============================================================
   DEVELOPMENT RECORDS TABLE RENDERER
   ============================================================ */
function renderRecordTable(data) {
  const tbody      = document.getElementById('recTableBody');
  const emptyState = document.getElementById('recEmptyState');
  const table      = document.getElementById('recTable');
  if (!tbody) return;

  if (!data || data.length === 0) {
    tbody.innerHTML = '';
    if (table)      table.style.display = 'none';
    if (emptyState) emptyState.classList.add('visible');
    return;
  }

  if (table)      table.style.display = '';
  if (emptyState) emptyState.classList.remove('visible');

  tbody.innerHTML = data.map((rec, idx) => `
    <tr>
      <td>${idx + 1}</td>
      <td><strong>${esc(rec.empName)}</strong></td>
      <td>${esc(rec.course)}</td>
      <td>${esc(rec.skill)}</td>
      <td>${esc(rec.certification)}</td>
      <td>${esc(rec.hours)} hrs</td>
      <td>
        <div class="table-progress">
          <div class="table-progress-track">
            <div class="table-progress-fill" style="width:${rec.progress}%;"></div>
          </div>
          <span>${rec.progress}%</span>
        </div>
      </td>
      <td>${fmtDate(rec.completion)}</td>
      <td>${esc(rec.remarks) || '—'}</td>
      <td>
        <div class="action-btns">
          <button class="action-btn action-btn-edit" title="Edit" onclick="editRecord('${esc(rec.id)}')">
            <i class="fas fa-edit"></i>
          </button>
          <button class="action-btn action-btn-delete" title="Delete" onclick="confirmDeleteRecord('${esc(rec.id)}')">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}

/* ============================================================
   EMPLOYEE CRUD OPERATIONS
   ============================================================ */

/** Save / Update employee */
function handleEmployeeSubmit(e) {
  e.preventDefault();
  if (!validateEmployeeForm()) return;

  const editId   = document.getElementById('editEmployeeId').value;
  const employees = lsGet(LS_EMPLOYEES);

  const empId       = document.getElementById('empId').value.trim();
  const name        = document.getElementById('empName').value.trim();
  const dept        = document.getElementById('empDept').value;
  const designation = document.getElementById('empDesig').value.trim();
  const email       = document.getElementById('empEmail').value.trim();
  const phone       = document.getElementById('empPhone').value.trim();
  const joining     = document.getElementById('empJoining').value;
  const status      = document.getElementById('empStatus').value;

  if (editId) {
    // ── EDIT MODE ──
    const idx = employees.findIndex(e => e.id === editId);
    if (idx !== -1) {
      employees[idx] = { ...employees[idx], empId, name, dept, designation, email, phone, joining, status };
      lsSave(LS_EMPLOYEES, employees);
      showToast('Employee updated successfully!', 'success');
      resetEmployeeForm();
      refreshAll();
    }
  } else {
    // ── ADD MODE ──
    // Check for duplicate Employee ID
    if (employees.some(e => e.empId.toLowerCase() === empId.toLowerCase())) {
      showError('empId', 'empIdError', 'Employee ID already exists.');
      return;
    }

    // Use OOP: create an Employee object
    const newEmp = new Employee(empId, name, dept, designation, email, phone, joining, status);
    employees.push(newEmp);
    lsSave(LS_EMPLOYEES, employees);
    showToast(`Employee "${name}" added successfully!`, 'success');
    document.getElementById('employeeForm').reset();
    refreshAll();
  }
}

/** Pre-fill form for editing */
function editEmployee(id) {
  const employees = lsGet(LS_EMPLOYEES);
  const emp       = employees.find(e => e.id === id);
  if (!emp) return;

  document.getElementById('editEmployeeId').value = id;
  document.getElementById('empId').value          = emp.empId;
  document.getElementById('empName').value        = emp.name;
  document.getElementById('empDept').value        = emp.dept;
  document.getElementById('empDesig').value       = emp.designation;
  document.getElementById('empEmail').value       = emp.email;
  document.getElementById('empPhone').value       = emp.phone;
  document.getElementById('empJoining').value     = emp.joining;
  document.getElementById('empStatus').value      = emp.status;

  document.getElementById('empBtnText').textContent = 'Update Employee';
  document.getElementById('empCancelBtn').style.display = '';

  // Scroll to form
  document.getElementById('addEmployee').scrollIntoView({ behavior: 'smooth' });
  showToast('Edit mode — update the form and save.', 'info');
}

/** Cancel edit */
function resetEmployeeForm() {
  document.getElementById('editEmployeeId').value = '';
  document.getElementById('employeeForm').reset();
  document.getElementById('empBtnText').textContent = 'Save Employee';
  document.getElementById('empCancelBtn').style.display = 'none';
}

/** Confirm before deleting */
function confirmDeleteEmployee(id) {
  const employees = lsGet(LS_EMPLOYEES);
  const emp       = employees.find(e => e.id === id);
  if (!emp) return;

  document.getElementById('confirmTitle').textContent = 'Delete Employee';
  document.getElementById('confirmMsg').textContent   =
    `Are you sure you want to delete "${emp.name}" and all their records? This cannot be undone.`;

  document.getElementById('confirmYes').onclick = () => {
    deleteEmployee(id);
    closeModal('confirmModal');
  };
  openModal('confirmModal');
}

/** Delete employee and associated dev records */
function deleteEmployee(id) {
  let employees = lsGet(LS_EMPLOYEES);
  const emp     = employees.find(e => e.id === id);
  if (!emp) return;

  // Remove associated records too
  let records = lsGet(LS_RECORDS);
  records = records.filter(r => r.empName !== emp.name);
  lsSave(LS_RECORDS, records);

  employees = employees.filter(e => e.id !== id);
  lsSave(LS_EMPLOYEES, employees);

  showToast(`Employee "${emp.name}" deleted.`, 'warning');
  refreshAll();
}

/* ============================================================
   DEVELOPMENT RECORD CRUD OPERATIONS
   ============================================================ */

/** Save / Update development record */
function handleRecordSubmit(e) {
  e.preventDefault();
  if (!validateRecordForm()) return;

  const editId  = document.getElementById('editRecordId').value;
  const records = lsGet(LS_RECORDS);

  const empName       = document.getElementById('recEmpName').value;
  const course        = document.getElementById('recCourse').value.trim();
  const skill         = document.getElementById('recSkill').value.trim();
  const certification = document.getElementById('recCert').value.trim();
  const hours         = document.getElementById('recHours').value;
  const completion    = document.getElementById('recCompletion').value;
  const progress      = document.getElementById('recProgress').value;
  const remarks       = document.getElementById('recRemarks').value.trim();

  if (editId) {
    // ── EDIT MODE ──
    const idx = records.findIndex(r => r.id === editId);
    if (idx !== -1) {
      records[idx] = {
        ...records[idx],
        empName, course, skill, certification: certification || '—',
        hours: parseInt(hours, 10), completion,
        progress: parseInt(progress, 10), remarks
      };
      lsSave(LS_RECORDS, records);
      showToast('Record updated successfully!', 'success');
      resetRecordForm();
      refreshAll();
    }
  } else {
    // ── ADD MODE ──
    // Use OOP: create a DevelopmentRecord object
    const newRec = new DevelopmentRecord(
      empName, course, skill, certification, hours, completion, progress, remarks
    );
    records.push(newRec);
    lsSave(LS_RECORDS, records);
    showToast(`Record for "${empName}" saved!`, 'success');
    document.getElementById('devRecordForm').reset();
    resetSlider();
    refreshAll();
  }
}

/** Pre-fill dev record form for editing */
function editRecord(id) {
  const records = lsGet(LS_RECORDS);
  const rec     = records.find(r => r.id === id);
  if (!rec) return;

  document.getElementById('editRecordId').value     = id;
  document.getElementById('recEmpName').value       = rec.empName;
  document.getElementById('recCourse').value        = rec.course;
  document.getElementById('recSkill').value         = rec.skill;
  document.getElementById('recCert').value          = rec.certification === '—' ? '' : rec.certification;
  document.getElementById('recHours').value         = rec.hours;
  document.getElementById('recCompletion').value    = rec.completion;
  document.getElementById('recProgress').value      = rec.progress;
  document.getElementById('recRemarks').value       = rec.remarks;

  // Update slider UI
  document.getElementById('progressValue').textContent = rec.progress;
  document.getElementById('sliderBar').style.width     = rec.progress + '%';

  document.getElementById('recBtnText').textContent      = 'Update Record';
  document.getElementById('recCancelBtn').style.display  = '';

  document.getElementById('records').scrollIntoView({ behavior: 'smooth' });
  showToast('Edit mode — update the record and save.', 'info');
}

/** Reset dev record form to add mode */
function resetRecordForm() {
  document.getElementById('editRecordId').value = '';
  document.getElementById('devRecordForm').reset();
  resetSlider();
  document.getElementById('recBtnText').textContent     = 'Save Record';
  document.getElementById('recCancelBtn').style.display = 'none';
}

/** Reset slider display */
function resetSlider() {
  const slider = document.getElementById('recProgress');
  const label  = document.getElementById('progressValue');
  const bar    = document.getElementById('sliderBar');
  if (slider) slider.value = 0;
  if (label)  label.textContent = '0';
  if (bar)    bar.style.width = '0%';
}

/** Confirm before deleting a record */
function confirmDeleteRecord(id) {
  const records = lsGet(LS_RECORDS);
  const rec     = records.find(r => r.id === id);
  if (!rec) return;

  document.getElementById('confirmTitle').textContent = 'Delete Record';
  document.getElementById('confirmMsg').textContent   =
    `Delete the record for "${rec.empName}" — ${rec.course}? This cannot be undone.`;

  document.getElementById('confirmYes').onclick = () => {
    deleteRecord(id);
    closeModal('confirmModal');
  };
  openModal('confirmModal');
}

/** Delete a single development record */
function deleteRecord(id) {
  let records = lsGet(LS_RECORDS);
  const rec   = records.find(r => r.id === id);
  records     = records.filter(r => r.id !== id);
  lsSave(LS_RECORDS, records);
  showToast(`Record deleted.`, 'warning');
  refreshAll();
}

/* ============================================================
   EMPLOYEE PROFILE VIEW
   ============================================================ */
function viewEmployee(id) {
  const employees = lsGet(LS_EMPLOYEES);
  const records   = lsGet(LS_RECORDS);
  const emp       = employees.find(e => e.id === id);
  if (!emp) return;

  // Find this employee's development records
  const empRecords = records.filter(r => r.empName === emp.name);
  const avgProg    = empRecords.length
    ? Math.round(empRecords.reduce((s, r) => s + r.progress, 0) / empRecords.length)
    : 0;

  const recordsHtml = empRecords.length
    ? empRecords.map(rec => `
        <div class="profile-record-card">
          <div class="prc-header">
            <span class="prc-course"><i class="fas fa-book"></i> ${esc(rec.course)}</span>
            <span class="prc-date">${fmtDate(rec.completion)}</span>
          </div>
          <div class="prc-tags">
            <span class="prc-tag"><i class="fas fa-brain"></i> ${esc(rec.skill)}</span>
            ${rec.certification && rec.certification !== '—'
              ? `<span class="prc-tag"><i class="fas fa-certificate"></i> ${esc(rec.certification)}</span>`
              : ''}
            <span class="prc-tag"><i class="fas fa-clock"></i> ${esc(rec.hours)} hrs</span>
          </div>
          <div class="table-progress" style="max-width:280px;">
            <div class="table-progress-track" style="flex:1;">
              <div class="table-progress-fill" style="width:${rec.progress}%;"></div>
            </div>
            <span>${rec.progress}%</span>
          </div>
          ${rec.remarks ? `<p style="font-size:.82rem;color:var(--text-muted);margin-top:8px;"><i class="fas fa-comment"></i> ${esc(rec.remarks)}</p>` : ''}
        </div>`)
      .join('')
    : '<p style="color:var(--text-muted);font-size:.9rem;text-align:center;padding:16px 0;">No development records found.</p>';

  document.getElementById('profileContent').innerHTML = `
    <div class="profile-header">
      <div class="profile-avatar"><i class="fas fa-user-tie"></i></div>
      <div>
        <div class="profile-name">${esc(emp.name)}</div>
        <div class="profile-designation">${esc(emp.designation)}</div>
        <span class="profile-dept-badge"><i class="fas fa-building"></i> ${esc(emp.dept)}</span>
      </div>
    </div>
    <div class="profile-details">
      <div class="profile-detail-item">
        <span class="detail-label">Employee ID</span>
        <span class="detail-value">${esc(emp.empId)}</span>
      </div>
      <div class="profile-detail-item">
        <span class="detail-label">Status</span>
        <span class="detail-value">${statusBadge(emp.status)}</span>
      </div>
      <div class="profile-detail-item">
        <span class="detail-label">Email</span>
        <span class="detail-value">${esc(emp.email)}</span>
      </div>
      <div class="profile-detail-item">
        <span class="detail-label">Phone</span>
        <span class="detail-value">${esc(emp.phone)}</span>
      </div>
      <div class="profile-detail-item">
        <span class="detail-label">Joining Date</span>
        <span class="detail-value">${fmtDate(emp.joining)}</span>
      </div>
      <div class="profile-detail-item">
        <span class="detail-label">Average Progress</span>
        <span class="detail-value" style="color:var(--primary);font-weight:700;">${avgProg}%</span>
      </div>
    </div>
    <div class="profile-records-title">
      <i class="fas fa-graduation-cap"></i>
      Development Records (${empRecords.length})
    </div>
    ${recordsHtml}
  `;

  openModal('profileModal');
}

/* ============================================================
   SEARCH & FILTER
   ============================================================ */

/** Filter employee table */
function filterEmployees() {
  const query  = (document.getElementById('empSearch')?.value || '').toLowerCase().trim();
  const dept   = (document.getElementById('filterDept')?.value || '');
  const status = (document.getElementById('filterStatus')?.value || '');

  const employees = lsGet(LS_EMPLOYEES);
  const records   = lsGet(LS_RECORDS);

  const filtered = employees.filter(emp => {
    const matchQuery = !query ||
      emp.name.toLowerCase().includes(query)        ||
      emp.dept.toLowerCase().includes(query)        ||
      emp.empId.toLowerCase().includes(query)       ||
      emp.designation.toLowerCase().includes(query) ||
      // Also search skills in records
      records
        .filter(r => r.empName === emp.name)
        .some(r => r.skill.toLowerCase().includes(query));

    const matchDept   = !dept   || emp.dept === dept;
    const matchStatus = !status || emp.status === status;
    return matchQuery && matchDept && matchStatus;
  });

  renderEmployeeTable(filtered);
}

/** Filter dev records table */
function filterRecords() {
  const query = (document.getElementById('recSearch')?.value || '').toLowerCase().trim();
  const records = lsGet(LS_RECORDS);

  const filtered = records.filter(rec =>
    !query ||
    rec.empName.toLowerCase().includes(query)  ||
    rec.course.toLowerCase().includes(query)   ||
    rec.skill.toLowerCase().includes(query)    ||
    (rec.certification && rec.certification.toLowerCase().includes(query))
  );

  renderRecordTable(filtered);
}

/* ============================================================
   REFRESH ALL TABLES & DASHBOARD
   ============================================================ */
function refreshAll() {
  const employees = lsGet(LS_EMPLOYEES);
  const records   = lsGet(LS_RECORDS);
  renderEmployeeTable(employees);
  renderRecordTable(records);
  updateDashboard();
  populateEmpDropdown();
}

/* ============================================================
   DARK MODE TOGGLE
   ============================================================ */
function initDarkMode() {
  const saved = localStorage.getItem('esdrs_theme');
  if (saved === 'dark') applyDark();
}
function applyDark() {
  document.getElementById('body').classList.add('dark-mode');
  document.getElementById('body').classList.remove('light-mode');
  const icon = document.getElementById('darkModeIcon');
  if (icon) { icon.classList.remove('fa-moon'); icon.classList.add('fa-sun'); }
}
function applyLight() {
  document.getElementById('body').classList.remove('dark-mode');
  document.getElementById('body').classList.add('light-mode');
  const icon = document.getElementById('darkModeIcon');
  if (icon) { icon.classList.remove('fa-sun'); icon.classList.add('fa-moon'); }
}
function toggleDarkMode() {
  const body = document.getElementById('body');
  if (body.classList.contains('dark-mode')) {
    applyLight();
    localStorage.setItem('esdrs_theme', 'light');
  } else {
    applyDark();
    localStorage.setItem('esdrs_theme', 'dark');
  }
}

/* ============================================================
   LIVE CLOCK
   ============================================================ */
function updateClock() {
  const el = document.getElementById('clockTime');
  if (!el) return;
  const now = new Date();
  const hh  = String(now.getHours()).padStart(2, '0');
  const mm  = String(now.getMinutes()).padStart(2, '0');
  const ss  = String(now.getSeconds()).padStart(2, '0');
  el.textContent = `${hh}:${mm}:${ss}`;
}

/* ============================================================
   NAVBAR SCROLL EFFECTS & ACTIVE LINK HIGHLIGHTING
   ============================================================ */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const links  = document.querySelectorAll('.nav-link[data-section]');

  window.addEventListener('scroll', () => {
    // Scrolled shadow
    if (window.scrollY > 10) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    // Highlight active section link
    const sections = document.querySelectorAll('section[id]');
    let current = '';
    sections.forEach(sec => {
      const top = sec.getBoundingClientRect().top;
      if (top <= 100) current = sec.id;
    });
    links.forEach(link => {
      link.classList.toggle('active', link.dataset.section === current);
    });
  }, { passive: true });

  // Hamburger toggle
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');
  hamburger?.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });

  // Close menu on link click (mobile)
  navLinks?.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => navLinks.classList.remove('open'));
  });
}

/* ============================================================
   BACK TO TOP BUTTON
   ============================================================ */
function initBackToTop() {
  const btn = document.getElementById('backToTop');
  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });
  btn?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ============================================================
   INTERSECTION OBSERVER — SCROLL ANIMATIONS
   ============================================================ */
function initScrollAnimations() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          // Animate counters when dashboard comes into view
          if (entry.target.classList.contains('stats-grid')) {
            animateAllCounters();
          }
        }
      });
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll('.animate-fade-in, .animate-slide-up').forEach(el => {
    observer.observe(el);
  });
}

function animateAllCounters() {
  const employees = lsGet(LS_EMPLOYEES);
  const records   = lsGet(LS_RECORDS);

  const totalCerts = records.filter(r => r.certification && r.certification !== '—').length;
  const totalHours = records.reduce((s, r) => s + (r.hours || 0), 0);
  const avgProg    = records.length
    ? Math.round(records.reduce((s, r) => s + (r.progress || 0), 0) / records.length)
    : 0;

  animateCount('statTotalEmp',    employees.length);
  animateCount('statCourses',     records.length);
  animateCount('statCerts',       totalCerts);
  animateCount('statHours',       totalHours);
  animateCount('statAvgProgress', avgProg + '%');
}

/* ============================================================
   PROGRESS SLIDER LIVE UPDATE
   ============================================================ */
function initProgressSlider() {
  const slider = document.getElementById('recProgress');
  const label  = document.getElementById('progressValue');
  const bar    = document.getElementById('sliderBar');
  if (!slider) return;

  slider.addEventListener('input', () => {
    const val = slider.value;
    if (label) label.textContent = val;
    if (bar)   bar.style.width   = val + '%';
  });
}

/* ============================================================
   VIVA ACCORDION TOGGLE
   ============================================================ */
function toggleViva(card) {
  const isOpen = card.classList.contains('open');
  // Close all
  document.querySelectorAll('.viva-card.open').forEach(c => c.classList.remove('open'));
  // Open clicked (if it was closed)
  if (!isOpen) card.classList.add('open');
}

/* ============================================================
   SMOOTH SCROLLING FOR NAV LINKS
   ============================================================ */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const navH = parseInt(getComputedStyle(document.documentElement)
          .getPropertyValue('--nav-h'), 10) || 68;
        const top = target.getBoundingClientRect().top + window.scrollY - navH - 10;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });
}

/* ============================================================
   SEED DEMO DATA (only if storage is empty)
   ============================================================ */
function seedDemoData() {
  if (lsGet(LS_EMPLOYEES).length > 0) return; // already has data

  const demoEmps = [
    new Employee('EMP001', 'Rahul Sharma',   'IT',        'Software Engineer',    'rahul@company.com',   '9876543210', '2023-01-15', 'Active'),
    new Employee('EMP002', 'Priya Nair',     'HR',        'HR Manager',           'priya@company.com',   '9876543211', '2022-06-01', 'Active'),
    new Employee('EMP003', 'Arjun Mehta',    'Finance',   'Financial Analyst',    'arjun@company.com',   '9876543212', '2023-03-20', 'Active'),
    new Employee('EMP004', 'Sneha Pillai',   'Marketing', 'Marketing Executive',  'sneha@company.com',   '9876543213', '2021-11-10', 'Active'),
    new Employee('EMP005', 'Vikram Reddy',   'IT',        'DevOps Engineer',      'vikram@company.com',  '9876543214', '2024-01-08', 'On Leave'),
  ];

  const demoRecs = [
    new DevelopmentRecord('Rahul Sharma',  'Advanced JavaScript',       'Web Development',  'JS Certified Developer',  80,  '2024-03-15', 95, 'Excellent performance'),
    new DevelopmentRecord('Rahul Sharma',  'React & Redux Mastery',     'Frontend Dev',     'React Developer',         60,  '2024-06-20', 80, 'Completed with distinction'),
    new DevelopmentRecord('Priya Nair',    'HR Analytics',              'Data Analysis',    'SHRM Certified',          40,  '2024-02-28', 100,'Outstanding results'),
    new DevelopmentRecord('Arjun Mehta',   'Financial Modeling',        'Finance',          'CFA Level 1',             50,  '2024-04-10', 70, 'Needs improvement in Excel'),
    new DevelopmentRecord('Sneha Pillai',  'Digital Marketing',         'SEO & SEM',        'Google Ads Certified',    35,  '2024-05-05', 85, 'Great improvement noted'),
    new DevelopmentRecord('Vikram Reddy',  'Docker & Kubernetes',       'DevOps',           'CKA Certified',           90,  '2024-07-01', 60, 'In progress'),
  ];

  lsSave(LS_EMPLOYEES, demoEmps);
  lsSave(LS_RECORDS,   demoRecs);
}

/* ============================================================
   LOADING SCREEN DISMISS
   ============================================================ */
function hideLoadingScreen() {
  setTimeout(() => {
    const screen = document.getElementById('loadingScreen');
    if (screen) screen.classList.add('hidden');
  }, 1200);
}

/* ============================================================
   MAIN INIT — Runs when the DOM is ready
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {

  // 1. Hide loading screen
  hideLoadingScreen();

  // 2. Dark mode
  initDarkMode();
  document.getElementById('darkModeToggle')?.addEventListener('click', toggleDarkMode);

  // 3. Live Clock — update every second
  updateClock();
  setInterval(updateClock, 1000);

  // 4. Navigation
  initNavbar();
  initSmoothScroll();
  initBackToTop();

  // 5. Scroll animations
  initScrollAnimations();

  // 6. Progress slider
  initProgressSlider();

  // 7. Seed demo data if empty
  seedDemoData();

  // 8. Initial render
  refreshAll();

  // 9. Employee form submit
  document.getElementById('employeeForm')?.addEventListener('submit', handleEmployeeSubmit);

  // 10. Cancel edit buttons
  document.getElementById('empCancelBtn')?.addEventListener('click', resetEmployeeForm);
  document.getElementById('recCancelBtn')?.addEventListener('click', resetRecordForm);

  // 11. Dev record form submit
  document.getElementById('devRecordForm')?.addEventListener('submit', handleRecordSubmit);

  // 12. Search inputs
  document.getElementById('empSearch')?.addEventListener('input', filterEmployees);
  document.getElementById('filterDept')?.addEventListener('change', filterEmployees);
  document.getElementById('filterStatus')?.addEventListener('change', filterEmployees);
  document.getElementById('recSearch')?.addEventListener('input', filterRecords);

  // 13. Clear search buttons
  document.getElementById('clearEmpSearch')?.addEventListener('click', () => {
    const s = document.getElementById('empSearch');
    if (s) { s.value = ''; filterEmployees(); }
  });
  document.getElementById('clearRecSearch')?.addEventListener('click', () => {
    const s = document.getElementById('recSearch');
    if (s) { s.value = ''; filterRecords(); }
  });

  // 14. Close modal on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal('profileModal');
      closeModal('confirmModal');
    }
  });

  // 15. Welcome toast
  setTimeout(() => showToast('Welcome to ESDRS! Demo data has been loaded.', 'info'), 1500);
});

/* ============================================================
   CONSOLE BRANDING
   ============================================================ */
console.log('%c ESDRS — Employee Self-Development Record System ',
  'background: linear-gradient(135deg, #1a6be8, #06b6d4); color: #fff; font-size: 14px; font-weight: bold; padding: 8px 16px; border-radius: 6px;');
console.log('%c Built with HTML5 · CSS3 · Vanilla JavaScript · LocalStorage',
  'color: #475569; font-size: 12px;');
console.log('%c OOP Concepts: Class · Object · Encapsulation · Inheritance · Polymorphism',
  'color: #1a6be8; font-size: 12px;');
