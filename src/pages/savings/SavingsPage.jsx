import { Copy, MessageCircle, PiggyBank, ShieldCheck, Wallet } from "lucide-react";
import PageHeader from "../../components/ui/PageHeader";
import { useAuth } from "../../context/AuthContext";
import "./SavingsPage.css";

const MINIMUM_SAVINGS = 1700;
const LOAN_MULTIPLIER = 3;
const CURRENT_SAVINGS = 0;
const HUTSUMMIT_PAYBILL = "654321";
const CONFIRMATION_PHONE = "254711967267";

function SavingsPage() {
  const { user } = useAuth();

  const eligibleLoan = CURRENT_SAVINGS * LOAN_MULTIPLIER;
  const hasMinimumSavings = CURRENT_SAVINGS >= MINIMUM_SAVINGS;
  const progress = Math.min(Math.round((CURRENT_SAVINGS / MINIMUM_SAVINGS) * 100), 100);

  const whatsappMessage = encodeURIComponent(
    `Hello Joseph AI, I have made a savings payment.\n\nName: ${user?.fullName || ""}\nEmail: ${user?.email || ""}\nPaybill: ${HUTSUMMIT_PAYBILL}\n\nPlease verify my savings contribution.`
  );

  const whatsappUrl = `https://wa.me/${CONFIRMATION_PHONE}?text=${whatsappMessage}`;

  function copyPaybill() {
    navigator.clipboard.writeText(HUTSUMMIT_PAYBILL);
    alert("Hutsummit Sacco Paybill copied.");
  }

  return (
    <div className="savings-page">
      <PageHeader
        eyebrow="Savings Milestone"
        title="My Savings"
        description="Track your savings progress toward the minimum KES 1,700 requirement and future 3X loan eligibility."
        actionLabel="Daraja Coming Soon"
      />

      <section className="savings-summary-grid">
        <SavingsCard icon={<PiggyBank />} label="Current Savings" value={`KES ${CURRENT_SAVINGS}`} />
        <SavingsCard icon={<ShieldCheck />} label="Minimum Required" value={`KES ${MINIMUM_SAVINGS}`} />
        <SavingsCard icon={<Wallet />} label="Eligible Loan" value={`KES ${eligibleLoan}`} />
      </section>

      <section className="savings-progress-panel">
        <div>
          <span className="eyebrow">Savings Progress</span>
          <h3>{progress}% toward minimum savings</h3>
          <p>
            Save at least KES {MINIMUM_SAVINGS} to begin qualifying for loan access.
            Loan eligibility is calculated as 3X your verified savings.
          </p>
        </div>

        <div className={`savings-status ${hasMinimumSavings ? "unlocked" : "locked"}`}>
          {hasMinimumSavings ? "Minimum Reached" : "Locked"}
        </div>

        <div className="savings-progress-track">
          <div style={{ width: `${progress}%` }} />
        </div>
      </section>

      <section className="savings-action-grid">
        <article className="savings-panel">
          <h3>Manual Savings Payment</h3>
          <p>
            Daraja API will be added later. For now, members save manually through
            Hutsummit Sacco Paybill and send confirmation via WhatsApp.
          </p>

          <div className="savings-paybill-card">
            <span>HUSTSUMMIT SACCO PAYBILL</span>
            <strong>{HUTSUMMIT_PAYBILL}</strong>
            <p>Savings & loan repayments</p>
          </div>

          <div className="savings-actions">
            <button type="button" onClick={copyPaybill}>
              <Copy size={18} />
              Copy Paybill
            </button>

            <a href={whatsappUrl} target="_blank" rel="noreferrer">
              <MessageCircle size={18} />
              Send Confirmation
            </a>
          </div>
        </article>

        <article className="savings-panel">
          <h3>Savings Records</h3>
          <p>
            Verified savings records will appear here after admin confirmation.
          </p>

          <div className="empty-savings-record">
            <PiggyBank size={34} />
            <strong>No verified savings yet</strong>
            <span>Manual verification mode active</span>
          </div>
        </article>
      </section>
    </div>
  );
}

function SavingsCard({ icon, label, value }) {
  return (
    <article className="savings-card">
      <div>{icon}</div>
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

export default SavingsPage;