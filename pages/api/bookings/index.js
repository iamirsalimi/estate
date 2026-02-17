import dbConnect from "@/src/lib/dbConnect"
import Booking from "@/src/Models/Booking"
import Payment from "@/src/Models/Payment"
import Users from "@/src/Models/User"
import Announcement from "@/src/Models/Announcement"

export default async function handler(req, res) {
    try {
        await dbConnect()

        if (req.method === "POST") {
            let { user, owner, property,propertyTitle , startDate, endDate, phone , guests, nights, pricePerNight, totalPrice , description } = req.body

            const booking = await Booking.create({ user, owner, property, startDate, endDate, phone , nights,guests, pricePerNight, totalPrice , description })

            // calculating total price after deducting 5% commission fee
            let calculatedTotalPrice = totalPrice - ((totalPrice * 5) / 100)
            
            await Payment.create({
                owner,
                booking: booking._id,
                amount : calculatedTotalPrice,
                status: "PENDING"
            })

            let mainOwnerObj = await Users.findOne({ _id: owner })

            // updating owner wallet balance
            await Users.findByIdAndUpdate(
                owner,
                { wallet: Number(mainOwnerObj.wallet) + Number(calculatedTotalPrice) },
                { new: true }
            );

            let ownerAnnouncementObj = {
                title: 'new booking',
                content: `new user has booked your "${propertyTitle}" property from ${startDate} to ${endDate}.`,
                target: "USER",
                user: owner,
                additionalId : booking._id
            }

            let userAnnouncementObj = {
                title: 'new booking',
                content: `your booking on "${propertyTitle}" property has confirmed from ${startDate} to ${endDate}. you can interact with the owner via booking panel`,
                target: "USER",
                user: user,
                additionalId : booking._id
            }

            let ownerAnnouncement  = await Announcement.create({ ...ownerAnnouncementObj })
            let userAnnouncement = await Announcement.create({ ...userAnnouncementObj })

            return res.status(201).json(booking)
        } else if (req.method === "GET") {
            let bookings = Booking.find({}).populate('user owner property')
            return res.status(200).json(bookings)
        }
    } catch (err) {
        console.log(err)
        return res.status(500).json({ message: err, data: 'unknown err' })
    }
}