import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { apiRequest } from '../services/api.js';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled',
];

const VISIT_TYPE_OPTIONS = ['All', 'in-person', 'video'];

function getDoctorDisplayName(appointment) {
  if (appointment.doctorId && typeof appointment.doctorId === 'object') {
    const { name, specialization } = appointment.doctorId;
    if (name && specialization) {
      return `${name} (${specialization})`;
    }
    if (name) return name;
  }

  return appointment.doctorName || 'Doctor';
}

function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelError, setCancelError] = useState('');

  const [status, setStatus] = useState('All');
  const [type, setType] = useState('All');

  useEffect(() => {
    let isMounted = true;

    async function fetchMyAppointments() {
      setLoading(true);
      setError('');

      try {
        const { response, data } = await apiRequest('/api/v1/appointments/my', {
          method: 'GET',
          token,
        });

        if (response.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }

        if (!response.ok) {
          throw new Error(data?.message || 'Request failed');
        }

        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.appointments)
            ? data.appointments
            : Array.isArray(data?.data)
              ? data.data
              : [];

        if (isMounted) {
          setAppointments(list);
        }
      } catch {
        if (isMounted) {
          setError('Unable to load your appointments. Please try again.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    if (token) {
      fetchMyAppointments();
    } else {
      setLoading(false);
    }

    return () => {
      isMounted = false;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (appointmentId, appointmentNo) => {
    setCancelError('');

    const targetId =
      appointmentId ||
      appointments.find((a) => a.appointmentNo === appointmentNo)?._id;

    if (!targetId) {
      setCancelError('Unable to cancel appointment: missing appointment ID.');
      return;
    }

    try {
      const { response, data } = await apiRequest(
        `/api/v1/appointments/${targetId}/cancel`,
        {
          method: 'PATCH',
          token,
        }
      );

      if (response.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      if (!response.ok) {
        setCancelError(
          data?.message || 'Unable to cancel appointment. Please try again.'
        );
        return;
      }

      const updatedFromApi =
        data?.appointment || data?.data || (data?._id ? data : null);

      setAppointments((prev) =>
        prev.map((item) => {
          if (item._id !== targetId && item.appointmentNo !== appointmentNo) {
            return item;
          }

          if (!updatedFromApi) {
            return { ...item, status: 'cancelled' };
          }

          return {
            ...item,
            ...updatedFromApi,
            doctorId:
              updatedFromApi.doctorId &&
              typeof updatedFromApi.doctorId === 'object'
                ? updatedFromApi.doctorId
                : item.doctorId,
          };
        })
      );
    } catch {
      setCancelError('Unable to cancel appointment. Please try again.');
    }
  };

  const filteredAppointments = appointments.filter(
    (a) =>
      (status === 'All' || a.status === status) &&
      (type === 'All' || a.visitType === type)
  );

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Appointments</h1>
          <p className="page-subtitle">
            View and manage your clinic appointments.
          </p>
        </div>
        <Link to="/book" className="btn btn-primary">
          Book Appointment
        </Link>
      </div>

      {!loading && !error && appointments.length > 0 && (
        <div className="card filters-bar">
          <div className="filter-group">
            <label htmlFor="statusFilter">Status</label>
            <select
              id="statusFilter"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="visitTypeFilter">Visit Type</label>
            <select
              id="visitTypeFilter"
              value={type}
              onChange={(e) => setType(e.target.value)}
            >
              {VISIT_TYPE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {cancelError && <p className="alert alert-error">{cancelError}</p>}

      {loading ? (
        <div className="loading-state">Loading your appointments...</div>
      ) : error ? (
        <div className="card">
          <p className="alert alert-error">{error}</p>
        </div>
      ) : appointments.length === 0 ? (
        <div className="card empty-state">
          <h2>No appointments yet</h2>
          <p>You have not booked any clinic appointments yet.</p>
          <Link to="/book" className="btn btn-primary">
            Book Your First Appointment
          </Link>
        </div>
      ) : filteredAppointments.length === 0 ? (
        <div className="card empty-state">
          <h2>No matching appointments</h2>
          <p>No appointments match the selected status and visit type filters.</p>
        </div>
      ) : (
        <div className="appointments-grid">
          {filteredAppointments.map((appointment) => (
            <AppointmentCard
              key={appointment._id || appointment.appointmentNo}
              appointmentNo={appointment.appointmentNo}
              doctorName={getDoctorDisplayName(appointment)}
              date={appointment.date}
              timeSlot={appointment.timeSlot}
              visitType={appointment.visitType}
              status={appointment.status}
              fee={appointment.fee}
              onCancel={(apptNo) => handleCancel(appointment._id, apptNo)}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default MyAppointmentsPage;
