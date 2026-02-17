import mongoose from "mongoose"

import Booking from './Booking'
import Comment from './Comment'
import Announcement from './Announcement'
import Ticket from './Ticket'

const ownerProfileSchema = new mongoose.Schema({
  nationalId: {
    type: String,
    default: ''
  },
  phone: {
    type: String,
    default: ''
  },
  address: {
    type: String,
    default: ''
  },
  verified: {
    type: Boolean,
    default: false
  }
})

const userSchema = new mongoose.Schema({
  firstname: {
    type: String,
    required: true,
    trim: true,
    minlength: 2,
  },
  lastname: {
    type: String,
    required: true,
    trim: true,
    minlength: 2,
  },
  username: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  wallet: {
    type: Number,
    default: 0
  },

  password: {
    type: String,
    required: true,
    minlength: 8,
  },

  role: {
    type: String,
    enum: ["USER", "OWNER", "ADMIN"],
    default: "USER"
  },

  ownerProfile: ownerProfileSchema,

  readAnnouncements: {
    type: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "Announcement"
    }],
    default: []
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
})

userSchema.virtual('bookings', {
  ref: "Booking",
  localField: '_id',
  foreignField: 'user'
})

userSchema.virtual('comments', {
  ref: "Comment",
  localField: '_id',
  foreignField: 'user'
})

userSchema.virtual('announcements', {
  ref: "Announcement",
  localField: '_id',
  foreignField: 'user'
})

userSchema.virtual('tickets', {
  ref: "Ticket",
  localField: '_id',
  foreignField: 'user'
})

userSchema.virtual('properties', {
  ref: "Property",
  localField: '_id',
  foreignField: 'owner'
})


export default mongoose.models.User || mongoose.model("User", userSchema)