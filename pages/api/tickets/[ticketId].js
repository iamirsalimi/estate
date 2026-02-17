import dbConnect from "@/src/lib/dbConnect";
import Ticket from "@/src/Models/Ticket";
import Message from "@/src/Models/Message";

export default async function handler(req, res) {
    try {
        await dbConnect();
        const { ticketId } = req.query;

        if (req.method === "GET") {
            const ticket = await Ticket.findById(ticketId).populate(
                "user",
                "firstname lastname email"
            );
            
            const messages = await Message.find({
                type: "TICKET",
                ticketId,
            })
            .populate("sender receiver", "firstname lastname role")
            .sort({ createdAt: 1 });
            
            return res.json({ ticket, messages });
        }
        
        if (req.method === "PUT") {
            const ticket = await Ticket.findById(ticketId).populate(
                "user",
                "firstname lastname email"
            );

            const {category = null , priority = null , lastMessageAt = null , status = null} = req.body 

            
            const updatedTicket = await Ticket.findOneAndUpdate({
                _id : ticketId,
            } , {
                status : status || ticket.status,
                category : category || ticket.category,
                priority : priority || ticket.priority,
                lastMessageAt : lastMessageAt || ticket.lastMessageAt
            })

            return res.json({ ticket : updatedTicket });
        }

        res.status(405).end();
    } catch (err) {
        return res.status(500).json({ message: err, data: 'unknown err' })
    }
}