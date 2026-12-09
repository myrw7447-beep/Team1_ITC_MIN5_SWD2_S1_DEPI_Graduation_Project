# SHIFA (شفا)

<p align="center">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white">
  <img alt="Vite 8" src="https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white">
  <img alt="React Router 7" src="https://img.shields.io/badge/React_Router-7-ca4245?logo=reactrouter&logoColor=white">
  <img alt="Bootstrap 5" src="https://img.shields.io/badge/Bootstrap-5-7952b3?logo=bootstrap&logoColor=white">
  <img alt="JavaScript ES Modules" src="https://img.shields.io/badge/JavaScript-ES_Modules-f7df1e?logo=javascript&logoColor=222">
</p>

**A role-based healthcare portal connecting patients, doctors, and administrators in one clear digital experience.**

## Table of Contents

- [Project Overview](#project-overview)
  - [The Problem](#the-problem)
  - [Our Solution](#our-solution)
- [Project Objectives](#project-objectives)
- [Key Features](#key-features)
- [User Roles](#user-roles)
- [Technologies and Tools](#technologies-and-tools)
- [System Architecture](#system-architecture)
- [Project Structure](#project-structure)
- [Application Workflow](#application-workflow)
- [Installation and Setup](#installation-and-setup)
- [Running the Project](#running-the-project)
- [Future Improvements](#future-improvements)
- [Acknowledgments](#acknowledgments)

## Project Overview

SHIFA (شفا) is a healthcare portal that brings patient-facing health sections, doctor workflows, and administrative views into a shared role-based application. Its interface groups related tasks by user role, supports Arabic and English, and adapts layout direction and appearance to the selected language and theme.

### The Problem

Healthcare journeys involve several people and types of information. When appointment access, patient records, clinical work, and service administration are spread across separate interfaces, it can be harder for users to find the information relevant to their role.

### Our Solution

SHIFA organizes these experiences into dedicated Patient, Doctor, and Admin workspaces. Public pages guide users into the appropriate workspace, while shared navigation and reusable interface components provide a consistent experience across the application.

## Project Objectives

- Bring Patient, Doctor, and Admin workspaces together under one application.
- Organize healthcare and administration sections around each role.
- Make the main areas easy to find through clear navigation and page structure.
- Support Arabic and English interface text with right-to-left and left-to-right layouts.
- Provide light and dark display themes.
- Use shared React components and role-specific route groups to structure the interface.

## Key Features

### Public Experience

- Landing page with project introduction, feature highlights, and expandable FAQ items.
- Role selection for Patient, Doctor, and Admin.
- Role-specific login screens.
- Patient registration form with required-field, password-length, and password-match validation.
- Forgot-password page with confirmation feedback.
- Language and theme controls.

### Patient Workspace

The Patient route group includes the following pages and shared screens:

- Dashboard and health overview.
- Appointments and appointment booking.
- Medical history.
- Doctors.
- FHIR record section.
- Lab results and medications.
- Notifications and profile.
- Shared Messages and AI Assistant screens.

### Doctor Workspace

- Dashboard with summary cards, appointment overview, and quick links.
- Appointment list with search, filtering, and status controls.
- Patient list with search and status filtering, plus patient detail views.
- Patient details organized into overview, medical history, and visits.
- Clinical notes with search and add, edit, and delete interactions.
- Prescriptions and lab results with search, filters, and record management interactions.
- FHIR-style records with resource filtering and a details view.
- Notifications with filtering, read-state controls, and removal actions.
- Profile editing and password form.
- Shared Messages and AI Assistant screens.

### Admin Workspace

- Dashboard with platform summary cards, shortcuts, and activity summary.
- Patient, doctor, appointment, users/roles, and activity-log sections with searchable tables.
- Statistics page with summary indicators.
- Settings page with configurable interface controls.

### Shared Interface

- Role-based dashboard layout and navigation.
- Reusable page headers, cards, status labels, tables, and dialogs.
- Translation dictionaries and language context for Arabic and English.
- Right-to-left and left-to-right layout direction.
- Theme context for light and dark appearance.

## User Roles

| Role | Workspace |
| --- | --- |
| **Patient** | Health overview, appointment and booking pages, medical history, doctors, FHIR, lab results, medications, notifications, profile, Messages, and AI Assistant. |
| **Doctor** | Appointment and patient workflows, patient details, clinical notes, prescriptions, lab results, FHIR-style records, notifications, profile, Messages, and AI Assistant. |
| **Admin** | Platform dashboard, patient and doctor sections, appointments, users and roles, statistics, activity log, and settings. |

Role-specific route groups and the shared dashboard layout organize access and navigation for each workspace.

## Technologies and Tools

Dependency versions below reflect the project lockfile.

| Category | Technology | Version | Use |
| --- | --- | ---: | --- |
| UI library | React | 19.3.1 | Component-based interface |
| DOM rendering | React DOM | 19.3.1 | Mounts the React application |
| Routing | React Router DOM | 7.18.6 | Public routes and role-specific workspaces |
| CSS framework | Bootstrap | 5.3.9 | Layout, responsive utilities, and interface styling |
| Icons | Bootstrap Icons | 1.13.2 | Interface icons |
| Build tool | Vite | 8.3.8 | Development server and production builds |
| React integration | Vite React plugin | 6.3.0 | React support in Vite |
| Linting | Oxlint | 1.94.0 | JavaScript and JSX linting |
| Language | JavaScript with ES modules | — | Application source |
| Typography | Google Fonts: Cairo | — | Arabic and interface text |

## System Architecture

SHIFA is structured as a React single-page application. The entry point mounts the application inside shared language, theme, and session contexts. React Router composes the public pages and role-specific route groups. A shared dashboard layout and reusable components provide common navigation and page structure.

~~~mermaid
flowchart TD
    Browser[Browser]
    Entry[index.html and src/main.jsx]
    Contexts[Language, theme, and session contexts]
    App[App route composition]
    Public[Public pages]
    Patient[Patient routes]
    Doctor[Doctor routes]
    Admin[Admin routes]
    Layout[Shared dashboard layout]
    Components[Reusable components]
    Pages[Role-specific page content]

    Browser --> Entry --> Contexts --> App
    App --> Public
    App --> Patient
    App --> Doctor
    App --> Admin
    Patient --> Layout
    Doctor --> Layout
    Admin --> Layout
    Layout --> Components
    Layout --> Pages
~~~

## Project Structure

~~~text
.
├── public/                 Static public assets
├── src/
│   ├── assets/             Images and imported assets
│   ├── components/         Shared interface components
│   ├── context/            Session, language, and theme contexts
│   ├── data/               Application data
│   ├── i18n/               Translation dictionaries
│   ├── layouts/            Shared dashboard layout
│   ├── pages/
│   │   ├── admin/          Admin workspace pages
│   │   ├── doctor/         Doctor workspace pages
│   │   ├── patient/        Patient workspace pages
│   │   ├── public/         Landing and account pages
│   │   └── shared/         Screens shared between roles
│   ├── routes/             Role-specific route definitions
│   ├── services/           Request utilities
│   ├── styles/             Global and page stylesheets
│   ├── utils/              Shared utility functions
│   ├── App.jsx             Route composition
│   └── main.jsx            Application entry point and providers
├── index.html              HTML entry document
├── package.json            Scripts and dependency declarations
├── package-lock.json       Locked dependency versions
└── vite.config.js          Vite configuration
~~~

## Application Workflow

### Public Entry

1. Open the landing page.
2. Choose Patient, Doctor, or Admin from Role Selection.
3. Continue to the role-specific login page or choose patient registration.
4. Use the language and theme controls to customize the interface.

### Patient Journey

1. Enter the Patient workspace.
2. Navigate through the health overview, appointments, booking, medical history, doctor, FHIR, lab result, medication, notification, and profile sections.
3. Open Messages or the AI Assistant from the shared navigation.

### Doctor Journey

1. Open the Doctor dashboard to review summary cards and appointment information.
2. Search or filter appointments and patients, then open a patient detail view.
3. Use the clinical notes, prescriptions, lab results, and FHIR sections.
4. Review notifications and profile information.
5. Open Messages or the AI Assistant from the shared navigation.

### Admin Journey

1. Open the Admin dashboard for platform summaries and navigation shortcuts.
2. Browse the patient, doctor, appointment, and users/roles sections.
3. Review statistics and activity information, and open Settings.

## Installation and Setup

### Requirements

- Node.js version <code>^20.19.0</code> or <code>&gt;=22.12.0</code>, as required by the installed Vite version.
- npm.
- Git, if cloning the repository.

### Clone and Install

~~~bash
git clone https://github.com/myrw7447-beep/Team1_ITC_MIN5_SWD2_S1_DEPI_Graduation_Project.git
cd Team1_ITC_MIN5_SWD2_S1_DEPI_Graduation_Project
npm ci
~~~

## Running the Project

Start the local development server:

~~~bash
npm run dev
~~~

Vite prints the local address in the terminal. Open that address in a browser to use SHIFA.

### Available Commands

| Command | Purpose |
| --- | --- |
| <code>npm run dev</code> | Start the development server |
| <code>npm run build</code> | Create a production build in <code>dist/</code> |
| <code>npm run preview</code> | Preview the production build locally |
| <code>npm run lint</code> | Run Oxlint |

On Windows PowerShell installations where the <code>npm.ps1</code> script is blocked by execution policy, use <code>npm.cmd</code> in place of <code>npm</code>.

## Future Improvements

Potential future improvements may include expanded accessibility validation, automated coverage for key user journeys, and continued refinement of responsive behavior and reporting.

## Acknowledgments

SHIFA uses React, React DOM, React Router, Bootstrap, Bootstrap Icons, Vite, and Oxlint. See the package manifest and lockfile for the complete dependency list.
