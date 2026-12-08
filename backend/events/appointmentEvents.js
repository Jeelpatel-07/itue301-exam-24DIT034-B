import { EventEmitter } from 'node:events';

export const APPOINTMENT_BOOKED_EVENT = 'appointment-booked';

class AppointmentEmitter extends EventEmitter {}

const appointmentEvents = new AppointmentEmitter();

export default appointmentEvents;
