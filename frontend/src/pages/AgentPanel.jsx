import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AgentPanel = () => {
  const { role } = useAuth();

  if (role !== 'agent') {
    return <Navigate to="/my-parcels" replace />;
  }

  return (
    <div className="container">
      <div className="card">
        <h2>Agent Panel — Parcel Status & Hub Operations</h2>
        <p style={{ color: '#475569', marginTop: '0.5rem' }}>
          Placeholder for delivery agent parcel status updates (booked → in-transit → out-for-delivery → delivered) and hub operational toggles.
        </p>
      </div>
    </div>
  );
};

export default AgentPanel;
