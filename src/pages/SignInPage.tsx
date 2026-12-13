import { useState } from "react";
import { signIn } from "../api/account";

function SignInPage({ onLogin }: { onLogin: (token: string) => void }) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);

    return (
        <div>
            <h1>Sign in</h1>
            <form onSubmit={async (event) => {
                // så siden ikke reloader
                event.preventDefault();
                if (loading) return;
                setSuccess(false);
                setError("");

                if (!username.trim() || !password) {
                    setError("Enter your username and password.");
                    return;
                }

                setLoading(true);
                try {
                    const result = await signIn({ username, password });
                    setPassword("");
                    onLogin(result.token);
                    setSuccess(true);
                } catch {
                    setError("Sign in failed. Please try again.");
                } finally {
                    setLoading(false);
                }
            }}>
                <label>
                    Username
                    <input value={username} onChange={(event) => setUsername(event.target.value)} />
                </label>
                <label>
                    Password
                    <input type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} />
                </label>
                <button type="button" onClick={() => setShowPassword(!showPassword)}>{showPassword ? "Hide" : "Show"}</button>
                <button type="submit" disabled={loading}>{loading ? "Signing in..." : "Sign in"}</button>
                {error && <p role="alert">{error}</p>}
                {success && <p role="status">Sign in successful.</p>}
            </form>
        </div>
    );
}

export default SignInPage;