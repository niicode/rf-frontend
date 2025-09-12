"use client";
import { useState } from "react";
import { changePassword } from "@/lib/api";
import { Settings, Lock, LogOut, CheckCircle, AlertCircle, Eye, EyeOff, Shield, User } from "lucide-react";

export default function MemberSettingsPage() {
  const [oldp, setOld] = useState("");
  const [newp, setNew] = useState("");
  const [ok, setOk] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  
  const logout = () => { 
    try { 
      localStorage.removeItem("rf_token"); 
      localStorage.removeItem("rf_user"); 
    } catch {} 
    window.location.href = "/login"; 
  };

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault(); 
    setOk(null); 
    setErr(null);
    setSaving(true);
    
    try { 
      await changePassword(oldp, newp); 
      setOk("Password updated successfully"); 
      setOld(""); 
      setNew(""); 
    }
    catch { 
      setErr("Change failed. Please check your current password and try again."); 
    }
    finally {
      setSaving(false);
    }
  };

  return (
    <div className="member-page">
      <div className="page-header">
        <div className="header-content">
          <div className="header-icon">
            <Settings size={24} />
          </div>
          <div className="header-text">
            <h1>Settings</h1>
            <p className="header-subtitle">Manage your account and preferences</p>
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

      <div className="settings-container">
        <div className="settings-section">
          <div className="section-header">
            <div className="section-icon">
              <Lock size={20} />
            </div>
            <div className="section-title">
              <h3>Security</h3>
              <p>Change your password to keep your account secure</p>
            </div>
          </div>
          
          <form onSubmit={onSave} className="password-form">
            <div className="form-group">
              <label>Current Password</label>
              <div className="password-input">
                <input 
                  className="input" 
                  type={showOldPassword ? "text" : "password"} 
                  placeholder="Enter your current password" 
                  value={oldp} 
                  onChange={e => setOld(e.target.value)} 
                  required 
                />
                <button 
                  type="button" 
                  className="password-toggle"
                  onClick={() => setShowOldPassword(!showOldPassword)}
                >
                  {showOldPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            
            <div className="form-group">
              <label>New Password</label>
              <div className="password-input">
                <input 
                  className="input" 
                  type={showNewPassword ? "text" : "password"} 
                  placeholder="Enter your new password" 
                  value={newp} 
                  onChange={e => setNew(e.target.value)} 
                  required 
                />
                <button 
                  type="button" 
                  className="password-toggle"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                >
                  {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            
            <div className="form-actions">
              <button className="button primary" type="submit" disabled={saving || !oldp || !newp}>
                {saving ? (
                  <>
                    <div className="loading-spinner small"></div>
                    Updating...
                  </>
                ) : (
                  <>
                    <Shield size={16} />
                    Update Password
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        <div className="settings-section">
          <div className="section-header">
            <div className="section-icon">
              <User size={20} />
            </div>
            <div className="section-title">
              <h3>Account</h3>
              <p>Manage your account and session</p>
            </div>
          </div>
          
          <div className="account-actions">
            <div className="action-item">
              <div className="action-content">
                <h4>Sign Out</h4>
                <p>Sign out of your account on this device</p>
              </div>
              <button className="button secondary" onClick={logout}>
                <LogOut size={16} />
                Sign Out
              </button>
            </div>
          </div>
        </div>

        <div className="settings-section">
          <div className="section-header">
            <div className="section-icon">
              <Shield size={20} />
            </div>
            <div className="section-title">
              <h3>Privacy & Security</h3>
              <p>Your data is protected with industry-standard security</p>
            </div>
          </div>
          
          <div className="security-info">
            <div className="security-item">
              <Shield size={16} />
              <span>All data is encrypted and secure</span>
            </div>
            <div className="security-item">
              <Lock size={16} />
              <span>Your password is hashed and protected</span>
            </div>
            <div className="security-item">
              <User size={16} />
              <span>Only you can access your personal information</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
