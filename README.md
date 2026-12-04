# HostelFix

HostelFix is a full-stack hostel complaint and maintenance management system built with Next.js. It connects students, wardens, technicians, and administrators through role-based dashboards and provides a complete workflow from complaint submission to resolution.

## Features

- **Students**
  - Submit maintenance complaints with category, hostel, room, description, and photos
  - Track complaint status, priority, assignment, and maintenance history
  - Receive notifications for complaint updates
  - Manage profile and notification preferences

- **Wardens**
  - Review complaints for assigned hostels
  - Set urgency and priority
  - Assign available technicians by specialization
  - Monitor overdue work and complaint history

- **Technicians**
  - View assigned jobs and schedules
  - Update work status and add completion notes
  - Upload completion photos
  - Manage assigned workload from a dedicated dashboard

- **Administrators**
  - Approve or reject warden and technician registrations
  - Manage users and hostel records
  - View system-wide analytics and complaint statistics
  - Activate or deactivate accounts

- **System**
  - Secure JWT authentication using HTTP-only cookies
  - Password hashing with bcrypt
  - MongoDB/Mongoose data persistence
  - Role-aware navigation and API authorization
  - In-app notifications and complaint audit history

## Tech Stack

- Next.js 16 App Router
- React 19
- MongoDB and Mongoose
- Tailwind CSS 4
- JSON Web Tokens
- bcryptjs
- Lucide React

## Prerequisites

- Node.js 20.9 or later
- npm
- A MongoDB database (local MongoDB or MongoDB Atlas)

## Local Setup

1. Clone the repository and enter the project directory:

```bash
git clone https://github.com/Swayamkumar103/hostel-complain-management-system.git
cd hostel-complain-management-system
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env.local` file in the project root:

```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>/<database>?retryWrites=true&w=majority
JWT_SECRET=<a-long-random-secret>
```

`MONGODB_URI` and `JWT_SECRET` are required. Use a unique, unpredictable value for `JWT_SECRET` in deployed environments.

For example, generate a JWT secret on macOS/Linux or in a compatible shell:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

4. Start the development server:

```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000).

## Demo Accounts

Before signing in, seed the database:

```bash
node scripts/seed-all.js
```

The seed script creates two hostels, a sample complaint, and the following accounts:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@hostelfix.com` | `admin123` |
| Warden | `warden@hostelfix.com` | `password123` |
| Student | `student@hostelfix.com` | `password123` |
| Technician (Electrical) | `electrician@hostelfix.com` | `password123` |
| Technician (Plumbing) | `plumber@hostelfix.com` | `password123` |

Demo credentials are intended for local development and demonstrations only. Change or remove them before deploying to production.

### Reset the Admin Account

If the admin credentials are missing or need to be restored:

```bash
npm run reset-admin
```

This creates or updates `admin@hostelfix.com` with the default demo password.

## Available Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create an optimized production build |
| `npm run start` | Run the production build locally |
| `npm run lint` | Run ESLint |
| `npm run reset-admin` | Restore or reset the demo admin account |
| `node scripts/seed-all.js` | Seed demo users, hostels, and a sample complaint |

## Project Structure

```text
src/
├── app/
│   ├── admin/        # Admin dashboards and management pages
│   ├── warden/       # Warden dashboards and complaint assignment
│   ├── student/      # Complaint submission and tracking
│   ├── technician/   # Assigned jobs and work updates
│   ├── api/          # Authentication and application API routes
│   ├── login/        # Login page
│   └── register/     # Registration page
├── components/       # Shared UI components
├── lib/              # Database and authentication helpers
└── models/           # Mongoose schemas
scripts/
├── seed-all.js       # Creates demo data
└── reset-admin.js    # Restores the demo admin
public/
└── uploads/          # Complaint and completion photo uploads
```

## Complaint Workflow

1. A student submits a complaint.
2. The complaint starts in `pending` status.
3. A warden assigns a technician and sets its priority.
4. The status changes to `assigned`, then `in-progress`.
5. The technician completes the job with optional notes and photos.
6. The complaint moves to `completed`; rejected complaints remain in `rejected` status.

## Production Notes

- Set `MONGODB_URI` and `JWT_SECRET` as environment variables in the hosting platform.
- Use a secured MongoDB connection and restrict database network access.
- Replace all demo credentials before launch.
- Ensure the uploads directory or an external storage provider is writable and backed up.
- Run `npm run lint` and `npm run build` before deploying.

## Troubleshooting

- **MongoDB connection fails:** verify `MONGODB_URI`, database credentials, and Atlas network-access rules.
- **Authentication fails:** confirm `JWT_SECRET` is set and restart the development server after changing `.env.local`.
- **Seed script cannot connect:** ensure `.env.local` exists in the project root and contains a valid `MONGODB_URI`.
- **A restricted page opens without access:** sign out and sign in again; the application authorization is based on the JWT cookie.
