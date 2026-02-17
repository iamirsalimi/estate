import dbConnect from "@/src/lib/dbConnect"
import Announcement from "@/src/Models/Announcement"

export default async function handler(req, res) {
  try {
    await dbConnect()
    if (req.method === "POST") {
      const ann = await Announcement.create(req.body)
      res.status(201).json(ann)
    }

    if (req.method === "GET") {
      const announcements = await Announcement.find({ target : 'ALL'})
      res.json(announcements)
    }
  } catch (err) {
    return res.status(500).json({ message: err, data: 'unknown err' })
  }
}
