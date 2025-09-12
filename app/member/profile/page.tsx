"use client";
import { useEffect, useState } from "react";
import { portalGetProfile, portalUpdateProfile, type Member } from "@/lib/api";
import { User, Phone, Mail, MapPin, Heart, Briefcase, Building, Save, CheckCircle, AlertCircle } from "lucide-react";

export default function MemberProfilePage() {
  const [m, setM] = useState<Member | null>(null);
  const [saving, setSaving] = useState(false);
  const [ok, setOk] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => { portalGetProfile().then(setM).catch(() => setErr("Unable to load profile")); }, []);

  const update = async (e: React.FormEvent) => {
    e.preventDefault(); if (!m) return; setSaving(true); setOk(null); setErr(null);
    try { const out = await portalUpdateProfile(m); setM(out); setOk("Profile updated successfully"); }
    catch { setErr("Update failed. Please try again."); }
    finally { setSaving(false); }
  };

  if (!m) return (
    <div className="member-page">
      <div className="loading-state">
        <div className="loading-spinner"></div>
        <p>Loading profile...</p>
      </div>
    </div>
  );

  return (
    <div className="member-page">
      <div className="page-header">
        <div className="header-content">
          <div className="header-icon">
            <User size={24} />
          </div>
          <div className="header-text">
            <h1>My Profile</h1>
            <p className="header-subtitle">Update your contact details and personal information</p>
          </div>
        </div>
      </div>

      {ok && (
        <div className="success-message">
          <CheckCircle size={16} />
          <span>{ok}</span>
        </div>
      )}
      {err && (
        <div className="error-message">
          <AlertCircle size={16} />
          <span>{err}</span>
        </div>
      )}

      <form onSubmit={update} className="profile-form">
        <div className="form-section">
          <h3 className="section-title">
            <User size={18} />
            Personal Information
          </h3>
          <div className="form-grid">
            <div className="form-group">
              <label>First Name</label>
              <input className="input" value={m.firstName} disabled />
            </div>
            <div className="form-group">
              <label>Last Name</label>
              <input className="input" value={m.lastName} disabled />
            </div>
          </div>
        </div>

        <div className="form-section">
          <h3 className="section-title">
            <Phone size={18} />
            Contact Information
          </h3>
          <div className="form-grid">
            <div className="form-group">
              <label>Phone Number</label>
              <input className="input" placeholder="Enter your phone number" value={m.phone || ""} onChange={e => setM(v => v ? { ...v, phone: e.target.value } : v)} />
            </div>
            <div className="form-group">
              <label>Alternative Phone</label>
              <input className="input" placeholder="Enter alternative phone" value={m.altPhone || ""} onChange={e => setM(v => v ? { ...v, altPhone: e.target.value } : v)} />
            </div>
          </div>
          <div className="form-group">
            <label>Email Address</label>
            <input className="input" placeholder="Enter your email address" type="email" value={m.email || ""} onChange={e => setM(v => v ? { ...v, email: e.target.value } : v)} />
          </div>
        </div>

        <div className="form-section">
          <h3 className="section-title">
            <MapPin size={18} />
            Location Information
          </h3>
          <div className="form-grid">
            <div className="form-group">
              <label>City</label>
              <input className="input" placeholder="Enter your city" value={m.city || ""} onChange={e => setM(v => v ? { ...v, city: e.target.value } : v)} />
            </div>
            <div className="form-group">
              <label>Area</label>
              <input className="input" placeholder="Enter your area" value={m.area || ""} onChange={e => setM(v => v ? { ...v, area: e.target.value } : v)} />
            </div>
          </div>
          <div className="form-group">
            <label>Address / Landmark</label>
            <input className="input" placeholder="Enter your address or landmark" value={m.landmark || ""} onChange={e => setM(v => v ? { ...v, landmark: e.target.value } : v)} />
          </div>
        </div>

        <div className="form-section">
          <h3 className="section-title">
            <Heart size={18} />
            Family Information
          </h3>
          <div className="form-grid">
            <div className="form-group">
              <label>Marital Status</label>
              <select className="input" value={m.maritalStatus || ""} onChange={e => setM(v => v ? { ...v, maritalStatus: e.target.value || null } : v)}>
                <option value="">Select marital status</option>
                <option>Single</option>
                <option>Married</option>
                <option>Divorced</option>
                <option>Widowed</option>
              </select>
            </div>
            <div className="form-group">
              <label>Spouse Name</label>
              <input className="input" placeholder="Enter spouse name" value={m.spouseName || ""} onChange={e => setM(v => v ? { ...v, spouseName: e.target.value } : v)} />
            </div>
          </div>
          <div className="form-group">
            <label>Number of Children</label>
            <input className="input" placeholder="Enter number of children" type="number" value={m.childrenCount ?? 0} onChange={e => setM(v => v ? { ...v, childrenCount: Number(e.target.value) } : v)} />
          </div>
        </div>

        <div className="form-section">
          <h3 className="section-title">
            <Briefcase size={18} />
            Work Information
          </h3>
          <div className="form-grid">
            <div className="form-group">
              <label>Occupation</label>
              <input className="input" placeholder="Enter your occupation" value={m.occupation || ""} onChange={e => setM(v => v ? { ...v, occupation: e.target.value } : v)} />
            </div>
            <div className="form-group">
              <label>Employer</label>
              <input className="input" placeholder="Enter your employer" value={m.employer || ""} onChange={e => setM(v => v ? { ...v, employer: e.target.value } : v)} />
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button className="button primary" type="submit" disabled={saving}>
            {saving ? (
              <>
                <div className="loading-spinner small"></div>
                Saving...
              </>
            ) : (
              <>
                <Save size={16} />
                Save Changes
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
