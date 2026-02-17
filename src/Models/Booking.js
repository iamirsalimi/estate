import mongoose from "mongoose"

const bookingSchema = new mongoose.Schema({
  user : {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  owner : {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  property : {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Property"
  },

  startDate: Date,
  endDate: Date,
  nights: Number,
  pricePerNight: Number,
  totalPrice: Number,
  guests: Number,
  description: String,
  phone : String,
  
  status: {
    type: String,
    enum: ["CONFIRMED", "CANCELLED"],
    default: "CONFIRMED"
  }
}, { timestamps: true })

export default mongoose.models.Booking || mongoose.model("Booking", bookingSchema)
