import { useAuth } from '../context/AuthContext.jsx';

function DoctorPanel() {
  const { user } = useAuth();

  return (
    <section className="page-container">
      <div className="card">
        <h1 className="page-title">Doctor Panel</h1>
        <p className="page-subtitle">
          Signed in as {user?.name || user?.email || 'Doctor'}
        </p>

        <div className="empty-state-inline">
          <h2>Consultation Queue</h2>
          <p>
            No patient appointments in your queue yet. Queue management tools
            will appear here once connected to the clinic API.
          </p>
        </div>
      </div>
    </section>
  );
}

export default DoctorPanel;
