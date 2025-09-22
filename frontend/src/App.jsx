import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/card';
import { Button } from './components/ui/button';
import { Input } from './components/ui/input';
import { Badge } from './components/ui/badge';
import { Trash2, Plus, Search, Wifi, WifiOff, RefreshCw, Download, X, CheckCircle, AlertCircle } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

// Toast notification component
const Toast = ({ message, type, onClose }) => (
  <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg border flex items-center gap-3 animate-in slide-in-from-right duration-300 ${
    type === 'success' ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'
  }`}>
    {type === 'success' ? <CheckCircle className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
    <span className="font-medium">{message}</span>
    <button onClick={onClose} className="ml-2 hover:opacity-70">
      <X className="h-4 w-4" />
    </button>
  </div>
);

function App() {
  const [devices, setDevices] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [newDevice, setNewDevice] = useState({
    ip_hostname: '',
    description: '',
    device_type: 'Router',
    person_in_charge: '',
    comments: ''
  });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    fetchDevices();
    
    // WebSocket connection for real-time updates
    const wsUrl = import.meta.env.VITE_WS_URL || `ws://${window.location.host}/ws`;
    const ws = new WebSocket(wsUrl);
    ws.onmessage = (event) => {
      const updatedDevices = JSON.parse(event.data);
      setDevices(updatedDevices);
    };
    
    return () => ws.close();
  }, []);

  const fetchDevices = async () => {
    try {
      const response = await fetch(`${API_BASE}/devices`);
      const data = await response.json();
      setDevices(data);
    } catch (error) {
      console.error('Failed to fetch devices:', error);
    }
  };

  const addDevice = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!newDevice.ip_hostname.trim() || !newDevice.description.trim()) {
      showToast('IP/Hostname and Description are required', 'error');
      return;
    }
    
    setLoading(true);
    
    try {
      const response = await fetch(`${API_BASE}/devices`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newDevice)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to add device');
      }
      
      setNewDevice({ ip_hostname: '', description: '', device_type: 'Router', person_in_charge: '', comments: '' });
      setShowAddForm(false);
      showToast('Device added successfully!', 'success');
      await fetchDevices();
    } catch (error) {
      showToast(error.message || 'Failed to add device', 'error');
    } finally {
      setLoading(false);
    }
  };

  const refreshDevices = async () => {
    try {
      const response = await fetch(`${API_BASE}/refresh`, { method: 'POST' });
      if (!response.ok) throw new Error('Failed to refresh devices');
      await fetchDevices();
      showToast('Devices refreshed successfully!', 'success');
    } catch (error) {
      showToast('Failed to refresh devices', 'error');
    }
  };

  const refreshSingleDevice = async (deviceId, deviceName) => {
    try {
      const response = await fetch(`${API_BASE}/refresh/${deviceId}`, { method: 'POST' });
      if (!response.ok) throw new Error('Failed to refresh device');
      await fetchDevices();
      showToast(`${deviceName} refreshed successfully!`, 'success');
    } catch (error) {
      showToast(`Failed to refresh ${deviceName}`, 'error');
    }
  };

  const downloadReport = async () => {
    try {
      const response = await fetch(`${API_BASE}/report`);
      if (!response.ok) throw new Error('Failed to download report');
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `pulseone_report_${new Date().toISOString().slice(0,19).replace(/:/g,'-')}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      showToast('Report downloaded successfully!', 'success');
    } catch (error) {
      showToast('Failed to download report', 'error');
    }
  };

  const deleteDevice = async (id, description) => {
    if (!confirm(`Are you sure you want to delete "${description}"?`)) {
      return;
    }
    
    try {
      const response = await fetch(`${API_BASE}/devices/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed to delete device');
      showToast('Device deleted successfully!', 'success');
      await fetchDevices();
    } catch (error) {
      showToast('Failed to delete device', 'error');
    }
  };

  const filteredDevices = devices.filter(device =>
    device.ip_hostname.toLowerCase().includes(searchTerm.toLowerCase()) ||
    device.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    device.device_type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const onlineCount = devices.filter(d => d.status === 'online').length;
  const offlineCount = devices.filter(d => d.status === 'offline').length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-5xl font-thin text-slate-900 mb-3 tracking-tight">PulseOne</h1>
          <p className="text-xl text-slate-600 font-light">The Network Pulse for ISPs</p>
          <p className="text-sm text-slate-500 mt-2 font-medium">by Biswas AI Labs</p>
        </div>

        {/* Toast Notification */}
        {toast && (
          <Toast 
            message={toast.message} 
            type={toast.type} 
            onClose={() => setToast(null)} 
          />
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-white/70 backdrop-blur-sm border border-slate-200/50 rounded-3xl p-8 shadow-sm hover:shadow-md transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500 font-medium mb-1">Total Devices</p>
                <p className="text-4xl font-thin text-slate-900">{devices.length}</p>
              </div>
              <div className="h-12 w-12 bg-blue-100 rounded-2xl flex items-center justify-center">
                <Wifi className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white/70 backdrop-blur-sm border border-slate-200/50 rounded-3xl p-8 shadow-sm hover:shadow-md transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500 font-medium mb-1">Online</p>
                <p className="text-4xl font-thin text-green-600">{onlineCount}</p>
              </div>
              <div className="h-3 w-3 bg-green-500 rounded-full shadow-lg shadow-green-500/30"></div>
            </div>
          </div>
          
          <div className="bg-white/70 backdrop-blur-sm border border-slate-200/50 rounded-3xl p-8 shadow-sm hover:shadow-md transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500 font-medium mb-1">Offline</p>
                <p className="text-4xl font-thin text-red-600">{offlineCount}</p>
              </div>
              <div className="h-3 w-3 bg-red-500 rounded-full shadow-lg shadow-red-500/30"></div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 h-5 w-5" />
            <input
              placeholder="Search devices..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-white/70 backdrop-blur-sm border border-slate-200/50 rounded-2xl text-slate-900 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-300 transition-all duration-200"
            />
          </div>
          <div className="flex gap-3">
            <button
              onClick={refreshDevices}
              className="px-6 py-4 bg-white/70 backdrop-blur-sm border border-slate-200/50 rounded-2xl text-slate-700 hover:bg-white hover:shadow-md transition-all duration-200 flex items-center gap-2 font-medium"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </button>
            <button
              onClick={downloadReport}
              className="px-6 py-4 bg-white/70 backdrop-blur-sm border border-slate-200/50 rounded-2xl text-slate-700 hover:bg-white hover:shadow-md transition-all duration-200 flex items-center gap-2 font-medium"
            >
              <Download className="h-4 w-4" />
              Report
            </button>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="px-6 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl shadow-lg shadow-blue-600/25 hover:shadow-blue-700/30 transition-all duration-200 flex items-center gap-2 font-medium"
            >
              <Plus className="h-4 w-4" />
              Add Device
            </button>
          </div>
        </div>

        {/* Add Device Form */}
        {showAddForm && (
          <div className="mb-8 bg-white/80 backdrop-blur-sm border border-slate-200/50 rounded-3xl p-8 shadow-lg">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-slate-900">Add New Device</h3>
              <button
                onClick={() => setShowAddForm(false)}
                className="p-2 hover:bg-slate-100 rounded-xl transition-colors"
              >
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>
            <form onSubmit={addDevice} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">IP/Hostname *</label>
                <input
                  placeholder="192.168.1.1"
                  value={newDevice.ip_hostname}
                  onChange={(e) => setNewDevice({...newDevice, ip_hostname: e.target.value})}
                  required
                  className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-300 transition-all duration-200"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Description *</label>
                <input
                  placeholder="Block HQ Location"
                  value={newDevice.description}
                  onChange={(e) => setNewDevice({...newDevice, description: e.target.value})}
                  required
                  className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-300 transition-all duration-200"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Device Type</label>
                <select
                  value={newDevice.device_type}
                  onChange={(e) => setNewDevice({...newDevice, device_type: e.target.value})}
                  className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-300 transition-all duration-200"
                >
                  <option value="Router">Router</option>
                  <option value="OLT">OLT</option>
                  <option value="Server">Server</option>
                  <option value="Switch">Switch</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Person in Charge</label>
                <input
                  placeholder="John Doe"
                  value={newDevice.person_in_charge}
                  onChange={(e) => setNewDevice({...newDevice, person_in_charge: e.target.value})}
                  className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-300 transition-all duration-200"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Comments</label>
                <input
                  placeholder="Additional notes"
                  value={newDevice.comments}
                  onChange={(e) => setNewDevice({...newDevice, comments: e.target.value})}
                  className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-300 transition-all duration-200"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-xl font-medium transition-all duration-200 disabled:cursor-not-allowed"
                >
                  {loading ? 'Adding...' : 'Add Device'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Devices Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDevices.map((device) => (
            <div key={device.id} className="bg-white/80 backdrop-blur-sm border border-slate-200/50 rounded-3xl p-6 shadow-sm hover:shadow-lg transition-all duration-300 group">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-slate-900 mb-1 group-hover:text-blue-600 transition-colors">
                    {device.description}
                  </h3>
                  <p className="text-sm text-slate-500 font-mono">{device.ip_hostname}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => refreshSingleDevice(device.id, device.description)}
                    className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded-xl transition-all duration-200 opacity-0 group-hover:opacity-100"
                    title="Refresh this device"
                  >
                    <RefreshCw className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => deleteDevice(device.id, device.description)}
                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all duration-200 opacity-0 group-hover:opacity-100"
                    title="Delete this device"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    device.device_type === 'Router' ? 'bg-blue-100 text-blue-700' :
                    device.device_type === 'OLT' ? 'bg-purple-100 text-purple-700' :
                    device.device_type === 'Server' ? 'bg-green-100 text-green-700' :
                    'bg-orange-100 text-orange-700'
                  }`}>
                    {device.device_type}
                  </span>
                  <div className="flex items-center gap-2">
                    {device.status === 'online' ? (
                      <Wifi className="h-4 w-4 text-green-500" />
                    ) : (
                      <WifiOff className="h-4 w-4 text-red-500" />
                    )}
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      device.status === 'online' 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-red-100 text-red-700'
                    }`}>
                      {device.status}
                    </span>
                  </div>
                </div>
                
                {device.person_in_charge && (
                  <div className="text-sm text-slate-600">
                    <span className="font-medium">In-charge:</span> {device.person_in_charge}
                  </div>
                )}
                
                {device.comments && (
                  <div className="text-sm text-slate-600">
                    <span className="font-medium">Comments:</span> {device.comments}
                  </div>
                )}
                
                <div className="flex items-center justify-between text-sm text-slate-500 pt-2 border-t border-slate-100">
                  {device.status === 'online' && (
                    <span>Response: {device.response_time.toFixed(1)}ms</span>
                  )}
                  {device.last_checked && (
                    <span className="text-xs">
                      {new Date(device.last_checked).toLocaleTimeString()}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredDevices.length === 0 && (
          <div className="text-center py-16">
            <div className="h-16 w-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Search className="h-8 w-8 text-slate-400" />
            </div>
            <p className="text-slate-500 text-lg">No devices found</p>
            <p className="text-slate-400 text-sm mt-1">Try adjusting your search terms</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
