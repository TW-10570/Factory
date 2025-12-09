import React, { useState, useEffect } from 'react';
import { Calendar, Clock, CheckCircle, XCircle, AlertCircle, TrendingUp, Download } from 'lucide-react';
 
const Attendance = () => {
  const [month, setMonth] = useState('January 2024');
  const [attendanceData, setAttendanceData] = useState([]);
  const [todayAttendance, setTodayAttendance] = useState(null);
 
  // Load attendance data from localStorage on component mount
  useEffect(() => {
    loadAttendanceData();
  }, []);
 
  const loadAttendanceData = () => {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const dayName = days[today.getDay()];
   
    // Get today's check-in/out data from localStorage
    const storedCheckInDate = localStorage.getItem('lastCheckInDate');
    const storedCheckInTime = localStorage.getItem('checkInTime');
    const storedCheckOutTime = localStorage.getItem('checkOutTime');
   
    let checkInTime = '—';
    let checkOutTime = '—';
    let hours = '0';
    let status = 'Not Checked In';
    let overtime = '0';
   
    // Check if employee checked in today
    if (storedCheckInDate === today.toDateString() && storedCheckInTime) {
      const checkInDate = new Date(storedCheckInTime);
      checkInTime = checkInDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
     
      // Calculate if late (check-in after 08:00)
      const shiftStart = new Date();
      shiftStart.setHours(8, 0, 0, 0);
     
      if (checkInDate > shiftStart) {
        const lateMs = checkInDate.getTime() - shiftStart.getTime();
        const lateMinutes = Math.floor(lateMs / (1000 * 60));
        status = lateMinutes > 0 ? 'Late' : 'Present';
      } else {
        status = 'Present';
      }
     
      // Calculate hours if checked out
      if (storedCheckOutTime) {
        const checkOutDate = new Date(storedCheckOutTime);
        checkOutTime = checkOutDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
       
        // Calculate working hours
        const workMs = checkOutDate.getTime() - checkInDate.getTime();
        const workHours = (workMs / (1000 * 60 * 60)).toFixed(2);
        hours = workHours;
       
        // Calculate overtime (more than 8 hours)
        const regularHours = 8;
        overtime = Math.max(0, parseFloat(workHours) - regularHours).toFixed(2);
      }
    }
   
    // Create today's attendance record
    const todayRecord = {
      date: todayStr,
      day: dayName,
      checkIn: checkInTime,
      checkOut: checkOutTime,
      hours: hours,
      status: status,
      overtime: overtime
    };
   
    setTodayAttendance(todayRecord);
   
    // Set attendance data with only today's record
    setAttendanceData([todayRecord]);
  };
 
  const saveAttendanceRecord = (record) => {
    // Get existing records
    const storedAttendance = localStorage.getItem('attendanceRecords');
    const allRecords = storedAttendance ? JSON.parse(storedAttendance) : [];
   
    // Check if record for this date already exists
    const existingIndex = allRecords.findIndex(item => item.date === record.date);
   
    if (existingIndex !== -1) {
      // Update existing record
      allRecords[existingIndex] = record;
    } else {
      // Add new record
      allRecords.push(record);
    }
   
    // Save back to localStorage
    localStorage.setItem('attendanceRecords', JSON.stringify(allRecords));
  };
 
  const stats = {
    present: todayAttendance?.status === 'Present' || todayAttendance?.status === 'Late' ? 1 : 0,
    late: todayAttendance?.status === 'Late' ? 1 : 0,
    absent: todayAttendance?.status === 'Not Checked In' ? 1 : 0,
    totalHours: parseFloat(todayAttendance?.hours || 0),
    overtime: parseFloat(todayAttendance?.overtime || 0),
  };
 
  const getStatusIcon = (status) => {
    switch (status) {
      case 'Present': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'Late': return <AlertCircle className="w-4 h-4 text-yellow-500" />;
      case 'Sick Leave': return <XCircle className="w-4 h-4 text-red-500" />;
      case 'Weekend': return <Calendar className="w-4 h-4 text-gray-500" />;
      case 'Not Checked In': return <AlertCircle className="w-4 h-4 text-gray-500" />;
      default: return null;
    }
  };
 
  const getStatusColor = (status) => {
    switch (status) {
      case 'Present': return 'bg-green-100 text-green-800';
      case 'Late': return 'bg-yellow-100 text-yellow-800';
      case 'Sick Leave': return 'bg-red-100 text-red-800';
      case 'Weekend': return 'bg-gray-100 text-gray-800';
      case 'Not Checked In': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };
 
  const handleExport = () => {
    // Export only today's attendance
    const dataStr = JSON.stringify(attendanceData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
   
    const exportFileDefaultName = `attendance_${new Date().toISOString().split('T')[0]}.json`;
   
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };
 
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-800">My Attendance</h3>
          <p className="text-gray-600">Track your attendance and working hours</p>
        </div>
        <div className="flex items-center space-x-3">
          <select
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="January 2024">January 2024</option>
            <option value="December 2023">December 2023</option>
            <option value="November 2023">November 2023</option>
          </select>
          <button
            onClick={handleExport}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors flex items-center space-x-2"
          >
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button>
        </div>
      </div>
 
      {/* Stats Cards - Updated for Today Only */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card p-6 bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-green-50 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Today's Status</p>
              <p className="text-2xl font-bold text-gray-800">{todayAttendance?.status || 'Not Checked In'}</p>
            </div>
          </div>
        </div>
 
        <div className="card p-6 bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-yellow-50 rounded-lg">
              <AlertCircle className="w-6 h-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Check-in Time</p>
              <p className="text-2xl font-bold text-gray-800">{todayAttendance?.checkIn || '--:--'}</p>
            </div>
          </div>
        </div>
 
        <div className="card p-6 bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-blue-50 rounded-lg">
              <Clock className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Hours Today</p>
              <p className="text-2xl font-bold text-gray-800">{stats.totalHours.toFixed(1)}</p>
            </div>
          </div>
        </div>
 
        <div className="card p-6 bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-orange-50 rounded-lg">
              <TrendingUp className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Overtime</p>
              <p className="text-2xl font-bold text-gray-800">{stats.overtime.toFixed(1)}h</p>
            </div>
          </div>
        </div>
      </div>
 
      {/* Attendance Table - Shows only today's record */}
      <div className="card overflow-hidden bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Day</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Check-in</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Check-out</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Hours</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Overtime</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {attendanceData.length > 0 ? (
                attendanceData.map((record, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {record.date}
                      <span className="ml-2 text-xs bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded">Today</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">{record.day}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <Clock className="w-3 h-3 text-gray-500" />
                        <span className="text-sm text-gray-900">{record.checkIn}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <Clock className="w-3 h-3 text-gray-500" />
                        <span className="text-sm text-gray-900">{record.checkOut}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">{record.hours}h</td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {record.overtime > 0 ? `${record.overtime}h` : '—'}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(record.status)}
                        <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(record.status)}`}>
                          {record.status}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center text-gray-500">
                    <div className="flex flex-col items-center justify-center">
                      <Clock className="w-12 h-12 text-gray-400 mb-4" />
                      <p className="text-lg font-medium text-gray-700 mb-2">No Attendance Record Today</p>
                      <p className="text-gray-600">Check in to start tracking your attendance</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
 
      {/* Summary - Updated for Today Only */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6 bg-white rounded-lg shadow-sm border border-gray-200">
          <h4 className="font-semibold text-gray-800 mb-4">Today's Summary</h4>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Check-in Time</span>
              <span className="font-bold text-gray-800">{todayAttendance?.checkIn || '--:--'}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Check-out Time</span>
              <span className="font-bold text-gray-800">{todayAttendance?.checkOut || '--:--'}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Working Hours</span>
              <span className="font-bold text-gray-800">{stats.totalHours.toFixed(1)}h</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Status</span>
              <span className={`font-bold ${
                todayAttendance?.status === 'Present' ? 'text-green-600' :
                todayAttendance?.status === 'Late' ? 'text-yellow-600' :
                todayAttendance?.status === 'Sick Leave' ? 'text-red-600' :
                'text-gray-600'
              }`}>
                {todayAttendance?.status || 'Not Checked In'}
              </span>
            </div>
          </div>
        </div>
 
        <div className="card p-6 bg-white rounded-lg shadow-sm border border-gray-200">
          <h4 className="font-semibold text-gray-800 mb-4">Quick Stats</h4>
          <div className="space-y-3">
            {[
              { label: 'Is Late Today', value: stats.late > 0 ? 'Yes' : 'No', color: stats.late > 0 ? 'red' : 'green' },
              { label: 'Has Checked Out', value: todayAttendance?.checkOut !== '—' ? 'Yes' : 'No', color: todayAttendance?.checkOut !== '—' ? 'green' : 'yellow' },
              { label: 'Has Overtime', value: stats.overtime > 0 ? 'Yes' : 'No', color: stats.overtime > 0 ? 'orange' : 'gray' },
              { label: 'Attendance Complete', value: todayAttendance?.checkIn !== '—' && todayAttendance?.checkOut !== '—' ? 'Yes' : 'No', color: todayAttendance?.checkIn !== '—' && todayAttendance?.checkOut !== '—' ? 'green' : 'yellow' },
            ].map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className={`w-3 h-3 rounded-full ${
                    item.color === 'green' ? 'bg-green-500' :
                    item.color === 'red' ? 'bg-red-500' :
                    item.color === 'yellow' ? 'bg-yellow-500' :
                    item.color === 'orange' ? 'bg-orange-500' :
                    'bg-gray-500'
                  }`}></div>
                  <span className="text-gray-600">{item.label}</span>
                </div>
                <span className={`font-bold ${
                  item.value === 'Yes' && item.color === 'green' ? 'text-green-600' :
                  item.value === 'Yes' && item.color === 'red' ? 'text-red-600' :
                  item.value === 'Yes' && item.color === 'orange' ? 'text-orange-600' :
                  'text-gray-600'
                }`}>
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
 
export default Attendance;