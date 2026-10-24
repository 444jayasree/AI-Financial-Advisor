
import { useState } from "react";

function BackendTest() {
  const [message, setMessage] = useState("");

  const createProfile = async () => {
    try {
      const response = await fetch("http://localhost:8080/api/profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName: "Test User",
          email: "testuser@example.com",
          phone: "9000000000",
          occupation: "Student",
        }),
      });

      const data = await response.json();

      setMessage(JSON.stringify(data, null, 2));
    } catch (error) {
      console.error(error);
      setMessage("Failed to create profile");
    }
  };

  return (
    <div>
      <h2>Backend Connection Test</h2>

      <button onClick={createProfile}>
        Create Test Profile
      </button>

      <pre>{message}</pre>
    </div>
  );
}

export default BackendTest;
