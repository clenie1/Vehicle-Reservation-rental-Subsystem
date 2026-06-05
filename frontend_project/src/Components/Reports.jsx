import React, { useState, useEffect } from "react";

function Reports({ setPage }) {
  const [reportData, setReportData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterType, setFilterType] = useState("all");
  const [dateRange, setDateRange] = useState({
    start: "",
    end: ""
  });

  useEffect(() => {
    fetchReportData();
  }, []);

  const fetchReportData = async () => {
    try {
      setLoading(true);
      
      const response = await fetch("http://localhost:5000/api/reservations", {
        credentials: "include"
      });
      
      const data = await response.json();
      console.log("Report API Response:", data);
      
      let reservations = [];
      
      if (data && typeof data === 'object') {
        if (data.success === true && Array.isArray(data.data)) {
          reservations = data.data;
        } else if (Array.isArray(data)) {
          reservations = data;
        } else if (data.data && Array.isArray(data.data)) {
          reservations = data.data;
        } else if (data.reservations && Array.isArray(data.reservations)) {
          reservations = data.reservations;
        } else {
          console.warn("Unexpected data format:", data);
          reservations = [];
        }
      } else {
        reservations = [];
      }
      
      console.log("Extracted reservations array:", reservations);
      console.log("Is array?", Array.isArray(reservations));
      
      const formattedReport = reservations.map(reservation => ({
        customer_fullname: reservation.customer_name || reservation.customer_fullname || "N/A",
        customer_national_id: reservation.customer_id || reservation.national_id || "N/A",
        customer_phone: reservation.customer_phone || reservation.phone || "N/A",
        vehicle_plate: reservation.vehicle_plate || reservation.plate_number || "N/A",
        vehicle_brand: reservation.vehicle_brand || reservation.brand || "N/A",
        vehicle_model: reservation.vehicle_model || reservation.model || "N/A",
        vehicle_year: reservation.vehicle_year || reservation.year || "N/A",
        vehicle_type: reservation.vehicle_type || reservation.type || "N/A",
        reservation_date: reservation.reservation_date || "N/A",
        rental_start_date: reservation.start_date || "N/A",
        rental_end_date: reservation.end_date || "N/A",
        reservation_status: reservation.reservation_status || "N/A",
        rental_date: reservation.rental_date || "N/A",
        return_date: reservation.return_date || "N/A",
        rental_fee: reservation.rental_fee || 0,
        rental_status: reservation.rental_status || "N/A"
      }));
      
      setReportData(formattedReport);
      
    } catch (err) {
      console.error("Error fetching report data:", err);
      setError("Failed to load report data: " + err.message);
      setReportData([]);
    } finally {
      setLoading(false);
    }
  };

  const getFilteredData = () => {
    if (!Array.isArray(reportData) || reportData.length === 0) {
      return [];
    }
    
    let filtered = [...reportData];
    
    if (filterType !== "all") {
      filtered = filtered.filter(item => 
        item.reservation_status === filterType || 
        item.rental_status === filterType
      );
    }
    
    if (dateRange.start) {
      filtered = filtered.filter(item => item.rental_start_date >= dateRange.start);
    }
    if (dateRange.end) {
      filtered = filtered.filter(item => item.rental_end_date <= dateRange.end);
    }
    
    return filtered;
  };

  const getStatistics = () => {
    const filtered = getFilteredData();
    
    const totalReservations = filtered.length;
    const totalRevenue = filtered.reduce((sum, item) => sum + (parseFloat(item.rental_fee) || 0), 0);
    const activeRentals = filtered.filter(item => item.rental_status === "Active").length;
    const completedRentals = filtered.filter(item => item.rental_status === "Completed").length;
    const pendingReservations = filtered.filter(item => item.reservation_status === "Pending").length;
    const confirmedReservations = filtered.filter(item => item.reservation_status === "Confirmed").length;
    
    return {
      totalReservations,
      totalRevenue,
      activeRentals,
      completedRentals,
      pendingReservations,
      confirmedReservations
    };
  };

  const exportToCSV = () => {
    const headers = [
      "Customer Full Name",
      "Customer National ID",
      "Customer Phone",
      "Vehicle Plate",
      "Vehicle Brand",
      "Vehicle Model",
      "Vehicle Year",
      "Vehicle Type",
      "Reservation Date",
      "Rental Start Date",
      "Rental End Date",
      "Reservation Status",
      "Rental Date",
      "Return Date",
      "Rental Fee ($)",
      "Rental Status"
    ];
    
    const csvRows = [];
    csvRows.push(headers.join(","));
    
    const filteredData = getFilteredData();
    filteredData.forEach(item => {
      const values = [
        `"${item.customer_fullname}"`,
        `"${item.customer_national_id}"`,
        `"${item.customer_phone}"`,
        `"${item.vehicle_plate}"`,
        `"${item.vehicle_brand}"`,
        `"${item.vehicle_model}"`,
        `"${item.vehicle_year}"`,
        `"${item.vehicle_type}"`,
        `"${item.reservation_date}"`,
        `"${item.rental_start_date}"`,
        `"${item.rental_end_date}"`,
        `"${item.reservation_status}"`,
        `"${item.rental_date}"`,
        `"${item.return_date}"`,
        item.rental_fee,
        `"${item.rental_status}"`
      ];
      csvRows.push(values.join(","));
    });
    
    const blob = new Blob([csvRows.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rental_report_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const printReport = () => {
    window.print();
  };

  const filteredData = getFilteredData();
  const stats = getStatistics();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-xl">Loading report data...</div>
      </div>
    );
  }

  return (
    <div>
      {/* Report Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-2">Vehicle Rental Reservation Report</h1>
        <p className="text-gray-600">Generated on: {new Date().toLocaleString()}</p>
      </div>

      {/* Filters and Actions */}
      <div className="print:hidden">
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {/* Filter Section */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Filter Report</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2">
                Status Filter
              </label>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All</option>
                <option value="Pending">Pending</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Active">Active</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2">
                Start Date
              </label>
              <input
                type="date"
                value={dateRange.start}
                onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2">
                End Date
              </label>
              <input
                type="date"
                value={dateRange.end}
                onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex gap-2 items-end">
              <button
                onClick={exportToCSV}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
              >
                Export CSV
              </button>
              <button
                onClick={printReport}
                className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700"
              >
                Print
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow-md p-4">
            <div className="text-gray-500 text-xs mb-1">Total Reservations</div>
            <div className="text-2xl font-bold text-blue-600">{stats.totalReservations}</div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-4">
            <div className="text-gray-500 text-xs mb-1">Total Revenue</div>
            <div className="text-2xl font-bold text-green-600">${stats.totalRevenue.toLocaleString()}</div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-4">
            <div className="text-gray-500 text-xs mb-1">Active Rentals</div>
            <div className="text-2xl font-bold text-orange-600">{stats.activeRentals}</div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-4">
            <div className="text-gray-500 text-xs mb-1">Completed</div>
            <div className="text-2xl font-bold text-purple-600">{stats.completedRentals}</div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-4">
            <div className="text-gray-500 text-xs mb-1">Pending</div>
            <div className="text-2xl font-bold text-yellow-600">{stats.pendingReservations}</div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-4">
            <div className="text-gray-500 text-xs mb-1">Confirmed</div>
            <div className="text-2xl font-bold text-green-600">{stats.confirmedReservations}</div>
          </div>
        </div>
      </div>

      {/* Complete Report Table - ALL FIELDS */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <h2 className="text-xl font-semibold p-6 border-b">Complete Rental Report</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {/* Customer Information */}
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider bg-gray-100">
                  Customer Name
                </th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider bg-gray-100">
                  National ID
                </th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider bg-gray-100">
                  Phone
                </th>
                {/* Vehicle Information */}
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider bg-gray-50">
                  Plate
                </th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider bg-gray-50">
                  Brand
                </th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider bg-gray-50">
                  Model
                </th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider bg-gray-50">
                  Year
                </th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider bg-gray-50">
                  Type
                </th>
                {/* Reservation Information */}
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider bg-gray-100">
                  Reservation Date
                </th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider bg-gray-100">
                  Start Date
                </th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider bg-gray-100">
                  End Date
                </th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider bg-gray-100">
                  Res. Status
                </th>
                {/* Rental Information */}
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider bg-gray-50">
                  Rental Date
                </th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider bg-gray-50">
                  Return Date
                </th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider bg-gray-50">
                  Fee ($)
                </th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider bg-gray-50">
                  Rental Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {!Array.isArray(filteredData) || filteredData.length === 0 ? (
                <tr>
                  <td colSpan="16" className="px-6 py-8 text-center text-gray-500">
                    No reservation data found matching the criteria.
                  </td>
                </tr>
              ) : (
                filteredData.map((item, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    {/* Customer Information */}
                    <td className="px-3 py-2 text-sm text-gray-900">{item.customer_fullname}</td>
                    <td className="px-3 py-2 text-sm font-mono text-gray-900">{item.customer_national_id}</td>
                    <td className="px-3 py-2 text-sm text-gray-900">{item.customer_phone}</td>
                    {/* Vehicle Information */}
                    <td className="px-3 py-2 text-sm font-mono text-blue-600">{item.vehicle_plate}</td>
                    <td className="px-3 py-2 text-sm text-gray-900">{item.vehicle_brand}</td>
                    <td className="px-3 py-2 text-sm text-gray-900">{item.vehicle_model}</td>
                    <td className="px-3 py-2 text-sm text-gray-900">{item.vehicle_year}</td>
                    <td className="px-3 py-2 text-sm text-gray-900">{item.vehicle_type}</td>
                    {/* Reservation Information */}
                    <td className="px-3 py-2 text-sm text-gray-900">{item.reservation_date}</td>
                    <td className="px-3 py-2 text-sm text-gray-900">{item.rental_start_date}</td>
                    <td className="px-3 py-2 text-sm text-gray-900">{item.rental_end_date}</td>
                    <td className="px-3 py-2 text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        item.reservation_status === 'Confirmed' ? 'bg-green-100 text-green-800' :
                        item.reservation_status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {item.reservation_status}
                      </span>
                    </td>
                    {/* Rental Information */}
                    <td className="px-3 py-2 text-sm text-gray-900">{item.rental_date}</td>
                    <td className="px-3 py-2 text-sm text-gray-900">{item.return_date}</td>
                    <td className="px-3 py-2 text-sm font-semibold text-green-600">${item.rental_fee}</td>
                    <td className="px-3 py-2 text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        item.rental_status === 'Active' ? 'bg-green-100 text-green-800' :
                        item.rental_status === 'Completed' ? 'bg-blue-100 text-blue-800' :
                        item.rental_status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {item.rental_status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Report Footer */}
      <div className="text-center text-gray-500 text-sm mt-6 pt-4 border-t print:block hidden">
        <p>Vehicle Rental System - Official Report</p>
        <p>Generated on: {new Date().toLocaleString()}</p>
      </div>
    </div>
  );
}

export default Reports;