import mongoose from "mongoose"

const ownerProfileSchema = new mongoose.Schema({
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    nationalId: String,
    phone: String,
    address: String,
    verified: { type: Boolean, default: false },
    status: {
        type: String,
        enum: ["APPROVED", "IN_PROGRESS", "REJECTED"],
        default: "IN_PROGRESS",
    }
}, { timestamps: true })

export default mongoose.models.Ownership || mongoose.model("Ownership", ownerProfileSchema)