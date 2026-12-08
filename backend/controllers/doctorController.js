import mongoose from 'mongoose';
import Doctor from '../models/Doctor.js';

export const getDoctors = async (req, res, next) => {
  try {
    const doctors = await Doctor.find(
      {},
      'name specialization consultationFee isAvailable'
    ).lean();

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

    return res.status(200).json({
      success: true,
      doctor,
    });
  } catch (error) {
    return next(error);
  }
};
