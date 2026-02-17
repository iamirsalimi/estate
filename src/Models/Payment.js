import mongoose from "mongoose"

const paymentSchema = new mongoose.Schema({
  owner : { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  booking : { type: mongoose.Schema.Types.ObjectId, ref: "Booking" },

  amount: Number,

  status: {
    type: String,
    enum: ["PENDING", "PAID", "REJECTED"],
    default: "PENDING"
  },

  requestedAt: Date,
  paidAt: Date
}, { timestamps: true })

export default mongoose.models.Payment || mongoose.model("Payment", paymentSchema)
