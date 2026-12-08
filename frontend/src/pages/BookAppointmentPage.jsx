import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { apiRequest } from '../services/api.js';

const TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorsError, setDoctorsError] = useState('');

  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function fetchDoctors() {
      setLoadingDoctors(true);
      setDoctorsError('');

      try {
        const { response, data } = await apiRequest('/api/v1/doctors', {
          method: 'GET',
        });

        if (!response.ok) {
          throw new Error(data?.message || 'Unable to load doctors');
        }

        const list = Array.isArray(data?.doctors)
          ? data.doctors
          : Array.isArray(data)
            ? data
            : [];

        if (isMounted) {
          setDoctors(list);
          const firstAvailable = list.find((doc) => doc.isAvailable);
          setDoctorId(firstAvailable?._id || '');
        }
      } catch {
        if (isMounted) {
          setDoctorsError('Unable to load available doctors. Please try again.');
        }
      } finally {
        if (isMounted) {
          setLoadingDoctors(false);
        }
      }
    }

    fetchDoctors();

    return () => {
      isMounted = false;
    };
  }, []);

  const selectedDoctor =
    doctors.find((doc) => doc._id === doctorId) || null;

  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const clearFeedback = () => {
    setSuccessMessage('');
    setErrorMessage('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!date || !doctorId || !selectedDoctor?.isAvailable) return;

    clearFeedback();
    setSubmitting(true);

    try {
      const { response, data } = await apiRequest('/api/v1/appointments', {
        method: 'POST',
        token,
        body: {
          doctorId,
          date,
          timeSlot,
          visitType,
        },
      });

      if (response.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      if (response.status === 409) {
        setErrorMessage(
          data?.message ||
            'Double-booking conflict: This slot is already booked. Please select another time slot or date.'
        );
        return;
      }

      if (response.status === 201 || response.ok) {
        const appointmentNo =
          data?.appointmentNo ||
          data?.appointment?.appointmentNo ||
          data?.data?.appointmentNo;

        setSuccessMessage(
          appointmentNo
            ? `Appointment booked successfully! Appointment No: ${appointmentNo}`
            : data?.message || 'Appointment booked successfully.'
        );
        return;
      }

      setErrorMessage(
        data?.message || data?.error || 'Failed to book appointment.'
      );
    } catch {
      setErrorMessage(
        'Unable to connect to the server. Please verify the backend API is running.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-container">
      <div className="booking-layout">
        <div className="card">
          <h1 className="page-title">Book Appointment</h1>
          <p className="page-subtitle">
            Select a doctor, preferred date, slot, and visit type.
          </p>

          {doctorsError && (
            <p className="alert alert-error" role="alert">
              {doctorsError}
            </p>
          )}

          <form onSubmit={handleSubmit} className="form-stack">
            <div className="form-group">
              <label htmlFor="doctor">Doctor</label>
              <select
                id="doctor"
                value={doctorId}
                disabled={loadingDoctors || doctors.length === 0}
                onChange={(e) => {
                  setDoctorId(e.target.value);
                  clearFeedback();
                }}
                required
              >
                {loadingDoctors ? (
                  <option value="">Loading doctors...</option>
                ) : doctors.length === 0 ? (
                  <option value="">No doctors available</option>
                ) : (
                  <>
                    {!doctorId && (
                      <option value="" disabled>
                        Select an available doctor
                      </option>
                    )}
                    {doctors.map((doctor) => (
                      <option
                        key={doctor._id}
                        value={doctor._id}
                        disabled={!doctor.isAvailable}
                      >
                        {doctor.name} — {doctor.specialization} (₹
                        {doctor.consultationFee})
                        {!doctor.isAvailable ? ' [Unavailable]' : ''}
                      </option>
                    ))}
                  </>
                )}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="date">Date</label>
              <input
                id="date"
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  clearFeedback();
                }}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="timeSlot">Time Slot</label>
              <select
                id="timeSlot"
                value={timeSlot}
                onChange={(e) => {
                  setTimeSlot(e.target.value);
                  clearFeedback();
                }}
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <span className="field-label">Visit Type</span>
              <div className="radio-group">
                <label className="radio-option">
                  <input
                    type="radio"
                    name="visitType"
                    value="in-person"
                    checked={visitType === 'in-person'}
                    onChange={(e) => {
                      setVisitType(e.target.value);
                      clearFeedback();
                    }}
                  />
                  <span>In-person</span>
                </label>
                <label className="radio-option">
                  <input
                    type="radio"
                    name="visitType"
                    value="video"
                    checked={visitType === 'video'}
                    onChange={(e) => {
                      setVisitType(e.target.value);
                      clearFeedback();
                    }}
                  />
                  <span>Video (20% off)</span>
                </label>
              </div>
            </div>

            <div className="fee-summary">
              <div>
                <span className="fee-label">Consultation Fee</span>
                <strong>
                  {selectedDoctor ? `₹${selectedDoctor.consultationFee}` : '—'}
                </strong>
              </div>
              <div>
                <span className="fee-label">Estimated Fee ({visitType})</span>
                <strong className="fee-highlight">
                  {selectedDoctor ? `₹${payableFee}` : '—'}
                </strong>
              </div>
            </div>

            {errorMessage && (
              <p className="alert alert-error" role="alert">
                {errorMessage}
              </p>
            )}

            {successMessage && (
              <p className="alert alert-success" role="status">
                {successMessage}
              </p>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              disabled={
                submitting ||
                loadingDoctors ||
                !selectedDoctor ||
                !selectedDoctor.isAvailable
              }
            >
              {submitting ? 'Booking...' : 'Confirm Slot'}
            </button>
          </form>
        </div>

        <aside className="card">
          <h2 className="section-title">Available Doctors</h2>
          {loadingDoctors ? (
            <p className="doctor-spec">Loading doctors...</p>
          ) : doctors.length === 0 ? (
            <p className="doctor-spec">No doctor records found.</p>
          ) : (
            <ul className="doctor-list">
              {doctors.map((doctor) => (
                <li
                  key={doctor._id}
                  className={`doctor-item ${
                    doctor._id === doctorId ? 'doctor-item-active' : ''
                  } ${!doctor.isAvailable ? 'doctor-item-unavailable' : ''}`}
                >
                  <div>
                    <strong>{doctor.name}</strong>
                    <p className="doctor-spec">{doctor.specialization}</p>
                    <span
                      className={`availability-badge ${
                        doctor.isAvailable
                          ? 'availability-open'
                          : 'availability-closed'
                      }`}
                    >
                      {doctor.isAvailable ? 'Available' : 'Unavailable'}
                    </span>
                  </div>
                  <div className="doctor-fee">
                    <span>In-person: ₹{doctor.consultationFee}</span>
                    <span>
                      Video: ₹{Math.round(doctor.consultationFee * 0.8)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </section>
  );
}

export default BookAppointmentPage;
