import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AgentPanel = () => {
  const { role } = useAuth();

  if (role !== 'agent') {
    return <Navigate to="/my-parcels" replace />;
  }

  return (
    <div className="container">
      <div className="page-header">
        <h2>Agent Operations Panel</h2>
        <p className="page-subtitle">
          Lazy-loaded delivery agent workspace for parcel status progression and hub operations.
        </p>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: '0.5rem' }}>Parcel Status Updates</h3>
        <p style={{ color: '#64748b' }}>
          Placeholder for delivery agent parcel status updates (booked → in-transit → out-for-delivery → delivered) and hub availability toggles.
        </p>
      </div>
    </div>
  );
};

export default AgentPanel;
