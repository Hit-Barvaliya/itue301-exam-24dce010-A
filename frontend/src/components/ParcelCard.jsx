const STATUS_COLORS = {
  booked: '#2563eb',
  'in-transit': '#ea580c',
  'out-for-delivery': '#9333ea',
  delivered: '#16a34a',
  cancelled: '#64748b',
};

const ParcelCard = ({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) => {
  const badgeColor = STATUS_COLORS[status] || '#64748b';

  return (
    <div className="parcel-card">
      <div className="parcel-header">
        <span className="tracking-id">{trackingId}</span>
        <div className="badge-row">
          {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
          <span className="status-pill" style={{ backgroundColor: badgeColor }}>
            {status}
          </span>
        </div>
      </div>

      <div className="parcel-meta">
        <div className="meta-item">
          <span className="meta-label">Destination</span>
          <span className="meta-value">{destinationCity}</span>
        </div>
        <div className="meta-item">
          <span className="meta-label">Weight</span>
          <span className="meta-value">{weightKg} kg</span>
        </div>
        <div className="meta-item">
          <span className="meta-label">Service Type</span>
          <span className="meta-value" style={{ textTransform: 'capitalize' }}>
            {serviceType}
          </span>
        </div>
        <div className="meta-item">
          <span className="meta-label">Charge</span>
          <span className="meta-value">₹{charge}</span>
        </div>
      </div>

      {status === 'booked' && typeof onCancel === 'function' && (
        <button
          type="button"
          className="btn-danger"
          onClick={() => onCancel(trackingId)}
        >
          Cancel Parcel
        </button>
      )}
    </div>
  );
};

export default ParcelCard;
