# TeamUp — Actual Technical Details (Interview Prep)

This document is based only on the actual code in this repository (`c:\Users\HARIKA\TeamUp`). Nothing here is invented. Use it to write your own interview Q&A.

---

## 1. Overall Project

**What it is:** TeamUp is a **frontend web application** built with React + TypeScript + Vite. It's a platform where hackathon participants can create a profile, browse other participants ("Discover"), browse hackathon/event listings ("Hackathon Board"), and send/manage connection requests ("Connect") — similar to a "LinkedIn for hackathon teammates."

**Problem it solves:** Finding teammates for hackathons is hard — people don't know who else is looking for a team, what skills they have, or what events are coming up. TeamUp gives a single place to browse profiles by skill/location and browse upcoming hackathons.

**Users:** Hackathon participants / developers, designers, students looking for teammates or events.

**What a user can do:**
- Register/Login (mock, local only — see Section 10)
- View and edit their own profile
- Browse a searchable/filterable list of other users ("Discover")
- View another user's profile details
- Send a "Connect" request and chat (mock messages) via the Connect page
- Browse a list of hackathons/events, filter/search them, view details, and (currently just a UI action) "join"
- Add a new hackathon listing via a form (AddHackathon page)
- Static pages: FAQ, Blog, Support, Terms

**Complete flow:** Home → Login/Register (stores a mock user in `localStorage`) → Navbar lets you go to Discover or Hackathons → Discover page lets you search/filter profiles → click "View Profile" or "Connect" → Connect page shows conversations/requests (all mock data) → Hackathon Board lets you search/filter events → click a hackathon to see details/teams/teammates.

**What you personally worked on:** Since this is a solo repository (see Section 11), you can honestly say you built the entire frontend yourself — pages, components, filtering logic, routing, and mock-auth context.

---

## 2. Frontend — React

**Tech stack:** React 18 + TypeScript, built with **Vite**, using the **shadcn/ui** component library (Radix UI primitives + Tailwind), `react-router-dom` v6 for routing, `@tanstack/react-query` (installed but mainly used for its `QueryClientProvider` wrapper — no real API calls use it), `react-hook-form` + `zod` (available for forms), `lucide-react` for icons.

**Pages (in `src/pages/`):**
- `Home.tsx` — landing page
- `Discover.tsx` — browse/search/filter user profiles
- `Profile.tsx` — the logged-in user's own profile (edit)
- `ProfileDetails.tsx` — view another user's profile by id
- `Connect.tsx` — connections list, requests, and chat UI
- `ConnectionDetails.tsx` — a single connection's detail/chat
- `Login.tsx`, `Register.tsx` — auth forms
- `HackathonBoard.tsx` — list of hackathons with search/filter
- `HackathonDetails.tsx` — one hackathon's detail page
- `HackathonTeams.tsx`, `HackathonTeammates.tsx` — team-related views for a hackathon
- `AddHackathon.tsx` — form to add a new hackathon
- `Support.tsx`, `FAQ.tsx`, `Blog.tsx`, `Terms.tsx` — static/info pages
- `NotFound.tsx` — 404 page

**Routing:** All routes are defined in one place, `App.tsx`, using `<Routes>`/`<Route>` from `react-router-dom`. The whole app is wrapped in `QueryClientProvider` → `TooltipProvider` → `BrowserRouter` → `AuthProvider`, with a persistent `Navbar` and `Footer` around a `<main>` that swaps pages.

**Main/shared components (`src/components/`):**
- `Navbar.tsx`, `Footer.tsx` — global layout
- `BackgroundAnimation.tsx` — decorative animated background (uses `three` / `@react-three/fiber`)
- `StayUpdated.tsx` — newsletter-style section
- `discover/SearchBar.tsx`, `discover/FilterPanel.tsx`, `discover/AppliedFilters.tsx`, `discover/ProfileCard.tsx` — the Discover page's building blocks
- `ui/*` — the shadcn/ui primitive components (button, card, dialog, input, tabs, etc.) — these are generated/library components, not hand-built business logic, but you did wire them into your pages.

**Component structure / composition:** Pages own state and mock data, and pass data + callback props down into small presentational components (e.g. `Discover.tsx` owns `selectedSkills`, `selectedLocations`, `searchTerm` state and passes them + handler functions like `onToggleSkill` into `FilterPanel`). This is a standard **container/presentational** pattern.

**Reusable components:** `ProfileCard` (renders one profile), `FilterPanel` (skills/location toggle buttons), `SearchBar`, `AppliedFilters` (chips showing currently active filters), and all the generic `ui/` primitives (Button, Input, Card, Tabs, etc. from shadcn).

**Hooks used:**
- `useState` — everywhere, for search terms, selected filters, pagination page number, toggles like `showFilters`/`availableOnly`
- `useEffect` — used in `AuthContext` to load the stored user from `localStorage` once on mount
- `useNavigate` (react-router) — for programmatic navigation (e.g., "Connect" button navigates to `/connect/:id`)
- `useContext` (via custom `useAuth()` hook) — to read auth state anywhere in the tree
- Custom hooks: `use-toast.ts` (toast notifications), `use-mobile.tsx` (detect small screens for responsive behavior)

**State management:** No Redux. State is **local component state** (`useState`) for page-specific things like filters/search, plus **one global Context** — `AuthContext` (`src/contexts/AuthContext.tsx`) — for the logged-in user, exposed via a `useAuth()` hook.

**How data is stored in state:** Mock arrays of plain JS/TS objects (profiles, hackathons, connections, messages) are declared as constants at the top of each page file (e.g. `MOCK_PROFILES`, `MOCK_HACKATHONS`, `MOCK_CONNECTIONS`, `MOCK_REQUESTS`, `MOCK_MESSAGES`). Filtering is computed from these constants + the current filter state on every render (no separate "filtered" state variable — it's derived with `.filter()` each render).

**Component communication:** Parent-to-child via props (e.g., `Discover.tsx` → `FilterPanel`), child-to-parent via callback props (`onToggleSkill`, `onClearFilters`, etc.), and cross-cutting global state via the `AuthContext` (any component can call `useAuth()` to get/set the user).

**Forms:** Login/Register/AddHackathon are built with controlled inputs (`useState` + `onChange`) and shadcn `Input`/`Label`/`Button` components. `react-hook-form` + `zod` are installed as dependencies (available for schema-based validation) — if you want to state you "used" them, verify in `Login.tsx`/`Register.tsx`/`AddHackathon.tsx` which approach is actually used before claiming it in an interview.

**Search/filtering:** See Section 3 (detailed below).

**Event listings:** Rendered from the `MOCK_HACKATHONS` array in `HackathonBoard.tsx`. Split into "upcoming" vs "past" using a helper `isUpcoming(date)` that compares `hackathon.startDate` to `new Date()`.

**Teammate profiles display:** `ProfileCard.tsx` renders avatar, name, location, an "Available" badge if `openToCollaborate` is true, bio, and skill tags; has "View Profile" and "Connect" buttons that navigate to `/profile/:id` and `/connect/:id`.

**Responsive design:** Done with **Tailwind CSS** responsive utility classes (e.g. `grid-cols-1 md:grid-cols-2`, `flex-col md:flex-row`) — no separate mobile CSS files, and a `use-mobile.tsx` hook exists to detect mobile breakpoints in JS when needed.

---

## 3. Search and Filtering (detailed, since your resume highlights this)

**On the Discover page (profiles):**
- **Search box** (`searchTerm` state) matches against `profile.name`, `profile.bio`, and each entry in `profile.skills` (all lower-cased, using `.includes()`).
- **Skill filter**: multi-select. A profile only matches if it has **every** selected skill (`selectedSkills.every(skill => profile.skills.includes(skill))`) — this is an AND across selected skills.
- **Location filter**: multi-select. A profile matches if its location is **any** of the selected locations (`selectedLocations.includes(profile.location)`) — OR logic within the location filter.
- **Availability filter**: a boolean toggle `availableOnly` — when on, only profiles with `openToCollaborate === true` are shown.
- **All filters combine with AND**: `searchMatch && skillsMatch && locationMatch && availabilityMatch`.
- **Pagination**: results are paginated client-side, 3 profiles per page (`profilesPerPage = 3`), via array slicing (`indexOfFirstProfile`/`indexOfLastProfile`).
- No sorting is implemented on Discover (profiles just show in array order after filtering).

**On the Hackathon Board page (events):**
- **Search box** matches hackathon `name`, `description`, `location`, and each `category`.
- **Category filter**: multi-select, OR logic (`selectedCategories.some(category => hackathon.categories.includes(category))`).
- **Location type filter**: a 3-way toggle — `all` / `online` / `in-person` — checked against `hackathon.isOnline`.
- Combined with AND: `searchMatch && categoryMatch && locationMatch`.
- Results are then split into "upcoming" and "past" sections based on `startDate`.

**Frontend or backend?** 100% **frontend** — all filtering is plain JavaScript `Array.filter()` running in the browser against hardcoded mock arrays. There is no API call and no backend filtering.

**UI update after filtering:** Because `filteredProfiles`/`filteredHackathons` are recalculated on every render from the current state, React automatically re-renders the list the instant a filter state changes (standard React declarative re-render — no manual DOM manipulation).

---

## 4. Data

**Where it's stored:** Not JSON files, not a database, not an API — it's **hardcoded JavaScript/TypeScript array literals** declared directly inside the page components (`MOCK_PROFILES` in `Discover.tsx`, `MOCK_HACKATHONS` in `HackathonBoard.tsx`, `MOCK_CONNECTIONS`/`MOCK_REQUESTS`/`MOCK_MESSAGES` in `Connect.tsx`).

**Profile object structure (Discover mock data):**
```ts
{
  id: string;
  name: string;
  bio: string;
  avatar: string;       // pravatar.cc placeholder image URL
  skills: string[];
  techStack: string[];
  location: string;
  openToCollaborate: boolean;
  github?: string;
  linkedin?: string;
  email?: string;
}
```
There's also a more formal `User` interface in `src/types/index.ts` (id, name, email, bio, avatar, skills, techStack, hackathonsInterest, location, openToCollaborate, createdAt) used as the "intended" shared type, though the mock data in `Discover.tsx` is a local, slightly different shape.

**Hackathon/event object structure:**
```ts
{
  id: string;
  name: string;
  description: string;
  startDate: Date;
  endDate: Date;
  registrationDeadline: Date;
  location: string;
  isOnline: boolean;
  imageUrl: string;
  website: string;
  participants: string[];   // array of user ids
  prizes: string[];
  categories: string[];
}
```
(A simpler `Hackathon` interface also exists in `src/types/index.ts`.)

**How data is loaded into React:** It's not "loaded" — it's just a constant array in the same file, available immediately at render time (no fetch, no loading state, no async).

**Real count in code (important):**
- `MOCK_PROFILES` in `Discover.tsx` currently has **30 profiles**, so "30+ sample profiles" is accurate.
- `MOCK_HACKATHONS` in `HackathonBoard.tsx` currently has **only 6 hackathons**, not 20+. If your resume says "20+ event listings," that number does **not** match what's in this codebase right now — either more were added/removed at some point, or the number needs correcting. Be ready to explain this honestly (see Section 13).

---

## 5. UI / Responsive Design

- **Styling:** Tailwind CSS (config in `tailwind.config.ts`), plus **shadcn/ui** (Radix UI + Tailwind pre-built components copied into `src/components/ui/`). No Bootstrap, no plain hand-written CSS files beyond `App.css`/`index.css` for globals.
- **Responsive approach:** Tailwind's responsive prefixes (`sm:`, `md:`, `lg:`) — e.g., filter panels switch from 1 column to 2 columns on `md:`, headers switch from stacked (`flex-col`) to a row (`md:flex-row`) on larger screens.
- **Reusable cards:** `ProfileCard` for profiles; hackathon cards inline in `HackathonBoard.tsx`.
- **UI challenge you can honestly describe:** Handling **combined multi-filter logic** correctly (skills AND across selected skills, but locations OR, plus a boolean availability toggle, plus text search all combining with AND) required carefully separating each condition into its own boolean and combining them, rather than one big nested `if`. You can describe this as the real challenge, since it's visible directly in the filter function.

---

## 6. Team/Teammate Finding

- Users find teammates purely by **browsing/searching/filtering the Discover page** (skills, location, availability).
- Each profile shows: avatar, name, location, "Available" badge, bio, and skill tags.
- **There is no matching or recommendation algorithm.** There is no scoring, ranking, or "% match" logic anywhere in the code — filtering only includes/excludes profiles, it doesn't rank them by relevance.
- **Do not describe this as AI/recommendation-based** — it's plain attribute filtering.
- "Selecting" a teammate = clicking **Connect** on their `ProfileCard`, which navigates to `/connect/:id` (a mock chat/connection UI — no real backend request is sent).

---

## 7. Events (Hackathons)

- Displayed as cards in `HackathonBoard.tsx`, split into Upcoming/Past sections.
- Each event shows: name, description, image, start/end dates, registration deadline, location (or "Online"), prizes, categories, and participant avatars (looked up from a separate `MOCK_USERS` array by id).
- Users find events via the search box and the category/location-type filters described in Section 3.
- Clicking a hackathon navigates to `HackathonDetails.tsx` (more detail), and there are further pages for `HackathonTeams` and `HackathonTeammates`.
- **"Join" flow:** There is a `handleJoinHackathon` function, but it currently just calls `alert(\`Joining hackathon with ID: ${hackathonId}\`)` — so **registering/joining is only a placeholder UI action, not a real registration flow** (no state update, no backend call). Be accurate about this if asked — it's a stub, not a working feature.
- There's also an `AddHackathon.tsx` page with a form to add a new hackathon (again, frontend-only — check that file if asked exactly how submission is handled, but there is no backend to persist it).

---

## 8. Backend / Database

**TeamUp is frontend-only.** There is no server code, no database, and no real API in this repository. Confirm this explicitly in an interview: *"This project is entirely client-side — there's no backend or database. All data is mock data hardcoded in the React components, and 'login' is simulated using `localStorage`."*

Supporting evidence:
- `package.json` has no server framework (no Express/Nest/etc.), only frontend build tooling (Vite) and UI libraries.
- No `api/`, `server/`, or database config anywhere in the workspace structure.
- `netlify.toml` only configures a **static site** build (`npm run build` → publish the `dist` folder) with an SPA redirect rule — that's static hosting config, not a backend deployment.

---

## 9. API / External Services

- No real external/backend APIs are called for app data.
- The only "external" resources used are **placeholder image services**: `pravatar.cc` (fake avatar images) and `images.unsplash.com` (stock photos for hackathon banners) — these are just `<img src="...">` URLs, not APIs you call with fetch/axios logic.
- `@tanstack/react-query` is installed and a `QueryClient` is set up in `App.tsx`, but there's no evidence in the pages reviewed of it actually being used to fetch real data — it's set up as infrastructure, possibly for future use. If asked, say honestly: "React Query is wired up in the app but the current features don't call any real API through it."

---

## 10. Authentication

- **Login/Register exist but are fully mocked** — no server verifies credentials.
- Implementation is in `src/contexts/AuthContext.tsx`:
  - `login(email, password)` ignores the password and constructs a **hardcoded fake user object**, then saves it to `localStorage.setItem('user', ...)` and navigates to `/`.
  - `register(name, email, password)` creates a new user object with empty defaults and the given name/email, saves it to `localStorage`, navigates to `/profile`.
  - On app load, `useEffect` in `AuthProvider` checks `localStorage.getItem('user')` — if present, it restores `user` and `isAuthenticated` state (so refreshing the page keeps you "logged in").
  - `logout()` clears `localStorage` and navigates to `/login`.
  - `updateProfile(partialUser)` merges changes into the stored user and re-saves to `localStorage`.
- **Storage mechanism:** plain `localStorage`, no JWT, no cookies, no session tokens.
- **Protected routes:** Based on the routes in `App.tsx`, there is **no route guarding** — all routes (including `/profile`) are publicly reachable regardless of `isAuthenticated`. If asked, say: "There's no protected-route wrapper currently; any route can be visited directly even if not logged in, though pages could check `useAuth()` internally."
- **Role-based access:** None — there's only one implicit user role.

---

## 11. Git / GitHub

I don't have access to this repository's git history/remote configuration from the files alone, so I can't confirm branches, PRs, commit history, or GitHub Pages/deploy status. Please check `git log`, `git branch -a`, and your GitHub repo directly and note the real answers — don't guess these in an interview.

What I can confirm from files: there's a `netlify.toml`, suggesting the intended deployment target is **Netlify**, not GitHub Pages.

---

## 12. Challenges (only what's verifiable from the code)

**1. Combining multiple independent filters correctly**
- *Problem:* Users can filter profiles by skills (multi-select), location (multi-select), availability (boolean), and free-text search simultaneously.
- *What I checked:* How each filter type should logically combine — some needed AND (must have all selected skills), others OR (any selected location).
- *What I changed:* Wrote each condition as its own boolean (`searchMatch`, `skillsMatch`, `locationMatch`, `availabilityMatch`) and combined them with `&&`, using `.every()` for skills and `.includes()`/`.some()` for locations/categories.
- *Result:* Filters can be freely combined and the list updates correctly for any combination.

**2. Responsive layout with Tailwind**
- *Problem:* Filter panels and page headers needed to look right on mobile and desktop.
- *What I checked:* Where layouts broke on narrow screens (e.g. filter grid, header buttons).
- *What I changed:* Used Tailwind responsive classes like `grid-cols-1 md:grid-cols-2` and `flex-col md:flex-row` to switch layouts at the `md` breakpoint.
- *Result:* Panels stack on mobile and go side-by-side on larger screens.

**3. Client-side pagination**
- *Problem:* Showing large filtered lists without a backend.
- *What I checked:* How to page through `filteredProfiles` purely in the browser.
- *What I changed:* Added `currentPage` state and computed `indexOfFirstProfile`/`indexOfLastProfile` to slice the filtered array (3 per page).
- *Result:* Pagination recalculates correctly whenever filters change the underlying list.

(Only claim challenges you personally remember experiencing — the above are the ones clearly supported by the code's structure. If you recall other real bugs you fixed, add them using the same Problem → Checked → Changed → Result format.)

---

## 13. Numbers on Resume — verification

- **"30+ sample profiles":** ✅ Confirmed — `MOCK_PROFILES` in `Discover.tsx` has exactly 30 entries. Safe to say in an interview: *"I created a mock dataset of 30 user profiles with varied skills and locations to test and demonstrate the filtering feature."*
- **"20+ event listings":** ❌ Not currently matching — `MOCK_HACKATHONS` in `HackathonBoard.tsx` has only 6 entries right now. Before the interview, either (a) check if you have another branch/version with more, or (b) adjust your resume wording to reflect the actual count, or (c) honestly say "the current sample set has 6 hackathon listings; I could scale that dataset up." Don't state "20+" unless you find where that number is real.
- No other specific counts (like number of components, LOC, etc.) are verifiable from a quick read — don't invent metrics like "50% faster" or "reduced load time" unless you actually measured them.

---

## 14. Deployment

- **Configured for Netlify**: `netlify.toml` specifies `npm run build` as the build command and `dist` as the publish folder, with a catch-all redirect (`/* → /index.html`, status 200) — this is the standard config for deploying a client-side-routed single-page app (so routes like `/discover` work on refresh).
- There's also a `public/_redirects` file, which is Netlify's alternative way of declaring the same SPA redirect rule.
- **Frontend hosting:** Netlify (based on config present).
- **Backend hosting / Database:** None — there is no backend to deploy.
- Whether it's *actually* live on Netlify (vs. just configured) isn't something I can confirm from files alone — check your Netlify dashboard or the deployed URL to state this with certainty.

---

## 15. Your Personal Contribution — exact statements you can safely say

Since there's no evidence of other contributors' code or a team split in the files reviewed, you can honestly claim to have built the whole frontend. Suggested phrasing:

- "I built the entire TeamUp frontend using React, TypeScript, and Vite."
- "I designed and implemented the Discover page's multi-criteria filtering — combining text search, multi-select skill filters, multi-select location filters, and an availability toggle, all combined with correct AND/OR logic."
- "I implemented client-side pagination for the filtered profile list."
- "I built the Hackathon Board page with its own independent search, category filter, and online/in-person filter."
- "I used React Context (`AuthContext`) to manage a mock authentication flow backed by `localStorage`, including login, register, logout, and profile updates."
- "I used shadcn/ui and Tailwind CSS to build a consistent, responsive component library across the app (buttons, cards, tabs, inputs)."
- "I set up client-side routing for the whole app with React Router, covering profiles, hackathons, connections, and static pages."
- "I created realistic mock datasets (30 user profiles, several hackathon listings) to develop and demonstrate the search/filter features without needing a backend."
- "This is a frontend-only project — I did not build or claim any backend, database, or real authentication system; login/registration are simulated with `localStorage` for demo purposes."
- "The 'join hackathon' and similar actions are currently UI placeholders (e.g., an `alert()`), which I'd point to as the clear 'next step' if asked what I'd add with more time (a real backend, persisted registration, and real auth)."

---

## 16. Notes on things you should double-check yourself before the interview

- Your actual Git history (branches, commits, PRs) — I couldn't verify this from files.
- Whether the site is actually deployed/live right now.
- Whether the "20+ events" number exists somewhere else (e.g., a different branch) — currently the codebase has 6.
- Whether `react-hook-form`/`zod` are actually wired into your Login/Register/AddHackathon forms or just installed as dependencies — worth a quick look at those three files before claiming "I used schema validation with Zod."
