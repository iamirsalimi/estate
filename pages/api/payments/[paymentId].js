import dbConnect from "@/src/lib/dbConnect"
import Payment from "@/src/Models/Payment"
import Users from "@/src/Models/User"
import Announcement from "@/src/Models/Announcement"

export default async function handler(req, res) {
    try {
        await dbConnect()
        if (req.method === "PUT") {
            const { paymentId } = req.query
            const { status, amount, ownerId, ownerWallet, bookingId, userFullname } = req.body

            let paymentObj;
            let announcementObj;

            if (status == 'PAID') {
                paymentObj = { status, paidAt: new Date() }
                
                announcementObj = {
                    title: 'booking payment',
                    content: `A new payment with "$${Number(amount).toFixed(2)}" amount has done by the admin for "${userFullname}" user booking. you can interact with admin via ownership panel.`,
                    target: "USER",
                    user: ownerId,
                    additionalId: bookingId
                }
            } else {
                paymentObj = { status }

                announcementObj = {
                    title: 'booking payment',
                    content: `booking payment related to "${userFullname}" user booking has rejected due to canceling, customer request or ... . you can interact with admin via ownership panel.`,
                    target: "USER",
                    user: ownerId,
                    additionalId: bookingId
                }
            }

            await Users.findOneAndUpdate({
                _id: ownerId
            }, {
                wallet: Number(ownerWallet) - Number(amount)
            });

            await Announcement.create(announcementObj)

            const payment = await Payment.findByIdAndUpdate(
                paymentId,
                paymentObj,
                { new: true }
            )
            res.json(payment)
        }
    } catch (err) {
        return res.status(500).json({ message: err, data: 'unknown err' })
    }
}
