import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  GraduationCap,
  Landmark,
  PiggyBank,
  ShieldAlert,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../lib/supabaseClient";
import "./DashboardHome.css";

const JOSEPH_PAYBILL = "987654";
const HUSTSUMMIT_PAYBILL = "654321";
const MINIMUM_SAVINGS = 1700;
const LOAN_MULTIPLIER = 3;

function DashboardHome() {
  const { user, isAdmin } = useAuth();

  const [membership, setMembership] = useState(null);
  const [payments, setPayments] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);

  const savingsTotal = 0;
  const trainingProgress = 0;
  const eligibleLoan = savingsTotal * LOAN_MULTIPLIER;

  useEffect(() => {
    loadDashboardData();
  }, [user?.id]);

  async function loadDashboardData() {
    if (!user?.id) return;

    try {
      setLoading(true);

      const [membershipResult, paymentsResult, lessonsResult] = await Promise.all([
        supabase
          .from("group_memberships")
          .select("*, joseph_groups(*)")
          .eq("user_id", user.id)
          .order("joined_at", { ascending: false })
          .limit(1)
          .maybeSingle(),

        supabase
          .from("payment_confirmations")
          .select("*, joseph_groups(*)")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false }),

        supabase
          .from("training_lessons")
          .select("*")
          .order("lesson_number", { ascending: true }),
      ]);

      if (membershipResult.error) throw membershipResult.error;
      if (paymentsResult.error) throw paymentsResult.error;

      setMembership(membershipResult.data || null);
      setPayments(paymentsResult.data || []);
      setLessons(lessonsResult.data || []);
    } catch (error) {
      console.error("Dashboard load failed:", error);
    } finally {
      setLoading(false);
    }
  }

  const registrationVerified =
    membership?.admin_verification_status === "verified";

  const latestPayment = payments[0];
  const paymentVerified = payments.some((item) => item.status === "verified");

  const setupSteps = useMemo(
    () => [
      {
        title: "Login with Google",
        done: Boolean(user?.id),
        status: "Completed",
      },
      {
        title: "Complete Member Profile",
        done: Boolean(user?.phone && user?.idNumber),
        status: user?.phone && user?.idNumber ? "Completed" : "Next",
      },
      {
        title: "Join or Create Group",
        done: Boolean(membership),
        status: membership ? "Completed" : "Pending",
      },
      {
        title: "Registration Payment Verified",
        done: registrationVerified || paymentVerified,
        status: registrationVerified || paymentVerified ? "Verified" : "Pending",
      },
      {
        title: "Complete 1 Month Training",
        done: trainingProgress === 100,
        status: trainingProgress === 100 ? "Completed" : "Pending",
      },
      {
        title: "Start Saving",
        done: savingsTotal >= MINIMUM_SAVINGS,
        status: savingsTotal >= MINIMUM_SAVINGS ? "Ready" : "Locked",
      },
    ],
    [user, membership, registrationVerified, paymentVerified, trainingProgress, savingsTotal]
  );

  const completedSteps = setupSteps.filter((step) => step.done).length;
  const setupProgress = Math.round((completedSteps / setupSteps.length) * 100);

  return (
    <div className="dashboard-home">
      <section className="dashboard-hero">
        <div>
          <span className="eyebrow">
            {isAdmin ? "Admin Access Active" : "Joseph AI Member Journey"}
          </span>

          <h1>Train. Save. Qualify.</h1>

          <p>
            Track your onboarding, group membership, registration verification,
            training progress, savings, and future loan readiness.
          </p>

          <div className="dashboard-hero-actions">
            <Link to="/training">Go to Training</Link>
            <Link className="outline" to="/groups">
              Join/Create Group
            </Link>
          </div>
        </div>

        <div className="dashboard-progress-card">
          <strong>{setupProgress}%</strong>
          <span>Member Setup Progress</span>
          <p>{user?.email}</p>

          <div className="dashboard-progress-track">
            <div style={{ width: `${setupProgress}%` }} />
          </div>
        </div>
      </section>

      <section className="dashboard-status-banner">
        <div>
          {registrationVerified ? <CheckCircle2 size={24} /> : <ShieldAlert size={24} />}
        </div>

        <div>
          <strong>
            {registrationVerified ? "Registration Verified" : "Registration Not Yet Verified"}
          </strong>
          <span>
            {membership
              ? `Group: ${membership.joseph_groups?.name} • Position: ${
                  membership.position || "Member"
                }`
              : "Join or create a group to continue onboarding."}
          </span>
        </div>

        <Link to="/groups">{membership ? "View Group" : "Start Group Setup"}</Link>
      </section>

      <section className="dashboard-stats-grid">
        <StatCard icon={<PiggyBank />} title="Total Savings" value={`KES ${savingsTotal}`} />
        <StatCard icon={<ShieldCheck />} title="Eligible Loan" value={`KES ${eligibleLoan}`} />
        <StatCard icon={<GraduationCap />} title="Training Progress" value={`${trainingProgress}%`} />
        <StatCard icon={<Users />} title="My Group" value={membership?.joseph_groups?.name || "No group yet"} />
      </section>

      <section className="dashboard-grid">
        <article className="dashboard-panel">
          <h3>Member Walk-Through</h3>

          {setupSteps.map((step, index) => (
            <div className="dashboard-step-row" key={step.title}>
              <span>{index + 1}</span>
              <p>{step.title}</p>
              <strong className={step.done ? "done" : "pending"}>{step.status}</strong>
            </div>
          ))}
        </article>

        <article className="dashboard-panel">
          <h3>Training School</h3>
          <p className="dashboard-muted">
            Current Intake: {lessons.length ? "Technology Entrepreneurship Course" : "Pending Intake"}
          </p>

          <div className="dashboard-training-card">
            <BookOpen size={28} />
            <div>
              <strong>{lessons.length || 8} Lessons Available</strong>
              <span>Admin-managed lessons now read from Supabase.</span>
            </div>
          </div>

          <Link className="dashboard-panel-link" to="/training">
            Continue Training
          </Link>
        </article>

        <article className="dashboard-panel">
          <h3>Payment Instructions</h3>
          <p className="dashboard-muted">
            Manual verification mode active until Daraja API is connected.
          </p>

          <div className="dashboard-paybill-list">
            <div className="dashboard-paybill-card joseph">
              <span>JOSEPH AI PAYBILL</span>
              <strong>{JOSEPH_PAYBILL}</strong>
              <p>Registration & training fees</p>
            </div>

            <div className="dashboard-paybill-card sacco">
              <span>HUSTSUMMIT SACCO PAYBILL</span>
              <strong>{HUSTSUMMIT_PAYBILL}</strong>
              <p>Savings & loan repayments</p>
            </div>
          </div>

          <div className="dashboard-payment-note">
            <Clock size={18} />
            <span>
              Latest payment:{" "}
              {latestPayment
                ? `${latestPayment.payment_type} • ${latestPayment.status}`
                : "No confirmation sent yet"}
            </span>
          </div>
        </article>

        <article className="dashboard-panel">
          <h3>Loan Readiness</h3>
          <p className="dashboard-muted">
            Loan access depends on verified registration, completed training,
            minimum savings, and group membership.
          </p>

          <div className="dashboard-loan-formula">
            <Landmark size={28} />
            <div>
              <strong>Loan = 3X Savings</strong>
              <span>
                Minimum savings: KES {MINIMUM_SAVINGS}. Current eligible loan:
                KES {eligibleLoan}.
              </span>
            </div>
          </div>

          <Link className="dashboard-panel-link" to="/loans">
            View Loan Access
          </Link>
        </article>
      </section>
    </div>
  );
}

function StatCard({ icon, title, value }) {
  return (
    <article className="dashboard-stat-card">
      <div>{icon}</div>
      <span>{title}</span>
      <strong>{value}</strong>
    </article>
  );
}

export default DashboardHome;