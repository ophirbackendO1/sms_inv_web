import { useState } from "react";
import {
    LuUserCheck,
    LuKeyRound,
    LuLock,
    LuEye,
    LuEyeOff,
    LuLogIn,
    LuSave,
} from "react-icons/lu";
import { router } from "@inertiajs/react";
import {logo} from "../Assets/Index"

const inputClass =
    "h-14 w-full rounded-2xl border border-white/25 bg-[#059669]/40 text-[15px] font-medium text-white caret-white placeholder-white/50 outline-none transition focus:border-yellow-300/70 focus:ring-2 focus:ring-yellow-300/30 autofill:shadow-[inset_0_0_0_1000px_#047857] autofill:[-webkit-text-fill-color:#fff]";

function PasswordField({
    id,
    name,
    label,
    placeholder,
    value,
    onChange,
    show,
    onToggle,
    minLength,
}) {
    return (
        <div>
            <label
                htmlFor={id}
                className="mb-2 block text-[13px] font-bold text-yellow-300"
            >
                {label}
            </label>
            <div className="relative">
                <LuLock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-white/60" />
                <input
                    id={id}
                    name={name}
                    type={show ? "text" : "password"}
                    placeholder={placeholder}
                    value={value}
                    onChange={onChange}
                    required
                    minLength={minLength}
                    className={`${inputClass} pl-12 pr-12`}
                />
                <button
                    type="button"
                    onClick={onToggle}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-white/70 transition hover:text-white"
                    aria-label={show ? "Hide password" : "Show password"}
                >
                    {show ? (
                        <LuEyeOff className="h-5 w-5" />
                    ) : (
                        <LuEye className="h-5 w-5" />
                    )}
                </button>
            </div>
        </div>
    );
}

export default function Login() {
    const [mode, setMode] = useState("login");
    const [form, setForm] = useState({
        email: "",
        password: "",
        password_confirmation: "",
    });
    const [show, setShow] = useState({ password: false, confirm: false });
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const isChange = mode === "change";

    const handleChange = (e) =>
        setForm({ ...form, [e.target.name]: e.target.value });

    const switchMode = () => {
        setMode(isChange ? "login" : "change");
        setForm({ email: "", password: "", password_confirmation: "" });
        setShow({ password: false, confirm: false });
        setError("");
        setSuccess("");
    };

    const handleLogin = async () => {
        setError("");
        setLoading(true);
        try {
            const response = await axios.post("/login", {
                email: form.email,
                password: form.password,
            });
            if (response.data.status == 404 || response.data.status == 401) {
                setMessage(response.data.message);
                console.log("message", message);
            } else {
                localStorage.setItem(
                    "user",
                    JSON.stringify(response.data.data.user),
                );
                localStorage.setItem("sessionId", response.data.data.sessionId);
                console.log("user", response.data.data.user);
                router.visit("/dashboard");
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleChangePassword = async () => {
        if (form.password !== form.password_confirmation) {
            setError("Passwords do not match.");
            return;
        }
        const response = await axios.post("/change_password", {
            email: form.email,
            password: form.password,
            password_confirmation: form.password_confirmation,
        });
        if (response.data.status == 404 || response.data.status == 401) {
            setError(response.data.message);
        } else {
            setSuccess(
                response.data.message || "Password changed successfully.",
            );
            setTimeout(switchMode, 1500);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");
        setLoading(true);

        try {
            if (isChange) await handleChangePassword();
            else await handleLogin();
        } catch (err) {
            setError(err.response?.data?.message || err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[linear-gradient(135deg,#064e3b_0%,#047857_55%,#10b981_100%)] px-4 font-quicksand">
            <div className="relative w-full max-w-[552px]">
                <div className="mb-6 text-center">
                    <img src={logo} alt="Ophir IT Solutions logo" className="h-16 inline-block " />
                    <h1 className="text-[2.5rem] font-bold leading-tight text-amber-200 drop-shadow-[0_2px_6px_rgba(0,0,0,0.3)]">
                        Ophir Business Management
                    </h1>
                    <p className="mt-1 text-sm font-medium text-white/90">
                        {isChange
                            ? "Enter your email and choose a new password."
                            : "Please sign in to your account to continue."}
                    </p>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="space-y-5 rounded-[1.75rem] border border-white/20 bg-[#065f46]/40 p-9 shadow-[0_20px_50px_rgba(0,0,0,0.25)] backdrop-blur-md"
                >
                    <div>
                        <label
                            htmlFor="email"
                            className="mb-2 block text-[13px] font-bold text-yellow-300"
                        >
                            Email
                        </label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            placeholder="Enter your email"
                            value={form.email}
                            onChange={handleChange}
                            required
                            className={`${inputClass} px-4`}
                        />
                    </div>

                    <PasswordField
                        id="password"
                        name="password"
                        label={isChange ? "New Password" : "Password"}
                        placeholder={
                            isChange
                                ? "Enter new password"
                                : "Enter your password"
                        }
                        value={form.password}
                        onChange={handleChange}
                        show={show.password}
                        onToggle={() =>
                            setShow((s) => ({ ...s, password: !s.password }))
                        }
                        minLength={isChange ? 8 : undefined}
                    />

                    {isChange && (
                        <PasswordField
                            id="password_confirmation"
                            name="password_confirmation"
                            label="Confirm Password"
                            placeholder="Re-enter new password"
                            value={form.password_confirmation}
                            onChange={handleChange}
                            show={show.confirm}
                            onToggle={() =>
                                setShow((s) => ({ ...s, confirm: !s.confirm }))
                            }
                            minLength={8}
                        />
                    )}

                    {error && (
                        <p className="rounded-lg bg-red-500/20 px-3 py-2 text-sm text-red-100">
                            {error}
                        </p>
                    )}
                    {success && (
                        <p className="rounded-lg bg-green-500/20 px-3 py-2 text-sm text-green-100">
                            {success}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="flex h-[53px] w-full items-center justify-center gap-2 rounded-xl bg-white text-sm font-bold text-emerald-900 shadow-lg transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-70"
                    >
                        {isChange ? (
                            <LuSave className="h-4 w-4" />
                        ) : (
                            <LuLogIn className="h-4 w-4" />
                        )}
                        {loading
                            ? isChange
                                ? "Saving..."
                                : "Signing in..."
                            : isChange
                              ? "Change Password"
                              : "Sign In"}
                    </button>

                    <button
                        type="button"
                        onClick={switchMode}
                        className="block w-full text-center text-sm font-semibold text-white/80 transition hover:text-yellow-300"
                    >
                        {isChange ? "Back to Sign In" : "Change password?"}
                    </button>
                </form>
            </div>
        </div>
    );
}
