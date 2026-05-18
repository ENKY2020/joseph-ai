import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Copy,
  ExternalLink,
  MessageCircle,
  Plus,
  RefreshCw,
  ShieldCheck,
  Users,
} from "lucide-react";
import PageHeader from "../../components/ui/PageHeader";
import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../lib/supabaseClient";
import "./GroupsPage.css";

const JOSEPH_PAYBILL = "987654";
const CONFIRMATION_PHONE = "254711967267";

const POSITIONS = [
  "Chairman",
  "Vice Chairman",
  "Secretary",
  "Vice Secretary",
  "Treasurer",
  "Member",
];

function GroupsPage() {
  const { user, updateProfile } = useAuth();

  const [groups, setGroups] = useState([]);
  const [membership, setMembership] = useState(null);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [showJoinForm, setShowJoinForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [memberForm, setMemberForm] = useState({
    fullName: user?.fullName || "",
    idNumber: user?.idNumber || "",
    phone: user?.phone || "",
    country: user?.country || "Kenya",
    county: user?.county || "",
    constituency: user?.constituency || "",
    ward: user?.ward || "",
    position: "Member",
  });

  const [groupForm, setGroupForm] = useState({
    groupName: "",
    whatsappLink: "",
    location: "",
    position: "Chairman",
  });

  useEffect(() => {
    loadGroupData();
  }, [user?.id]);

  async function loadGroupData() {
    if (!user?.id) return;

    try {
      setLoading(true);

      const [groupsResult, membershipsResult, allMembersResult] =
        await Promise.all([
          supabase
            .from("joseph_groups")
            .select("*")
            .order("created_at", { ascending: false }),

          supabase
            .from("group_memberships")
            .select("*, joseph_groups(*)")
            .eq("user_id", user.id)
            .order("joined_at", { ascending: false }),

          supabase.from("group_memberships").select("group_id"),
        ]);

      if (groupsResult.error) throw groupsResult.error;
      if (membershipsResult.error) throw membershipsResult.error;
      if (allMembersResult.error) throw allMembersResult.error;

      const countMap = (allMembersResult.data || []).reduce((acc, item) => {
        acc[item.group_id] = (acc[item.group_id] || 0) + 1;
        return acc;
      }, {});

      setGroups(
        (groupsResult.data || []).map((group) => ({
          ...group,
          membersCount: countMap[group.id] || 0,
        }))
      );

      setMembership(membershipsResult.data?.[0] || null);
    } catch (error) {
      console.error("Failed to load group data:", error);
      alert(error.message || "Could not load groups.");
    } finally {
      setLoading(false);
    }
  }

  function handleMemberChange(event) {
    const { name, value } = event.target;
    setMemberForm((current) => ({ ...current, [name]: value }));
  }

  function handleGroupChange(event) {
    const { name, value } = event.target;
    setGroupForm((current) => ({ ...current, [name]: value }));
  }

  function hasRequiredMemberDetails() {
    return Boolean(
      memberForm.fullName.trim() &&
        memberForm.idNumber.trim() &&
        memberForm.phone.trim() &&
        memberForm.country.trim()
    );
  }

  async function saveProfileDetails() {
    return updateProfile({
      fullName: memberForm.fullName,
      idNumber: memberForm.idNumber,
      phone: memberForm.phone,
      country: memberForm.country,
      county: memberForm.county,
      constituency: memberForm.constituency,
      ward: memberForm.ward,
    });
  }

  function openJoinFlow(group) {
    setSelectedGroup(group);
    setShowJoinForm(true);
  }

  async function joinSelectedGroup(event) {
    event.preventDefault();

    if (!selectedGroup) return alert("Please select a group first.");
    if (!hasRequiredMemberDetails()) {
      return alert("Fill full name, ID number, phone number, and country.");
    }

    try {
      setSaving(true);
      await saveProfileDetails();

      const { error } = await supabase.from("group_memberships").upsert(
        {
          user_id: user.id,
          group_id: selectedGroup.id,
          role: "member",
          position: memberForm.position || "Member",
          registration_payment_status: "not_verified",
          admin_verification_status: "pending",
        },
        { onConflict: "user_id,group_id" }
      );

      if (error) throw error;

      setShowJoinForm(false);
      setSelectedGroup(null);
      await loadGroupData();
    } catch (error) {
      console.error("Join group failed:", error);
      alert(error.message || "Could not join group.");
    } finally {
      setSaving(false);
    }
  }

  async function createGroup(event) {
    event.preventDefault();

    if (!hasRequiredMemberDetails()) {
      return alert("Fill your member details before creating a group.");
    }

    if (!groupForm.groupName.trim() || !groupForm.whatsappLink.trim()) {
      return alert("Enter group name and WhatsApp group link.");
    }

    try {
      setSaving(true);
      await saveProfileDetails();

      const { data: createdGroup, error: groupError } = await supabase
        .from("joseph_groups")
        .insert({
          name: groupForm.groupName.trim(),
          description: "Member-created Joseph AI onboarding group.",
          location: groupForm.location || memberForm.county || memberForm.country,
          whatsapp_link: groupForm.whatsappLink.trim(),
          leader_id: user.id,
          leader_name: memberForm.fullName,
          leader_email: user.email,
        })
        .select()
        .single();

      if (groupError) throw groupError;

      const { error: membershipError } = await supabase
        .from("group_memberships")
        .insert({
          user_id: user.id,
          group_id: createdGroup.id,
          role: "group_leader",
          position: groupForm.position || "Chairman",
          registration_payment_status: "not_verified",
          admin_verification_status: "pending",
        });

      if (membershipError) throw membershipError;

      setGroupForm({
        groupName: "",
        whatsappLink: "",
        location: "",
        position: "Chairman",
      });

      await loadGroupData();
    } catch (error) {
      console.error("Create group failed:", error);
      alert(error.message || "Could not create group.");
    } finally {
      setSaving(false);
    }
  }

  async function createPaymentConfirmation() {
    if (!membership) return alert("Join or create a group first.");

    try {
      setSaving(true);

      const { error } = await supabase.from("payment_confirmations").insert({
        user_id: user.id,
        group_id: membership.group_id,
        payment_type: "registration",
        amount: 1000,
        status: "pending",
        note: "Manual registration payment confirmation sent via WhatsApp.",
      });

      if (error) throw error;

      window.open(whatsappConfirmationUrl, "_blank", "noopener,noreferrer");
    } catch (error) {
      console.error("Payment confirmation failed:", error);
      alert(error.message || "Could not create payment confirmation.");
    } finally {
      setSaving(false);
    }
  }

  function copyPaybill() {
    navigator.clipboard.writeText(JOSEPH_PAYBILL);
    alert("Joseph AI Paybill copied.");
  }

  const whatsappConfirmationUrl = useMemo(() => {
    const message = encodeURIComponent(
      `Hello Joseph AI, I have registered on Joseph AI and joined a group.\n\nName: ${
        memberForm.fullName || user?.fullName || ""
      }\nEmail: ${user?.email || ""}\nPhone: ${memberForm.phone || ""}\nGroup: ${
        membership?.joseph_groups?.name || selectedGroup?.name || "Not selected"
      }\nPosition: ${
        membership?.position || memberForm.position || groupForm.position
      }\n\nPlease verify my registration payment.`
    );

    return `https://wa.me/${CONFIRMATION_PHONE}?text=${message}`;
  }, [memberForm, membership, selectedGroup, groupForm.position, user]);

  return (
    <div className="groups-page">
      <PageHeader
        eyebrow="Group Onboarding"
        title="Join or Create a Joseph AI Group"
        description="Join an existing group or create one for your team. Admin verification unlocks the next stages of training, savings, and loan readiness."
        actionLabel="Supabase Live"
      />

      {membership && (
        <section className="group-status-panel">
          <div>
            <span>Current Membership</span>
            <h3>{membership.joseph_groups?.name}</h3>
            <p>
              Position: <strong>{membership.position || "Member"}</strong> •
              Role: <strong>{membership.role?.replace("_", " ")}</strong>
            </p>
          </div>

          <div
            className={`verification-pill ${
              membership.admin_verification_status === "verified"
                ? "verified"
                : "pending"
            }`}
          >
            <ShieldCheck size={18} />
            {membership.admin_verification_status === "verified"
              ? "Verified"
              : "Not Verified"}
          </div>
        </section>
      )}

      <section className="groups-panel">
        <div className="groups-section-heading">
          <div>
            <span className="mini-label">Step 1</span>
            <h3>Choose Existing Group</h3>
            <p>
              New members can join an existing group. They will still submit
              member details and later notify admin after registration payment.
            </p>
          </div>

          <button type="button" onClick={loadGroupData}>
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="groups-empty-state">Loading groups...</div>
        ) : groups.length === 0 ? (
          <div className="groups-empty-state">
            <Users size={32} />
            <strong>No groups yet</strong>
            <span>Create the first Joseph AI group below.</span>
          </div>
        ) : (
          <div className="available-groups">
            {groups.map((group) => (
              <article className="group-card" key={group.id}>
                <div className="group-icon">
                  <Users size={22} />
                </div>

                <div>
                  <h4>{group.name}</h4>
                  <p>
                    {group.description || "Joseph AI onboarding group"} • Members:{" "}
                    {group.membersCount || 0}
                  </p>
                  <small>
                    Leader: {group.leader_name || group.leader_email || "Pending"}
                  </small>
                </div>

                <div className="group-card-actions">
                  <button type="button" onClick={() => openJoinFlow(group)}>
                    Join Group
                  </button>

                  {group.whatsapp_link && (
                    <a href={group.whatsapp_link} target="_blank" rel="noreferrer">
                      WhatsApp <ExternalLink size={15} />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {showJoinForm && selectedGroup && (
        <section className="groups-panel member-details-panel">
          <div className="groups-section-heading">
            <div>
              <span className="mini-label">Step 2</span>
              <h3>Join {selectedGroup.name}</h3>
              <p>
                Submit identity and position details. Admin will later verify
                registration payment from the admin dashboard.
              </p>
            </div>

            <button type="button" onClick={() => setShowJoinForm(false)}>
              Cancel
            </button>
          </div>

          <form className="member-form-grid" onSubmit={joinSelectedGroup}>
            <Input label="Full Names" name="fullName" value={memberForm.fullName} onChange={handleMemberChange} />
            <Input label="ID Number" name="idNumber" value={memberForm.idNumber} onChange={handleMemberChange} />
            <Input label="Phone Number" name="phone" value={memberForm.phone} onChange={handleMemberChange} />
            <Input label="Country" name="country" value={memberForm.country} onChange={handleMemberChange} />
            <Input label="County" name="county" value={memberForm.county} onChange={handleMemberChange} />
            <Input label="Constituency" name="constituency" value={memberForm.constituency} onChange={handleMemberChange} />
            <Input label="Ward" name="ward" value={memberForm.ward} onChange={handleMemberChange} />
            <Select label="Group Position" name="position" value={memberForm.position} onChange={handleMemberChange} />

            <button className="primary-form-btn" type="submit" disabled={saving}>
              <CheckCircle2 size={18} />
              {saving ? "Joining..." : "Save Details & Join Group"}
            </button>
          </form>
        </section>
      )}

      <section className="groups-panel create-group-panel">
        <div className="groups-section-heading">
          <div>
            <span className="mini-label">For Team Leaders</span>
            <h3>Create Group for Your Team</h3>
            <p>
              Create a group if you already have members, a WhatsApp group, or a
              chama/team ready to onboard into Joseph AI.
            </p>
          </div>
        </div>

        <form className="create-group-form" onSubmit={createGroup}>
          <Input label="Your Full Names" name="fullName" value={memberForm.fullName} onChange={handleMemberChange} />
          <Input label="Your ID Number" name="idNumber" value={memberForm.idNumber} onChange={handleMemberChange} />
          <Input label="Your Phone Number" name="phone" value={memberForm.phone} onChange={handleMemberChange} />
          <Select label="Your Position" name="position" value={groupForm.position} onChange={handleGroupChange} />
          <Input label="Group Name" name="groupName" value={groupForm.groupName} onChange={handleGroupChange} />
          <Input label="WhatsApp Group Link" name="whatsappLink" value={groupForm.whatsappLink} onChange={handleGroupChange} />
          <Input label="Group Location" name="location" value={groupForm.location} onChange={handleGroupChange} />

          <button className="primary-form-btn" type="submit" disabled={saving}>
            <Plus size={18} />
            {saving ? "Creating..." : "Create Group & Save Membership"}
          </button>
        </form>
      </section>

      {membership && (
        <section className="groups-panel payment-next-panel">
          <div className="groups-section-heading">
            <div>
              <span className="mini-label">Step 3</span>
              <h3>Complete Registration Payment</h3>
              <p>
                Pay manually, copy the Paybill, then send WhatsApp confirmation.
                Admin verification will reflect on your dashboard and unlock the
                next milestones.
              </p>
            </div>
          </div>

          <div className="payment-grid">
            <div className="groups-paybill-card">
              <p>JOSEPH AI PAYBILL</p>
              <h2>{JOSEPH_PAYBILL}</h2>
              <span>Registration & onboarding fee</span>
            </div>

            <div
              className={`verification-status ${
                membership.admin_verification_status === "verified"
                  ? "verified"
                  : "pending"
              }`}
            >
              <strong>Admin Verification</strong>
              <span>
                {membership.admin_verification_status === "verified"
                  ? "Registration verified"
                  : "Payment not yet verified"}
              </span>
            </div>
          </div>

          <div className="group-actions">
            <button type="button" onClick={copyPaybill}>
              <Copy size={18} />
              Copy Paybill
            </button>

            <button type="button" onClick={createPaymentConfirmation} disabled={saving}>
              <MessageCircle size={18} />
              {saving ? "Sending..." : "Send WhatsApp Confirmation"}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

function Input({ label, name, value, onChange }) {
  return (
    <label className="group-input">
      <span>{label}</span>
      <input name={name} value={value} onChange={onChange} />
    </label>
  );
}

function Select({ label, name, value, onChange }) {
  return (
    <label className="group-input">
      <span>{label}</span>
      <select name={name} value={value} onChange={onChange}>
        {POSITIONS.map((position) => (
          <option key={position} value={position}>
            {position}
          </option>
        ))}
      </select>
    </label>
  );
}

export default GroupsPage;