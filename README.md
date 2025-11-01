# Vine CRM - Production-Ready Business Management System

A comprehensive Next.js CRM application with Supabase backend, featuring task management, team coordination, check-ins, meeting room booking, leave requests, and admin controls.

## Features

### Core Modules
- **Dashboard**: Real-time statistics, charts, and activity feeds
- **Task Management**: List and kanban views, priority filters, status tracking
- **Check-in System**: Clock in/out with timezone support and history
- **Meeting Rooms**: Room booking with conflict detection
- **Leave Requests**: Leave tracking and approval workflow
- **Admin Panel**: User management, role assignment, approval workflows
- **Settings**: User profile management

### Authentication & Security
- Email/password authentication via Supabase
- Role-based access control (Admin, Leader, Staff, Pending)
- Automatic admin assignment for specific emails
- Row-level security policies
- Protected routes and redirects

### Design
- **Dark mode support** with theme persistence
- **Responsive design** for mobile, tablet, and desktop
- **Professional UI** with green (#16a34a) accent color
- **Smooth animations** with Framer Motion
- **Accessible components** following WCAG standards

## Setup Instructions

### Prerequisites
- Node.js 16+ and npm
- Supabase account

### 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign up
2. Create a new project
3. Go to Settings → API to find your credentials:
   - Project URL: `NEXT_PUBLIC_SUPABASE_URL`
   - Anon Public Key: `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 2. Set Up Database

1. In your Supabase project, go to SQL Editor
2. Create a new query and paste the contents of `/scripts/supabase_setup.sql`
3. Execute the script to create all tables, policies, and seed demo data

### 3. Install Dependencies

\`\`\`bash
npm install
\`\`\`

### 4. Create Environment Variables

Create a `.env.local` file in the project root:

\`\`\`env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=http://localhost:3000
\`\`\`

### 5. Run Locally

\`\`\`bash
npm run dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000) to view the app.

### Demo Accounts

After running the setup script, use these demo accounts:

| Email | Password | Role |
|-------|----------|------|
| stephensouth1307@gmail.com | (any password) | Admin (auto-created) |
| duyen@vine.com | demo | Admin |
| long@vine.com | demo | Leader |
| binh@vine.com | demo | Staff |

**Note**: You need to set passwords for demo users through Supabase authentication.

## Deployment to Vercel

### 1. Push to GitHub

\`\`\`bash
git init
git add .
git commit -m "Initial Vine CRM commit"
git branch -M main
git remote add origin https://github.com/your-username/vine-crm.git
git push -u origin main
\`\`\`

### 2. Deploy to Vercel

1. Go to [vercel.com](https://vercel.com) and sign up
2. Click "New Project" and import your GitHub repository
3. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Click "Deploy"

### 3. Configure Supabase Redirect URL

After deployment, update your Supabase project:
1. Go to Authentication → URL Configuration
2. Add your Vercel domain to "Redirect URLs"
3. Example: `https://your-app.vercel.app`

## Project Structure

\`\`\`
vine-crm/
├── app/
│   ├── (app)/                 # Protected app routes
│   │   ├── (auth)/            # Auth layout
│   │   ├── dashboard/         # Dashboard page
│   │   ├── tasks/             # Tasks page
│   │   ├── checkin/           # Check-in page
│   │   ├── meetings/          # Meeting rooms page
│   │   ├── leaves/            # Leave requests page
│   │   ├── admin/             # Admin section
│   │   └── settings/          # Settings page
│   ├── page.tsx               # Landing page
│   ├── layout.tsx             # Root layout
│   └── globals.css            # Global styles
├── components/
│   ├── layout/                # Layout components
│   ├── tasks/                 # Task components
│   ├── meetings/              # Meeting components
│   ├── leaves/                # Leave components
│   └── ui/                    # shadcn UI components
├── lib/
│   ├── supabase-client.ts     # Browser client
│   ├── supabase-server.ts     # Server client
│   └── utils.ts               # Utility functions
├── types/
│   └── database.ts            # TypeScript types
├── scripts/
│   └── supabase_setup.sql     # Database setup script
├── middleware.ts              # Next.js middleware
└── README.md
\`\`\`

## API Reference

### Authentication
- Sign up: `supabase.auth.signUp()`
- Sign in: `supabase.auth.signInWithPassword()`
- Sign out: `supabase.auth.signOut()`
- Get user: `supabase.auth.getUser()`

### Database Operations
All database operations use the Supabase client:

\`\`\`typescript
const supabase = getSupabaseClient()

// Select data
const { data } = await supabase
  .from('tasks')
  .select('*')
  .eq('status', 'todo')

// Insert data
const { error } = await supabase
  .from('tasks')
  .insert({ title: 'New Task', status: 'todo' })

// Update data
const { error } = await supabase
  .from('tasks')
  .update({ status: 'in_progress' })
  .eq('id', taskId)

// Delete data
const { error } = await supabase
  .from('tasks')
  .delete()
  .eq('id', taskId)
\`\`\`

## Customization

### Change Primary Color
1. Edit `app/globals.css` and update the `--primary` color variable
2. Update all references to `bg-green-*` and `text-green-*` classes

### Add New Routes
1. Create new folder in `app/(app)/`
2. Add `page.tsx` file
3. Update sidebar navigation in `components/layout/sidebar.tsx`

### Modify Database Schema
1. Create new migration in Supabase SQL Editor
2. Update types in `types/database.ts`
3. Add RLS policies for new tables

## Troubleshooting

### Users stuck in pending approval
- Go to Admin → Users and change role from "pending"

### Database connection errors
- Check NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local
- Verify Supabase project is active

### Authentication redirects not working
- Ensure middleware.ts is properly configured
- Check Redirect URLs in Supabase Authentication settings

### Dark mode not persisting
- Check if localStorage is enabled in browser
- Verify next-themes is properly installed

## Technology Stack

- **Framework**: Next.js 15 with App Router
- **UI**: shadcn/ui + Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Forms**: React Hook Form + Zod
- **Charts**: Recharts
- **Icons**: Lucide React
- **Theme**: next-themes

## Performance Optimization

- Server-side rendering for initial load
- Client-side data fetching with SWR
- Image optimization with Next.js Image
- CSS-in-JS with Tailwind for minimal bundle
- Database queries optimized with indexes

## Security

- Row-level security (RLS) on all tables
- Protected API routes with authentication checks
- Environment variables for sensitive data
- CORS protection via Supabase
- Password hashing via Supabase Auth

## Support

For issues, feature requests, or questions:
1. Check the troubleshooting section
2. Review Supabase documentation
3. Contact support team

## License

MIT License - feel free to use this project for personal or commercial purposes.

---

Built with ❤️ using Next.js & Supabase
