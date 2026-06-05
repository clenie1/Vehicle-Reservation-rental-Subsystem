import { useState } from "react";
import Home from "./Home";
import Customers from "./Customers";
import Vehicles from "./Vehicles";
import ReservationRental from "./Reservation&rental";
import Reports from "./Reports";

function Dashboard({ setPage }) {
  const [currentPage, setCurrentPage] = useState("Home");

  return (
    <div className="min-h-screen bg-gray-100 flex">
      <div className="bg-blue-800 text-white w-64 fixed h-full shadow-xl">
        {/* Logo / Header */}
        <div className="p-6 text-xl font-bold border-b border-blue-700">
          🚗 VRS System
        </div>
        
        {/* Navigation Menu */}
        <nav className="mt-6">
          <button
            onClick={() => setCurrentPage("Home")}
            className={`w-full text-left px-6 py-3 hover:bg-blue-700 transition flex items-center gap-3 ${
              currentPage === "Home" ? "bg-blue-700 border-l-4 border-white" : ""
            }`}
          >
            <span className="text-xl">🏠</span>
            <span>Home</span>
          </button>
          
          <button
            onClick={() => setCurrentPage("Customers")}
            className={`w-full text-left px-6 py-3 hover:bg-blue-700 transition flex items-center gap-3 ${
              currentPage === "Customers" ? "bg-blue-700 border-l-4 border-white" : ""
            }`}
          >
            <span className="text-xl">👥</span>
            <span>Customers</span>
          </button>
          
          <button
            onClick={() => setCurrentPage("Vehicles")}
            className={`w-full text-left px-6 py-3 hover:bg-blue-700 transition flex items-center gap-3 ${
              currentPage === "Vehicles" ? "bg-blue-700 border-l-4 border-white" : ""
            }`}
          >
            <span className="text-xl">🚗</span>
            <span>Vehicles</span>
          </button>
          
          <button
            onClick={() => setCurrentPage("Reservations")}
            className={`w-full text-left px-6 py-3 hover:bg-blue-700 transition flex items-center gap-3 ${
              currentPage === "Reservations" ? "bg-blue-700 border-l-4 border-white" : ""
            }`}
          >
            <span className="text-xl">📅</span>
            <span>Reservations</span>
          </button>
          
          <button
            onClick={() => setCurrentPage("Reports")}
            className={`w-full text-left px-6 py-3 hover:bg-blue-700 transition flex items-center gap-3 ${
              currentPage === "Reports" ? "bg-blue-700 border-l-4 border-white" : ""
            }`}
          >
            <span className="text-xl">📊</span>
            <span>Reports</span>
          </button>
        </nav>
        
        {/* Logout Button - Hepfo ya Sidebar */}
        <div className="absolute bottom-0 w-full p-4 border-t border-blue-700">
          <button
            onClick={() => setPage("Login")}
            className="w-full text-left px-4 py-3 hover:bg-red-600 transition flex items-center gap-3 rounded-lg"
          >
            <span className="text-xl">🔓</span>
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Main Content - Ibi ni ho hagaragara ibyo uhitiye kuri sidebar */}
      <div className="ml-64 p-8 w-full">
        {currentPage === "Home" && <Home setPage={setPage} />}
        {currentPage === "Customers" && <Customers setPage={setPage} />}
        {currentPage === "Vehicles" && <Vehicles setPage={setPage} />}
        {currentPage === "Reservations" && <ReservationRental setPage={setPage} />}
        {currentPage === "Reports" && <Reports setPage={setPage} />}
      </div>
    </div>
  );
}

export default Dashboard;