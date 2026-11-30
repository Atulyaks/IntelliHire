
import { useEffect, useRef, useState } from "react";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowRight,
  Sparkles,
  CheckCircle2
} from "lucide-react";
import "./Login.css";

function Mascot({ passwordFocused }) {
  const mascotRef = useRef(null);
  const [eyes, setEyes] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handlePointerMove = (event) => {
      if (!mascotRef.current) return;

      const rect = mascotRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width * 0.5;
      const centerY = rect.top + rect.height * 0.34;

      const dx = event.clientX - centerX;
      const dy = event.clientY - centerY;
      const angle = Math.atan2(dy, dx);

      const distance = Math.min(
        Math.sqrt(dx * dx + dy * dy) / 25,
        1
      );

      setEyes({
        x: Math.cos(angle) * 7 * distance,
        y: Math.sin(angle) * 7 * distance
      });
    };

    window.addEventListener("pointermove", handlePointerMove);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
    };
  }, []);

  return (
    <div className="mascot-stage" ref={mascotRef}>
      <div className="mascot-orbit orbit-one" />
      <div className="mascot-orbit orbit-two" />

      <div className="floating-star star-one">✦</div>
      <div className="floating-star star-two">✧</div>
      <div className="floating-star star-three">✳</div>

      <div className="mascot-shadow" />

      <svg
        className={`mascot ${passwordFocused ? "mascot-shy" : ""}`}
        viewBox="0 0 360 390"
        role="img"
        aria-label="Friendly IntelliHire robot mascot"
      >
        <defs>
          <linearGradient id="bodyGradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#E4FFF0" />
            <stop offset="55%" stopColor="#A9E9C4" />
            <stop offset="100%" stopColor="#64BD91" />
          </linearGradient>

          <linearGradient id="bellyGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#DDF6E7" />
          </linearGradient>

          <linearGradient id="earGradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#C7F4D8" />
            <stop offset="100%" stopColor="#75C99A" />
          </linearGradient>

          <filter id="mascotShadow">
            <feGaussianBlur stdDeviation="7" />
          </filter>
        </defs>

        {/* Antenna */}
        <path
          d="M180 60 C180 42 180 35 180 27"
          stroke="#328B60"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <circle cx="180" cy="20" r="12" fill="#A8EAC0" />
        <circle cx="176" cy="16" r="4" fill="#FFFFFF" opacity=".8" />

        {/* Side ears */}
        <rect x="47" y="135" width="40" height="78" rx="19" fill="url(#earGradient)" />
        <rect x="273" y="135" width="40" height="78" rx="19" fill="url(#earGradient)" />

        <rect x="59" y="157" width="15" height="34" rx="7" fill="#5AB582" />
        <rect x="286" y="157" width="15" height="34" rx="7" fill="#5AB582" />

        {/* Main head */}
        <rect
          x="65"
          y="65"
          width="230"
          height="235"
          rx="86"
          fill="url(#bodyGradient)"
          stroke="#70C99A"
          strokeWidth="3"
        />

        {/* Face panel */}
        <rect
          x="88"
          y="105"
          width="184"
          height="135"
          rx="57"
          fill="url(#bellyGradient)"
        />

        {/* Eye sockets */}
        <ellipse cx="140" cy="166" rx="27" ry="32" fill="#FFFFFF" />
        <ellipse cx="220" cy="166" rx="27" ry="32" fill="#FFFFFF" />

        {/* Pupils follow cursor */}
        <g
          style={{
            transform: `translate(${eyes.x}px, ${passwordFocused ? 4 : eyes.y}px)`,
            transition: "transform 110ms ease-out"
          }}
        >
          {passwordFocused ? (
            <>
              <path d="M119 164 Q140 147 161 164" fill="none" stroke="#245B42" strokeWidth="5" strokeLinecap="round"/>
              <path d="M199 164 Q220 147 241 164" fill="none" stroke="#245B42" strokeWidth="5" strokeLinecap="round"/>
            </>
          ) : (
            <>
              <ellipse cx="140" cy="169" rx="13" ry="18" fill="#245B42" />
              <ellipse cx="220" cy="169" rx="13" ry="18" fill="#245B42" />
              <circle cx="144" cy="162" r="5" fill="#FFFFFF" />
              <circle cx="224" cy="162" r="5" fill="#FFFFFF" />
            </>
          )}
        </g>

        {/* Blush */}
        <ellipse cx="105" cy="205" rx="14" ry="7" fill="#F39CA5" opacity=".45" />
        <ellipse cx="255" cy="205" rx="14" ry="7" fill="#F39CA5" opacity=".45" />

        {/* Smile */}
        {!passwordFocused && (
          <path
            d="M164 207 Q180 222 196 207"
            fill="none"
            stroke="#32845C"
            strokeWidth="4"
            strokeLinecap="round"
          />
        )}

        {/* Body */}
        <rect x="112" y="275" width="136" height="75" rx="30" fill="url(#bodyGradient)" />

        {/* Badge */}
        <rect x="148" y="292" width="64" height="37" rx="13" fill="#FFFFFF" opacity=".9" />
        <path
          d="M168 310 L177 319 L193 300"
          stroke="#3B9B6A"
          strokeWidth="5"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Arms */}
        <path
          d="M115 291 Q91 300 88 324"
          stroke="#86D3A7"
          strokeWidth="19"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M245 291 Q269 300 272 324"
          stroke="#86D3A7"
          strokeWidth="19"
          strokeLinecap="round"
          fill="none"
        />

        {/* Feet */}
        <ellipse cx="145" cy="352" rx="27" ry="11" fill="#62B988" />
        <ellipse cx="215" cy="352" rx="27" ry="11" fill="#62B988" />
      </svg>

      <div className="mascot-caption">
        <span>✦</span> YOUR FRIENDLY CAREER COMPANION
      </div>
    </div>
  );
}

export default function Login({
  onLogin,
  onSignup,
  onGoogleLogin,
  onForgotPassword
}) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");

    if (mode === "signup" && !name.trim()) {
      setMessage("Please enter your full name.");
      return;
    }

    if (!email.trim() || !password) {
      setMessage("Please enter your email and password.");
      return;
    }

    if (password.length < 6) {
      setMessage("Password must contain at least 6 characters.");
      return;
    }

    const callback = mode === "login" ? onLogin : onSignup;

    if (!callback) {
      setMessage("Authentication setup is the next integration step.");
      return;
    }

    setLoading(true);

    try {
      await callback({
        name,
        email,
        password
      });
    } catch (error) {
      setMessage(error.message || "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    if (!onGoogleLogin) {
      setMessage("Google authentication will be connected next.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      await onGoogleLogin();
    } catch (error) {
      setMessage(error.message || "Google sign-in failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <section className="login-visual">
        <div className="visual-grain" />

        <header className="login-brand">
          <div className="brand-symbol">
            <Sparkles size={22} />
          </div>
          <span>IntelliHire</span>
        </header>

        <div className="visual-content">
          <div className="visual-eyebrow">
            <span className="live-dot" />
            YOUR CAREER, REIMAGINED
          </div>

          <h1>
            Find your
            <br />
            <span>next big thing.</span>
          </h1>

          <p>
            Your skills deserve the right opportunity.
            Let intelligent career matching help you
            discover what's possible.
          </p>

          <Mascot passwordFocused={passwordFocused} />

          <div className="visual-bottom">
            <div className="visual-stat">
              <strong>01</strong>
              <span>Discover</span>
            </div>
            <div className="stat-line" />
            <div className="visual-stat">
              <strong>02</strong>
              <span>Match</span>
            </div>
            <div className="stat-line" />
            <div className="visual-stat">
              <strong>03</strong>
              <span>Grow</span>
            </div>
          </div>
        </div>

        <div className="visual-footer">
          <span>INTELLIHIRE CAREER INTELLIGENCE</span>
          <span>BUILT FOR WHAT'S NEXT ✳</span>
        </div>
      </section>

      <section className="login-form-side">
        <div className="form-top">
          <span>Already have an account?</span>
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setMessage("");
            }}
          >
            Sign in
          </button>
        </div>

        <div className="auth-card">
          <div className="auth-mobile-brand">
            <Sparkles size={20} />
            IntelliHire
          </div>

          <div className="auth-heading">
            <div className="auth-icon">
              <CheckCircle2 size={22} />
            </div>

            <span className="auth-kicker">
              {mode === "login" ? "WELCOME BACK" : "START YOUR JOURNEY"}
            </span>

            <h2>
              {mode === "login" ? "Good to see you." : "Create your account."}
            </h2>

            <p>
              {mode === "login"
                ? "Sign in to continue building your future."
                : "Join IntelliHire and find opportunities that fit you."}
            </p>
          </div>

          <div className="auth-tabs">
            <button
              type="button"
              className={mode === "login" ? "active" : ""}
              onClick={() => {
                setMode("login");
                setMessage("");
              }}
            >
              Sign in
            </button>

            <button
              type="button"
              className={mode === "signup" ? "active" : ""}
              onClick={() => {
                setMode("signup");
                setMessage("");
              }}
            >
              Create account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            {mode === "signup" && (
              <label className="auth-field">
                <span>Full name</span>
                <div className="field-control">
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    autoComplete="name"
                  />
                </div>
              </label>
            )}

            <label className="auth-field">
              <span>Email address</span>
              <div className="field-control">
                <Mail size={18} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />
              </div>
            </label>

            <label className="auth-field">
              <div className="field-label-row">
                <span>Password</span>
                {mode === "login" && (
                  <button
                    type="button"
                    className="forgot-link"
                    onClick={() => onForgotPassword
                      ? onForgotPassword(email)
                      : setMessage("Password reset will be connected next.")
                    }
                  >
                    Forgot password?
                  </button>
                )}
              </div>

              <div className="field-control">
                <Lock size={18} />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setPasswordFocused(true)}
                  onBlur={() => setPasswordFocused(false)}
                  placeholder="At least 6 characters"
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                  required
                  minLength={6}
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </label>

            {message && (
              <div className="auth-message" role="alert">
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="primary-auth-button"
            >
              {loading
                ? "Please wait..."
                : mode === "login"
                  ? "Sign in to IntelliHire"
                  : "Create my account"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="auth-divider">
            <span />
            <p>OR CONTINUE WITH</p>
            <span />
          </div>

          <button
            type="button"
            className="google-auth-button"
            onClick={handleGoogle}
            disabled={loading}
          >
            <svg viewBox="0 0 48 48" width="19" height="19">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.74 7.18l7.72 5.99c4.5-4.16 7.06-10.29 7.06-17.64z"/>
              <path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.9.94 7.58 2.56 10.78l7.97-6.19z"/>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.81l-7.72-5.99c-2.14 1.44-4.89 2.3-8.19 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
            </svg>
            Continue with Google
          </button>

          <p className="auth-terms">
            By continuing, you agree to our <a href="#terms">Terms of Service</a>
            {" "}and <a href="#privacy">Privacy Policy</a>.
          </p>
        </div>

        <div className="form-bottom">
          <span>© 2026 IntelliHire</span>
          <span>Made for your next chapter ✳</span>
        </div>
      </section>
    </div>
  );
}
