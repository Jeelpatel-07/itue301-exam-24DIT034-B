import mongoose from 'mongoose';

const ALLOWED_TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

const ALLOWED_VISIT_TYPES = ['in-person', 'video'];

const validateAppointment = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body || {};

  if (!doctorId || !date || !timeSlot || !visitType) {
    return res.status(400).json({
      success: false,
      message: 'doctorId, date, timeSlot, and visitType are required',
    });
  }

  const doctorIdStr = String(doctorId);
  if (
    !/^[0-9a-fA-F]{24}$/.test(doctorIdStr) ||
    !mongoose.Types.ObjectId.isValid(doctorIdStr)
  ) {
    return res.status(400).json({
      success: false,
      message: 'Invalid doctorId format',
    });
  }

  const dateStr = String(date).trim();
  const dateMatch = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!dateMatch) {
    return res.status(400).json({
      success: false,
      message: 'Invalid date format. Expected YYYY-MM-DD',
    });
  }

  const year = Number(dateMatch[1]);
  const month = Number(dateMatch[2]);
  const day = Number(dateMatch[3]);
  const parsedDate = new Date(Date.UTC(year, month - 1, day));

  if (
    parsedDate.getUTCFullYear() !== year ||
    parsedDate.getUTCMonth() !== month - 1 ||
    parsedDate.getUTCDate() !== day
  ) {
    return res.status(400).json({
      success: false,
      message: 'Invalid calendar date',
    });
  }

  const now = new Date();
  const todayUtc = new Date(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
  );

  if (parsedDate < todayUtc) {
    return res.status(400).json({
      success: false,
      message: 'Appointment date cannot be in the past',
    });
  }

  if (!ALLOWED_TIME_SLOTS.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid timeSlot',
    });
  }

  if (!ALLOWED_VISIT_TYPES.includes(visitType)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid visitType. Allowed values: in-person, video',
    });
  }

  return next();
};

export default validateAppointment;
