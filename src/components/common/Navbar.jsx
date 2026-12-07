import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

function getPageSectionTitle(pathname) {
  if (pathname.startsWith("/wardrobe")) return "Wardrobe";
  if (pathname.startsWith("/outfits")) return "Outfits";
  if (pathname.startsWith("/generator")) return "Generate Outfit";
  if (pathname.startsWith("/account")) return "Account";
  return "Wardrobe";
}

function getInitials(user) {
  const name = user?.displayName?.trim();
  if (name) {
    const parts = name.split(/\s+/);
    return parts.length > 1
      ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
      : name.slice(0, 1).toUpperCase();
  }
  return (user?.email?.[0] || "U").toUpperCase();
}

function ShirtIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23Z" />
    </svg>
  );
}

function OutfitsIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z" />
      <path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65" />
      <path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65" />
    </svg>
  );
}

function ShuffleIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22" />
      <path d="m18 2 4 4-4 4" />
      <path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2" />
      <path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8" />
      <path d="m18 14 4 4-4 4" />
    </svg>
  );
}

function AccountIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M20 21a8 8 0 0 0-16 0" />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

export default function Navbar({ children }) {
  const { currentUser, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (!currentUser) {
    return <main className="app-main app-main--auth">{children}</main>;
  }

  const displayName = currentUser.displayName?.trim() || "User";
  const initials = getInitials(currentUser);
  const sectionTitle = getPageSectionTitle(location.pathname);

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Failed to sign out:", error);
    }
  };

  return (
    <div className="workspace">
      {/* Desktop Sidebar */}
      <aside className="sidebar" aria-label="Primary navigation">
        <Link to="/wardrobe" className="sidebar__brand">
          <ShirtIcon />
          <span>Wardrobe</span>
        </Link>

        <nav className="sidebar__nav">
          <NavLink
            to="/wardrobe"
            className={({ isActive }) =>
              `sidebar__link ${isActive ? "sidebar__link--active" : ""}`
            }
          >
            <ShirtIcon />
            <span>Wardrobe</span>
          </NavLink>

          <NavLink
            to="/outfits"
            className={({ isActive }) =>
              `sidebar__link ${isActive ? "sidebar__link--active" : ""}`
            }
          >
            <OutfitsIcon />
            <span>Outfits</span>
          </NavLink>

          <NavLink
            to="/generator"
            className={({ isActive }) =>
              `sidebar__link ${isActive ? "sidebar__link--active" : ""}`
            }
          >
            <ShuffleIcon />
            <span>Generate Outfit</span>
          </NavLink>

          <NavLink
            to="/account"
            className={({ isActive }) =>
              `sidebar__link ${isActive ? "sidebar__link--active" : ""}`
            }
          >
            <AccountIcon />
            <span>Account/Profile</span>
          </NavLink>
        </nav>

        <div className="sidebar__footer">
          <span className="sidebar__section-label">
            YOUR PERSONAL INVENTORY
          </span>
          <Link to="/account" className="sidebar__user">
            <span className="avatar">{initials}</span>
            <div className="sidebar__user-info">
              <span className="sidebar__user-name">{displayName}</span>
              <span className="sidebar__user-meta">Personal wardrobe</span>
            </div>
          </Link>

          <button
            type="button"
            className="sidebar__logout"
            onClick={handleLogout}
          >
            <LogoutIcon />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="workspace__body">
        <header className="topbar">
          <div className="topbar__left">
            <Link to="/wardrobe" className="topbar__mobile-brand">
              Wardrobe
            </Link>
            <span className="topbar__breadcrumb">{sectionTitle}</span>
          </div>

          <Link
            to="/account"
            className="avatar"
            title="Account & Profile"
            aria-label="Account & Profile"
          >
            {initials}
          </Link>
        </header>

        <main className="app-main">{children}</main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="mobile-nav" aria-label="Mobile navigation">
        <NavLink
          to="/wardrobe"
          className={({ isActive }) =>
            `mobile-nav__link ${isActive ? "mobile-nav__link--active" : ""}`
          }
        >
          <ShirtIcon />
          <span>Wardrobe</span>
        </NavLink>
        <NavLink
          to="/outfits"
          className={({ isActive }) =>
            `mobile-nav__link ${isActive ? "mobile-nav__link--active" : ""}`
          }
        >
          <OutfitsIcon />
          <span>Outfits</span>
        </NavLink>
        <NavLink
          to="/generator"
          className={({ isActive }) =>
            `mobile-nav__link ${isActive ? "mobile-nav__link--active" : ""}`
          }
        >
          <ShuffleIcon />
          <span>Generate</span>
        </NavLink>
        <NavLink
          to="/account"
          className={({ isActive }) =>
            `mobile-nav__link ${isActive ? "mobile-nav__link--active" : ""}`
          }
        >
          <AccountIcon />
          <span>Account</span>
        </NavLink>
      </nav>
    </div>
  );
}
