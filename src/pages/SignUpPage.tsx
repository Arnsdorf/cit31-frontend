import { useState } from "react";

function SignUpPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  return (
    <div>
      <h1>Sign up</h1>
      <form onSubmit={(event) => {
        // så siden ikke reloader
        event.preventDefault();
      }}>
        <label>
          Username
          <input value={username} onChange={(event) => setUsername(event.target.value)} />
        </label>
        <label>
          Password
          <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
        </label>
        <button type="submit">Sign up</button>
      </form>
    </div>
  );
}

export default SignUpPage;
