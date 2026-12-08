import mongoose from 'mongoose';
import Doctor from '../models/Doctor.js';
import cache, {
  CACHE_TTL_SECONDS,
  DOCTORS_CACHE_KEY,
} from '../utils/cache.js';

export const getDoctors = async (req, res, next) => {
  try {
    const cachedDoctors = cache.get(DOCTORS_CACHE_KEY);
    if (cachedDoctors !== undefined) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        doctors: cachedDoctors,
      });
    }

    const doctors = await Doctor.find(
      {},
      'name specialization consultationFee isAvailable'
    ).lean();

    cache.set(DOCTORS_CACHE_KEY, doctors, CACHE_TTL_SECONDS);
    res.set('X-Cache', 'MISS');

    return res.status(200).json({
      success: true,
      doctors,
    });
  } catch (error) {
    return next(error);
  }
};

export const updateDoctorAvailability = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { isAvailable, availability } = req.body || {};
    const nextAvailability =
      isAvailable !== undefined ? isAvailable : availability;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid doctor ID format',
      });
    }

    if (typeof nextAvailability !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'isAvailable must be a boolean value',
      });
    }

    const doctor = await Doctor.findByIdAndUpdate(
      id,
      { isAvailable: nextAvailability },
      { new: true, runValidators: true }
    ).select('name specialization consultationFee isAvailable');

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found',
      });
    }

    cache.del(DOCTORS_CACHE_KEY);

    return res.status(200).json({
      success: true,
      doctor,
    });
  } catch (error) {
    return next(error);
  }
};
