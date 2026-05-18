import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import {
  CreditCard,
  Download,
  ExternalLink,
  GraduationCap,
  Home,
  LayoutDashboard,
  LogOut,
  Music2,
  PiggyBank,
  PlayCircle,
  ShieldCheck,
  Users,
  Wallet,
  Globe2,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const mainNavItems = [
  { label: "Dashboard", icon: Home, path: "/dashboard" },
  { label: "My Group", icon: Users, path: "/groups" },
  { label: "Training School", icon: GraduationCap, path: "/training" },
  { label: "My Savings", icon: PiggyBank, path: "/savings" },
  { label: "Loan Access", icon: Wallet, path: "/loans" },
  { label: "Payments", icon: CreditCard, path: "/payments" },
];

const socialLinks = [
  {
    label: "YouTube",
    icon: PlayCircle,
    url: "https://youtube.com/shorts/oNBwtbPQsIk?si=EQKdL9sMon8aWh_3",
  },
  {
    label: "Facebook",
    icon: Globe2,
    url: "https://www.facebook.com/share/p/14cCdN3HmFq/",
  },
  {
    label: "TikTok",
    icon: Music2,
    url: "https://vt.tiktok.com/ZSx2FadxK/",
  },
];

function Sidebar() {
  const { logout, isAdmin } = useAuth();
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone;

    if (standalone) setIsInstalled(true);

    function handleBeforeInstallPrompt(event) {
      event.preventDefault();
      setInstallPrompt(event);
    }

    function handleInstalled() {
      setIsInstalled(true);
      setInstallPrompt(null);
    }

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  async function handleInstallApp() {
    if (!installPrompt) {
      alert("Install will appear after the browser confirms PWA readiness.");
      return;
    }

    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  }

  async function handleLogout() {
    await logout();
  }

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">J</div>
        <div>
          <h1>JOSEPH AI</h1>
          <p>Banking The Unbanked MSMEs</p>
        </div>
      </div>

      <nav className="sidebar-nav">
        {mainNavItems.map(({ label, icon: Icon, path }) => (
          <NavLink
            key={label}
            to={path}
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            <Icon size={19} />
            {label}
          </NavLink>
        ))}

        {isAdmin && (
          <NavLink
            to="/admin"
            className={({ isActive }) =>
              isActive ? "active admin-nav-link" : "admin-nav-link"
            }
          >
            <LayoutDashboard size={19} />
            Admin Panel
          </NavLink>
        )}
      </nav>

      {isAdmin && (
        <div className="admin-mode-card">
          <ShieldCheck size={18} />
          <div>
            <strong>Admin Mode</strong>
            <span>Manual verification enabled</span>
          </div>
        </div>
      )}

      <div className="partner-card">
        <p>Financial Partner</p>
        <h2>HUSTSUMMIT SACCO</h2>
        <span>Secure savings. Affordable loans.</span>
      </div>

      <div className="sidebar-pwa-card">
        <strong>{isInstalled ? "App Installed" : "Install Joseph AI"}</strong>
        <span>
          {isInstalled
            ? "Ready on this device."
            : "Add the app to your phone or desktop."}
        </span>

        {!isInstalled && (
          <button type="button" onClick={handleInstallApp}>
            <Download size={17} />
            Install App
          </button>
        )}
      </div>

      <div className="sidebar-social-card">
        <strong>Follow Joseph AI</strong>

        <div className="sidebar-social-links">
          {socialLinks.map(({ label, icon: Icon, url }) => (
            <a key={label} href={url} target="_blank" rel="noreferrer">
              <Icon size={16} />
              {label}
              <ExternalLink size={13} />
            </a>
          ))}
        </div>
      </div>

      <button type="button" className="logout-btn" onClick={handleLogout}>
        <LogOut size={18} />
        Logout
      </button>
    </aside>
  );
}

export default Sidebar;