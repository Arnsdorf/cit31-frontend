import { useState } from "react";
import { signIn } from "../api/account";

function SignInPage({ onLogin }: { onLogin: (token: string) => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  return (
    <div>
      <h1>Sign in</h1>
      <form onSubmit={async (event) => {
        // så siden ikke reloader
        event.preventDefault();
        if (loading) return;

        setLoading(true);
        setError(false);
        try {
          const result = await signIn({ username, password });
          setPassword("");
          onLogin(result.token);
        } catch {
          setError(true);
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
          <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
        </label>
        <button type="submit" disabled={loading}>{loading ? "Signing in..." : "Sign in"}</button>
        {error && <p role="alert">Sign in failed. Please try again.</p>}
      </form>
    </div>
  );
}

export default SignInPage;
