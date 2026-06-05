import { useState, useEffect } from "react";

function Home({ setPage }) {
  const [stats, setStats] = useState({
    total_customers: 0,
    total_vehicles: 0,
    total_reservations: 0,
    active_rentals: 0,
    total_revenue: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/stats", {
        credentials: "include"
      });
      const data = await response.json();
      
      if (data.success) {
        setStats(data.data);
      } else {
        setError(data.message);
      }
    } catch (err) {
      console.error("Error fetching stats:", err);
      setError("Failed to load statistics");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-xl text-gray-500">Loading dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-6 py-4 rounded-lg">
        <p className="font-bold">Error</p>
        <p>{error}</p>
        <button 
          onClick={fetchStats}
          className="mt-4 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1  className="text-3xl font-bold text-gray-800"><u>Welcome to vehicles Rental&Reservation Subsystem</u></h1><br></br>
        <h1 className="text-3xl font-bold text-gray-800">Dashboard Overview</h1>
        <p className="text-gray-500 mt-1">Welcome to Vehicle Rental & Reservation System</p>
      </div>

      {/* Statistics Cards - 5 cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        {/* Card 1: Total Customers */}
        <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition">
          <div className="flex items-center justify-between mb-3">
            <div className="text-blue-500 text-2xl">👥</div>
            <div className="text-xs text-gray-400">Total</div>
          </div>
          <div className="text-2xl font-bold text-blue-600">
            {stats.total_customers}
          </div>
          <div className="text-sm text-gray-500 mt-2">Total Customers</div>
          <div className="text-xs text-gray-400">Registered customers</div>
        </div>

        {/* Card 2: Total Vehicles */}
        <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition">
          <div className="flex items-center justify-between mb-3">
            <div className="text-green-500 text-2xl">🚗</div>
            <div className="text-xs text-gray-400">Total</div>
          </div>
          <div className="text-2xl font-bold text-green-600">
            {stats.total_vehicles}
          </div>
          <div className="text-sm text-gray-500 mt-2">Total Vehicles</div>
          <div className="text-xs text-gray-400">Available vehicles</div>
        </div>

        {/* Card 3: Total Reservations */}
        <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition">
          <div className="flex items-center justify-between mb-3">
            <div className="text-purple-500 text-2xl">📅</div>
            <div className="text-xs text-gray-400">Total</div>
          </div>
          <div className="text-2xl font-bold text-purple-600">
            {stats.total_reservations}
          </div>
          <div className="text-sm text-gray-500 mt-2">Total Reservations</div>
          <div className="text-xs text-gray-400">Total bookings made</div>
        </div>

        {/* Card 4: Active Rentals */}
        <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition">
          <div className="flex items-center justify-between mb-3">
            <div className="text-orange-500 text-2xl">⚡</div>
            <div className="text-xs text-gray-400">Active</div>
          </div>
          <div className="text-2xl font-bold text-orange-600">
            {stats.active_rentals}
          </div>
          <div className="text-sm text-gray-500 mt-2">Active Rentals</div>
          <div className="text-xs text-gray-400">Currently rented</div>
        </div>

        {/* Card 5: Total Revenue */}
        <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition">
          <div className="flex items-center justify-between mb-3">
            <div className="text-emerald-500 text-2xl">💰</div>
            <div className="text-xs text-gray-400">Total</div>
          </div>
          <div className="text-2xl font-bold text-emerald-600">
            ${stats.total_revenue?.toLocaleString()}
          </div>
          <div className="text-sm text-gray-500 mt-2">Total Revenue</div>
          <div className="text-xs text-gray-400">Total income from rentals</div>
        </div>
      </div>

      {/* Quick Actions Section */}
      <div className="mt-12">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Add Customer */}
          <div className="bg-gradient-to-r from-blue-50 to-white rounded-xl shadow-md p-6 border border-blue-100">
            <div className="text-3xl mb-3">➕</div>
            <div className="text-lg font-semibold text-blue-700 mb-2">Add Customer</div>
            <div className="text-gray-500 text-sm">Register a new customer to the system</div>
          </div>
          
          {/* Add Vehicle */}
          <div className="bg-gradient-to-r from-green-50 to-white rounded-xl shadow-md p-6 border border-green-100">
            <div className="text-3xl mb-3">🚗</div>
            <div className="text-lg font-semibold text-green-700 mb-2">Add Vehicle</div>
            <div className="text-gray-500 text-sm">Add a new vehicle to your fleet</div>
          </div>
          
          {/* New Reservation */}
          <div className="bg-gradient-to-r from-purple-50 to-white rounded-xl shadow-md p-6 border border-purple-100">
            <div className="text-3xl mb-3">📅</div>
            <div className="text-lg font-semibold text-purple-700 mb-2">New Reservation</div>
            <div className="text-gray-500 text-sm">Create a new booking or rental</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;