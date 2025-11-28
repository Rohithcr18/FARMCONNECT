import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  ShieldCheckIcon,
  UserIcon,
  BuildingOfficeIcon,
  WrenchScrewdriverIcon,
  EyeIcon,
  ClockIcon
} from '@heroicons/react/24/outline';
import DataTable from '../../Components/Admin/DataTable';
import { getAdminLogs } from '../../services/adminApi';

const AdminLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState(null);
  const [selectedLog, setSelectedLog] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [filters, setFilters] = useState({
    page: 1,
    limit: 10,
    action: 'all',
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
      const response = await getAdminLogs(filters);
      setLogs(response.data.data.logs);
      setPagination(response.data.data.pagination);
    } catch (error) {
      console.error('Error fetching admin logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const getActionColor = (action) => {
    if (action.includes('ban') || action.includes('reject')) return 'bg-red-100 text-red-800';
    if (action.includes('approve') || action.includes('unban')) return 'bg-green-100 text-green-800';
    if (action.includes('view') || action.includes('list')) return 'bg-blue-100 text-blue-800';
    return 'bg-gray-100 text-gray-800';
  };

  const getActionIcon = (action) => {
    if (action.includes('user')) return UserIcon;
    if (action.includes('land')) return BuildingOfficeIcon;
    if (action.includes('equipment')) return WrenchScrewdriverIcon;
    return ShieldCheckIcon;
  };

  const columns = [
    {
      key: 'action',
      label: 'Action',
      sortable: true,
      render: (value) => {
        const Icon = getActionIcon(value);
        return (
          <div className="flex items-center">
            <Icon className="h-5 w-5 text-gray-400 mr-2" />
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getActionColor(value)}`}>
              {value.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
            </span>
          </div>
        );
      }
    },
    {
      key: 'admin',
      label: 'Admin',
      render: (value) => (
        <div>
          <div className="text-sm font-medium text-gray-900">{value?.name}</div>
          <div className="text-sm text-gray-500">{value?.email}</div>
        </div>
      )
    },
    {
      key: 'description',
      label: 'Description',
      render: (value) => (
        <div className="text-sm text-gray-900 max-w-xs truncate" title={value}>
          {value}
        </div>
      )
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
        <h1 className="text-2xl font-bold text-gray-900">Admin Activity Logs</h1>
        <p className="text-gray-600">Track all administrative actions and changes</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <ShieldCheckIcon className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Actions</p>
              <p className="text-2xl font-bold text-gray-900">
                {pagination?.total || 0}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <UserIcon className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">User Actions</p>
              <p className="text-2xl font-bold text-gray-900">
                {logs.filter(log => log.action.includes('user')).length}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <BuildingOfficeIcon className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Land Actions</p>
              <p className="text-2xl font-bold text-gray-900">
                {logs.filter(log => log.action.includes('land')).length}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-orange-100 rounded-lg">
              <WrenchScrewdriverIcon className="h-6 w-6 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Equipment Actions</p>
              <p className="text-2xl font-bold text-gray-900">
                {logs.filter(log => log.action.includes('equipment')).length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6 bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Action Type
            </label>
            <select
              value={filters.action}
              onChange={(e) => setFilters({ ...filters, action: e.target.value, page: 1 })}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="all">All Actions</option>
              <option value="user">User Management</option>
              <option value="land">Land Management</option>
              <option value="equipment">Equipment Management</option>
              <option value="approve">Approvals</option>
              <option value="reject">Rejections</option>
              <option value="ban">Bans</option>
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
              <option value="action">Action</option>
              <option value="admin.name">Admin Name</option>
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
        searchPlaceholder="Search logs by admin name or description..."
        actions={actions}
      />

      {/* Log Detail Modal */}
      {showModal && selectedLog && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Admin Action Details</h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <ClockIcon className="w-6 h-6" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium text-gray-900">Action</h4>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getActionColor(selectedLog.action)}`}>
                      {selectedLog.action.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Timestamp</h4>
                    <p className="text-gray-600">
                      {new Date(selectedLog.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900">Admin</h4>
                  <p className="text-gray-600">
                    {selectedLog.admin?.name} ({selectedLog.admin?.email})
                  </p>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900">Description</h4>
                  <p className="text-gray-600">{selectedLog.description}</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium text-gray-900">IP Address</h4>
                    <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                      {selectedLog.ipAddress}
                    </code>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">User Agent</h4>
                    <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded truncate" title={selectedLog.userAgent}>
                      {selectedLog.userAgent || 'Not available'}
                    </p>
                  </div>
                </div>
                
                {selectedLog.targetResource && (
                  <div>
                    <h4 className="font-medium text-gray-900">Target Resource</h4>
                    <div className="bg-gray-50 p-3 rounded">
                      <p className="text-sm"><strong>Type:</strong> {selectedLog.targetResource.type}</p>
                      <p className="text-sm"><strong>ID:</strong> <code>{selectedLog.targetResource.id}</code></p>
                      {selectedLog.targetResource.name && (
                        <p className="text-sm"><strong>Name:</strong> {selectedLog.targetResource.name}</p>
                      )}
                    </div>
                  </div>
                )}
                
                {selectedLog.changes && Object.keys(selectedLog.changes).length > 0 && (
                  <div>
                    <h4 className="font-medium text-gray-900">Changes Made</h4>
                    <pre className="text-sm text-gray-600 bg-gray-50 p-3 rounded overflow-auto max-h-40">
                      {JSON.stringify(selectedLog.changes, null, 2)}
                    </pre>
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

export default AdminLogs;
