# ⚽ Squad Draft Studio | EA FC Ultimate Draft Manager

> **A high-performance, client-side 4-3-3 tactical squad builder and interactive pitch draft manager built with React, Redux Toolkit, React Router v7, and Tailwind CSS.**

---

## 📌 Project Overview

**Squad Draft Studio** is an interactive web application inspired by the **EA FC Ultimate Draft** mode. It allows football enthusiasts to draft top international stars into a custom 4-3-3 tactical formation, calculate live average team ratings (OVR), manage complete squad rosters, and persist saved lineups entirely in browser state.

Designed with an aesthetic **Pure Black (`#000000`)** and **Vibrant Blue (`blue-600`)** theme, the platform focuses on clean UI architecture, fluid typography (`Outfit` & `Kodchasan`), zero backend bloat, and full mobile-first responsiveness.

---

## 🚀 Key Features

- **🎮 4-3-3 Tactical Pitch Drafting:** Position-by-position candidate filtering with category matching (`FWD`, `MID`, `DEF`, `GK`).
- **🃏 EA FC Style Vertical Cards:** Custom vertical cards highlighting player headshot portraits, overall rating (OVR), position code, name, and national team.
- **📊 Real-time Squad Analytics:** Automatic average OVR calculation and active slot counter (`X / 11`).
- **🗄️ Squad Collection Vault:** Save, inspect, and manage multiple custom team lineups with complete player previews.
- **🔍 Dynamic Squad Viewer:** Read-only pitch inspector rendering saved tactical lineups via dynamic URL parameters (`/squad/:squadId`).
- **🔒 Client-Side Auth Flow:** Complete registration and login system backed by `react-hook-form` validation and route protection guards.
- **💾 Complete Offline Persistence:** Redux state synchronized automatically with `localStorage` subscriptions so data survives browser refreshes.
- **📱 Responsive Layout:** Touch-optimized UI with permanent clear buttons, adaptive font scaling, and collapsible drawer navigation.

---

## 🛠️ Tech Stack & Dependencies

- **Frontend Framework:** [React 19](https://react.dev/)
- **Build Tool:** [Vite](https://vitejs.dev/)
- **State Management:** [Redux Toolkit](https://redux-toolkit.js.org/) (`@reduxjs/toolkit` & `react-redux`)
- **Routing:** [React Router v7](https://reactrouter.com/) (`react-router`)
- **Form Handling:** [React Hook Form](https://react-hook-form.com/) (`react-hook-form`)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/)
- **Iconography:** [Lucide React](https://lucide.dev/) (`lucide-react`)
- **Fonts:** Google Fonts — **Outfit** (Primary Prose/Titles) & **Kodchasan** (Secondary Badges/Stats/Buttons)

---

## 📁 Project Architecture & File Directory

```text
src/
├── assets/                  # Static media assets & images
├── components/
│   ├── Navbar.jsx           # Minimal sticky navbar with football vector logo & drawer
│   └── Footer.jsx           # Sheryians COHORT3 dynamic footer component
├── data/
│   └── worldcup_players.json# Dataset containing player profiles, positions, and flags
├── pages/
│   ├── Home.jsx             # Stadium-backed landing hero page & feature grid
│   ├── Login.jsx            # Manager sign-in page with Hook Form validation
│   ├── Register.jsx         # Manager sign-up page with password validation
│   ├── Draft.jsx            # Interactive 4-3-3 tactical pitch workspace
│   ├── Collection.jsx       # Saved squad collection grid & vault
│   ├── SquadViewer.jsx      # Read-only pitch inspector for saved squads
│   ├── About.jsx            # Origin story, stats bento grid, developer info
│   └── NotFound.jsx         # 404 Out-of-bounds offside error screen
├── Redux/
│   ├── Features/
│   │   ├── authSlice.js     # User registration, login, session state
│   │   └── draftSlice.js    # Active draft, player allocation, squad vault CRUD
│   └── store.js             # Redux store configuration & localStorage subscription
├── Routes/
│   ├── AppRoutes.jsx        # Route definitions & URL mapping
│   ├── ProtectedRoutes.jsx  # Auth guard restricting unauthorized users
│   └── PublicRoutes.jsx     # Route guard redirecting authenticated users to /draft
├── App.jsx                  # Main wrapper handling Layout & Footer conditional rules
├── main.jsx                 # Entry point with Provider & BrowserRouter wrappers
└── index.css                # Global Tailwind CSS imports & custom font declarations

```

---

## ⚙️ Detailed State Management & Redux Slices

State management is powered by Redux Toolkit with automatic `localStorage` synchronization configured inside `store.js`.

### 1. `authSlice.js`

Manages user sessions, registration records, and authentication states.

- **State Schema:**

```javascript
{
  users: [],
  currentUser: null
}

```

- **Reducers & Functions:**
- `registerUser(state, action)`: Pushes a new user object (`id`, `name`, `email`, `password`) into `users` and sets them as `currentUser`.
- `setCurrentUser(state, action)`: Updates `currentUser` state upon successful login verification.
- `logoutUser(state)`: Clears `currentUser` to `null` to end the active session.

---

### 2. `draftSlice.js`

Manages the active drafting session, position slot allocation, and saved team collections.

- **State Schema:**

```javascript
{
  playerPool: playersData,
  activeDraft: {},
  squadName: "My Dream XI"
  savedSquads: []
}

```

- **Reducers & Functions:**
- `setSlotPlayer(state, action)`: Receives `{ slotId, player }` and locks the selected candidate into the specific pitch position.
- `removeSlotPlayer(state, action)`: Removes a drafted player from `activeDraft` by passing the target `slotId`.
- `setSquadName(state, action)`: Updates `squadName` string as the user types in the input field.
- `saveSquad(state)`: Packages `squadName`, `activeDraft` map, formation (`4-3-3`), creation date, and unique ID into a squad object, pushes it into `savedSquads`, and resets the pitch.
- `deleteSquad(state, action)`: Removes a squad from `savedSquads` by filtering out the matching `squadId`.
- `resetDraft(state)`: Wipes `activeDraft` empty while preserving squad collections.
- `clearAllSquadData(state)`: Clears active draft selections and wipes all saved squad collections (triggered upon user logout).

---

## 🧩 Pages & Components Breakdown

### 1. `Draft.jsx` (Interactive Pitch Workspace)

- **Formation Map:** Hardcoded 11-slot configuration (`slot_lw`, `slot_st`, `slot_rw`, `slot_cm1`, `slot_cm2`, `slot_cam`, `slot_lb`, `slot_cb1`, `slot_cb2`, `slot_rb`, `slot_gk`).
- **Live Analytics:** Dynamic average rating calculation via `reduce` logic over active draft slots.
- **Modal Picker:** Position-based candidate filtering excludes players already assigned elsewhere on the pitch.
- **Responsive Cards:** Vertical Ultimate Team style cards featuring permanent `X` removal buttons for mobile touch devices.

### 2. `Collection.jsx` (Tactical Vault)

- **Squad Grid:** Responsive 1 to 3 column grid displaying saved squad cards.
- **Player Previews:** Renders the first 6 drafted player names and flags in a preview container.
- **Direct Navigation:** Quick action triggers to inspect full pitch views (`/squad/:squadId`) or delete saved squads.

### 3. `SquadViewer.jsx` (Pitch Inspector)

- Reads URL parameter `squadId` to locate the target lineup in Redux state.
- Renders a read-only pitch displaying all 11 players in their assigned positions alongside the squad's average OVR rating and creation date.

### 4. `About.jsx` (Project Story & Architecture)

- Features origin story overview, stats bento grid, Redux slice breakdown, protected routing explanations, and developer social links.

### 5. `Login.jsx` & `Register.jsx` (Authentication)

- Form state management powered by `react-hook-form`.
- Features floating glassmorphism card styling over background wallpapers with inline validation messages.

### 6. `Navbar.jsx` & `Footer.jsx` (Navigation & Layout)

- **Navbar:** Sticky header bar with glowing active dot indicators, user profile nameplate, drawer toggle for `< md` viewports, and logout modal.
- **Footer:** Displays Sheryians COHORT3 branding, dynamic copyright year, and large responsive typography. Automatically hidden on `/login`, `/register`, and `404` pages.

---

## 💻 Installation & Setup Guide

### Prerequisites

- **Node.js**: `v18.0.0` or higher
- **npm**: `v9.0.0` or higher

### Step-by-Step Setup

1. **Clone the Repository:**

```bash
git clone https://github.com/Jatinyadav29/Mini-Hackathon.git
cd Mini-Hackathon

```

2. **Install Dependencies:**

```bash
npm install

```

3. **Start Development Server:**

```bash
npm run dev

```

---

## 🎨 Design Guidelines & Responsive Breakpoints

| Breakpoint               | Width Range      | Layout Adaptation                                                                                    |
| ------------------------ | ---------------- | ---------------------------------------------------------------------------------------------------- |
| **Mobile (`< sm`)**      | `< 640px`        | 1-column cards, abbreviated 3-letter nation codes, permanent clear buttons, collapsible drawer menu. |
| **Tablet (`sm` / `md`)** | `640px - 1024px` | 2-column card grids, expanded pitch slot padding, full desktop navigation links.                     |
| **Desktop (`lg`+)**      | `> 1024px`       | 3-column squad collection grid, full horizontal pitch toolbar layout.                                |

---

## 👤 Author & Acknowledgments

- **Developer:** Jatin Yadav
- **Task Context:** Mini Hackathon — **COHORT3**
- **Inspiration:** EA FC Ultimate Draft inspired Squad Builder
- Live Link: https://mini-hackathon-peach.vercel.app/
- Documentation Link: https://app.notion.com/p/Learning-Redux-Toolkit-Through-Real-World-Problem-Solving-3a9e5ab793c2806ebf8efd29365279c7?source=copy_link
