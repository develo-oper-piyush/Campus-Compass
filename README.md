# 🎓 CampusCompass — Production-Grade College Discovery Platform

[![Next.js](https://img.shields.io/badge/Next.js-16.3.1-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2.8-61DAFB?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?logo=tailwind-css)](https://tailwindcss.com/)
[![Drizzle ORM](https://img.shields.io/badge/Drizzle_ORM-v0.45-C5F74F?logo=drizzle)](https://orm.drizzle.team/)
[![Neon Database](https://img.shields.io/badge/Neon-PostgreSQL-00E599?logo=postgresql)](https://neon.tech/)
[![Auth.js](https://img.shields.io/badge/Auth.js-v5-purple?logo=next.js)](https://authjs.dev/)
[![ElevenLabs](https://img.shields.io/badge/ElevenLabs-Voice_AI-orange)](https://elevenlabs.io/)

CampusCompass is a production-grade full-stack college discovery, comparison, and review platform tailored for high-school students, college applicants, parents, and academic counselors in India. Built with Next.js 16 (App Router), TypeScript, Tailwind CSS v4, Neon Serverless PostgreSQL, Drizzle ORM, GSAP, Lenis Smooth Scroll, and an ElevenLabs Conversational Voice AI Assistant.

---

## 🌟 Key Features

### 🔍 1. Interactive College Discovery & Infinite Scroll
- **URL-Synced Filter System**: Search by keywords, state, institution type (*Government, Private, Deemed*), dual fee slider (*Min/Max Lakhs per annum*), and minimum star rating.
- **Cursor-Based Infinite Pagination**: High-performance pagination using Next.js route handlers and an `IntersectionObserver` sentinel, loading cards dynamically as the user scrolls.
- **Resilient Fallback Mode**: If database connections are offline, the system gracefully falls back to structured demo datasets without crashing or throwing 500 errors.

### ⚖️ 2. Side-by-Side College Comparison Matrix
- **3-Way Comparison**: Compare up to 3 institutions simultaneously side-by-side.
- **Smart Category Badges**: Automated calculation of category leaders (*Lowest Fees, Highest Rating, Top Placement*) with Tooltip metric descriptions.
- **Save Comparisons**: Authenticated students can save customized comparison sets directly to their personal dashboard.

### 🏛️ 3. Comprehensive Institution Detail Views
- **Sticky Tab Navigation**: Quick jump section navigation (*Overview, Courses & Fees, Placements, Student Reviews*).
- **Course & Fee Breakdown**: Filterable course directory by degree level (*UG, PG, Ph.D.*) with total fees, seats, and eligibility criteria displayed inside an interactive table.
- **Placement Analytics (Recharts)**: Interactive bar charts illustrating multi-year placement performance (*Average LPA vs. Highest LPA*) and recruiter badge lists (*Google, Microsoft, Amazon, Meta, McKinsey*).
- **Verified Review Engine**: Rating distribution histogram with percentage progress bars, detailed pros/cons breakdowns, and a review submission modal.

### 👨‍💼 4. Representative Onboarding & Admin Panel
- **4-Step Institution Registration Wizard**: College representatives can submit institutional data, fee structures, and course offerings through a multi-step form.
- **Protected Admin Panel**: Institution approvals workflow gated by Auth.js role-based access control (`role === 'admin'`).

### 🎙️ 5. ElevenLabs Conversational Voice AI Assistant ("CompassAI")
- **Voice-Guided Assistance**: Embedded ElevenLabs Conversational AI Web Component allowing users to speak naturally with an AI advisor to inquire about top colleges, fees, placement statistics, and reviews.
- **Localized Knowledge Base**: Powered by a custom system prompt and knowledge matrix trained on Indian NIRF statistics, fee ranges, and college placement packages.

### ✨ 6. Premium UI & Motion Experience
- **Lenis Smooth Scroll**: Buttery-smooth inertial page scrolling across all viewports.
- **Custom Spring Cursor (`SmoothCursor`)**: Spring-animated trailing cursor built with `motion` and SVG rotation physics.
- **Infinite Horizontal Marquee**: Continuous dual-buffer marquee for Featured Institutions with auto-pause on hover.
- **WebGL Ripple Grid Background**: Interactive WebGL grid canvas built with `ogl`.
- **Typewriter Motion (`TextType`)**: Animated typography cycle for hero taglines.

---

## 🛠️ Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Framework** | Next.js 16.3.1 (App Router) | Server Components, Server Actions, Dynamic Route Handlers |
| **Language** | TypeScript (Strict Mode) | End-to-end type safety |
| **Styling & Design** | Tailwind CSS v4 + Radix UI | CSS-first design system (`@theme`), responsive primitives |
| **UI Components** | shadcn/ui | Dialogs, Tabs, Tooltips, Sliders, Accordions, Progress bars, Toasts |
| **Database** | Neon PostgreSQL | Cloud serverless HTTP database |
| **ORM** | Drizzle ORM | Type-safe schema definition, relational queries, migrations |
| **Authentication** | Auth.js v5 (NextAuth) | Credentials provider with `bcryptjs` password hashing & JWT sessions |
| **Animations** | GSAP 3 + Lenis + Motion | ScrollTrigger reveals, smooth scroll, spring mouse cursor |
| **Charts** | Recharts 3 | Responsive placement analytics visualization |
| **Voice AI** | ElevenLabs Conversational AI | Interactive voice assistant widget |

---

## 📐 Architectural Decisions & Engineering Rationale

### 1. Next.js 16 App Router + Server-First Paradigm
- **Rationale**: Pages default to React Server Components (RSC). Database queries execute directly on the server during HTML streaming, delivering zero JS bundle overhead for data fetching and immediate SEO indexing.
- **Client Boundaries**: Interactive widgets (*FilterSidebar, CompareTray, ReviewForm, SmoothCursor, ElevenLabsWidget*) are explicitly encapsulated in client modules (`"use client"`), keeping client-side JavaScript minimal.

### 2. Neon Serverless HTTP Database Driver
- **Rationale**: Traditional PostgreSQL drivers maintain persistent TCP socket connection pools, which frequently exhaust connection limits in serverless cloud environments (e.g. Vercel edge functions).
- **Implementation**: We use `@neondatabase/serverless` with HTTP query dispatching. Each query executes via a lightweight HTTP request, eliminating TCP pool limits and cold-start latency spikes.

### 3. Auth.js v5 (Credentials Provider + Stateless JWT)
- **Rationale**: Session state is managed via encrypted JSON Web Tokens (JWT) rather than server-side session tables. This avoids a mandatory database lookup on every single authenticated request, allowing edge functions to validate user roles (`student`, `college_admin`, `admin`) instantly.

### 4. Single Request Proxy / Route Gating (`proxy.ts`)
- **Rationale**: Next.js 16 deprecated `middleware.ts` in favor of single-file request proxying. Gating routes (`/dashboard/*`, `/admin/*`) inside `proxy.ts` prevents unauthorized page evaluations before server component rendering.

---

## ⚠️ Edge Cases Handled & Defensive Engineering

### 1. Database Connection & Offline Resilience (`isDbConfigured()`)
- **Problem**: When a project is deployed or cloned before the database URL is supplied, calling `db.select()` throws an unhandled server connection error (`NeonDbError: fetch failed`).
- **Fix**: Implemented `isDbConfigured()` in `db/index.ts` to validate connection parameters before query execution. If `DATABASE_URL` is unconfigured or offline, the app quietly falls back to structured demo datasets (`FALLBACK_COLLEGES`, `FALLBACK_FULL_COLLEGES`), keeping 100% of pages, searches, and comparisons functional without 500 crashes.

### 2. Server-to-Client Function Prop Boundary Isolation
- **Problem**: Passing inline event handler functions (e.g., `onSelect={(college) => ...}`) from Server Components into Client Components throws Next.js runtime errors (*"Event handlers cannot be passed to Client Component props"*).
- **Fix**: Encapsulated router navigation directly inside Client Components (e.g., `CollegeSearchAutocomplete` accepts a `currentSlugs` array and invokes `useRouter()` internally).

### 3. Static Prerender CSR Bailout & Suspense Boundaries
- **Problem**: In Next.js 16, accessing `useSearchParams()` inside Client Components during static site generation causes static worker bailout errors (`missing-suspense-with-csr-bailout`).
- **Fix**: Wrapped all `useSearchParams()` components (`LoginForm`, `FilterSidebar`) inside `<Suspense>` boundaries.

### 4. Async Client Component Header Refactoring
- **Problem**: Declaring `async function Header()` makes `Header` an async component. When imported into Client Component pages (like `RegisterCollegePage`), Next.js throws `<Header> is an async Client Component`.
- **Fix**: Refactored `Header` into a synchronous component accepting an optional `user` prop (`HeaderProps`). Server pages resolve `await auth()` and pass `user={session?.user}`, enabling `Header` to render synchronously across both Server and Client module graphs.

### 5. Duplicate React Key Prevention in Mapped Lists
- **Problem**: Mapping array elements with static fallback HREFs (`key={link.href}` where `href="#"`) triggers React duplicate key console warnings.
- **Fix**: Enforced unique string key selectors (`key={link.label}`).

---

## ⚖️ Technical Tradeoffs

| Aspect | Chosen Approach | Alternative Considered | Tradeoff & Justification |
| :--- | :--- | :--- | :--- |
| **Session Storage** | Stateless JWT Strategy | Database-backed Sessions | **Chosen**: Stateless JWTs avoid database overhead on every request. **Tradeoff**: Token revocation requires short expiration windows (30 days). |
| **Pagination** | Cursor-based Pagination (`createdAt`) | Offset/Limit Pagination (`OFFSET 12`) | **Chosen**: Cursor pagination prevents item duplication when new colleges are added during active user scrolling. **Tradeoff**: Cannot jump directly to arbitrary page numbers. |
| **Smooth Scrolling** | Lenis Smooth Scroll Library | Native Browser `scroll-behavior: smooth` | **Chosen**: Provides consistent inertial scrolling physics across Windows, macOS, Chrome, Safari, and touchpads. **Tradeoff**: Small JS bundle addition (~3.5kb). |
| **State Sync** | URL Query Parameters (`searchParams`) | Client React State / Redux | **Chosen**: Deep-linkable search states. Users can copy/share exact filter URLs. **Tradeoff**: Triggers server re-render on filter change (mitigated by React Suspense). |

---

## 🏗️ Technical Architecture & Directory Layout

```
campus-compass/
├── app/
│   ├── (marketing)/         # Root Landing Page (Hero, Marquee, Stats)
│   ├── colleges/            # Filterable College Directory (Infinite Scroll)
│   │   └── [slug]/          # College Detail View (Sticky Tabs, Courses, Charts)
│   ├── compare/             # Side-by-Side Comparison Matrix Page
│   ├── dashboard/           # Auth-Gated Student Dashboard
│   │   ├── saved-colleges/
│   │   ├── saved-comparisons/
│   │   └── my-reviews/
│   ├── admin/colleges/      # Auth-Gated Admin Approval Panel
│   ├── register-college/    # 4-Step Representative Onboarding Wizard
│   ├── login/               # Suspense-wrapped Auth Login Page
│   └── signup/              # Auth Registration Page
├── components/
│   ├── ui/                  # shadcn primitives (Accordion, Tooltip, Progress, Marquee)
│   ├── CollegeCard.tsx      # Reusable College Card with GSAP hover
│   ├── Header.tsx           # Synchronous Header Component with Auth Menu
│   ├── ElevenLabsWidget.tsx # ElevenLabs Conversational AI Web Component
│   └── SmoothScroll.tsx     # Lenis Smooth Scroll wrapper
├── db/
│   ├── schema.ts            # Drizzle ORM Database Schema (8 Tables)
│   ├── index.ts             # Neon HTTP Database Client Singleton
│   └── seed.ts              # Seeder Script (16 Colleges, 69 Courses, Placements, Reviews)
├── lib/
│   ├── actions/             # Server Actions (Auth, Reviews, Registration, Admin)
│   └── fallback-data.ts     # Safe Fallback Dataset for Zero-Downtime Resilience
├── proxy.ts                 # Next.js 16 Request Proxy / Route Protection
└── drizzle.config.ts        # Drizzle Kit Configuration
```

### Database Schema Definition (8 Tables)

```mermaid
erDiagram
    users ||--o{ accounts : "has"
    users ||--o{ reviews : "writes"
    users ||--o{ saved_colleges : "bookmarks"
    users ||--o{ saved_comparisons : "saves"
    colleges ||--o{ courses : "offers"
    colleges ||--o{ placements : "records"
    colleges ||--o{ reviews : "receives"
    colleges ||--o{ saved_colleges : "bookmarked_by"

    users {
        uuid id PK
        string name
        string email
        string password_hash
        enum role "student | college_admin | admin"
        timestamp created_at
    }

    colleges {
        uuid id PK
        string slug UK
        string name
        string city
        string state
        enum type "government | private | deemed"
        integer established_year
        integer fees_min
        integer fees_max
        numeric rating_avg
        integer rating_count
        enum status "pending | approved | rejected"
    }

    courses {
        uuid id PK
        uuid college_id FK
        string name
        enum degree_level "undergraduate | postgraduate | diploma | doctorate"
        integer duration_years
        integer fees_total
        integer seats
    }

    placements {
        uuid id PK
        uuid college_id FK
        integer year
        numeric avg_package_lpa
        numeric highest_package_lpa
        numeric placement_percentage
        json top_recruiters
    }

    reviews {
        uuid id PK
        uuid college_id FK
        uuid user_id FK
        integer rating
        string title
        text content
        text pros
        text cons
    }
```

---

## ⚡ Getting Started & Local Setup

### 1. Prerequisites
- Node.js 18.x or higher
- npm / pnpm / yarn
- A Neon PostgreSQL Database connection string ([neon.tech](https://neon.tech))

### 2. Installation & Environment Configuration
Clone the repository and install dependencies:
```bash
git clone https://github.com/your-username/campus-compass.git
cd campus-compass
npm install
```

Create a `.env` file in the root directory:
```env
DATABASE_URL=postgresql://[user]:[password]@[endpoint].neon.tech/[dbname]?sslmode=require
AUTH_SECRET=supersecretdevkey1234567890abcdef
AUTH_URL=http://localhost:3000
NEXT_PUBLIC_ELEVENLABS_AGENT_ID=your_elevenlabs_agent_id_here
```

### 3. Database Migration & Seeding
Push the database schema to your Neon PostgreSQL instance:
```bash
npm run db:push
```

Seed 16 top Indian colleges, courses, placements, reviews, and test accounts:
```bash
npm run db:seed
```

### 4. Run Development Server
```bash
npm run dev
```

Open **`http://localhost:3000`** in your browser.

---

## 🔑 Demo Test Accounts

You can log in immediately after seeding using these accounts:

| Role | Email | Password | Access |
| :--- | :--- | :--- | :--- |
| **Student** | `rahul@example.com` | `student123` | Dashboard, Saved Colleges, Review Submission |
| **Admin** | `admin@campuscompass.in` | `admin123` | Admin Approval Panel (`/admin/colleges`) |

---

## 🚀 Deployment on Vercel

CampusCompass is 100% cloud-native and ready for Vercel deployment:

1. Push your repository to GitHub.
2. Go to **[vercel.com/new](https://vercel.com/new)** and import your repository.
3. If importing a subdirectory, set **Root Directory** to `campus-compass`.
4. Add your **Environment Variables** (`DATABASE_URL`, `AUTH_SECRET`, `NEXT_PUBLIC_ELEVENLABS_AGENT_ID`).
5. Click **Deploy**.

---

## 📄 License
This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.
