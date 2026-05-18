import { NavLink } from "react-router-dom";
import { CreditCard, GraduationCap, Home, PiggyBank, Users } from "lucide-react";

const mobileNavItems = [
  { label: "Home", icon: Home, path: "/dashboard" },
  { label: "Savings", icon: PiggyBank, path: "/savings" },
  { label: "Training", icon: GraduationCap, path: "/training" },
  { label: "Group", icon: Users, path: "/groups" },
  { label: "Payments", icon: CreditCard, path: "/payments" },
];

function BottomNav() {
  return (
    <nav className="bottom-nav">
      {mobileNavItems.map(({ label, icon: Icon, path }) => (
        <NavLink
          key={label}
          to={path}
          className={({ isActive }) => (isActive ? "active" : "")}
        >
          <Icon size={20} />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

export default BottomNav;