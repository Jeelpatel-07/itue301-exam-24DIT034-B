import appointmentEvents, {
  APPOINTMENT_BOOKED_EVENT,
} from '../events/appointmentEvents.js';

let isRegistered = false;

export const registerReminderListener = () => {
  if (isRegistered) {
    return;
  }

  appointmentEvents.on(APPOINTMENT_BOOKED_EVENT, (payload = {}) => {
    try {
      const { appointmentNo = 'UNKNOWN', doctorName, date, timeSlot } = payload;
      const startTimestamp = new Date().toISOString();

      console.log(
        `[REMINDER] start ${startTimestamp} Appointment: ${appointmentNo} (Doctor: ${doctorName || 'Doctor'}, ${date || ''} ${timeSlot || ''})`
      );

      setTimeout(() => {
        try {
          const doneTimestamp = new Date().toISOString();
          console.log(
            `[REMINDER] done ${doneTimestamp} Appointment: ${appointmentNo}`
          );
        } catch (innerError) {
          console.error('[REMINDER] error:', innerError.message);
        }
      }, 2000);
    } catch (error) {
      console.error('[REMINDER] error:', error.message);
    }
  });

  isRegistered = true;
};
