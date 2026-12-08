import { CheckCircle2, Stethoscope } from 'lucide-react';
import './App.css';

function App() {
  return (
    <main className="medislot-page">
      <section className="medislot-card" aria-label="MediSlot initialization status">
        <div className="medislot-badge" aria-hidden="true">
          <Stethoscope size={32} strokeWidth={2} />
        </div>

        <h1 className="medislot-title">MediSlot</h1>
        <p className="medislot-subtitle">Clinic Appointment Booking System</p>

        <div className="medislot-status">
          <CheckCircle2 size={18} strokeWidth={2.2} aria-hidden="true" />
          <span>Project initialized successfully.</span>
        </div>
      </section>
    </main>
  );
}

export default App;
