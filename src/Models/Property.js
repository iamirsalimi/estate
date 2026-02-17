import mongoose from "mongoose"
import Users from './User'
import Comments from './Comment'
import Booking from './Booking'

const propertySchema = new mongoose.Schema({
  title: String,
  description: String,

  coverImage: String,

  images: [{
    _id: mongoose.Schema.Types.ObjectId,
    url: String
  }],

  pricePerNight: Number,
  maxGuests: Number,
  bathrooms: Number,
  bedrooms: Number,

  location: {
    province: String,
    city: String,
    address: String
  },

  amenities: {
    predefined: {
      wifi: Boolean,
      parking: Boolean,
      kitchen: Boolean,
      airConditioning: Boolean
    },
    custom: [String]
  },
  sliderFlag: {
    type: Boolean,
    default: false
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  isAvailable: {
    type: Boolean,
    default: true,
    required: true
  },
}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }, 
})

propertySchema.virtual('comments', {
  ref: "Comment",
  localField: '_id',
  foreignField: 'propertyId'
})

propertySchema.virtual('bookings', {
  ref: "Booking",
  localField: '_id',
  foreignField: 'property'
})

export default mongoose.models.Property || mongoose.model("Property", propertySchema)
