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

/* ============================================================
   C++ & DSA VISUALIZER MODULE
   ============================================================ */

/* ---- DSA TAB SWITCHER ---- */
function switchDSATab(tab) {
  ['linked-list','bst','sorting','stack-queue'].forEach(function(t) {
    var el = document.getElementById('module-' + t);
    var btn = document.getElementById('tab-' + t);
    if (el) el.style.display = 'none';
    if (btn) btn.classList.remove('active');
  });
  var m = document.getElementById('module-' + tab);
  var b = document.getElementById('tab-' + tab);
  if (m) m.style.display = '';
  if (b) b.classList.add('active');
}

/* ---- DELAY UTILITY ---- */
function delay(ms) { return new Promise(function(r){ setTimeout(r, ms); }); }

/* ---- TERMINAL HELPER ---- */
function termLog(termId, msg, type) {
  var t = document.getElementById(termId);
  if (!t) return;
  var d = document.createElement('div');
  d.className = 'term-line' + (type ? ' term-' + type : '');
  d.textContent = msg;
  t.appendChild(d);
  t.scrollTop = t.scrollHeight;
}
function termClear(termId) {
  var t = document.getElementById(termId);
  if (t) t.innerHTML = '<div class="term-line term-info">Ready.</div>';
}

/* ================================================================
   LINKED LIST VISUALIZER
   ================================================================ */
var llList = [];

function llRenderCanvas(highlightIdx, highlightClass) {
  if (highlightIdx === undefined) highlightIdx = -1;
  if (!highlightClass) highlightClass = '';
  var canvas = document.getElementById('ll-canvas');
  if (!canvas) return;
  if (llList.length === 0) {
    canvas.innerHTML = '<div class="viz-empty"><i class="fas fa-link"></i><br/>Linked list is empty.<br/>Insert a value to begin.</div>';
    return;
  }
  var html = '';
  for (var i = 0; i < llList.length; i++) {
    var cls = (i === highlightIdx) ? highlightClass : '';
    html += '<div class="ll-node-wrap"><div class="ll-node"><div class="ll-node-box ' + cls + '">' + llList[i] + '</div><div class="ll-node-label">Node[' + i + ']</div></div><span class="ll-arrow"><i class="fas fa-long-arrow-alt-right"></i></span></div>';
  }
  html += '<div class="ll-null-box">NULL</div>';
  canvas.innerHTML = html;
}

function llGetVal() {
  var v = document.getElementById('ll-value');
  var val = v ? v.value.trim() : '';
  if (val === '') { showToast('Enter a value first.', 'warning'); return null; }
  return parseInt(val, 10);
}

function llInsertFront() {
  var val = llGetVal(); if (val === null) return;
  llList.unshift(val);
  llRenderCanvas(0, 'active-node');
  termLog('ll-terminal', 'Node* node = new Node(' + val + ');', '');
  termLog('ll-terminal', 'node->next = head; head = node;', '');
  termLog('ll-terminal', 'Inserted ' + val + ' at front. List: ' + llList.join(' -> ') + ' -> NULL', 'success');
  document.getElementById('ll-value').value = '';
  setTimeout(function() { llRenderCanvas(); }, 800);
}

function llInsertEnd() {
  var val = llGetVal(); if (val === null) return;
  llList.push(val);
  llRenderCanvas(llList.length - 1, 'active-node');
  termLog('ll-terminal', 'Node* node = new Node(' + val + ');', '');
  termLog('ll-terminal', 'temp = head; while(temp->next) temp = temp->next;', '');
  termLog('ll-terminal', 'Inserted ' + val + ' at end. List: ' + llList.join(' -> ') + ' -> NULL', 'success');
  document.getElementById('ll-value').value = '';
  setTimeout(function() { llRenderCanvas(); }, 800);
}

function llDelete() {
  var val = llGetVal(); if (val === null) return;
  var idx = llList.indexOf(val);
  if (idx === -1) {
    termLog('ll-terminal', 'Node with value ' + val + ' not found.', 'error');
    showToast('Value ' + val + ' not found.', 'error');
    return;
  }
  llRenderCanvas(idx, 'delete-node');
  termLog('ll-terminal', 'Searching for node(' + val + ')...', 'prompt');
  termLog('ll-terminal', 'Found at index ' + idx + '. Unlinking...', '');
  termLog('ll-terminal', 'prev->next = curr->next; delete curr;', '');
  setTimeout(function() {
    llList.splice(idx, 1);
    llRenderCanvas();
    termLog('ll-terminal', 'Deleted ' + val + '. List: ' + (llList.length ? llList.join(' -> ') + ' -> NULL' : 'NULL'), 'success');
  }, 600);
}

async function llSearch() {
  var val = llGetVal(); if (val === null) return;
  termLog('ll-terminal', 'Searching for ' + val + '...', 'prompt');
  termLog('ll-terminal', 'Node* temp = head;', '');
  var found = false;
  for (var i = 0; i < llList.length; i++) {
    llRenderCanvas(i, 'active-node');
    termLog('ll-terminal', 'temp->data = ' + llList[i] + (llList[i] === val ? ' == ' + val + ' FOUND!' : ' != ' + val), llList[i] === val ? 'output' : '');
    await delay(500);
    if (llList[i] === val) {
      llRenderCanvas(i, 'found-node');
      termLog('ll-terminal', 'Found ' + val + ' at index ' + i + '.', 'success');
      found = true;
      showToast('Value ' + val + ' found at index ' + i + '!', 'success');
      setTimeout(function() { llRenderCanvas(); }, 1200);
      break;
    }
  }
  if (!found) {
    termLog('ll-terminal', 'Value ' + val + ' not found in list.', 'error');
    showToast('Value ' + val + ' not found.', 'error');
    llRenderCanvas();
  }
}

async function llTraverse() {
  if (llList.length === 0) { showToast('List is empty.', 'warning'); return; }
  termLog('ll-terminal', 'Traversing list...', 'prompt');
  termLog('ll-terminal', 'Node* temp = head;', '');
  for (var i = 0; i < llList.length; i++) {
    llRenderCanvas(i, 'active-node');
    termLog('ll-terminal', 'cout << temp->data << " -> "; // ' + llList[i], 'output');
    termLog('ll-terminal', 'temp = temp->next;', '');
    await delay(600);
  }
  termLog('ll-terminal', 'cout << "NULL";', '');
  termLog('ll-terminal', 'Traversal complete: ' + llList.join(' -> ') + ' -> NULL', 'success');
  llRenderCanvas();
}

function llReset() {
  llList = [];
  llRenderCanvas();
  termClear('ll-terminal');
  termLog('ll-terminal', 'Linked list reset.', 'info');
}

/* ================================================================
   BST VISUALIZER
   ================================================================ */
function BSTVizNode(val) { this.val = val; this.left = null; this.right = null; }
var bstRoot = null;

function bstInsertNode(root, val) {
  if (!root) return new BSTVizNode(val);
  if (val < root.val) root.left = bstInsertNode(root.left, val);
  else if (val > root.val) root.right = bstInsertNode(root.right, val);
  return root;
}

function bstGetVal() {
  var v = document.getElementById('bst-value');
  var val = v ? v.value.trim() : '';
  if (val === '') { showToast('Enter a value.', 'warning'); return null; }
  return parseInt(val, 10);
}

function bstFindNode(root, val) {
  if (!root) return false;
  if (root.val === val) return true;
  return val < root.val ? bstFindNode(root.left, val) : bstFindNode(root.right, val);
}

function bstRenderNodeEl(node, parent, highlighted, highlightClass) {
  if (!node) return;
  var wrap = document.createElement('div');
  wrap.className = 'bst-node-wrap';
  var connector = document.createElement('div');
  connector.className = 'bst-connector';
  wrap.appendChild(connector);
  var nodeEl = document.createElement('div');
  nodeEl.className = 'bst-node' + (highlighted.indexOf(node.val) !== -1 ? ' ' + highlightClass : '');
  nodeEl.innerHTML = '<span class="bst-node-val">' + node.val + '</span>';
  wrap.appendChild(nodeEl);
  if (node.left || node.right) {
    var children = document.createElement('div');
    children.className = 'bst-children';
    if (node.left) bstRenderNodeEl(node.left, children, highlighted, highlightClass);
    if (node.right) bstRenderNodeEl(node.right, children, highlighted, highlightClass);
    wrap.appendChild(children);
  }
  parent.appendChild(wrap);
}

function bstRenderTree(highlighted, highlightClass) {
  if (!highlighted) highlighted = [];
  if (!highlightClass) highlightClass = 'active-node';
  var canvas = document.getElementById('bst-canvas');
  if (!canvas) return;
  if (!bstRoot) {
    canvas.innerHTML = '<div class="viz-empty"><i class="fas fa-sitemap"></i><br/>BST is empty.<br/>Insert values to build the tree.</div>';
    return;
  }
  canvas.innerHTML = '';
  var container = document.createElement('div');
  container.className = 'bst-tree-container';
  canvas.appendChild(container);
  bstRenderNodeEl(bstRoot, container, highlighted, highlightClass);
}

function bstInsert() {
  var val = bstGetVal(); if (val === null) return;
  if (bstFindNode(bstRoot, val)) {
    termLog('bst-terminal', 'Value ' + val + ' already exists in BST.', 'warning');
    showToast(val + ' already exists.', 'warning');
    return;
  }
  termLog('bst-terminal', 'insert(root, ' + val + ');', 'prompt');
  termLog('bst-terminal', 'if (!root) return new BSTNode(' + val + ');', '');
  bstRoot = bstInsertNode(bstRoot, val);
  bstRenderTree([val], 'active-node');
  termLog('bst-terminal', 'Inserted ' + val + ' into BST.', 'success');
  document.getElementById('bst-value').value = '';
  setTimeout(function() { bstRenderTree(); }, 900);
}

async function bstSearch() {
  var val = bstGetVal(); if (val === null) return;
  termLog('bst-terminal', 'Searching for ' + val + '...', 'prompt');
  var curr = bstRoot;
  var path = [];
  while (curr) {
    path.push(curr.val);
    bstRenderTree(path.slice(), 'active-node');
    termLog('bst-terminal', 'node(' + curr.val + ') - ' + (val < curr.val ? 'go left' : val > curr.val ? 'go right' : 'FOUND!'), val === curr.val ? 'success' : 'output');
    await delay(700);
    if (curr.val === val) {
      bstRenderTree([val], 'found-node');
      termLog('bst-terminal', 'Found ' + val + ' in BST!', 'success');
      showToast(val + ' found in BST!', 'success');
      return;
    }
    curr = val < curr.val ? curr.left : curr.right;
  }
  termLog('bst-terminal', val + ' not found in BST.', 'error');
  showToast(val + ' not found.', 'error');
  bstRenderTree();
}

async function bstInorder() {
  var result = []; var order = [];
  function inH(node) { if (!node) return; inH(node.left); result.push(node.val); order.push(node.val); inH(node.right); }
  inH(bstRoot);
  termLog('bst-terminal', 'Inorder traversal (Left -> Root -> Right):', 'prompt');
  for (var i = 0; i < order.length; i++) {
    bstRenderTree(order.slice(0, i+1), 'traversed-node');
    termLog('bst-terminal', 'Visit: ' + order[i], 'output');
    await delay(600);
  }
  termLog('bst-terminal', 'Result: [ ' + result.join(', ') + ' ]', 'success');
  showToast('Inorder: ' + result.join(', '), 'success');
  setTimeout(function() { bstRenderTree(); }, 1200);
}

async function bstPreorder() {
  var result = []; var order = [];
  function preH(node) { if (!node) return; result.push(node.val); order.push(node.val); preH(node.left); preH(node.right); }
  preH(bstRoot);
  termLog('bst-terminal', 'Preorder traversal (Root -> Left -> Right):', 'prompt');
  for (var i = 0; i < order.length; i++) {
    bstRenderTree(order.slice(0, i+1), 'traversed-node');
    termLog('bst-terminal', 'Visit: ' + order[i], 'output');
    await delay(600);
  }
  termLog('bst-terminal', 'Result: [ ' + result.join(', ') + ' ]', 'success');
  showToast('Preorder: ' + result.join(', '), 'success');
  setTimeout(function() { bstRenderTree(); }, 1200);
}

async function bstPostorder() {
  var result = []; var order = [];
  function postH(node) { if (!node) return; postH(node.left); postH(node.right); result.push(node.val); order.push(node.val); }
  postH(bstRoot);
  termLog('bst-terminal', 'Postorder traversal (Left -> Right -> Root):', 'prompt');
  for (var i = 0; i < order.length; i++) {
    bstRenderTree(order.slice(0, i+1), 'traversed-node');
    termLog('bst-terminal', 'Visit: ' + order[i], 'output');
    await delay(600);
  }
  termLog('bst-terminal', 'Result: [ ' + result.join(', ') + ' ]', 'success');
  showToast('Postorder: ' + result.join(', '), 'success');
  setTimeout(function() { bstRenderTree(); }, 1200);
}

function bstReset() {
  bstRoot = null;
  bstRenderTree();
  termClear('bst-terminal');
  termLog('bst-terminal', 'BST reset.', 'info');
}

/* ================================================================
   SORTING VISUALIZER
   ================================================================ */
var sortArr = [];
var sortRunning = false;
var sortComparisons = 0;
var sortSwaps = 0;

function parseSortInput() {
  var raw = document.getElementById('sort-input').value.trim();
  if (!raw) { showToast('Enter comma-separated numbers.', 'warning'); return null; }
  var arr = raw.split(',').map(function(x) { return parseInt(x.trim(), 10); }).filter(function(x) { return !isNaN(x); });
  if (arr.length < 2) { showToast('Enter at least 2 numbers.', 'warning'); return null; }
  if (arr.length > 20) { arr = arr.slice(0, 20); }
  return arr;
}

function generateRandomSort() {
  var arr = [];
  for (var i = 0; i < 10; i++) arr.push(Math.floor(Math.random() * 90) + 10);
  document.getElementById('sort-input').value = arr.join(',');
  sortArr = arr.slice();
  renderSortBars(sortArr, {});
  termClear('sort-terminal');
  termLog('sort-terminal', 'Generated: [ ' + arr.join(', ') + ' ]', 'output');
}

function renderSortBars(arr, states) {
  if (!states) states = {};
  var container = document.getElementById('sort-bars-container');
  if (!container) return;
  if (!arr || !arr.length) {
    container.innerHTML = '<div class="viz-empty"><i class="fas fa-sort-amount-up"></i><br/>Enter values and choose an algorithm.</div>';
    return;
  }
  var maxVal = Math.max.apply(null, arr);
  container.innerHTML = '';
  for (var i = 0; i < arr.length; i++) {
    var wrap = document.createElement('div');
    wrap.className = 'sort-bar-wrap';
    var bar = document.createElement('div');
    bar.className = 'sort-bar ' + (states[i] || '');
    var heightPct = Math.max(8, Math.round((arr[i] / maxVal) * 185));
    bar.style.height = heightPct + 'px';
    var lbl = document.createElement('div');
    lbl.className = 'sort-bar-label';
    lbl.textContent = arr[i];
    wrap.appendChild(bar);
    wrap.appendChild(lbl);
    container.appendChild(wrap);
  }
}

function getSortSpeed() {
  var s = document.getElementById('sort-speed');
  return s ? (1050 - parseInt(s.value, 10)) : 400;
}

function updateSortStats(label) {
  var el = document.getElementById('sort-stats');
  if (el) el.textContent = 'Comparisons: ' + sortComparisons + ' | Swaps: ' + sortSwaps;
  var lbl = document.getElementById('sort-algo-label');
  if (lbl && label) lbl.textContent = label;
}

document.addEventListener('DOMContentLoaded', function() {
  var sp = document.getElementById('sort-speed');
  var sl = document.getElementById('sort-speed-label');
  if (sp && sl) { sp.addEventListener('input', function() { sl.textContent = sp.value + 'ms'; }); }
});

async function startBubbleSort() {
  var arr = parseSortInput(); if (!arr) return;
  if (sortRunning) { showToast('Sorting in progress!', 'warning'); return; }
  sortRunning = true; sortComparisons = 0; sortSwaps = 0;
  sortArr = arr.slice();
  termClear('sort-terminal');
  termLog('sort-terminal', 'Bubble Sort: [ ' + arr.join(', ') + ' ]', 'prompt');
  var n = sortArr.length;
  for (var i = 0; i < n - 1; i++) {
    for (var j = 0; j < n - i - 1; j++) {
      sortComparisons++;
      var states = {};
      states[j] = 'comparing'; states[j+1] = 'comparing';
      for (var ks = n-1; ks >= n-i; ks--) states[ks] = 'sorted';
      renderSortBars(sortArr, states); updateSortStats('Bubble Sort');
      await delay(getSortSpeed());
      if (sortArr[j] > sortArr[j+1]) {
        var tmp = sortArr[j]; sortArr[j] = sortArr[j+1]; sortArr[j+1] = tmp;
        sortSwaps++;
        var s2 = {}; s2[j] = 'swapping'; s2[j+1] = 'swapping';
        for (var ks2 = n-1; ks2 >= n-i; ks2--) s2[ks2] = 'sorted';
        renderSortBars(sortArr, s2);
        termLog('sort-terminal', 'Swap arr[' + j + ']=' + sortArr[j] + ' <-> arr[' + (j+1) + ']=' + sortArr[j+1], 'output');
        updateSortStats('Bubble Sort'); await delay(getSortSpeed());
      }
    }
  }
  var allS = {}; for (var k = 0; k < n; k++) allS[k] = 'sorted';
  renderSortBars(sortArr, allS);
  termLog('sort-terminal', 'Sorted: [ ' + sortArr.join(', ') + ' ]', 'success');
  termLog('sort-terminal', 'Comparisons: ' + sortComparisons + ' | Swaps: ' + sortSwaps, 'info');
  sortRunning = false;
}

async function startSelectionSort() {
  var arr = parseSortInput(); if (!arr) return;
  if (sortRunning) { showToast('Sorting in progress!', 'warning'); return; }
  sortRunning = true; sortComparisons = 0; sortSwaps = 0;
  sortArr = arr.slice();
  termClear('sort-terminal');
  termLog('sort-terminal', 'Selection Sort: [ ' + arr.join(', ') + ' ]', 'prompt');
  var n = sortArr.length;
  for (var i = 0; i < n - 1; i++) {
    var minIdx = i;
    var states = {};
    for (var ks = 0; ks < i; ks++) states[ks] = 'sorted';
    states[minIdx] = 'min-bar';
    for (var j = i + 1; j < n; j++) {
      sortComparisons++;
      states[j] = 'comparing';
      renderSortBars(sortArr, states); updateSortStats('Selection Sort');
      await delay(getSortSpeed());
      delete states[j];
      if (sortArr[j] < sortArr[minIdx]) {
        if (minIdx !== i) delete states[minIdx];
        minIdx = j; states[minIdx] = 'min-bar';
        renderSortBars(sortArr, states);
      }
    }
    if (minIdx !== i) {
      var tmp = sortArr[i]; sortArr[i] = sortArr[minIdx]; sortArr[minIdx] = tmp;
      sortSwaps++;
      termLog('sort-terminal', 'Swap arr[' + i + ']=' + sortArr[i] + ' <-> arr[' + minIdx + ']=' + sortArr[minIdx], 'output');
    }
    states[i] = 'sorted'; delete states[minIdx];
    renderSortBars(sortArr, states); updateSortStats('Selection Sort');
    await delay(getSortSpeed());
  }
  var allS = {}; for (var k = 0; k < n; k++) allS[k] = 'sorted';
  renderSortBars(sortArr, allS);
  termLog('sort-terminal', 'Sorted: [ ' + sortArr.join(', ') + ' ]', 'success');
  termLog('sort-terminal', 'Comparisons: ' + sortComparisons + ' | Swaps: ' + sortSwaps, 'info');
  sortRunning = false;
}

async function startInsertionSort() {
  var arr = parseSortInput(); if (!arr) return;
  if (sortRunning) { showToast('Sorting in progress!', 'warning'); return; }
  sortRunning = true; sortComparisons = 0; sortSwaps = 0;
  sortArr = arr.slice();
  termClear('sort-terminal');
  termLog('sort-terminal', 'Insertion Sort: [ ' + arr.join(', ') + ' ]', 'prompt');
  var n = sortArr.length;
  var states = {}; states[0] = 'sorted';
  renderSortBars(sortArr, states); await delay(getSortSpeed());
  for (var i = 1; i < n; i++) {
    var key = sortArr[i]; var j = i - 1;
    states[i] = 'comparing';
    renderSortBars(sortArr, states);
    termLog('sort-terminal', 'key = arr[' + i + '] = ' + key, 'output');
    await delay(getSortSpeed());
    while (j >= 0 && sortArr[j] > key) {
      sortComparisons++; sortSwaps++;
      sortArr[j+1] = sortArr[j];
      states[j] = 'swapping'; states[j+1] = 'swapping';
      renderSortBars(sortArr, states); updateSortStats('Insertion Sort');
      await delay(getSortSpeed());
      delete states[j]; delete states[j+1];
      j--;
    }
    sortArr[j+1] = key;
    for (var k = 0; k <= i; k++) states[k] = 'sorted';
    renderSortBars(sortArr, states); await delay(getSortSpeed());
  }
  var allS = {}; for (var k2 = 0; k2 < n; k2++) allS[k2] = 'sorted';
  renderSortBars(sortArr, allS);
  termLog('sort-terminal', 'Sorted: [ ' + sortArr.join(', ') + ' ]', 'success');
  termLog('sort-terminal', 'Comparisons: ' + sortComparisons + ' | Swaps: ' + sortSwaps, 'info');
  sortRunning = false;
}

function resetSort() {
  sortRunning = false; sortArr = [];
  var container = document.getElementById('sort-bars-container');
  if (container) container.innerHTML = '<div class="viz-empty"><i class="fas fa-sort-amount-up"></i><br/>Enter values and choose an algorithm.</div>';
  document.getElementById('sort-input').value = '';
  termClear('sort-terminal');
}

/* ================================================================
   STACK & QUEUE VISUALIZER
   ================================================================ */
var sqMode = 'stack';
var sqData = [];

function switchSQTab(mode) {
  sqMode = mode;
  sqData = [];
  document.getElementById('sq-stack-btn').classList.toggle('active', mode === 'stack');
  document.getElementById('sq-queue-btn').classList.toggle('active', mode === 'queue');
  document.getElementById('sq-push-label').textContent = mode === 'stack' ? 'Push' : 'Enqueue';
  document.getElementById('sq-pop-label').textContent  = mode === 'stack' ? 'Pop'  : 'Dequeue';
  sqRenderStructure();
  termClear('sq-terminal');
  termLog('sq-terminal', 'Switched to ' + (mode === 'stack' ? 'Stack (LIFO)' : 'Queue (FIFO)') + '.', 'info');
}

function sqRenderStructure(highlightIdx, hlClass) {
  if (highlightIdx === undefined) highlightIdx = -1;
  if (!hlClass) hlClass = '';
  var struct = document.getElementById('sq-structure');
  var labels = document.getElementById('sq-labels');
  if (!struct) return;
  if (sqData.length === 0) {
    struct.className = 'sq-structure';
    struct.innerHTML = '<div class="viz-empty"><i class="fas fa-layer-group"></i><br/>Structure is empty.<br/>Push/Enqueue a value.</div>';
    if (labels) labels.innerHTML = '';
    return;
  }
  struct.className = 'sq-structure ' + (sqMode === 'stack' ? 'stack-mode' : 'queue-mode');
  struct.innerHTML = '';
  for (var i = 0; i < sqData.length; i++) {
    var item = document.createElement('div');
    item.className = 'sq-item' + (i === highlightIdx ? ' ' + hlClass : '');
    item.textContent = sqData[i];
    struct.appendChild(item);
  }
  if (labels) {
    labels.innerHTML = sqMode === 'stack'
      ? '<span>TOP: ' + sqData[sqData.length-1] + '</span>'
      : '<span>FRONT: ' + sqData[0] + '</span><span>REAR: ' + sqData[sqData.length-1] + '</span>';
  }
}

function sqPush() {
  var v = document.getElementById('sq-value');
  var val = v ? v.value.trim() : '';
  if (!val) { showToast('Enter a value.', 'warning'); return; }
  sqData.push(val);
  termLog('sq-terminal', sqMode === 'stack' ? 'st.push(' + val + ');' : 'q.push(' + val + ');', '');
  termLog('sq-terminal', (sqMode === 'stack' ? 'Pushed' : 'Enqueued') + ' ' + val + '. Size: ' + sqData.length, 'success');
  sqRenderStructure(sqData.length - 1, 'highlight-item');
  v.value = '';
  setTimeout(function() { sqRenderStructure(); }, 700);
}

function sqPop() {
  if (sqData.length === 0) { showToast('Structure is empty!', 'error'); return; }
  var idx = sqMode === 'stack' ? sqData.length - 1 : 0;
  var val = sqData[idx];
  sqRenderStructure(idx, 'remove-item');
  termLog('sq-terminal', sqMode === 'stack' ? 'st.pop(); // Removed top = ' + val : 'q.pop(); // Removed front = ' + val, '');
  termLog('sq-terminal', (sqMode === 'stack' ? 'Popped' : 'Dequeued') + ' ' + val + '. Size: ' + (sqData.length-1), 'success');
  setTimeout(function() {
    if (sqMode === 'stack') sqData.pop(); else sqData.shift();
    sqRenderStructure();
  }, 400);
}

function sqPeek() {
  if (sqData.length === 0) { showToast('Structure is empty!', 'error'); return; }
  var idx = sqMode === 'stack' ? sqData.length - 1 : 0;
  var val = sqData[idx];
  sqRenderStructure(idx, 'highlight-item');
  termLog('sq-terminal', sqMode === 'stack' ? 'st.top(); // = ' + val : 'q.front(); // = ' + val, '');
  termLog('sq-terminal', (sqMode === 'stack' ? 'Top' : 'Front') + ' element: ' + val, 'output');
  showToast((sqMode === 'stack' ? 'Top' : 'Front') + ': ' + val, 'success');
  setTimeout(function() { sqRenderStructure(); }, 800);
}

function sqReset() {
  sqData = [];
  sqRenderStructure();
  termClear('sq-terminal');
  termLog('sq-terminal', (sqMode === 'stack' ? 'Stack' : 'Queue') + ' reset.', 'info');
}
