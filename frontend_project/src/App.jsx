import { useState } from "react";
import Login from "./Components/Login";
import Create_account from "./Components/Create_account";
import Dashboard from "./Components/Dashboard";

function App() {
  const [page, setPage] = useState("Login");

  return (
    <div>
      {page === "Login" && <Login setPage={setPage} />}
      {page === "Create_account" && <Create_account setPage={setPage} />}
      {page === "Dashboard" && <Dashboard setPage={setPage} />}
    </div>
  );
}

export default App;