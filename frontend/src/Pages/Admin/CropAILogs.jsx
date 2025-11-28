import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  BeakerIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  EyeIcon
} from '@heroicons/react/24/outline';
import DataTable from '../../Components/Admin/DataTable';
import { getCropLogs } from '../../services/adminApi';

const CropAILogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState(null);
  const [selectedLog, setSelectedLog] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [filters, setFilters] = useState({
    page: 1,
    limit: 10,
    type: 'all',
    status: 'all',
    search: '',
    sortBy: 'createdAt',
    sortOrder: 'desc'
  });

  useEffect(() => {
    fetchLogs();
  }, [filters]);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const response = await getCropLogs(filters);
      setLogs(response.data.data.logs);
      setPagination(response.data.data.pagination);
    } catch (error) {
      console.error('Error fetching crop logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'success': return 'bg-green-100 text-green-800';
      case 'error': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'success': return CheckCircleIcon;
      case 'error': return XCircleIcon;
      default: return ClockIcon;
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'crop_recommendation': return 'bg-blue-100 text-blue-800';
      case 'yield_prediction': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const columns = [
    {
      key: 'type',
      label: 'AI Service',
      sortable: true,
      render: (value) => (
        <div className="flex items-center">
          <BeakerIcon className="h-5 w-5 text-gray-400 mr-2" />
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getTypeColor(value)}`}>
            {value === 'crop_recommendation' ? 'Crop Recommendation' : 'Yield Prediction'}
          </span>
        </div>
      )
    },
    {
      key: 'user',
      label: 'User',
      render: (value) => (
        <div>
          <div className="text-sm font-medium text-gray-900">{value?.name || 'Unknown'}</div>
          <div className="text-sm text-gray-500">{value?.email || 'N/A'}</div>
        </div>
      )
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value) => {
        const Icon = getStatusIcon(value);
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(value)}`}>
            <Icon className="w-4 h-4 mr-1" />
            {value.charAt(0).toUpperCase() + value.slice(1)}
          </span>
        );
      }
    },
    {
      key: 'responseTime',
      label: 'Response Time',
      render: (value) => value ? `${value}ms` : 'N/A'
    },
    {
      key: 'ipAddress',
      label: 'IP Address',
      render: (value) => (
        <code className="text-xs bg-gray-100 px-2 py-1 rounded">
          {value || 'Unknown'}
        </code>
      )
    },
    {
      key: 'createdAt',
      label: 'Timestamp',
      sortable: true,
      render: (value) => (
        <div>
          <div className="text-sm text-gray-900">
            {new Date(value).toLocaleDateString()}
          </div>
          <div className="text-xs text-gray-500">
            {new Date(value).toLocaleTimeString()}
          </div>
        </div>
      )
    }
  ];

  const actions = (row) => [
    <button
      key="view"
      onClick={() => {
        setSelectedLog(row);
        setShowModal(true);
      }}
      className="px-3 py-1 text-xs font-medium rounded-md bg-blue-100 text-blue-700 hover:bg-blue-200"
    >
      <EyeIcon className="w-4 h-4 mr-1 inline" />
      View Details
    </button>
  ];

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Crop AI Logs</h1>
        <p className="text-gray-600">Monitor AI service usage and performance</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <BeakerIcon className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Requests</p>
              <p className="text-2xl font-bold text-gray-900">
                {pagination?.total || 0}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircleIcon className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Success Rate</p>
              <p className="text-2xl font-bold text-gray-900">
                {logs.length > 0 
                  ? `${Math.round((logs.filter(log => log.status === 'success').length / logs.length) * 100)}%`
                  : '0%'
                }
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <ClockIcon className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Avg Response</p>
              <p className="text-2xl font-bold text-gray-900">
                {logs.length > 0 
                  ? `${Math.round(logs.reduce((acc, log) => acc + (log.responseTime || 0), 0) / logs.length)}ms`
                  : '0ms'
                }
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 rounded-lg">
              <XCircleIcon className="h-6 w-6 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Error Rate</p>
              <p className="text-2xl font-bold text-gray-900">
                {logs.length > 0 
                  ? `${Math.round((logs.filter(log => log.status === 'error').length / logs.length) * 100)}%`
                  : '0%'
                }
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6 bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              AI Service Type
            </label>
            <select
              value={filters.type}
              onChange={(e) => setFilters({ ...filters, type: e.target.value, page: 1 })}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="all">All Services</option>
              <option value="crop_recommendation">Crop Recommendation</option>
              <option value="yield_prediction">Yield Prediction</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="success">Success</option>
              <option value="error">Error</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Sort By
            </label>
            <select
              value={filters.sortBy}
              onChange={(e) => setFilters({ ...filters, sortBy: e.target.value, page: 1 })}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="createdAt">Timestamp</option>
              <option value="responseTime">Response Time</option>
              <option value="type">Service Type</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Order
            </label>
            <select
              value={filters.sortOrder}
              onChange={(e) => setFilters({ ...filters, sortOrder: e.target.value, page: 1 })}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="desc">Newest First</option>
              <option value="asc">Oldest First</option>
            </select>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <DataTable
        data={logs}
        columns={columns}
        loading={loading}
        pagination={pagination}
        onPageChange={(page) => setFilters({ ...filters, page })}
        onSort={(key, direction) => setFilters({ ...filters, sortBy: key, sortOrder: direction, page: 1 })}
        onSearch={(search) => setFilters({ ...filters, search, page: 1 })}
        searchPlaceholder="Search logs by user or IP address..."
        actions={actions}
      />

      {/* Log Detail Modal */}
      {showModal && selectedLog && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-2/3 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">AI Request Details</h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircleIcon className="w-6 h-6" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium text-gray-900">Service Type</h4>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getTypeColor(selectedLog.type)}`}>
                      {selectedLog.type === 'crop_recommendation' ? 'Crop Recommendation' : 'Yield Prediction'}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Status</h4>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(selectedLog.status)}`}>
                      {selectedLog.status.charAt(0).toUpperCase() + selectedLog.status.slice(1)}
                    </span>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <h4 className="font-medium text-gray-900">Response Time</h4>
                    <p className="text-gray-600">{selectedLog.responseTime}ms</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">IP Address</h4>
                    <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                      {selectedLog.ipAddress}
                    </code>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Timestamp</h4>
                    <p className="text-gray-600">
                      {new Date(selectedLog.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900">User</h4>
                  <p className="text-gray-600">
                    {selectedLog.user?.name} ({selectedLog.user?.email})
                  </p>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900">User Agent</h4>
                  <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                    {selectedLog.userAgent || 'Not available'}
                  </p>
                </div>
                
                {selectedLog.inputData && (
                  <div>
                    <h4 className="font-medium text-gray-900">Input Data</h4>
                    <pre className="text-sm text-gray-600 bg-gray-50 p-3 rounded overflow-auto max-h-40">
                      {JSON.stringify(selectedLog.inputData, null, 2)}
                    </pre>
                  </div>
                )}
                
                {selectedLog.outputData && (
                  <div>
                    <h4 className="font-medium text-gray-900">Output Data</h4>
                    <pre className="text-sm text-gray-600 bg-gray-50 p-3 rounded overflow-auto max-h-40">
                      {JSON.stringify(selectedLog.outputData, null, 2)}
                    </pre>
                  </div>
                )}
                
                {selectedLog.errorMessage && (
                  <div>
                    <h4 className="font-medium text-gray-900 text-red-600">Error Message</h4>
                    <p className="text-sm text-red-600 bg-red-50 p-3 rounded">
                      {selectedLog.errorMessage}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CropAILogs;
