import dbConnect from "@/src/lib/dbConnect"
import Booking from "@/src/Models/Booking"
import Users from "@/src/Models/User"
import Announcements from "@/src/Models/Announcement"

export default async function handler(req, res) {
    try {
        await dbConnect()

        let { bookingId } = req.query

        if (req.method === "GET") {
            let booking = Booking.findOne({ _id: bookingId }).populate('user owner property')

            return res.status(200).json(booking)

        } else if (req.method === "PUT") {
            let { status, ownerId, ownerWallet, amount } = req.body

            if (status == 'CANCELED') {
                await Users.findOneAndUpdate({
                    _id: ownerId
                }, {
                    wallet: ownerWallet - amount
                })

                let announcementObj = {
                    title: 'booking cancelation',
                    content: `booking for user userFullname has been canceled.`,
                    target: "USER",
                    user: ownerId,
                    additionalId: bookingId
                }

                await Announcements.create(announcementObj)
            }

            const booking = await Booking.findByIdAndUpdate(
                bookingId,
                { status },
                { new: true }
            );

            return res.status(201).json(booking)
        }
    } catch (err) {
        return res.status(500).json({ message: err, data: 'unknown err' })
    }
}
