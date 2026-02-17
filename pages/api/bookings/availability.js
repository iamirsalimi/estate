import dbConnect from "@/src/lib/dbConnect";
import Booking from "@/src/Models/Booking";
import mongoose from "mongoose";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  try {
    await dbConnect();

    const { propertyId, startDate, endDate } = req.body;

    // ---------- Validation ----------
    if (!propertyId || !startDate || !endDate) {
      return res.status(400).json({
        message: "propertyId, startDate and endDate are required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(propertyId)) {
      return res.status(400).json({ message: "Invalid propertyId" });
    }

    const newStart = new Date(startDate);
    const newEnd = new Date(endDate);

    if (isNaN(newStart) || isNaN(newEnd)) {
      return res.status(400).json({ message: "Invalid date format" });
    }

    if (newStart >= newEnd) {
      return res.status(400).json({
        message: "End date must be after start date",
      });
    }

    // ---------- Conflict check ----------
    const conflict = await Booking.findOne({
      property: propertyId,

      // Overlap rule:
      // newStart < bookedEnd AND newEnd > bookedStart
      startDate: { $lt: newEnd },
      endDate: { $gt: newStart },
    }).lean();

    if (conflict) {
      return res.status(409).json({
        available: false,
        message:
          "Selected dates overlap with an existing booking. Please choose different dates.",
        conflict: {
          startDate: conflict.startDate,
          endDate: conflict.endDate,
        },
      });
    }

    return res.status(200).json({
      available: true,
      message: "Dates are available",
    });
  } catch (error) {
    console.error("AVAILABILITY CHECK ERROR:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
}
