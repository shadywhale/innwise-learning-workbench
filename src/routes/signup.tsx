import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  ClipboardCheck,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
  Wrench,
} from "lucide-react";
import propertyTrainingImage from "@/assets/property-training-triptych.jpg";

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [
      { title: "Create account | AvantStay Learning OS" },
      { name: "description", content: "Create your AvantStay learning workspace account." },
    ],
  }),
  component: SignupPage,
});

function SignupPage() {
  const [role, setRole] = useState("Field Tech / Learner");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [notice, setNotice] = useState("");

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice("Account creation UI is ready. Database connection will be added separately.");
  };

  return (
    <main className="signup-page">
      <section
        className="signup-visual"
        style={{ backgroundImage: `url(${propertyTrainingImage})` }}
        aria-label="AvantStay learning workspace"
      >
        <div className="signup-visual-shade" />
        <div className="signup-visual-copy">
          <span>Operations Workbench: Learning OS</span>
          <h1>for Short-Term Rental Teams</h1>
          <p>
            The internal learning operating system for AvantStay field teams and operations leaders.
          </p>
        </div>
        <div className="signup-floating-card">
          <span className="signup-floating-icon"><Wrench size={16} /></span>
          <span>
            <strong>AI-powered course prototyping</strong>
            <small>Built from real operational knowledge.</small>
          </span>
        </div>
      </section>

      <section className="signup-panel" aria-labelledby="signup-title">
        <div className="signup-panel-inner">
          <div className="login-brand">
            <span className="brand-word">AvantStay</span>
            <span className="brand-product">LEARNING OS</span>
          </div>

          <div className="signup-heading">
            <span>OPERATIONS WORKBENCH</span>
            <h2 id="signup-title">Create your workspace account</h2>
            <p>Join AvantStay’s learning operating system to build and complete operational training.</p>
          </div>

          <div className="signup-role-heading">
            <strong>I am a:</strong>
          </div>
          <div className="signup-role-grid">
            {[
              { label: "Field Tech / Learner", icon: Wrench, detail: "SOPs & microlearning" },
              { label: "Instructional Designer / Admin", icon: ClipboardCheck, detail: "Curriculum & AI studio" },
              { label: "SME / Area Manager", icon: UserRound, detail: "Intake, review & standards" },
            ].map((option) => {
              const Icon = option.icon;
              const selected = role === option.label;
              return (
                <button
                  type="button"
                  key={option.label}
                  className={`signup-role-option${selected ? " selected" : ""}`}
                  aria-pressed={selected}
                  onClick={() => setRole(option.label)}
                >
                  <span className="signup-role-check">{selected ? "✓" : ""}</span>
                  <Icon size={22} strokeWidth={1.7} />
                  <strong>{option.label}</strong>
                  <small>{option.detail}</small>
                </button>
              );
            })}
          </div>

          {notice ? <div className="login-alert" role="status">{notice}</div> : null}
          <form className="signup-form" onSubmit={submit}>
            <label className="field-label">
              <span>Full name</span>
              <div className="login-input-wrap">
                <UserRound size={16} />
                <input type="text" name="fullName" placeholder="e.g., Alex Rivera" required />
              </div>
            </label>
            <label className="field-label">
              <span>Work email address</span>
              <div className="login-input-wrap">
                <Mail size={16} />
                <input type="email" name="email" placeholder="name@avantstay.com" required />
              </div>
            </label>
            <label className="field-label">
              <span>Password</span>
              <div className="login-input-wrap">
                <LockKeyhole size={16} />
                <input
                  type={passwordVisible ? "text" : "password"}
                  name="password"
                  placeholder="Create a password"
                  minLength={8}
                  required
                />
                <button
                  type="button"
                  className="login-password-toggle"
                  aria-label={passwordVisible ? "Hide password" : "Show password"}
                  onClick={() => setPasswordVisible((current) => !current)}
                >
                  {passwordVisible ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>
            <label className="signup-checkbox">
              <input type="checkbox" required />
              <span>I agree to AvantStay’s Terms of Service and Privacy Policy</span>
            </label>
            <button className="login-submit" type="submit">
              <span>Create account</span>
              <ArrowRight size={17} />
            </button>
          </form>
          <div className="signup-footer">
            <span>Already have an account? <Link to="/login">Sign in</Link></span>
            <Link to="/login">Forgot password?</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
