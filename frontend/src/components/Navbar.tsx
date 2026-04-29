import { useAuth } from "./AuthProvider";

export function Navbar() {
  const { userEmail, logout } = useAuth();

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
        <span>S3 Uploader</span>
      </div>
      <div className="navbar-user">
        <span className="navbar-email">{userEmail}</span>
        <button className="btn btn-ghost btn-sm" onClick={logout}>
          Sign Out
        </button>
      </div>
    </nav>
  );
}
