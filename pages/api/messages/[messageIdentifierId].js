import dbConnect from "@/src/lib/dbConnect";
import Message from "@/src/Models/Message";

export default async function handler(req, res) {
    try {
        await dbConnect();
        if (req.method === "GET") {
            const { messageIdentifierId } = req.query;

            const messages = await Message.find({
                $or : [{ticketId : messageIdentifierId}, {bookingId : messageIdentifierId} , {ownershipId : messageIdentifierId}],
            })
                .populate("sender receiver", "firstname lastname role")
                .sort({ createdAt: 1 });

            return res.json(messages);
        }

        res.status(405).end();
    } catch (err) {
        return res.status(500).json({ message: err, data: 'unknown err' })
    }
}
