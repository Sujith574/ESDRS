# 📋 ESDRS — Employee Self-Development Record System

> A modern, fully client-side HR management web application built with **HTML5**, **CSS3**, and **Vanilla JavaScript**.  
> Designed as a college viva project demonstrating OOP principles, CRUD operations, and responsive UI design.

---

## 🚀 Quick Start

1. **Download / Clone** all project files into one folder
2. **Open `index.html`** in any modern browser (Chrome, Firefox, Edge)
3. ✅ That's it! No server, no installation required.

---

## 📁 Project Structure

```
ESDRS/
├── index.html     ← Main HTML — all sections & structure
├── style.css      ← All styles — design system, animations, responsive
├── script.js      ← All logic — OOP classes, CRUD, LocalStorage, UI
└── README.md      ← This documentation file
```

---

## 🎯 Features

| Feature                  | Description                                          |
|--------------------------|------------------------------------------------------|
| 👤 Employee Management   | Add, Edit, Delete, View employee records             |
| 📚 Development Records   | Log training courses, skills, certifications         |
| 📊 Dashboard             | Real-time statistics and animated progress bars      |
| 🔍 Smart Search          | Filter by name, department, skill                    |
| 👁️ Employee Profile     | Full profile modal with all development history      |
| 🌙 Dark Mode             | Toggle between light and dark themes                 |
| 💾 Local Storage         | All data persists in the browser automatically       |
| ✅ Form Validation       | Real-time error messages and field validation        |
| 🔔 Toast Notifications   | Success, error, warning, and info alerts             |
| 📱 Responsive Design     | Works on mobile, tablet, and desktop                 |
| 🎞️ Animations           | Fade-in, slide-up, hover effects, animated counters  |

---

## 🏗️ OOP Concepts Applied

### 1. Class
```javascript
class Employee extends Record { ... }
class DevelopmentRecord extends Record { ... }
```
Both `Employee` and `DevelopmentRecord` are defined as ES6 classes — blueprints for creating structured data objects.

### 2. Object
```javascript
const emp = new Employee('EMP001', 'John Doe', 'IT', ...);
```
Every time an employee is added, a new **instance (object)** of the class is created with its own property values.

### 3. Encapsulation
```javascript
class Employee {
  getProfile() {
    return `${this.name} (${this.empId}) — ${this.designation}`;
  }
}
```
Data and methods that operate on that data are **bundled inside the same class**. External code calls methods rather than directly manipulating internal data.

### 4. Inheritance
```javascript
class Record {
  constructor() {
    this.id        = generateUniqueId();
    this.createdAt = new Date().toISOString();
  }
}

class Employee extends Record { ... }         // Inherits id + createdAt
class DevelopmentRecord extends Record { ... } // Inherits id + createdAt
```
Both `Employee` and `DevelopmentRecord` **inherit** the `id` and `createdAt` fields from the base `Record` class via `super()`.

### 5. Polymorphism
```javascript
class Employee {
  toString() { return `Employee: ${this.name}`; }
}
class DevelopmentRecord {
  toString() { return `Course: ${this.course}`; }
}
```
The same `toString()` method **behaves differently** depending on which class instance calls it.

---

## 💾 Local Storage Schema

### Employees (`esdrs_employees`)
```json
[
  {
    "id":          "unique-id",
    "createdAt":   "ISO date string",
    "empId":       "EMP001",
    "name":        "Rahul Sharma",
    "dept":        "IT",
    "designation": "Software Engineer",
    "email":       "rahul@company.com",
    "phone":       "9876543210",
    "joining":     "2023-01-15",
    "status":      "Active"
  }
]
```

### Development Records (`esdrs_devRecords`)
```json
[
  {
    "id":            "unique-id",
    "createdAt":     "ISO date string",
    "empName":       "Rahul Sharma",
    "course":        "Advanced JavaScript",
    "skill":         "Web Development",
    "certification": "JS Certified Developer",
    "hours":         80,
    "completion":    "2024-03-15",
    "progress":      95,
    "remarks":       "Excellent performance"
  }
]
```

---

## 🛠️ Technologies Used

| Technology        | Purpose                          |
|-------------------|----------------------------------|
| HTML5             | Structure and semantic markup    |
| CSS3              | Styling, Grid, Flexbox, Animations |
| Vanilla JavaScript| Logic, OOP, DOM Manipulation     |
| Local Storage API | Data persistence (no backend)    |
| Font Awesome 6    | Icons                            |
| Google Fonts      | Inter typography                 |

---

## 📱 Responsive Breakpoints

| Breakpoint | Target              |
|------------|---------------------|
| > 1100px   | Desktop — full layout |
| ≤ 1100px   | Tablet — hero collapses to single column |
| ≤ 768px    | Mobile — hamburger menu, stacked forms |
| ≤ 480px    | Small phones — single column everything |

---

## 🎨 Design System

- **Primary Color**: `#1a6be8` (Corporate Blue)
- **Accent Colors**: Green, Orange, Purple, Teal, Pink, Indigo
- **Font**: Inter (Google Fonts)
- **Border Radius**: 8px · 14px · 22px · 999px (pill)
- **Shadows**: Layered soft shadows with colored glows on primary elements
- **Dark Mode**: Full dark palette toggle with localStorage persistence

---

## 📋 Sections Overview

1. **Home / Hero** — Title, subtitle, animated illustration, quick stats
2. **Dashboard** — Stat cards, department progress bars, workflow diagram
3. **About** — Project overview, objectives, problem statement, solution
4. **Features** — 8 feature cards with icons
5. **Add Employee** — Full registration form with validation
6. **Self-Development Record** — Training log form with progress slider
7. **Employee Table** — Searchable, filterable employee directory
8. **Development Records Table** — All training records with inline progress bars
9. **OOP Concepts** — Cards explaining each OOP concept with code examples
10. **Viva Questions** — Accordion FAQ for viva preparation
11. **Contact** — Developer and project information
12. **Footer** — Links and technology credits

---

## 🙋 Possible Viva Questions & Answers

**Q: What is this project?**  
A: ESDRS is a browser-based HR system to track employee learning, certifications, and development — using only HTML, CSS, and JavaScript with Local Storage.

**Q: Why no backend?**  
A: The project demonstrates front-end OOP concepts. Local Storage is sufficient for demonstration purposes and eliminates server setup complexity.

**Q: Which OOP concepts are used?**  
A: Class, Object, Encapsulation, Inheritance, and Polymorphism — all applied in `Employee` and `DevelopmentRecord` JavaScript classes.

**Q: How is data stored?**  
A: As JSON strings via `localStorage.setItem()` and retrieved with `JSON.parse(localStorage.getItem())`.

**Q: What are future enhancements?**  
A: Backend integration (Node.js + MongoDB), user authentication, PDF export, email alerts, and Chart.js visualizations.

---

## 👨‍💻 Developer

| Field          | Info                              |
|----------------|-----------------------------------|
| Project        | Employee Self-Development Record System |
| Version        | 1.0                               |
| Department     | Computer Science & Engineering    |
| Academic Year  | 2024–25                           |
| Type           | Final Year College Viva Project   |

---

> **Note:** To reset all data, open your browser's developer tools → Application → Local Storage → delete `esdrs_employees` and `esdrs_devRecords` keys, then refresh.

