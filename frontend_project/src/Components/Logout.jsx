import React from "react";

function Logout({ setPage }) {
  const handleLogout = async () => {
    try {
      await fetch("http://localhost:5000/api/logout", {
        method: "POST",
        credentials: "include",
      });
      setPage("Login");
    } catch (error) {
      console.error("Logout error:", error);
      setPage("Login");
    }
  };

  return (
    <button
      onClick={handleLogout}
      className="w-full text-left px-6 py-3 bg-red-600 hover:bg-red-700 transition text-white"
    >
      🚪 Logout
    </button>
  );
}

export default Logout;