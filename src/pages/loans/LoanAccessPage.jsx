import {
  AlertCircle,
  CheckCircle2,
  GraduationCap,
  PiggyBank,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import PageHeader from "../../components/ui/PageHeader";
import "./LoanAccessPage.css";

const CURRENT_SAVINGS = 0;
const MINIMUM_SAVINGS = 1700;
const LOAN_MULTIPLIER = 3;

const eligibility = {
  profileComplete: true,
  groupJoined: false,
  registrationVerified: false,
  trainingComplete: false,
  minimumSavingsReached: CURRENT_SAVINGS >= MINIMUM_SAVINGS,
};

function LoanAccessPage() {
  const eligibleLoan = CURRENT_SAVINGS * LOAN_MULTIPLIER;

  const checks = [
    {
      label: "Google identity created",
      done: eligibility.profileComplete,
    },
    {
      label: "Joined a Joseph AI group",
      done: eligibility.groupJoined,
    },
    {
      label: "Registration payment verified",
      done: eligibility.registrationVerified,
    },
    {
      label: "Training completed",
      done: eligibility.trainingComplete,
    },
    {
      label: "Minimum savings reached",
      done: eligibility.minimumSavingsReached,
    },
  ];

  const canAccessLoan = checks.every((item) => item.done);

  return (
    <div className="loan-page">
      <PageHeader
        eyebrow="Loan Eligibility"
        title="Loan Access"
        description="Loan access unlocks after registration verification, group onboarding, training completion, and minimum savings."
        actionLabel="Applications Locked"
      />

      <section className="loan-hero-panel">
        <div>
          <span className="eyebrow">Loan Formula</span>
          <h2>3X Verified Savings</h2>
          <p>
            Joseph AI uses a SACCO-style loan multiplier. Once verified, members
            may qualify for up to three times their savings.
          </p>
        </div>

        <div className="loan-amount-card">
          <span>Current Eligible Loan</span>
          <strong>KES {eligibleLoan}</strong>
          <p>Based on KES {CURRENT_SAVINGS} verified savings</p>
        </div>
      </section>

      <section className="loan-stats-grid">
        <LoanStat icon={<PiggyBank />} label="Verified Savings" value={`KES ${CURRENT_SAVINGS}`} />
        <LoanStat icon={<Wallet />} label="Multiplier" value={`${LOAN_MULTIPLIER}X`} />
        <LoanStat icon={<ShieldCheck />} label="Minimum Savings" value={`KES ${MINIMUM_SAVINGS}`} />
      </section>

      <section className="loan-grid">
        <article className="loan-panel">
          <h3>Eligibility Checklist</h3>
          <p>
            Complete all milestones before submitting a loan request.
          </p>

          <div className="loan-checklist">
            {checks.map((item) => (
              <div className={`loan-check ${item.done ? "done" : "pending"}`} key={item.label}>
                {item.done ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </article>

        <article className="loan-panel">
          <h3>Loan Application Status</h3>
          <p>
            Applications are disabled until all onboarding and savings milestones
            are verified.
          </p>

          <div className={`loan-status-card ${canAccessLoan ? "unlocked" : "locked"}`}>
            <GraduationCap size={34} />
            <strong>{canAccessLoan ? "Loan Access Unlocked" : "Loan Access Locked"}</strong>
            <span>
              {canAccessLoan
                ? "You can now apply for a loan."
                : "Continue training, registration verification, and savings."}
            </span>
          </div>

          <button type="button" className="loan-apply-btn" disabled={!canAccessLoan}>
            Apply for Loan
          </button>
        </article>
      </section>
    </div>
  );
}

function LoanStat({ icon, label, value }) {
  return (
    <article className="loan-stat-card">
      <div>{icon}</div>
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

export default LoanAccessPage;