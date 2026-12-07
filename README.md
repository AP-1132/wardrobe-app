# Wardrobe

**Wardrobe** is a personal digital wardrobe web application built with React, Vite, React Router, Firebase, and Sass. It helps users organize every piece of clothing they own, keep track of garment measurements and fit information for online shopping, manually build and save outfits, and generate new outfit ideas from pieces already in their closet.

## Live Link to Website

## [Wardrobe](https://wardrobe-app-74fb0.web.app/)

## Why Wardrobe?

Managing a growing wardrobe across closets, drawers, and storage containers makes it easy to forget what you own, repeatedly wear the same few items, and struggle to remember exact sizing when shopping online. Wardrobe solves this by giving each user a single, visual place to:

- View their entire clothing inventory organized by category.
- Reference actual garment measurements (such as shirt length, pit-to-pit width, pants waist/inseam, or shoe size) and fit notes (`Perfect Fit`, `Too Big`, `Too Small`) without reaching for a measuring tape.
- Combine pieces into saved outfits and discover new combinations with a customizable random generator.

---

## Key Features

### Account & Profile

- **Side-by-Side Auth Screen:** Clean split-screen login and account creation flow (`Name`, `Email`, `Password`, `Confirm password`).
- **User-Isolated Data:** Each account has its own private wardrobe and saved outfits enforced by Firebase Authentication and Firestore/Storage security rules.
- **Account Management:** View and update display name and manage session logout from the Account page.

### Digital Wardrobe Management

- **Categorized Inventory:** Filterable across `All`, `Headwear`, `Tops`, `Jackets`, `Pants`, and `Shoes`.
- **Drag-and-Drop Photo Uploads:** Upload, preview, replace, or remove garment images stored in Firebase Cloud Storage.
- **Dynamic Measurement Fields:** Measurement inputs adapt automatically to the selected category:
  - **Tops / Jackets:** Garment Length (in), Pit-to-Pit Width (in)
  - **Pants:** Waist (in), Inseam (in)
  - **Shoes:** Shoe Size (US)
  - **Headwear:** Hat Size
- **Fit Tracking:** Tag each piece as `Perfect Fit`, `Too Big`, or `Too Small` with accessible text and color-coded badges.
- **Item Detail View:** Dedicated detail page showing the garment photo, fit status, all recorded measurements, and date added, plus edit and delete actions.

### Manual Outfit Creator & Saved Outfits

- **Visual Outfit Builder:** Browse items by category, select up to one piece per slot (`Headwear`, `Top`, `Jacket`, `Pants`, `Shoes`), preview the live 5-piece collage, name the outfit, and save it.
- **Saved Outfits Gallery:** View saved outfits as 5-piece collages with quick actions to view details, rename inline, edit pieces, or delete.
- **Outfit Detail View:** Inspect all pieces in an outfit, click through to individual garment pages, or remove individual pieces.

### Random Outfit Generator

- **Category Toggles:** Choose which categories to include in the generated outfit (e.g., top, pants, shoes, plus optional jacket or headwear).
- **Piece Locking:** Preselect and lock specific items you already know you want to wear; locked pieces stay fixed while unlocked categories randomize on regeneration.
- **Zero-Waste Generation:** Runs locally in the browser and only writes to Firestore when you choose to name and save a combination.

### Responsive Layout

- **Desktop:** 240px persistent left sidebar, top breadcrumb header, and a 4-column wardrobe grid.
- **Tablet & Mobile:** Collapses cleanly to a 2-column wardrobe grid, horizontally scrollable category filter chips, and a sticky mobile bottom navigation bar.

---

## Tech Stack

- **Frontend:** React, Vite (Single-Page Application)
- **Routing:** React Router (`react-router-dom`)
- **Backend / BaaS:** Firebase
  - **Firebase Authentication** (Email & Password)
  - **Cloud Firestore** (NoSQL database for user profiles, clothing metadata, and outfit references)
  - **Firebase Cloud Storage** (Clothing image uploads and cleanup)
  - **Firebase Hosting** (Static hosting with SPA URL rewrites)
- **Styling:** Sass / SCSS (modular `@use` architecture with variables, mixins, layouts, and component partials)

---

## How It Works

### Authentication & Protected Routing

`AuthContext` subscribes to `onAuthStateChanged` from Firebase Auth and exposes `{ currentUser, loading, signup, login, logout, updateName }` via `useAuth()`. Public routes (`/login`, `/register`) redirect authenticated users to `/wardrobe`, while all private routes are wrapped in `<ProtectedRoute />`, which redirects unauthenticated visitors back to `/login`.

### Firestore Data Model

Data is scoped under each user's UID so users can only read and modify their own documents:

```text
users/{userId}
 ├── name: string
 ├── email: string
 ├── createdAt: timestamp
 │
 ├── wardrobe/{itemId}
 │    ├── name: string
 │    ├── category: "headwear" | "tops" | "jackets" | "pants" | "shoes"
 │    ├── fit: "perfect" | "too-big" | "too-small"
 │    ├── measurements: { ... }   // Nested object tailored to category
 │    ├── imageUrl: string
 │    ├── imagePath: string
 │    └── createdAt / updatedAt: timestamp
 │
 └── outfits/{outfitId}
      ├── name: string
      ├── headwearId: string
      ├── topId: string
      ├── jacketId: string
      ├── pantsId: string
      ├── shoeId: string
      └── createdAt / updatedAt: timestamp
```
