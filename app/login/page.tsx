"use client";
import { changePassword, login } from "@/lib/api";
import { Flame } from "lucide-react";
import { useState } from "react";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [mustChange, setMustChange] = useState(false);
  const [newPass, setNewPass] = useState("");
  const [error, setError] = useState<string | null>(null);

  const onLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const res = await login(username, password);
      if (res.mustChangePassword) {
        setMustChange(true);
      } else {
        const role = (res.role || "").toLowerCase();
        try {
          sessionStorage.removeItem('rf_member_desktop_notice_dismissed');
          if (role === 'member') {
            const has = localStorage.getItem('rf_member_has_logged');
            if (!has) {
              localStorage.setItem('rf_member_is_new', '1');
              localStorage.setItem('rf_member_has_logged', '1');
            } else {
              localStorage.setItem('rf_member_is_new', '0');
            }
          }
        } catch {}
        window.location.href = role === "member" ? "/member" : "/";
      }
    } catch (e: any) {
      setError("Invalid credentials");
    }
  };

  const onChangePass = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await changePassword(password, newPass);
      try {
        const raw = localStorage.getItem("rf_user");
        const role = raw ? (JSON.parse(raw)?.role || "").toLowerCase() : "";
        try {
          sessionStorage.removeItem('rf_member_desktop_notice_dismissed');
          if (role === 'member') {
            const has = localStorage.getItem('rf_member_has_logged');
            if (!has) {
              localStorage.setItem('rf_member_is_new', '1');
              localStorage.setItem('rf_member_has_logged', '1');
            } else {
              localStorage.setItem('rf_member_is_new', '0');
            }
          }
        } catch {}
        window.location.href = role === "member" ? "/member" : "/";
      } catch {
        window.location.href = "/";
      }
    } catch (e) {
      setError("Password change failed");
    }
  };

  return (
    <div className="auth-center">
      <div className="card auth-card">
        <div style={{ textAlign: "center", marginBottom: 10 }}>
          <div className="brand" style={{ justifyContent: "center" }}>
            <Flame size={26} />
            <div>
              Redemption Fire<br/>
              <span className="muted" style={{ fontWeight: 400 }}>Church Portal</span>
            </div>
          </div>
        </div>
        {error ? <div className="muted" style={{ marginBottom: 8 }}>{error}</div> : null}
        {!mustChange ? (
          <form onSubmit={onLogin} className="stack">
            <input className="input" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} required />
            <input className="input" placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} required />
            <button className="button" type="submit">Login</button>
          </form>
        ) : (
          <form onSubmit={onChangePass} className="stack">
            <h3>Change Password (required)</h3>
            <input className="input" placeholder="New password" type="password" value={newPass} onChange={e => setNewPass(e.target.value)} required />
            <button className="button" type="submit">Save and Continue</button>
          </form>
        )}
      </div>
    </div>
  );
}
