import dbConnect from "@/src/lib/dbConnect"
import Announcement from "@/src/Models/Announcement"

export default async function handler(req, res) {
    try {
        await dbConnect()
        if (req.method === "DELETE") {
            let { announcementId } = req.query;
            const ann = await Announcement.findOneAndDelete({_id : announcementId})
            res.status(200).json(ann)
        }
    } catch (err) {
        return res.status(500).json({ message: err, data: 'unknown err' })
    }
}
