import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ParcelCard from '../components/ParcelCard';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api/v1';

const MyParcelsPage = () => {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    const fetchParcels = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`${API_URL}/parcels/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.status === 401) {
          logout();
          navigate('/');
          return;
        }

        if (!res.ok) {
          throw new Error('Failed to fetch');
        }

        const data = await res.json();
        setParcels(data.data || []);
      } catch {
        setError('Unable to load your parcels. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchParcels();
  }, [token, logout, navigate]);

  const handleCancel = async (trackingId) => {
    const target = parcels.find((p) => p.trackingId === trackingId);
    if (!target) return;

    try {
      const res = await fetch(`${API_URL}/parcels/${target._id}/cancel`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Could not cancel parcel.');
        return;
      }

      setParcels((prev) =>
        prev.map((p) => (p._id === data.data._id ? { ...p, status: data.data.status } : p))
      );
    } catch {
      setError('Unable to cancel parcel. Please try again.');
    }
  };

  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((p) => p.status === statusFilter);

  const bookedCount = parcels.filter((p) => p.status === 'booked').length;
  const activeCount = parcels.filter((p) =>
    ['in-transit', 'out-for-delivery'].includes(p.status)
  ).length;
  const deliveredCount = parcels.filter((p) => p.status === 'delivered').length;

  return (
    <div className="container">
      <div className="page-header">
        <h2>My Parcels</h2>
        <p className="page-subtitle">
          Track your booked shipments, filter by status, or cancel parcels before dispatch.
        </p>
      </div>

      {!loading && !error && (
        <div className="stats-row">
          <div className="stat-box">
            <div className="stat-label">Total Shipments</div>
            <div className="stat-value">{parcels.length}</div>
          </div>
          <div className="stat-box">
            <div className="stat-label">Booked</div>
            <div className="stat-value" style={{ color: '#2563eb' }}>{bookedCount}</div>
          </div>
          <div className="stat-box">
            <div className="stat-label">In Transit</div>
            <div className="stat-value" style={{ color: '#ea580c' }}>{activeCount}</div>
          </div>
          <div className="stat-box">
            <div className="stat-label">Delivered</div>
            <div className="stat-value" style={{ color: '#16a34a' }}>{deliveredCount}</div>
          </div>
        </div>
      )}

      <div className="toolbar">
        <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>
          Showing {filteredParcels.length} {filteredParcels.length === 1 ? 'parcel' : 'parcels'}
        </div>
        <div className="filter-group">
          <label htmlFor="statusFilter" style={{ fontWeight: 600, fontSize: '0.88rem' }}>
            Filter by Status:
          </label>
          <select
            id="statusFilter"
            className="filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All</option>
            <option value="booked">booked</option>
            <option value="in-transit">in-transit</option>
            <option value="out-for-delivery">out-for-delivery</option>
            <option value="delivered">delivered</option>
            <option value="cancelled">cancelled</option>
          </select>
        </div>
      </div>

      {loading && (
        <div className="card" style={{ marginTop: '1.25rem', textAlign: 'center' }}>
          <p>Loading your parcels...</p>
        </div>
      )}
      {error && (
        <div className="alert-error" style={{ marginTop: '1.25rem' }}>
          {error}
        </div>
      )}

      {!loading && !error && filteredParcels.length === 0 && (
        <div className="card" style={{ marginTop: '1.25rem', textAlign: 'center' }}>
          <p style={{ color: '#64748b' }}>No parcels found for the selected filter.</p>
        </div>
      )}

      {!loading && (
        <div className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default MyParcelsPage;
