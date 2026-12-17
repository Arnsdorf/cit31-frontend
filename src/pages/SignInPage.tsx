import { ApiError } from "../api/client";
import { useState } from "react";
import { Button, Container, Form, InputGroup } from "react-bootstrap";
import { signIn } from "../api/account";

// tokenet sendes videre til den side der bruger login
function SignInPage({ onLogin }: { onLogin: (token: string) => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  return (
    <Container fluid className="bg-light py-5 text-black">
      <div className="row g-0 col-12 col-lg-8 mx-auto border">
        <div className="col-md-5 bg-light p-4">
          <h2>citgruppe31</h2>
          <p>Movies and TV shows</p>
        </div>
        <div className="col-md-7 bg-white p-4">
          <h1>Log in</h1>
          <Form onSubmit={async (event) => {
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
            } catch (error) {
              setError(error instanceof ApiError && error.status === 401
                ? "Incorrect username or password. Check capitalization and try again."
                : "Sign in failed. Please try again.");
            } finally {
              setLoading(false);
            }
          }}>
            <Form.Group className="mb-3" controlId="username">
              <Form.Label>Username</Form.Label>
              <Form.Control placeholder="Enter your username" value={username} onChange={(event) => setUsername(event.target.value)} />
            </Form.Group>
            <Form.Group className="mb-3" controlId="password">
              <Form.Label>Password</Form.Label>
              <InputGroup>
                <Form.Control placeholder="Enter your password" type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} />
                <Button variant="dark" className="bg-black border-black" type="button" onClick={() => setShowPassword(!showPassword)}>{showPassword ? "Hide" : "Show"}</Button>
              </InputGroup>
            </Form.Group>
            <Button className="w-100 bg-black border-black" variant="dark" type="submit" disabled={loading}>{loading ? "Signing in..." : "Sign in"}</Button>
            {error && <p role="alert">{error}</p>}
            {success && <p role="status">Sign in successful.</p>}
          </Form>
        </div>
      </div>
    </Container>
  );
}

export default SignInPage;
