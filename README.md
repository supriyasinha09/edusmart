# EduSmart Academy

A web-based coaching institute management and learning portal for students in Classes 6–12, featuring a public landing page, role-based authentication, and dedicated dashboards for Administrators, Teachers, and Students.

## Features

- **Public Landing Page (`index.html`)**: Overview of EduSmart Academy, class programs (6–12), key features, and navigation to login.
- **Role-Based Authentication (`login.html`, `auth.php`)**: Session-based access control supporting Admin, Teacher, and Student roles.
- **Admin Dashboard (`admin.html`)**: Administrative portal for managing institute operations.
- **Teacher Dashboard (`teacher.html`)**: Portal for teachers to manage classes and student activities.
- **Student Dashboard (`student.html`)**: Portal for students to access their learning resources and academic information.

## Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: PHP (Session-based auth, MySQLi)
- **Database**: MySQL (`cci_educonnect`)

## Project Structure

```text
├── index.html          # Main landing page
├── style.css           # Landing page styles
├── script.js           # Landing page scripts
├── login.html          # Login / Sign Up page
├── login.css           # Login page styles
├── login.js            # Login page scripts
├── admin.html          # Admin dashboard
├── admin.css           # Admin dashboard styles
├── admin.js            # Admin dashboard scripts
├── teacher.html        # Teacher dashboard
├── teacher.css         # Teacher dashboard styles
├── teacher.js          # Teacher dashboard scripts
├── student.html        # Student dashboard
├── student.css         # Student dashboard styles
├── student.js          # Student dashboard scripts
├── db.php              # MySQLi database connection
├── auth.php            # Session & role-based access control helper
├── login.php           # Login handler (in progress)
└── logout.php          # Logout handler (in progress)
```

## Setup & Local Development

1. **Prerequisites**: Install a local PHP & MySQL environment (e.g., XAMPP, WAMP, or Laragon).
2. **Place Project Files**: Move or clone this directory into your web server's root folder (e.g., `htdocs/` for XAMPP).
3. **Database Configuration**:
   - Start Apache and MySQL.
   - Create a MySQL database named `cci_educonnect`.
   - Update credentials in `db.php` if your MySQL setup differs from the defaults (`host: localhost`, `username: root`, `password: ""`).
4. **Run the App**:
   - Open your browser and navigate to `http://localhost/<project-folder>/index.html`.
