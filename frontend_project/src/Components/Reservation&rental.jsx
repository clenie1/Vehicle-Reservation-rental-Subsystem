import React, { useState, useEffect } from "react";

function ReservationRental({ setPage }) {
  const [reservations, setReservations] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    customer_id: "",
    vehicle_plate: "",
    user_name: "",
    reservation_date: new Date().toISOString().split('T')[0],
    start_date: "",
    end_date: "",
    reservation_status: "Pending",
    rental_date: "",
    return_date: "",
    rental_fee: "",
    rental_status: "Pending"
  });
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchReservations();
    fetchCustomers();
    fetchVehicles();
  }, []);

  const fetchReservations = async () => {
    try {
      setLoading(true);
      const response = await fetch("http://localhost:5000/api/reservations", {
        credentials: "include"
      });
      const data = await response.json();
      
      console.log("Reservations API Response:", data);
      
      if (data.success && Array.isArray(data.data)) {
        setReservations(data.data);
      } else if (Array.isArray(data)) {
        setReservations(data);
      } else {
        setReservations([]);
      }
    } catch (error) {
      console.error("Error fetching reservations:", error);
      setError("Failed to load reservations");
      setReservations([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomers = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/customers", {
        credentials: "include"
      });
      const data = await response.json();
      
      if (data.success && Array.isArray(data.data)) {
        setCustomers(data.data);
      } else if (Array.isArray(data)) {
        setCustomers(data);
      } else {
        setCustomers([]);
      }
    } catch (error) {
      console.error("Error fetching customers:", error);
      setCustomers([]);
    }
  };

  const fetchVehicles = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/vehicles", {
        credentials: "include"
      });
      const data = await response.json();
      
      if (data.success && Array.isArray(data.data)) {
        setVehicles(data.data);
      } else if (Array.isArray(data)) {
        setVehicles(data);
      } else {
        setVehicles([]);
      }
    } catch (error) {
      console.error("Error fetching vehicles:", error);
      setVehicles([]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    
    // Validate form data
    if (!formData.customer_id) {
      setError("Please select a customer");
      return;
    }
    if (!formData.vehicle_plate) {
      setError("Please select a vehicle");
      return;
    }
    if (!formData.start_date) {
      setError("Please select start date");
      return;
    }
    if (!formData.end_date) {
      setError("Please select end date");
      return;
    }
    
    try {
      const url = editingId 
        ? `http://localhost:5000/api/reservations/${editingId}`
        : "http://localhost:5000/api/reservations";
      const method = editingId ? "PUT" : "POST";

      const submitData = { 
        customer_id: formData.customer_id,
        vehicle_plate: formData.vehicle_plate,
        user_name: "admin",
        reservation_date: formData.reservation_date || new Date().toISOString().split('T')[0],
        start_date: formData.start_date,
        end_date: formData.end_date,
        reservation_status: formData.reservation_status || "Pending",
        rental_date: formData.rental_date || null,
        return_date: formData.return_date || null,
        rental_fee: parseFloat(formData.rental_fee) || 0,
        rental_status: formData.rental_status || "Pending"
      };

      console.log("Submitting reservation data:", submitData);

      const response = await fetch(url, {
        method: method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(submitData)
      });

      const data = await response.json();
      console.log("Server response:", data);

      if (response.ok && data.success) {
        alert(editingId ? "Reservation updated successfully" : "Reservation created successfully");
        fetchReservations();
        resetForm();
      } else {
        setError(data.message || data.error || "Failed to save reservation");
        alert(data.message || data.error || "Failed to save reservation");
      }
    } catch (error) {
      console.error("Error saving reservation:", error);
      setError("Failed to save reservation: " + error.message);
      alert("Failed to save reservation");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this reservation?")) {
      try {
        const response = await fetch(`http://localhost:5000/api/reservations/${id}`, {
          method: "DELETE",
          credentials: "include"
        });
        
        const data = await response.json();
        
        if (response.ok && data.success) {
          alert("Reservation deleted successfully");
          fetchReservations();
        } else {
          alert(data.message || "Failed to delete reservation");
        }
      } catch (error) {
        console.error("Error deleting reservation:", error);
        alert("Failed to delete reservation");
      }
    }
  };

  const handleEdit = (reservation) => {
    setFormData({
      customer_id: reservation.customer_id || "",
      vehicle_plate: reservation.vehicle_plate || "",
      user_name: reservation.user_name || "",
      reservation_date: reservation.reservation_date || new Date().toISOString().split('T')[0],
      start_date: reservation.start_date || "",
      end_date: reservation.end_date || "",
      reservation_status: reservation.reservation_status || "Pending",
      rental_date: reservation.rental_date || "",
      return_date: reservation.return_date || "",
      rental_fee: reservation.rental_fee || "",
      rental_status: reservation.rental_status || "Pending"
    });
    setEditingId(reservation.reservation_rental_id);
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({
      customer_id: "",
      vehicle_plate: "",
      user_name: "",
      reservation_date: new Date().toISOString().split('T')[0],
      start_date: "",
      end_date: "",
      reservation_status: "Pending",
      rental_date: "",
      return_date: "",
      rental_fee: "",
      rental_status: "Pending"
    });
    setEditingId(null);
    setShowForm(false);
    setError(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-xl">Loading reservations...</div>
      </div>
    );
  }

  return (
    <div>
      {/* Header with Title and Add Button */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Reservations & Rentals Management Form</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          {showForm ? "Cancel" : "+ New Reservation"}
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          <strong>Error:</strong> {error}
        </div>
      )}

      {/* Reservation Form */}
      {showForm && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">{editingId ? "Edit Reservation" : "New Reservation"}</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2">Customer *</label>
              <select
                value={formData.customer_id}
                onChange={(e) => setFormData({...formData, customer_id: e.target.value})}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select Customer</option>
                {customers.map(customer => (
                  <option key={customer.national_id} value={customer.national_id}>
                    {customer.full_name} - {customer.national_id}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2">Vehicle *</label>
              <select
                value={formData.vehicle_plate}
                onChange={(e) => setFormData({...formData, vehicle_plate: e.target.value})}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select Vehicle</option>
                {vehicles.map(vehicle => (
                  <option key={vehicle.plate_number} value={vehicle.plate_number}>
                    {vehicle.brand} {vehicle.model} - {vehicle.plate_number}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2">Start Date *</label>
              <input
                type="date"
                value={formData.start_date}
                onChange={(e) => setFormData({...formData, start_date: e.target.value})}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2">End Date *</label>
              <input
                type="date"
                value={formData.end_date}
                onChange={(e) => setFormData({...formData, end_date: e.target.value})}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2">Reservation Status</label>
              <select
                value={formData.reservation_status}
                onChange={(e) => setFormData({...formData, reservation_status: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Pending">Pending</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2">Rental Fee ($)</label>
              <input
                type="number"
                step="0.01"
                placeholder="Rental Fee"
                value={formData.rental_fee}
                onChange={(e) => setFormData({...formData, rental_fee: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2">Rental Status</label>
              <select
                value={formData.rental_status}
                onChange={(e) => setFormData({...formData, rental_status: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Pending">Pending</option>
                <option value="Active">Active</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <div className="md:col-span-2 flex gap-2 mt-2">
              <button type="submit" className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition">
                {editingId ? "Update" : "Save"}
              </button>
              <button type="button" onClick={resetForm} className="flex-1 bg-gray-500 text-white py-2 rounded-lg hover:bg-gray-600 transition">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reservations Table */}
      <div className="bg-white rounded-lg shadow-md overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vehicle</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Start Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">End Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rental Fee</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reservation Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rental Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {reservations.length === 0 ? (
              <tr>
                <td colSpan="9" className="px-6 py-8 text-center text-gray-500">
                  No reservations found. Click "+ New Reservation" to create one.
                </td>
              </tr>
            ) : (
              reservations.map((reservation) => (
                <tr key={reservation.reservation_rental_id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {reservation.reservation_rental_id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {reservation.customer_name || reservation.customer_id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {reservation.vehicle_brand} {reservation.vehicle_model}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {reservation.start_date}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {reservation.end_date}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ${reservation.rental_fee}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      reservation.reservation_status === 'Confirmed' ? 'bg-green-100 text-green-800' :
                      reservation.reservation_status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {reservation.reservation_status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      reservation.rental_status === 'Active' ? 'bg-green-100 text-green-800' :
                      reservation.rental_status === 'Completed' ? 'bg-blue-100 text-blue-800' :
                      reservation.rental_status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {reservation.rental_status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button onClick={() => handleEdit(reservation)} className="text-blue-600 hover:text-blue-900 mr-3">
                      Edit
                    </button>
                    <button onClick={() => handleDelete(reservation.reservation_rental_id)} className="text-red-600 hover:text-red-900">
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ReservationRental;