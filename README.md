# SHIFA (شفا)

> SHIFA (شفا) brings patient care, clinical workflows, and platform administration together in one role-based healthcare experience.

<p align="center">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white">
  <img alt="Vite 8" src="https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white">
  <img alt="React Router 7" src="https://img.shields.io/badge/React_Router-7-ca4245?logo=reactrouter&logoColor=white">
  <img alt="Bootstrap 5" src="https://img.shields.io/badge/Bootstrap-5-7952b3?logo=bootstrap&logoColor=white">
</p>

SHIFA is organized around three dedicated workspaces: Patient, Doctor, and Admin.

## Table of Contents

- [Project Title and Overview](#project-title-and-overview)
- [Project Vision and Objectives](#project-vision-and-objectives)
- [Key Features](#key-features)
- [User Roles and Permissions](#user-roles-and-permissions)
- [Screenshots and Demo](#screenshots-and-demo)
- [Technologies and Tools](#technologies-and-tools)
- [System Architecture](#system-architecture)
- [Project Structure](#project-structure)
- [Installation and Setup](#installation-and-setup)
- [Application Workflow](#application-workflow)
- [License and Acknowledgments](#license-and-acknowledgments)

## Project Title and Overview

SHIFA (شفا) is a healthcare platform that brings patient care, clinical workflows, and platform administration together in one role-based experience. Its three primary roles—Patient, Doctor, and Admin—have dedicated workspaces and navigation tailored to their responsibilities.

The application combines public entry pages with role-specific dashboards and healthcare modules. Arabic and English language support, right-to-left and left-to-right layouts, and light and dark themes help make the interface accessible to a wider range of users.

## Project Vision and Objectives

### Vision

Create a unified digital healthcare experience where patients can organize their care, doctors can manage patient-related workflows, and administrators can oversee platform operations.

### Objectives

- Bring the Patient, Doctor, and Admin experiences together in one application.
- Organize appointment, patient information, clinical record, and administration sections by role.
- Provide clear navigation and consistent interface patterns across the platform.
- Support Arabic and English, right-to-left and left-to-right layouts, and light and dark themes.

### Value for users

SHIFA gives each role a dedicated workspace while keeping common navigation and interface patterns consistent across the application.

## Key Features

SHIFA organizes its healthcare workspace around three user roles, supported by public entry pages and shared interface components.

### Public Pages

- Landing page with project introduction, feature highlights, and expandable FAQ content.
- Role selection for Patient, Doctor, and Admin.
- Role-specific login pages.
- Patient registration with required-field, password-length, and password-match checks.
- Forgot-password screen with confirmation feedback.
- Arabic/English language and light/dark theme controls.

### Patient Workspace

The Patient area brings together the following sections:

- Dashboard and health overview.
- Appointments and appointment booking.
- Medical history and FHIR record access.
- Doctors, lab results, medications, and notifications.
- Profile, Messages, and AI Assistant.

### Doctor Workspace

- Dashboard with appointment overview, summary cards, and quick navigation.
- Appointment search, filtering, and status controls.
- Patient search and status filtering, with patient detail pages.
- Patient details organized into overview, medical history, and visit sections.
- Clinical notes with search and add, edit, and delete controls.
- Prescriptions and lab results with search, filters, and record management controls.
- FHIR-style health record browsing, resource filters, and record details.
- Notifications with filtering, read-state controls, and removal actions.
- Profile editing and password form.
- Messages and AI Assistant screens.

### Admin Workspace

- Dashboard with platform summary cards, navigation shortcuts, and activity summary.
- Patient, doctor, appointment, user/role, and activity-log sections with search.
- Statistics dashboard.
- Settings controls.

### Shared Experience

- Role-based dashboard navigation and reusable page components.
- Translation dictionaries and language context for Arabic and English.
- Layout direction that follows the selected language.
- Theme context for light and dark appearance.

## User Roles and Permissions

| Role | Workspace |
| --- | --- |
| Patient | Health overview, appointments, booking, medical history, doctors, FHIR records, lab results, medications, notifications, profile, Messages, and AI Assistant. |
| Doctor | Appointment and patient workflows, patient details, clinical notes, prescriptions, lab results, FHIR-style records, notifications, profile, Messages, and AI Assistant. |
| Admin | Platform overview, patient and doctor sections, appointments, users and roles, statistics, activity log, and settings. |

The application routes users to role-specific areas and provides navigation for the sections listed above.

## Screenshots and Demo

The following images present SHIFA's public entry and role-specific dashboard interfaces.

### Landing Page

![SHIFA Landing Page](docs/readme-assets/landing-page.png)

### Role Selection

![SHIFA Role Selection](docs/readme-assets/role-selection.png)

### Patient Dashboard

![SHIFA Patient Dashboard](docs/readme-assets/patient-dashboard.png)

### Doctor Dashboard

![SHIFA Doctor Dashboard](docs/readme-assets/doctor-dashboard.png)

### Admin Dashboard

![SHIFA Admin Dashboard](docs/readme-assets/admin-dashboard.png)

To open the application locally, follow [Installation and Setup](#installation-and-setup).

## Technologies and Tools

Versions below are based on the project manifest and lockfile available in this repository.

| Area | Technology | Use in this repository |
| --- | --- | --- |
| Frontend library | React 19.3.1 | UI components and application state |
| Build and development | Vite 8.3.8 | Local development server and production build |
| Routing | React Router DOM 7.18.6 | Public and role-specific page routes |
| CSS framework | Bootstrap 5.3.9 | Layout and interface styling utilities |
| Icons | Bootstrap Icons 1.13.2 | Interface icons |
| Linting | Oxlint 1.94.0 | Static code lint command |
| Language | JavaScript (ES modules) | Frontend source code |
| Fonts | Google Fonts (Cairo) | Arabic and interface typography, loaded by the HTML entry page |

## System Architecture

The application is organized as a React single-page frontend. Vite provides the development server and production build; React renders the interface; React Router composes public routes and role-specific workspaces. Shared contexts provide language, theme, and session state, while reusable components and role-specific pages compose each view.

~~~mermaid
flowchart TD
    Browser[Browser]
    Entry[index.html and src/main.jsx]
    Contexts[Language, Theme, and Session Contexts]
    Routes[App routes and role route definitions]
    Public[Public pages]
    Patient[Patient workspace]
    Doctor[Doctor workspace]
    Admin[Admin workspace]
    Shared[Shared components and screens]
    Data[Page data and state]

    Browser --> Entry --> Contexts --> Routes
    Routes --> Public
    Routes --> Patient
    Routes --> Doctor
    Routes --> Admin
    Public --> Shared
    Patient --> Shared
    Doctor --> Shared
    Admin --> Shared
    Patient --> Data
    Doctor --> Data
    Admin --> Data
~~~

## Project Structure

~~~text
.
├── public/                 Static public assets
├── src/
│   ├── assets/             Images and other imported assets
│   ├── components/         Reusable interface components
│   ├── context/            Session, language, and theme contexts
│   ├── data/               Application data
│   ├── i18n/               Translation dictionaries
│   ├── layouts/            Shared dashboard layout
│   ├── pages/
│   │   ├── admin/           Admin screens
│   │   ├── doctor/          Doctor screens
│   │   ├── patient/         Patient workspace pages
│   │   ├── public/          Landing and account-entry screens
│   │   └── shared/          Screens shared between roles
│   ├── routes/              Role-specific route definitions
│   ├── services/            Request utilities
│   ├── styles/              Global and page stylesheets
│   ├── utils/               Small shared utilities
│   ├── App.jsx              Route composition and access wrappers
│   └── main.jsx             Application entry point and providers
├── .env.example             Example frontend API URL setting
├── index.html               HTML entry document
├── package.json             Scripts and dependency declarations
├── package-lock.json        Locked dependency versions
└── vite.config.js           Vite and React plugin configuration
~~~

## Installation and Setup

### Requirements

- Node.js `^20.19.0` or `>=22.12.0` (as required by the installed Vite release).
- npm.
- Git, if cloning the repository.

### Run locally

~~~bash
git clone https://github.com/myrw7447-beep/Team1_ITC_MIN5_SWD2_S1_DEPI_Graduation_Project.git
cd Team1_ITC_MIN5_SWD2_S1_DEPI_Graduation_Project
npm ci
npm run dev
~~~

Vite prints the local URL in the terminal after the development server starts. Open that URL in a browser.

### Available commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Preview the built application locally |
| `npm run lint` | Run Oxlint |

On Windows PowerShell installations where the npm.ps1 script is blocked by execution policy, use npm.cmd in place of npm.

## Application Workflow

### Public entry

1. Open the landing page.
2. Choose Patient, Doctor, or Admin from Role Selection.
3. Continue to the relevant login page, or choose patient registration.
4. Use the language and theme controls to set the preferred display.

### Patient journey

1. Enter the Patient workspace.
2. Navigate among the health overview, appointment, booking, medical history, doctor, FHIR, lab result, medication, notification, and profile sections.
3. Open Messages or the AI Assistant from the shared navigation.

### Doctor journey

1. Open the Doctor dashboard for the appointment overview and quick links.
2. Search or filter appointments and patients, then open a patient detail view.
3. Work with clinical notes, prescriptions, lab results, and FHIR-style records.
4. Review notifications and manage profile details.
5. Open Messages or the AI Assistant when needed.

### Admin journey

1. Open the Admin dashboard for platform summaries and shortcuts.
2. Navigate to patient, doctor, appointment, and user/role sections.
3. Review statistics and activity information, and use the settings section.

## Future Improvements

SHIFA can continue to evolve through improvements to accessibility, responsive layouts, reporting, performance, and usability as the project team prioritizes future releases.

## License and Acknowledgments

The project uses open-source libraries; their respective licenses and notices apply.

The project uses the open-source libraries listed in [Technologies and Tools](#technologies-and-tools). Refer to each dependency's own license and notices when distributing the application.
