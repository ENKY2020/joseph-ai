import { Bell, Menu } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

function getInitials(nameOrEmail) {
  if (!nameOrEmail) return "JA";

  const cleanValue = nameOrEmail.trim();

  if (cleanValue.includes("@")) {
    return cleanValue.slice(0, 2).toUpperCase();
  }

  return cleanValue
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function Topbar() {
  const { user } = useAuth();

  const displayName =
    user?.fullName || user?.email?.split("@")[0] || "Joseph AI Member";

  const initials = getInitials(displayName);

  return (
    <header className="topbar">
      <button className="menu-btn" type="button" aria-label="Open menu">
        <Menu size={22} />
      </button>

      <div>
        <h2>Hello, {displayName} 👋</h2>
        <p>Welcome back. Continue your Joseph AI journey.</p>
      </div>

      <div className="topbar-actions">
        <Bell size={22} />

        {user?.avatarUrl ? (
          <img className="avatar-img" src={user.avatarUrl} alt={displayName} />
        ) : (
          <div className="avatar">{initials}</div>
        )}
      </div>
    </header>
  );
}

export default Topbar;