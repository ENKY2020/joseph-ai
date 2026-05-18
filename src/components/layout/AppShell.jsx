import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import BottomNav from "./BottomNav";

function AppShell({ children }) {
  return (
    <main className="app-shell">
      <Sidebar />

      <section className="main-content">
        <Topbar />
        {children}
      </section>

      <BottomNav />
    </main>
  );
}

export default AppShell;