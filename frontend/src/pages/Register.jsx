import { useState, useCallback, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Styles are identical to Login.jsx — extract to a shared CSS file in production
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;600&family=DM+Sans:wght@300;400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  .auth-page {
    min-height: 100vh;
    display: flex; align-items: center; justify-content: center;
    background: #0a0a0f;
    position: relative; overflow: hidden;
    font-family: 'DM Sans', sans-serif;
  }
  .auth-page::before {
    content: '';
    position: absolute; width: 600px; height: 600px;
    background: radial-gradient(circle, rgba(99,60,255,0.18) 0%, transparent 70%);
    top: -100px; left: -100px; pointer-events: none;
    animation: blobFloat1 8s ease-in-out infinite;
  }
  .auth-page::after {
    content: '';
    position: absolute; width: 500px; height: 500px;
    background: radial-gradient(circle, rgba(255,80,140,0.12) 0%, transparent 70%);
    bottom: -80px; right: -80px; pointer-events: none;
    animation: blobFloat2 10s ease-in-out infinite;
  }
  @keyframes blobFloat1 {
    0%,100% { transform: translate(0,0) scale(1); }
    33%     { transform: translate(30px,-20px) scale(1.05); }
    66%     { transform: translate(-20px,30px) scale(0.97); }
  }
  @keyframes blobFloat2 {
    0%,100% { transform: translate(0,0) scale(1); }
    50%     { transform: translate(-30px,20px) scale(1.08); }
  }
  .auth-grid {
    position: absolute; inset: 0;
    background-image:
      linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px);
    background-size: 60px 60px;
    pointer-events: none;
    animation: gridPan 20s linear infinite;
  }
  @keyframes gridPan {
    from { background-position: 0 0; }
    to   { background-position: 60px 60px; }
  }
  .auth-card {
    position: relative; z-index: 10;
    width: 420px; padding: 52px 44px;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.10);
    border-radius: 24px; backdrop-filter: blur(24px);
    box-shadow: 0 32px 80px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.08);
    animation: cardReveal 0.7s cubic-bezier(0.16,1,0.3,1) both;
    transition: box-shadow 0.3s;
  }
  .auth-card:hover {
    box-shadow: 0 40px 100px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.1);
  }
  @keyframes cardReveal {
    from { opacity:0; transform: translateY(32px) scale(0.97); }
    to   { opacity:1; transform: translateY(0) scale(1); }
  }
  .auth-badge {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 5px 14px;
    background: rgba(99,60,255,0.15);
    border: 1px solid rgba(99,60,255,0.3);
    border-radius: 100px;
    font-size: 11px; font-weight: 500;
    letter-spacing: 0.08em; text-transform: uppercase;
    color: #a48aff; margin-bottom: 20px;
    animation: badgePop 0.5s 0.2s cubic-bezier(0.16,1,0.3,1) both, pulseGlow 3s 1s ease-in-out infinite;
  }
  @keyframes badgePop {
    from { opacity:0; transform:scale(0.8) translateY(6px); }
    to   { opacity:1; transform:scale(1) translateY(0); }
  }
  @keyframes pulseGlow {
    0%,100% { box-shadow: 0 0 0 0 rgba(124,92,252,0); }
    50%      { box-shadow: 0 0 14px 3px rgba(124,92,252,0.22); }
  }
  .auth-badge::before {
    content: ''; width: 6px; height: 6px;
    background: #7c5cfc; border-radius: 50%;
    box-shadow: 0 0 8px #7c5cfc;
    animation: dotBreath 2s ease-in-out infinite;
  }
  @keyframes dotBreath {
    0%,100% { transform:scale(1); opacity:1; }
    50%      { transform:scale(0.6); opacity:0.5; }
  }
  .auth-title {
    font-family: 'Cormorant Garamond', serif;
    font-size: 38px; font-weight: 300;
    color: #f0eeff; line-height: 1.1;
    margin-bottom: 8px; letter-spacing: -0.5px;
    animation: titleReveal 0.6s 0.25s cubic-bezier(0.16,1,0.3,1) both;
  }
  @keyframes titleReveal {
    from { opacity:0; transform:translateX(-16px); }
    to   { opacity:1; transform:translateX(0); }
  }
  .auth-subtitle {
    font-size: 13.5px; color: rgba(255,255,255,0.38);
    margin-bottom: 36px; font-weight: 300; line-height: 1.5;
    animation: subtitleReveal 0.6s 0.32s cubic-bezier(0.16,1,0.3,1) both;
  }
  @keyframes subtitleReveal {
    from { opacity:0; transform:translateX(-10px); }
    to   { opacity:1; transform:translateX(0); }
  }
  .field-group { display:flex; flex-direction:column; gap:14px; margin-bottom:28px; }
  .field-wrap { position: relative; }
  .field-wrap:nth-child(1) { animation: fieldReveal 0.5s 0.38s cubic-bezier(0.16,1,0.3,1) both; }
  .field-wrap:nth-child(2) { animation: fieldReveal 0.5s 0.44s cubic-bezier(0.16,1,0.3,1) both; }
  @keyframes fieldReveal {
    from { opacity:0; transform:translateY(14px); }
    to   { opacity:1; transform:translateY(0); }
  }
  .field-label {
    display: block; font-size: 11px; font-weight: 500;
    letter-spacing: 0.08em; text-transform: uppercase;
    color: rgba(255,255,255,0.4); margin-bottom: 8px;
    transition: color 0.2s;
  }
  .field-wrap:focus-within .field-label { color: #a48aff; }
  .field-input {
    width: 100%; padding: 14px 18px;
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.10);
    border-radius: 12px; font-size: 14px;
    font-family: 'DM Sans', sans-serif;
    color: rgba(255,255,255,0.88); outline: none;
    transition: all 0.25s;
  }
  .field-input::placeholder { color: rgba(255,255,255,0.2); }
  .field-input:focus {
    border-color: rgba(124,92,252,0.6);
    background: rgba(124,92,252,0.07);
    box-shadow: 0 0 0 3px rgba(124,92,252,0.12);
    transform: translateY(-1px);
  }
  .field-input.field-error {
    border-color: rgba(255,80,100,0.5);
    background: rgba(255,80,100,0.05);
    animation: fieldShake 0.4s cubic-bezier(0.36,0.07,0.19,0.97) both;
  }
  @keyframes fieldShake {
    10%,90%{transform:translateX(-3px)} 20%,80%{transform:translateX(5px)}
    30%,50%,70%{transform:translateX(-5px)} 40%,60%{transform:translateX(5px)}
  }
  .auth-btn {
    width: 100%; padding: 15px;
    background: linear-gradient(135deg, #7c5cfc 0%, #5b3fe8 100%);
    color: white; border: none; border-radius: 12px;
    font-size: 14px; font-weight: 500;
    font-family: 'DM Sans', sans-serif;
    cursor: pointer; letter-spacing: 0.02em;
    box-shadow: 0 8px 24px rgba(99,60,255,0.35);
    position: relative; overflow: hidden;
    transition: transform 0.2s, box-shadow 0.2s, opacity 0.2s;
    animation: btnReveal 0.5s 0.5s cubic-bezier(0.16,1,0.3,1) both;
  }
  @keyframes btnReveal {
    from { opacity:0; transform:translateY(10px); }
    to   { opacity:1; transform:translateY(0); }
  }
  .auth-btn::before {
    content:''; position:absolute; inset:0;
    background: linear-gradient(135deg, rgba(255,255,255,0.15) 0%, transparent 60%);
    border-radius: inherit;
  }
  .auth-btn::after {
    content:''; position:absolute;
    width:60px; height:100%; top:0; left:-80px;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.22), transparent);
    transform: skewX(-20deg); transition: left 0.55s ease;
  }
  .auth-btn:not(:disabled):hover::after { left: 110%; }
  .auth-btn:not(:disabled):hover {
    transform: translateY(-2px);
    box-shadow: 0 14px 36px rgba(99,60,255,0.5);
  }
  .auth-btn:not(:disabled):active { transform: translateY(0) scale(0.98); opacity:0.9; }
  .auth-btn:disabled { opacity:0.7; cursor:not-allowed; }
  .auth-btn .btn-spinner {
    display:inline-block; width:14px; height:14px;
    border:2px solid rgba(255,255,255,0.3); border-top-color:white;
    border-radius:50%; animation:spin 0.7s linear infinite;
    vertical-align:middle; margin-right:8px;
  }
  @keyframes spin { to { transform:rotate(360deg); } }
  .auth-footer {
    text-align:center; margin-top:28px;
    font-size:13px; color:rgba(255,255,255,0.3);
    animation: footerReveal 0.5s 0.56s cubic-bezier(0.16,1,0.3,1) both;
  }
  @keyframes footerReveal { from{opacity:0} to{opacity:1} }
  .auth-footer a {
    color:#a48aff; text-decoration:none; font-weight:500;
    transition:all 0.2s; position:relative;
  }
  .auth-footer a::after {
    content:''; position:absolute; bottom:-1px; left:0;
    width:0; height:1px; background:#a48aff; transition:width 0.2s;
  }
  .auth-footer a:hover { color:#c4acff; }
  .auth-footer a:hover::after { width:100%; }
  .error-msg {
    display:flex; align-items:center; gap:8px;
    padding:12px 16px;
    background:rgba(255,80,100,0.1); border:1px solid rgba(255,80,100,0.2);
    border-radius:10px; font-size:13px; color:#ff7a8a; margin-bottom:20px;
    animation:shake 0.4s cubic-bezier(0.36,0.07,0.19,0.97) both;
  }
  @keyframes shake {
    10%,90%{transform:translateX(-2px)} 20%,80%{transform:translateX(4px)}
    30%,50%,70%{transform:translateX(-4px)} 40%,60%{transform:translateX(4px)}
  }

  /* ════ TOAST ════ */
  .auth-toast-container {
    position:fixed; bottom:28px; right:28px;
    display:flex; flex-direction:column; gap:10px;
    z-index:9999; pointer-events:none;
  }
  .auth-toast {
    display:flex; align-items:center; gap:12px;
    padding:13px 18px;
    background:rgba(18,18,28,0.94); backdrop-filter:blur(20px);
    border-radius:14px; border:1px solid rgba(255,255,255,0.10);
    box-shadow:0 20px 60px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.04);
    pointer-events:all; min-width:260px; max-width:340px;
    position:relative; overflow:hidden;
    animation:toastIn 0.45s cubic-bezier(0.16,1,0.3,1) both;
  }
  .auth-toast.auth-toast--hiding { animation:toastOut 0.35s cubic-bezier(0.4,0,0.2,1) forwards; }
  @keyframes toastIn {
    from{opacity:0;transform:translateX(110%) scale(0.85);}
    to{opacity:1;transform:translateX(0) scale(1);}
  }
  @keyframes toastOut {
    from{opacity:1;transform:translateX(0) scale(1);max-height:80px;margin-bottom:0;}
    to{opacity:0;transform:translateX(110%) scale(0.85);max-height:0;margin-bottom:-10px;}
  }
  .auth-toast::after {
    content:''; position:absolute; bottom:0; left:0;
    height:2px; border-radius:0 0 14px 14px;
    animation:toastBar linear forwards;
  }
  .auth-toast--success{border-color:rgba(74,222,128,0.2);}
  .auth-toast--success::after{background:#4ade80;animation-duration:3s;}
  .auth-toast--error{border-color:rgba(255,80,100,0.2);}
  .auth-toast--error::after{background:#ff5064;animation-duration:4s;}
  .auth-toast--info{border-color:rgba(124,92,252,0.2);}
  .auth-toast--info::after{background:#7c5cfc;animation-duration:3s;}
  .auth-toast--warning{border-color:rgba(251,191,36,0.2);}
  .auth-toast--warning::after{background:#fbbf24;animation-duration:3.5s;}
  @keyframes toastBar{from{width:100%}to{width:0%}}
  .auth-toast-icon {
    width:32px; height:32px; border-radius:9px;
    display:flex; align-items:center; justify-content:center;
    font-size:15px; flex-shrink:0;
    animation:iconPop 0.4s 0.1s cubic-bezier(0.16,1,0.3,1) both;
  }
  @keyframes iconPop {
    from{transform:scale(0) rotate(-20deg);}
    to{transform:scale(1) rotate(0);}
  }
  .auth-toast--success .auth-toast-icon{background:rgba(74,222,128,0.12);color:#4ade80;}
  .auth-toast--error   .auth-toast-icon{background:rgba(255,80,100,0.12);color:#ff5064;}
  .auth-toast--info    .auth-toast-icon{background:rgba(124,92,252,0.12);color:#a48aff;}
  .auth-toast--warning .auth-toast-icon{background:rgba(251,191,36,0.12);color:#fbbf24;}
  .auth-toast-body{flex:1;min-width:0;}
  .auth-toast-title{font-size:13px;font-weight:500;color:rgba(255,255,255,0.88);margin-bottom:1px;}
  .auth-toast-msg{font-size:11.5px;color:rgba(255,255,255,0.4);line-height:1.4;}
  .auth-toast-close {
    width:22px; height:22px; border-radius:6px;
    display:flex; align-items:center; justify-content:center;
    background:transparent; border:none;
    color:rgba(255,255,255,0.25); cursor:pointer;
    font-size:14px; transition:all 0.15s; flex-shrink:0;
    font-family:'DM Sans',sans-serif; line-height:1;
  }
  .auth-toast-close:hover{background:rgba(255,255,255,0.08);color:rgba(255,255,255,0.6);}

  /* Responsive */
  @media (max-width:480px) {
    .auth-card{width:calc(100vw - 32px);padding:36px 24px;}
    .auth-title{font-size:30px;}
    .auth-toast-container{bottom:16px;right:12px;left:12px;}
    .auth-toast{min-width:unset;}
  }
  @media (min-width:1441px) {
    .auth-card{width:480px;padding:60px 52px;}
    .auth-title{font-size:46px;}
    .field-input{padding:16px 20px;font-size:15px;}
    .auth-btn{padding:17px;font-size:15px;}
  }
  @media (min-width:2561px) {
    .auth-card{width:640px;padding:80px 68px;border-radius:32px;}
    .auth-title{font-size:62px;} .auth-subtitle{font-size:18px;}
    .field-label{font-size:13px;}
    .field-input{padding:20px 26px;font-size:18px;border-radius:16px;}
    .auth-btn{padding:22px;font-size:18px;border-radius:16px;}
    .auth-badge{font-size:14px;padding:7px 18px;}
    .auth-footer{font-size:16px;margin-top:36px;}
    .auth-toast{min-width:360px;padding:18px 22px;border-radius:18px;}
    .auth-toast-title{font-size:16px;} .auth-toast-msg{font-size:14px;}
    .auth-toast-icon{width:42px;height:42px;font-size:20px;}
    .auth-toast-container{bottom:40px;right:40px;gap:14px;}
  }
`;

const ICONS = { success: "✓", error: "✕", info: "✦", warning: "⚠" };

const useToast = () => {
    const [toasts, setToasts] = useState([]);
    const idRef = useRef(0);
    const hide = useCallback((id) => {
        setToasts((ts) =>
            ts.map((t) => (t.id === id ? { ...t, hiding: true } : t)),
        );
        setTimeout(() => setToasts((ts) => ts.filter((t) => t.id !== id)), 380);
    }, []);
    const toast = useCallback(
        (type, title, msg, duration) => {
            const ms = duration ?? (type === "error" ? 4000 : 3000);
            const id = ++idRef.current;
            setToasts((ts) => [...ts, { id, type, title, msg, hiding: false }]);
            setTimeout(() => hide(id), ms);
            return id;
        },
        [hide],
    );
    return { toasts, toast, hide };
};

const ToastContainer = ({ toasts, onClose }) => (
    <div className="auth-toast-container">
        {toasts.map((t) => (
            <div
                key={t.id}
                className={`auth-toast auth-toast--${t.type}${t.hiding ? " auth-toast--hiding" : ""}`}
            >
                <div className="auth-toast-icon">{ICONS[t.type]}</div>
                <div className="auth-toast-body">
                    <div className="auth-toast-title">{t.title}</div>
                    {t.msg && <div className="auth-toast-msg">{t.msg}</div>}
                </div>
                <button
                    className="auth-toast-close"
                    onClick={() => onClose(t.id)}
                >
                    ×
                </button>
            </div>
        ))}
    </div>
);

/* ════════════════════════════════════
   REGISTER COMPONENT
════════════════════════════════════ */
const Register = () => {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [hasError, setHasError] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();
    const { toasts, toast, hide } = useToast();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setHasError(false);

        if (!username.trim()) {
            toast("warning", "Missing username", "Please choose a username.");
            setHasError(true);
            return;
        }
        if (username.trim().length < 3) {
            toast(
                "warning",
                "Username too short",
                "Must be at least 3 characters.",
            );
            setHasError(true);
            return;
        }
        if (!password) {
            toast("warning", "Missing password", "Please set a password.");
            setHasError(true);
            return;
        }
        if (password.length < 6) {
            toast(
                "warning",
                "Password too short",
                "Must be at least 6 characters.",
            );
            setHasError(true);
            return;
        }

        setLoading(true);
        toast("info", "Creating account…", "Setting up your workspace.");

        try {
            await register(username, password);
            toast("success", "Account created!", "Redirecting to login…");
            setTimeout(() => navigate("/login"), 900);
        } catch (err) {
            const msg =
                typeof err === "string"
                    ? err
                    : "Registration failed. Try a different username.";
            setError(msg);
            setHasError(true);
            toast("error", "Registration failed", msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <style>{styles}</style>
            <div className="auth-page">
                <div className="auth-grid" />
                <div className="auth-card">
                    <div className="auth-badge">Get Started</div>
                    <h1 className="auth-title">
                        Create
                        <br />
                        account.
                    </h1>
                    <p className="auth-subtitle">
                        Join us and start organizing your workspace.
                    </p>

                    {error && (
                        <div className="error-msg">
                            <svg
                                width="14"
                                height="14"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                            >
                                <circle cx="12" cy="12" r="10" />
                                <line x1="12" y1="8" x2="12" y2="12" />
                                <line x1="12" y1="16" x2="12.01" y2="16" />
                            </svg>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="field-group">
                            <div className="field-wrap">
                                <label className="field-label">Username</label>
                                <input
                                    className={`field-input${hasError && !username.trim() ? " field-error" : ""}`}
                                    type="text"
                                    placeholder="choose_a_username"
                                    value={username}
                                    onChange={(e) => {
                                        setUsername(e.target.value);
                                        setHasError(false);
                                        setError("");
                                    }}
                                    disabled={loading}
                                    required
                                />
                            </div>
                            <div className="field-wrap">
                                <label className="field-label">Password</label>
                                <input
                                    className={`field-input${hasError && !password ? " field-error" : ""}`}
                                    type="password"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => {
                                        setPassword(e.target.value);
                                        setHasError(false);
                                        setError("");
                                    }}
                                    disabled={loading}
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="auth-btn"
                            disabled={loading}
                        >
                            {loading && <span className="btn-spinner" />}
                            {loading ? "Creating account…" : "Create Account"}
                        </button>
                    </form>

                    <p className="auth-footer">
                        Already have an account?{" "}
                        <Link to="/login">Sign in</Link>
                    </p>
                </div>
            </div>

            <ToastContainer toasts={toasts} onClose={hide} />
        </>
    );
};

export default Register;
