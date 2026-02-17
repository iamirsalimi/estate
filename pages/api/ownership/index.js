import dbConnect from "@/src/lib/dbConnect"
import Ownership from "@/src/Models/Ownership"

export default async function handler(req, res) {
    try {
        await dbConnect()

        if (req.method === "GET") {
            const ownerships = await Ownership.find({}).populate('user').lean()

            return res.status(200).json(ownerships)
        }
        if (req.method === "POST") {
            let { user , nationalId, phone, address } = req.body

            const ownership = await Ownership.create({ user , nationalId, phone, address , verified : true })

            return res.status(201).json(ownership)
        }

    } catch (err) {
        console.log(err)
        return res.status(500).json({ message: err, data: 'unknown err' })
    }
}
