import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  BuildingOfficeIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  EyeIcon
} from '@heroicons/react/24/outline';
import DataTable from '../../Components/Admin/DataTable';
import { getAllLandsAdmin, approveLand } from '../../services/adminApi';

const LandManagement = () => {
  const [lands, setLands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState(null);
  const [selectedLand, setSelectedLand] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [filters, setFilters] = useState({
    page: 1,
    limit: 10,
    approvalStatus: 'all',
    type: 'all',
    search: '',
    sortBy: 'createdAt',
    sortOrder: 'desc'
  });

  useEffect(() => {
    fetchLands();
  }, [filters]);

  const fetchLands = async () => {
    try {
      setLoading(true);
      const response = await getAllLandsAdmin(filters);
      setLands(response.data.data.lands);
      setPagination(response.data.data.pagination);
    } catch (error) {
      console.error('Error fetching lands:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveReject = async (landId, action) => {
    try {
      let reason = '';
      if (action === 'reject') {
        reason = prompt('Please provide a reason for rejection:');
        if (!reason) return;
      }

      await approveLand(landId, action, reason);
      fetchLands(); // Refresh the list
      setShowModal(false);
    } catch (error) {
      console.error('Error updating land status:', error);
      alert('Failed to update land status');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved': return CheckCircleIcon;
      case 'pending': return ClockIcon;
      case 'rejected': return XCircleIcon;
      default: return ClockIcon;
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'agricultural': return 'bg-green-100 text-green-800';
      case 'development': return 'bg-blue-100 text-blue-800';
      case 'residential': return 'bg-purple-100 text-purple-800';
      case 'commercial': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const columns = [
    {
      key: 'title',
      label: 'Land Details',
      render: (value, row) => (
        <div className="flex items-center">
          <div className="flex-shrink-0 h-12 w-12">
            {row.images && row.images.length > 0 ? (
              <img
                className="h-12 w-12 rounded-lg object-cover"
                src={`http://localhost:5000${row.images[0].url}`}
                alt={value}
              />
            ) : (
              <div className="h-12 w-12 rounded-lg bg-gray-200 flex items-center justify-center">
                <BuildingOfficeIcon className="h-6 w-6 text-gray-500" />
              </div>
            )}
          </div>
          <div className="ml-4">
            <div className="text-sm font-medium text-gray-900">{value}</div>
            <div className="text-sm text-gray-500">
              {row.location?.city}, {row.location?.state}
            </div>
          </div>
        </div>
      )
    },
    {
      key: 'type',
      label: 'Type',
      sortable: true,
      render: (value) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getTypeColor(value)}`}>
          {value.charAt(0).toUpperCase() + value.slice(1)}
        </span>
      )
    },
    {
      key: 'owner',
      label: 'Owner',
      render: (value) => (
        <div>
          <div className="text-sm font-medium text-gray-900">{value?.name}</div>
          <div className="text-sm text-gray-500">{value?.email}</div>
        </div>
      )
    },
    {
      key: 'price',
      label: 'Price',
      render: (value) => (
        <div className="text-sm text-gray-900">
          ₹{value?.amount?.toLocaleString('en-IN')}
          <div className="text-xs text-gray-500">{value?.period?.replace('_', ' ')}</div>
        </div>
      )
    },
    {
      key: 'size',
      label: 'Size',
      render: (value) => (
        <div className="text-sm text-gray-900">
          {value?.value} {value?.unit}
        </div>
      )
    },
    {
      key: 'approvalStatus',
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
      key: 'createdAt',
      label: 'Listed',
      sortable: true,
      render: (value) => new Date(value).toLocaleDateString()
    }
  ];

  const actions = (row) => [
    <button
      key="view"
      onClick={() => {
        setSelectedLand(row);
        setShowModal(true);
      }}
      className="px-3 py-1 text-xs font-medium rounded-md bg-blue-100 text-blue-700 hover:bg-blue-200"
    >
      <EyeIcon className="w-4 h-4 mr-1 inline" />
      View
    </button>,
    row.approvalStatus === 'pending' && (
      <button
        key="approve"
        onClick={() => handleApproveReject(row._id, 'approve')}
        className="px-3 py-1 text-xs font-medium rounded-md bg-green-100 text-green-700 hover:bg-green-200"
      >
        <CheckCircleIcon className="w-4 h-4 mr-1 inline" />
        Approve
      </button>
    ),
    row.approvalStatus === 'pending' && (
      <button
        key="reject"
        onClick={() => handleApproveReject(row._id, 'reject')}
        className="px-3 py-1 text-xs font-medium rounded-md bg-red-100 text-red-700 hover:bg-red-200"
      >
        <XCircleIcon className="w-4 h-4 mr-1 inline" />
        Reject
      </button>
    )
  ].filter(Boolean);

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Land Management</h1>
        <p className="text-gray-600">Review and manage land listings</p>
      </div>

      {/* Filters */}
      <div className="mb-6 bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Approval Status
            </label>
            <select
              value={filters.approvalStatus}
              onChange={(e) => setFilters({ ...filters, approvalStatus: e.target.value, page: 1 })}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Land Type
            </label>
            <select
              value={filters.type}
              onChange={(e) => setFilters({ ...filters, type: e.target.value, page: 1 })}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="all">All Types</option>
              <option value="agricultural">Agricultural</option>
              <option value="development">Development</option>
              <option value="residential">Residential</option>
              <option value="commercial">Commercial</option>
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
              <option value="createdAt">Listed Date</option>
              <option value="title">Title</option>
              <option value="price.amount">Price</option>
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
        data={lands}
        columns={columns}
        loading={loading}
        pagination={pagination}
        onPageChange={(page) => setFilters({ ...filters, page })}
        onSort={(key, direction) => setFilters({ ...filters, sortBy: key, sortOrder: direction, page: 1 })}
        onSearch={(search) => setFilters({ ...filters, search, page: 1 })}
        searchPlaceholder="Search lands by title or location..."
        actions={actions}
      />

      {/* Land Detail Modal */}
      {showModal && selectedLand && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Land Details</h3>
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
                    <h4 className="font-medium text-gray-900">Title</h4>
                    <p className="text-gray-600">{selectedLand.title}</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Type</h4>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getTypeColor(selectedLand.type)}`}>
                      {selectedLand.type.charAt(0).toUpperCase() + selectedLand.type.slice(1)}
                    </span>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900">Description</h4>
                  <p className="text-gray-600">{selectedLand.description}</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium text-gray-900">Price</h4>
                    <p className="text-gray-600">
                      ₹{selectedLand.price?.amount?.toLocaleString('en-IN')} {selectedLand.price?.period?.replace('_', ' ')}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Size</h4>
                    <p className="text-gray-600">{selectedLand.size?.value} {selectedLand.size?.unit}</p>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900">Location</h4>
                  <p className="text-gray-600">
                    {selectedLand.location?.address}, {selectedLand.location?.city}, {selectedLand.location?.state} - {selectedLand.location?.zipCode}
                  </p>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900">Owner</h4>
                  <p className="text-gray-600">{selectedLand.owner?.name} ({selectedLand.owner?.email})</p>
                </div>
                
                {selectedLand.images && selectedLand.images.length > 0 && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Images</h4>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {selectedLand.images.map((image, index) => (
                        <img
                          key={index}
                          src={`http://localhost:5000${image.url}`}
                          alt={`Land image ${index + 1}`}
                          className="w-full h-24 object-cover rounded-lg"
                        />
                      ))}
                    </div>
                  </div>
                )}
                
                {selectedLand.approvalStatus === 'pending' && (
                  <div className="flex space-x-3 pt-4 border-t">
                    <button
                      onClick={() => handleApproveReject(selectedLand._id, 'approve')}
                      className="flex-1 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700"
                    >
                      <CheckCircleIcon className="w-5 h-5 mr-2 inline" />
                      Approve
                    </button>
                    <button
                      onClick={() => handleApproveReject(selectedLand._id, 'reject')}
                      className="flex-1 bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700"
                    >
                      <XCircleIcon className="w-5 h-5 mr-2 inline" />
                      Reject
                    </button>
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

export default LandManagement;
