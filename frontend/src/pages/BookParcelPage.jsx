import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const BookParcelPage = () => {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');

  const [loadingHubs, setLoadingHubs] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedTrackingId, setBookedTrackingId] = useState('');

  useEffect(() => {
    const fetchHubs = async () => {
      try {
        const res = await fetch(`${API_URL}/hubs`);
        const data = await res.json();
        if (res.ok && Array.isArray(data.data)) {
          setHubs(data.data);
          const firstOp = data.data.find((h) => h.isOperational);
          if (firstOp) {
            setOriginHubId(firstOp._id);
          } else if (data.data.length > 0) {
            setOriginHubId(data.data[0]._id);
          }
        }
      } catch {
        setError('Failed to load hubs.');
      } finally {
        setLoadingHubs(false);
      }
    };
    fetchHubs();
  }, []);

  // Derived during render from state values (not stored in separate state)
  const parsedWeight = parseFloat(weightKg);
  const validWeight = Number.isFinite(parsedWeight) && parsedWeight > 0 ? parsedWeight : 0;
  const baseCharge = 50 + 20 * validWeight;
  const estimatedCharge =
    validWeight > 0
      ? Math.round(serviceType === 'express' ? baseCharge * 1.5 : baseCharge)
      : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedTrackingId('');
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType,
        }),
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        const msg = data.errors ? data.errors.join(', ') : data.message;
        setError(msg || 'Failed to book parcel.');
        return;
      }

      setBookedTrackingId(data.data.trackingId);
      setDestinationCity('');
      setWeightKg('1');
      setServiceType('standard');
    } catch {
      setError('Network error while booking parcel.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <div className="card" style={{ maxWidth: '540px', margin: '0 auto' }}>
        <h2>Book a Parcel</h2>

        {error && <div className="alert-error">{error}</div>}
        {bookedTrackingId && (
          <div className="alert-success">
            Parcel booked successfully! Tracking ID: <strong>{bookedTrackingId}</strong>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="originHub">Origin Hub</label>
            <select
              id="originHub"
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
              disabled={loadingHubs}
              required
            >
              {loadingHubs ? (
                <option value="">Loading hubs...</option>
              ) : (
                hubs.map((hub) => (
                  <option key={hub._id} value={hub._id}>
                    {hub.name} ({hub.city}){!hub.isOperational ? ' [Not Operational]' : ''}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="destinationCity">Destination City</label>
            <input
              id="destinationCity"
              type="text"
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              required
              placeholder="e.g. Mumbai"
            />
          </div>

          <div className="form-group">
            <label htmlFor="weightKg">Weight (kg)</label>
            <input
              id="weightKg"
              type="number"
              step="0.1"
              min="0.1"
              max="30"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="serviceType">Service Type</label>
            <select
              id="serviceType"
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
            >
              <option value="standard">Standard</option>
              <option value="express">Express (1.5x)</option>
            </select>
          </div>

          <div className="estimate-box">
            Estimated charge: ₹{estimatedCharge}
          </div>

          <button type="submit" className="btn-primary" disabled={submitting || loadingHubs}>
            {submitting ? 'Booking...' : 'Book Parcel'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default BookParcelPage;
