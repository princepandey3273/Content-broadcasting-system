# Content Broadcasting System

## Overview
The Content Broadcasting System is a robust, role-based web application and API infrastructure designed for educational institutions to manage, schedule, and broadcast media content. The system allows teachers to upload educational media, define strict display schedules, and submit them for administrative review. Principals act as administrators to approve or reject content. Once approved, the system's dynamic scheduling engine calculates the precise media to be broadcasted at any given second based on rotational logic and temporal constraints.

## Interface Previews
<p align="center">
  <img src="docs/screenshot-1.png" width="800" alt="Interface Preview 1">
  <br><br>
  <img src="docs/screenshot-2.png" width="800" alt="Interface Preview 2">
  <br><br>
  <img src="docs/screenshot-3.png" width="800" alt="Interface Preview 3">
</p>

## Architecture & Technology Stack
*   **Backend Framework**: Node.js with Express.js
*   **Database**: MySQL (using `mysql2` driver)
*   **Frontend Engine**: EJS (Embedded JavaScript) with custom responsive CSS
*   **Authentication**: JSON Web Tokens (JWT) via HTTP-only cookies
*   **Security**: Bcryptjs for cryptographic password hashing
*   **File Handling**: Multer for multi-part form data and media storage
*   **API Documentation**: Swagger UI

## Core Features

### 1. Role-Based Access Control (RBAC)
The application enforces strict authorization boundaries between two primary roles:
*   **Principal (Administrator)**
    *   Complete oversight of all content submitted across the institution.
    *   Ability to filter submissions by status, subject, and teacher.
    *   Authority to explicitly Approve or Reject pending content.
    *   Mandatory text-input requirement for providing reasons upon rejection.
    *   Administrative capability to provision and create new Teacher accounts.
*   **Teacher (User)**
    *   Isolated dashboard restricted to their own content submissions.
    *   Capability to upload media files (JPG, PNG, GIF) up to a 10MB threshold.
    *   Comprehensive scheduling controls including Start Time, End Time, and Slot Duration (minutes).
    *   Real-time status tracking for pending, approved, and rejected submissions.

### 2. Dynamic Broadcast Scheduling Engine
The core of the application is the algorithmic scheduling service that dictates exactly what content is broadcasted.
*   **Endpoint**: `GET /content/live/:teacherSlug`
*   **Subject Filtering**: Supports optional query parameters (e.g., `?subject=science`) to isolate broadcast channels.
*   **Rotational Logic**: Groups all approved content by subject, sums the total slot durations, and utilizes elapsed time and modulo arithmetic to determine the active item for the current millisecond.
*   **Strict Temporal Validation**: The SQL layer ensures that media is completely omitted from the rotation if it lacks scheduling parameters or if the current UTC timestamp falls outside the specified Start and End bounds.

### 3. API Documentation
The system exposes a fully interactive API specification interface powered by Swagger.
*   Accessible natively at `/api-docs`.
*   Provides structured schema definitions and direct testing capabilities for the public broadcast endpoints.

### 4. Responsive UI Design
*   Mobile-first, fluid layout architecture utilizing CSS media queries.
*   Horizontally scrollable data tables to prevent viewport overflow on narrow devices.
*   Modern aesthetic principles including glassmorphism, depth shadows, and consistent spacing variables.

## Installation & Setup

### Prerequisites
*   Node.js (v16.x or higher)
*   MySQL Server (v8.x or higher)

### 1. Repository Initialization
Clone the repository and install the required dependencies:
```bash
npm install
```

### 2. Environment Configuration
Create a `.env` file in the root directory mirroring the following structure. Replace the database credentials with your local or remote MySQL connection details.
```env
PORT=3000
APP_URL=http://localhost:3000
JWT_SECRET=your_secure_random_string
JWT_EXPIRES_IN=1d

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=content_broadcasting

UPLOAD_DIR=uploads
MAX_UPLOAD_MB=10
```

### 3. Database Migration & Seeding
The application provides automated scripts to construct the database schema and inject initial mock data.
```bash
# Generate tables and constraints
npm run db:schema

# Populate default users and mock content
npm run db:seed
```

#### Default Seeded Credentials:
*   **Principal**: `principal@school.edu` (Password: `password123`)
*   **Teacher 1**: `edna@school.edu` (Password: `password123`)
*   **Teacher 2**: `dewey@school.edu` (Password: `password123`)

### 4. Execution
Start the application server:
```bash
# For production execution
npm start

# For development execution (utilizing Nodemon)
npm run dev
```

## Production Hosting Considerations
When transitioning to a cloud environment (e.g., Render, Railway, AWS):
*   **Database Management**: Ensure the application connects to a persistent, remote MySQL instance (e.g., Aiven, TiDB) by updating the `.env` variables.
*   **Storage Volatility**: If utilizing ephemeral PaaS containers (like Render's free tier), the local `/uploads` directory will be cleared upon container restarts. For production persistence, either deploy to a VPS with persistent storage or attach a persistent volume to your container service.
