import dbConnect from "@/src/lib/dbConnect";
import Ticket from "@/src/Models/Ticket";
import Message from "@/src/Models/Message";
import User from "@/src/Models/User";
import Announcement from "@/src/Models/Announcement";

export default async function handler(req, res) {
    try {
        await dbConnect();

        if (req.method === "POST") {
            const { user, subject, category, description } = req.body;

            const ticket = await Ticket.create({
                user,
                subject,
                category
            });

            const admin = await User.findOne({ role: "ADMIN" });
            let receiver = admin._id;
            const message = await Message.create({
                type: "TICKET",
                ticketId: ticket._id,
                bookingId: null,
                ownershipId: null,
                sender: user,
                receiver: receiver,
                content: description,
            });

            let announcementObj = {
                title: 'new message',
                content: `you have a new message in your tickets `,
                target: "USER",
                user: receiver,
                additionalId: ticket._id
            }

            await Announcement.create(announcementObj)

            return res.status(201).json(ticket);
        }

        if (req.method === "GET") {
            const { userId, role } = req.query;

            const filter = role === "ADMIN" ? {} : { user: userId };

            const tickets = await Ticket.find(filter)
                .populate("user", "firstname lastname email")
                .sort({ updatedAt: -1 });

            return res.json(tickets);
        }

        res.status(405).end();
    } catch (err) {
        console.log(err)
        return res.status(500).json({ message: err, data: 'unknown err' })
    }
}
