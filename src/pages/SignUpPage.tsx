import { useState } from "react";
import { Button, Container, Form, InputGroup } from "react-bootstrap";
import { signUp } from "../api/account";
import { ApiError } from "../api/client";

function SignUpPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  return (
    <Container fluid className="bg-light py-5 text-black">
      <div className="row g-0 col-12 col-lg-8 mx-auto border">
        <div className="col-md-5 bg-light p-4">
          <h2>citgruppe31</h2>
          <p>Movies and TV shows</p>
        </div>
        <div className="col-md-7 bg-white p-4">
          <h1>Create account</h1>
          <Form onSubmit={async (event) => {
            // så siden ikke reloader
            event.preventDefault();
            if (loading) return;

            if (username.trim().length === 0 || username.trim().length > 100) {
              setMessage("Username must be between 1 and 100 characters.");
              return;
            }
            // nogle tegn fylder mere end én byte
            const passwordBytes = new TextEncoder().encode(password).length;
            if (password.length < 8 || passwordBytes > 72) {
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
            <Form.Group className="mb-3" controlId="username">
              <Form.Label>Username</Form.Label>
              <Form.Control placeholder="Choose a username" value={username} onChange={(event) => setUsername(event.target.value)} />
            </Form.Group>
            <Form.Group className="mb-3" controlId="password">
              <Form.Label>Password</Form.Label>
              <InputGroup>
                <Form.Control placeholder="Choose a password" type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} />
                <Button variant="dark" className="bg-black border-black" type="button" onClick={() => setShowPassword(!showPassword)}>{showPassword ? "Hide" : "Show"}</Button>
              </InputGroup>
            </Form.Group>
            <Button className="w-100 bg-black border-black" variant="dark" type="submit" disabled={loading}>{loading ? "Signing up..." : "Create account"}</Button>
            {message && <p role="status">{message}</p>}
          </Form>
        </div>
      </div>
    </Container>
  );
}

export default SignUpPage;
