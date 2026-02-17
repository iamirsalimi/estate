import dbConnect from "@/src/lib/dbConnect"
import Payment from "@/src/Models/Payment"

export default async function handler(req, res) {
    try {
        await dbConnect()
        if (req.method === "GET") {
            let payments = await Payment.find({}).populate({
                path: 'booking',
                populate: {
                    path: 'user'
                }
            }).populate('owner').lean()
            res.json(payments)
        }
    } catch (err) {
        return res.status(500).json({ message: err, data: 'unknown err' })
    }
}
