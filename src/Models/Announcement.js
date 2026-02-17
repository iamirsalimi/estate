import mongoose from "mongoose"

const announcementSchema = new mongoose.Schema({
  title: String,
  content: String,

  target: {
    type: String,
    enum: ["ALL", "USER"],
    default: "ALL"
  },

  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null
  },
  additionalId : {
    type: mongoose.Schema.Types.ObjectId,
    default: null
  }
}, { timestamps: true })

export default mongoose.models.Announcement || mongoose.model("Announcement", announcementSchema)
