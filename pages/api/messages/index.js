import dbConnect from "@/src/lib/dbConnect";
import Message from "@/src/Models/Message";
import Ticket from "@/src/Models/Ticket";
import User from "@/src/Models/User";
import Announcement from "@/src/Models/Announcement"

export default async function handler(req, res) {
    try {
        await dbConnect();

        if (req.method === "POST") {
            const { type, ticketId = null, bookingId = null, ownershipId = null, sender, receiver = -1, content } = req.body;
            // console.log(req.body)
            let receiverId;

            if (["TICKET" , "OWNERSHIP"].includes(type)) {
                const senderObj = await User.findById(sender);

                if (["USER" , "OWNER"].includes(senderObj.role)) {
                    const admin = await User.findOne({ role: "ADMIN" });
                    receiverId = admin._id;
                } else {
                    receiverId = receiver;
                }

                await Ticket.findByIdAndUpdate(ticketId, {
                    lastMessageAt: new Date(),
                    status: "IN_PROGRESS",
                });
            }

            // when receiverId is equal to -1 it means we are sending it to admin
            const message = await Message.create({
                type,
                ticketId,
                bookingId,
                ownershipId,
                sender,
                receiver: receiver ==  -1 ? receiverId : receiver,
                content,
            });

            let announcementObj = {
                title: 'new message',
                content: `you have a new message in ${type == 'TICKET' ? 'your tickets' : type == 'OWNERSHIP' ? 'your Ownership panel' : 'your booking'} `,
                target: "USER",
                user: receiver ==  -1 ? receiverId : receiver,
                additionalId : type == 'TICKET' ? ticketId : type == 'OWNERSHIP' ? ownershipId : bookingId
            }

            await Announcement.create(announcementObj)
            
            return res.status(201).json(message);
        }

        res.status(405).end();
    } catch (err) {
        console.log(err)
        return res.status(500).json({ message: err, data: 'unknown err' })
    }
}
