# Karnataka Exam Prep

A bilingual (English / Kannada) exam preparation platform with mock tests, previous year question papers, and a live classes section.

---

## Prerequisites

Make sure these are installed on your machine before you start:

- [Node.js](https://nodejs.org/) — version 18 or higher
- npm — comes with Node.js

To check if they are installed, open a terminal and run:

```bash
node -v
npm -v
```

---

## First-Time Setup

Do this **once** when you first clone / download the project.

### 1. Install dependencies

```bash
cd E:\Shashi_project\karnataka-exam-prep
npm install
```

### 2. Set up the database

```bash
npm run db:migrate
```

This creates the `dev.db` SQLite database file with all the required tables.

### 3. Seed sample data (optional)

```bash
npm run db:seed
```

This adds sample exams and tests so you have something to look at right away.

---

## Running the App

Every time you want to use the app, open a terminal in the project folder and run:

```bash
npm run dev
```

Then open your browser and go to:

```
http://localhost:3000/en
```

The terminal will confirm the port — it is usually `3000`. Keep this terminal open while using the app. Closing it stops the server.

---

## Test Accounts

Use these to log in on the login page:

| Role    | Email              | Password   |
|---------|--------------------|------------|
| Student | student@test.com   | test123    |
| Admin   | admin@test.com     | admin123   |

---

## Admin Panel

1. Log in with the **Admin** account above
2. Click your profile icon (top right) → **Admin Panel**
3. Or go directly to: `http://localhost:3000/en/admin`

### What you can do in the Admin Panel

| Section | Actions |
|---------|---------|
| Exams | Create, edit, delete exams |
| Tests | Create tests under an exam, publish / unpublish |
| Questions | Add questions with 4 options, mark the correct answer, add explanation |

### Workflow to add a question paper

```
Admin Panel
  → Exams → New Exam (create the exam category)
  → Tests → New Test (set duration, marks, type)
  → Questions → Add Question (repeat for each question)
  → Toggle the green switch on the Tests list to publish
```

---

## Available Scripts

| Command | What it does |
|---------|--------------|
| `npm run dev` | Starts the development server |
| `npm run build` | Builds the app for production |
| `npm start` | Runs the production build |
| `npm run db:migrate` | Runs database migrations |
| `npm run db:seed` | Seeds the database with sample data |
| `npm run db:studio` | Opens Prisma Studio (visual DB browser) at `http://localhost:5555` |

---

## Project Structure

```
karnataka-exam-prep/
├── src/
│   ├── app/
│   │   ├── [lang]/           # All pages (en / kn)
│   │   │   ├── admin/        # Admin panel pages
│   │   │   ├── exams/        # Exam listing & test pages
│   │   │   ├── test/         # Test-taking interface
│   │   │   ├── dashboard/    # Student dashboard
│   │   │   └── live/         # Live classes
│   │   └── api/              # API routes
│   ├── components/           # Reusable UI components
│   ├── lib/                  # Prisma client, auth config, utils
│   └── dictionaries/         # English & Kannada translations
├── prisma/
│   ├── schema.prisma         # Database schema
│   └── seed.ts               # Sample data
├── dev.db                    # SQLite database (auto-created)
└── .env                      # Environment variables
```

---

## Environment Variables

The `.env` file at the project root contains:

```env
DATABASE_URL="file:./dev.db"
```

For Google OAuth login (optional), add these to `.env`:

```env
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=any-random-string
```

---

## Troubleshooting

**Browser shows "This site can't be reached"**
The dev server is not running. Run `npm run dev` in the terminal.

**Login not working**
Make sure you are using the exact credentials from the Test Accounts table above. Passwords are case-sensitive.

**Database errors on first run**
Run `npm run db:migrate` to create the database tables.

**Port already in use**
Another process is using port 3000. Either stop that process or Next.js will automatically try port 3001, 3002, etc. Check the terminal output for the actual URL.
