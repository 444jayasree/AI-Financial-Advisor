import { useEffect, useState } from "react";

function App() {
  const [message, setMessage] = useState("Connecting to backend...");

  useEffect(() => {
    fetch("http://localhost:8080/api/profile")
      .then((response) => response.text())
      .then((data) => {
        setMessage(data);
      })
      .catch((error) => {
        console.error(error);
        setMessage("Backend connection failed!");
      });
  }, []);

  return (
    <div>
      <h1>AI Financial Advisor</h1>
      <p>{message}</p>
    </div>
  );
}

export default App;