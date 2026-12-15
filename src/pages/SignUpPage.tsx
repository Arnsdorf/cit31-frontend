import { useState } from "react";
import { signUp } from "../api/account";
import { ApiError } from "../api/client";

function SignUpPage() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    return (
        <div>
            <h1>Sign up</h1>
            <form onSubmit={async (event) => {
                // så siden ikke reloader
                event.preventDefault();
                if (loading) return;

                if (username.trim().length === 0 || username.trim().length > 100) {
                    setMessage("Username must be between 1 and 100 characters.");
                    return;
                }
                if (password.length < 8 || new TextEncoder().encode(password).length > 72) {
                    setMessage("Password must be at least 8 characters and at most 72 bytes.");
                    return;
                }

                setLoading(true);
                setMessage("");
                try {
                    await signUp({ username, password });
                    setPassword("");
                    setMessage("Registration successful.");
                } catch (error) {
                    if (error instanceof ApiError && error.status === 409 && error.message === "Username already exists") {
                        setMessage("Username is already taken.");
                    } else if (error instanceof TypeError) {
                        setMessage("Could not connect. Please check your connection and try again.");
                    } else {
                        setMessage("Registration failed. Please try again.");
                    }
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
                <button type="submit" disabled={loading}>{loading ? "Signing up..." : "Sign up"}</button>
                {message && <p role="status">{message}</p>}
            </form>
        </div>
    );
}

export default SignUpPage;