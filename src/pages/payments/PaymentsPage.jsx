import { Copy, MessageCircle, ReceiptText, ShieldCheck, Smartphone } from "lucide-react";
import PageHeader from "../../components/ui/PageHeader";
import { useAuth } from "../../context/AuthContext";
import "./PaymentsPage.css";

const JOSEPH_AI_PAYBILL = "987654";
const HUSTSUMMIT_PAYBILL = "654321";
const CONFIRMATION_PHONE = "254711967267";

function PaymentsPage() {
  const { user } = useAuth();

  function copyText(value, label) {
    navigator.clipboard.writeText(value);
    alert(`${label} copied.`);
  }

  function buildWhatsAppUrl(paymentType) {
    const message = encodeURIComponent(
      `Hello Joseph AI, I have made a payment.\n\nName: ${user?.fullName || ""}\nEmail: ${user?.email || ""}\nPayment Type: ${paymentType}\n\nPlease verify my payment.`
    );

    return `https://wa.me/${CONFIRMATION_PHONE}?text=${message}`;
  }

  return (
    <div className="payments-page">
      <PageHeader
        eyebrow="Manual Verification Mode"
        title="Payments"
        description="Use Joseph AI Paybill for registration and Hustsummit SACCO Paybill for savings or loan repayments. Daraja API will be integrated later."
        actionLabel="Daraja Ready Later"
      />

      <section className="payments-grid">
        <PaymentCard
          badge="Joseph AI"
          title="Registration Payment"
          paybill={JOSEPH_AI_PAYBILL}
          description="Use this Paybill for registration, onboarding, and training-related payments."
          tone="joseph"
          onCopy={() => copyText(JOSEPH_AI_PAYBILL, "Joseph AI Paybill")}
          whatsappUrl={buildWhatsAppUrl("Joseph AI Registration / Training")}
        />

        <PaymentCard
          badge="Hustsummit SACCO"
          title="Savings & Loan Repayment"
          paybill={HUSTSUMMIT_PAYBILL}
          description="Use this Paybill for savings contributions and loan repayments through Hustsummit SACCO."
          tone="sacco"
          onCopy={() => copyText(HUSTSUMMIT_PAYBILL, "Hustsummit SACCO Paybill")}
          whatsappUrl={buildWhatsAppUrl("Hustsummit SACCO Savings / Loan Repayment")}
        />
      </section>

      <section className="payment-flow-panel">
        <div>
          <span className="eyebrow">How Manual Verification Works</span>
          <h3>Pay manually, then notify admin</h3>
          <p>
            Since Daraja API is not connected yet, the app gives members clear
            payment instructions and WhatsApp confirmation. Admin will later
            verify payments manually from the admin dashboard.
          </p>
        </div>

        <div className="payment-steps">
          <Step icon={<Smartphone />} title="1. Pay via M-Pesa" text="Use the correct Paybill number on your phone." />
          <Step icon={<MessageCircle />} title="2. Send WhatsApp Confirmation" text="Notify Joseph AI admin after payment." />
          <Step icon={<ShieldCheck />} title="3. Admin Verifies" text="Admin checks records and marks payment verified." />
          <Step icon={<ReceiptText />} title="4. Dashboard Updates" text="Your registration, savings, or repayment status updates later." />
        </div>
      </section>

      <section className="payment-status-panel">
        <div>
          <h3>Current Verification Status</h3>
          <p>Payment verification records will appear here after admin review.</p>
        </div>

        <div className="payment-status-card pending">
          <strong>Manual Verification Active</strong>
          <span>No verified payment records yet</span>
        </div>
      </section>
    </div>
  );
}

function PaymentCard({ badge, title, paybill, description, tone, onCopy, whatsappUrl }) {
  return (
    <article className={`payment-card ${tone}`}>
      <span>{badge}</span>
      <h3>{title}</h3>
      <p>{description}</p>

      <div className="payment-paybill-box">
        <small>PAYBILL NUMBER</small>
        <strong>{paybill}</strong>
      </div>

      <div className="payment-actions">
        <button type="button" onClick={onCopy}>
          <Copy size={18} />
          Copy Paybill
        </button>

        <a href={whatsappUrl} target="_blank" rel="noreferrer">
          <MessageCircle size={18} />
          Confirm on WhatsApp
        </a>
      </div>
    </article>
  );
}

function Step({ icon, title, text }) {
  return (
    <div className="payment-step">
      <div>{icon}</div>
      <strong>{title}</strong>
      <span>{text}</span>
    </div>
  );
}

export default PaymentsPage;