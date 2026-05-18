import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  GraduationCap,
  PiggyBank,
  RefreshCw,
  Save,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import PageHeader from "../../components/ui/PageHeader";
import { supabase } from "../../lib/supabaseClient";
import "./AdminDashboard.css";

const defaultLessons = [
  "Technology Entrepreneurship & Startup Thinking",
  "Digital Skills, AI & Business Productivity",
  "Business Formalization, Company Registration & MSEA",
  "KNCCI, Branding & Business Visibility",
  "Personal Finance, Savings & Wealth Building",
  "SACCO Principles, Hustler Summit Fund & Investment",
  "Sales, Customer Service & Startup Growth",
  "Investment Readiness, Pitching & Graduation",
];

const tabs = [
  { id: "overview", label: "Overview", icon: ClipboardCheck },
  { id: "members", label: "Members", icon: Users },
  { id: "payments", label: "Payments", icon: CreditCard },
  { id: "groups", label: "Groups", icon: Users },
  { id: "training", label: "Training", icon: GraduationCap },
  { id: "loans", label: "Loan Readiness", icon: Wallet },
];

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [profiles, setProfiles] = useState([]);
  const [groups, setGroups] = useState([]);
  const [memberships, setMemberships] = useState([]);
  const [payments, setPayments] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [lessonForm, setLessonForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [workingId, setWorkingId] = useState("");

  useEffect(() => {
    loadAdminData();
  }, []);

  async function loadAdminData() {
    try {
      setLoading(true);

      const [profilesResult, groupsResult, membershipsResult, paymentsResult, lessonsResult] =
        await Promise.all([
          supabase.from("profiles").select("*").order("created_at", { ascending: false }),
          supabase.from("joseph_groups").select("*").order("created_at", { ascending: false }),
          supabase
            .from("group_memberships")
            .select("*, profiles(*), joseph_groups(*)")
            .order("joined_at", { ascending: false }),
          supabase
            .from("payment_confirmations")
            .select(`
              *,
              payer:profiles!payment_confirmations_user_id_fkey(*),
              verifier:profiles!payment_confirmations_verified_by_fkey(*),
              joseph_groups(*)
            `)
            .order("created_at", { ascending: false }),
          supabase
            .from("training_lessons")
            .select("*")
            .order("lesson_number", { ascending: true }),
        ]);

      if (profilesResult.error) throw profilesResult.error;
      if (groupsResult.error) throw groupsResult.error;
      if (membershipsResult.error) throw membershipsResult.error;
      if (paymentsResult.error) throw paymentsResult.error;

      setProfiles(profilesResult.data || []);
      setGroups(groupsResult.data || []);
      setMemberships(membershipsResult.data || []);
      setPayments(paymentsResult.data || []);

      if (lessonsResult.error) {
        setLessons(makeDefaultLessons());
      } else {
        setLessons(lessonsResult.data?.length ? lessonsResult.data : makeDefaultLessons());
      }
    } catch (error) {
      console.error("Admin data load failed:", error);
      alert(error.message || "Failed to load admin dashboard.");
    } finally {
      setLoading(false);
    }
  }

  function makeDefaultLessons() {
    return defaultLessons.map((title, index) => ({
      id: `local-${index + 1}`,
      lesson_number: index + 1,
      week: `Week ${Math.ceil((index + 1) / 2)}`,
      day: `Day ${index + 1}`,
      title,
      duration: "2 hours",
      objectives: [],
      activity: "",
      notes: "",
      youtube_url: "",
      pdf_url: "",
      status: index === 0 ? "active" : "locked",
    }));
  }

  async function verifyMembership(membershipId) {
    try {
      setWorkingId(membershipId);

      const { error } = await supabase
        .from("group_memberships")
        .update({
          admin_verification_status: "verified",
          registration_payment_status: "verified",
        })
        .eq("id", membershipId);

      if (error) throw error;
      await loadAdminData();
    } catch (error) {
      alert(error.message || "Could not verify member.");
    } finally {
      setWorkingId("");
    }
  }

  async function verifyPayment(paymentId) {
    try {
      setWorkingId(paymentId);

      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;

      const { error } = await supabase
        .from("payment_confirmations")
        .update({
          status: "verified",
          verified_at: new Date().toISOString(),
          verified_by: authData.user.id,
        })
        .eq("id", paymentId);

      if (error) throw error;
      await loadAdminData();
    } catch (error) {
      alert(error.message || "Could not verify payment.");
    } finally {
      setWorkingId("");
    }
  }

  function openLessonEditor(lesson) {
    setSelectedLesson(lesson);
    setLessonForm({
      lesson_number: lesson.lesson_number,
      week: lesson.week || "",
      day: lesson.day || "",
      title: lesson.title || "",
      duration: lesson.duration || "2 hours",
      objectives: Array.isArray(lesson.objectives)
        ? lesson.objectives.join("\n")
        : "",
      activity: lesson.activity || "",
      notes: lesson.notes || "",
      youtube_url: lesson.youtube_url || "",
      pdf_url: lesson.pdf_url || "",
      status: lesson.status || "active",
    });
    setActiveTab("training");
  }

  async function saveLesson(event) {
    event.preventDefault();

    try {
      setWorkingId("lesson");

      const payload = {
        lesson_number: Number(lessonForm.lesson_number),
        week: lessonForm.week,
        day: lessonForm.day,
        title: lessonForm.title,
        duration: lessonForm.duration,
        objectives: lessonForm.objectives
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean),
        activity: lessonForm.activity,
        notes: lessonForm.notes,
        youtube_url: lessonForm.youtube_url,
        pdf_url: lessonForm.pdf_url,
        status: lessonForm.status,
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase
        .from("training_lessons")
        .upsert(payload, { onConflict: "lesson_number" });

      if (error) throw error;

      setSelectedLesson(null);
      setLessonForm(null);
      await loadAdminData();
    } catch (error) {
      alert(error.message || "Could not save lesson.");
    } finally {
      setWorkingId("");
    }
  }

  const stats = useMemo(() => {
    const pendingRegistrations = memberships.filter(
      (item) => item.admin_verification_status !== "verified"
    ).length;

    const pendingPayments = payments.filter((item) => item.status !== "verified").length;

    return [
      { label: "Total Members", value: profiles.length, icon: Users },
      { label: "Pending Registrations", value: pendingRegistrations, icon: ClipboardCheck },
      { label: "Groups Created", value: groups.length, icon: Users },
      { label: "Training Lessons", value: lessons.length || 8, icon: BookOpen },
      { label: "Payments Pending", value: pendingPayments, icon: PiggyBank },
      { label: "Loan Readiness", value: 0, icon: Wallet },
    ];
  }, [profiles, groups, memberships, payments, lessons]);

  return (
    <div className="admin-page">
      <PageHeader
        eyebrow="Admin Workspace"
        title="Joseph AI Control Room"
        description="Manage members, groups, manual verification, payments, lessons, savings, and future loan readiness."
        actionLabel={loading ? "Loading..." : "Supabase Live"}
      />

      <section className="admin-command-bar">
        <div>
          <strong>Manual Verification Mode</strong>
          <span>Payments and registrations are verified by admin until APIs are connected.</span>
        </div>

        <button type="button" onClick={loadAdminData}>
          <RefreshCw size={18} />
          Refresh Data
        </button>
      </section>

      <nav className="admin-tabs">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            className={activeTab === id ? "active" : ""}
            onClick={() => setActiveTab(id)}
          >
            <Icon size={18} />
            {label}
          </button>
        ))}
      </nav>

      {activeTab === "overview" && (
        <>
          <StatsGrid stats={stats} />

          <section className="admin-grid">
            <MemberVerification
              memberships={memberships.slice(0, 4)}
              workingId={workingId}
              onVerify={verifyMembership}
            />

            <PaymentVerification
              payments={payments.slice(0, 4)}
              workingId={workingId}
              onVerify={verifyPayment}
            />
          </section>
        </>
      )}

      {activeTab === "members" && (
        <MemberVerification
          memberships={memberships}
          workingId={workingId}
          onVerify={verifyMembership}
          full
        />
      )}

      {activeTab === "payments" && (
        <PaymentVerification
          payments={payments}
          workingId={workingId}
          onVerify={verifyPayment}
          full
        />
      )}

      {activeTab === "groups" && <GroupsManagement groups={groups} />}

      {activeTab === "training" && (
        <TrainingManager
          lessons={lessons}
          selectedLesson={selectedLesson}
          lessonForm={lessonForm}
          setLessonForm={setLessonForm}
          onEdit={openLessonEditor}
          onSave={saveLesson}
          onCancel={() => {
            setSelectedLesson(null);
            setLessonForm(null);
          }}
          workingId={workingId}
        />
      )}

      {activeTab === "loans" && (
        <section className="admin-panel">
          <div className="admin-panel-header">
            <h3>Loan Readiness</h3>
            <span>Coming alive next</span>
          </div>

          <div className="admin-empty-state">
            <Wallet size={36} />
            <strong>Loan readiness engine next</strong>
            <p>
              This will combine verified registration, completed lessons,
              minimum savings, group membership, and repayment history.
            </p>
          </div>
        </section>
      )}

      <section className="admin-footer-panel">
        <CheckCircle2 size={28} />
        <div>
          <strong>Admin Workspace Active</strong>
          <p>
            Verification is working. Next milestone: Training page reads edited lessons
            from Supabase.
          </p>
        </div>
      </section>
    </div>
  );
}

function StatsGrid({ stats }) {
  return (
    <section className="admin-stats-grid">
      {stats.map(({ label, value, icon: Icon }) => (
        <article className="admin-stat-card" key={label}>
          <div>
            <Icon size={22} />
          </div>
          <span>{label}</span>
          <strong>{value}</strong>
        </article>
      ))}
    </section>
  );
}

function MemberVerification({ memberships, workingId, onVerify }) {
  return (
    <article className="admin-panel">
      <div className="admin-panel-header">
        <h3>Member Verification</h3>
        <span>{memberships.length} records</span>
      </div>

      <div className="admin-table">
        {memberships.length === 0 ? (
          <AdminEmpty text="No group memberships yet." />
        ) : (
          memberships.map((item) => (
            <div className="admin-row" key={item.id}>
              <div>
                <strong>{item.profiles?.full_name || item.profiles?.email}</strong>
                <span>{item.profiles?.email}</span>
              </div>

              <div>
                <strong>{item.joseph_groups?.name || "No group"}</strong>
                <span>{item.position || item.role || "member"}</span>
              </div>

              <StatusPill status={item.admin_verification_status} />

              <button
                type="button"
                disabled={item.admin_verification_status === "verified" || workingId === item.id}
                onClick={() => onVerify(item.id)}
              >
                {item.admin_verification_status === "verified"
                  ? "Verified"
                  : workingId === item.id
                  ? "Verifying..."
                  : "Verify"}
              </button>
            </div>
          ))
        )}
      </div>
    </article>
  );
}

function PaymentVerification({ payments, workingId, onVerify }) {
  return (
    <article className="admin-panel">
      <div className="admin-panel-header">
        <h3>Payment Confirmations</h3>
        <span>{payments.length} records</span>
      </div>

      <div className="admin-table">
        {payments.length === 0 ? (
          <AdminEmpty text="No payment confirmations yet." />
        ) : (
          payments.map((payment) => (
            <div className="admin-row" key={payment.id}>
              <div>
                <strong>{payment.payer?.full_name || payment.payer?.email}</strong>
                <span>{payment.payment_type} • KES {payment.amount}</span>
              </div>

              <div>
                <strong>{payment.joseph_groups?.name || "No group"}</strong>
                <span>{new Date(payment.created_at).toLocaleDateString()}</span>
              </div>

              <StatusPill status={payment.status} />

              <button
                type="button"
                disabled={payment.status === "verified" || workingId === payment.id}
                onClick={() => onVerify(payment.id)}
              >
                {payment.status === "verified"
                  ? "Verified"
                  : workingId === payment.id
                  ? "Verifying..."
                  : "Verify"}
              </button>
            </div>
          ))
        )}
      </div>
    </article>
  );
}

function GroupsManagement({ groups }) {
  return (
    <section className="admin-panel">
      <div className="admin-panel-header">
        <h3>Groups Management</h3>
        <span>{groups.length} groups</span>
      </div>

      <div className="admin-list">
        {groups.length === 0 ? (
          <AdminEmpty text="No groups created yet." />
        ) : (
          groups.map((group) => (
            <div className="admin-list-item" key={group.id}>
              <Users size={20} />
              <div>
                <strong>{group.name}</strong>
                <span>{group.leader_email || "No leader email"} • {group.location}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

function TrainingManager({
  lessons,
  selectedLesson,
  lessonForm,
  setLessonForm,
  onEdit,
  onSave,
  onCancel,
  workingId,
}) {
  return (
    <section className="admin-training-layout">
      <article className="admin-panel">
        <div className="admin-panel-header">
          <h3>Training Lessons</h3>
          <span>{lessons.length} sessions</span>
        </div>

        <div className="admin-lessons-list">
          {lessons.map((lesson) => (
            <div className="admin-lesson-row" key={lesson.id}>
              <span>{lesson.lesson_number}</span>
              <p>{lesson.title}</p>
              <small>{lesson.status}</small>
              <button type="button" onClick={() => onEdit(lesson)}>
                Edit
              </button>
            </div>
          ))}
        </div>
      </article>

      <article className="admin-panel">
        <div className="admin-panel-header">
          <h3>{selectedLesson ? "Edit Lesson" : "Lesson Editor"}</h3>
          <span>{selectedLesson ? `Lesson ${selectedLesson.lesson_number}` : "Select lesson"}</span>
        </div>

        {!lessonForm ? (
          <div className="admin-empty-state">
            <BookOpen size={36} />
            <strong>Select a lesson</strong>
            <p>Edit notes, YouTube links, PDF links, objectives, and lesson status.</p>
          </div>
        ) : (
          <form className="lesson-editor-form" onSubmit={onSave}>
            <Input label="Lesson Title" value={lessonForm.title} onChange={(value) => setLessonForm({ ...lessonForm, title: value })} />
            <Input label="Week" value={lessonForm.week} onChange={(value) => setLessonForm({ ...lessonForm, week: value })} />
            <Input label="Day" value={lessonForm.day} onChange={(value) => setLessonForm({ ...lessonForm, day: value })} />
            <Input label="Duration" value={lessonForm.duration} onChange={(value) => setLessonForm({ ...lessonForm, duration: value })} />
            <Textarea label="Objectives - one per line" value={lessonForm.objectives} onChange={(value) => setLessonForm({ ...lessonForm, objectives: value })} />
            <Textarea label="Student Activity" value={lessonForm.activity} onChange={(value) => setLessonForm({ ...lessonForm, activity: value })} />
            <Textarea label="Lesson Notes" value={lessonForm.notes} onChange={(value) => setLessonForm({ ...lessonForm, notes: value })} />
            <Input label="YouTube URL" value={lessonForm.youtube_url} onChange={(value) => setLessonForm({ ...lessonForm, youtube_url: value })} />
            <Input label="PDF URL" value={lessonForm.pdf_url} onChange={(value) => setLessonForm({ ...lessonForm, pdf_url: value })} />

            <label className="admin-input">
              <span>Status</span>
              <select
                value={lessonForm.status}
                onChange={(event) => setLessonForm({ ...lessonForm, status: event.target.value })}
              >
                <option value="active">Active</option>
                <option value="locked">Locked</option>
              </select>
            </label>

            <div className="lesson-editor-actions">
              <button type="submit" disabled={workingId === "lesson"}>
                <Save size={18} />
                {workingId === "lesson" ? "Saving..." : "Save Lesson"}
              </button>
              <button type="button" className="ghost" onClick={onCancel}>
                Cancel
              </button>
            </div>
          </form>
        )}
      </article>
    </section>
  );
}

function Input({ label, value, onChange }) {
  return (
    <label className="admin-input">
      <span>{label}</span>
      <input value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function Textarea({ label, value, onChange }) {
  return (
    <label className="admin-input">
      <span>{label}</span>
      <textarea value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function StatusPill({ status }) {
  const cleanStatus = status || "pending";

  return (
    <span className={`admin-status-pill ${cleanStatus}`}>
      {cleanStatus.replace("_", " ")}
    </span>
  );
}

function AdminEmpty({ text }) {
  return (
    <div className="admin-empty-state">
      <ShieldCheck size={34} />
      <strong>No records yet</strong>
      <p>{text}</p>
    </div>
  );
}

export default AdminDashboard;