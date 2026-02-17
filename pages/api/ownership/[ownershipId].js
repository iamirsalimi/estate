import dbConnect from "@/src/lib/dbConnect"
import Ownership from "@/src/Models/Ownership"
import User from "@/src/Models/User"
import Announcement from "@/src/Models/Announcement"

export default async function handler(req, res) {
    try {
        await dbConnect()

        if (req.method === "PUT") {
            let { ownershipId } = req.query
            let { status = "IN_PROGRESS", user: userId, ownerProfile } = req.body

            
            let mainOwnership = await Ownership.findOne({_id : ownershipId});
            
            const ownership = await Ownership.findByIdAndUpdate(
                ownershipId,
                { status, ...ownerProfile },
                { new: true }
            );
            console.log('req body -> ' , req.body , {status , ...ownerProfile} , ownership , 'status' , mainOwnership.status , status)

            if (status == 'APPROVED') {

                await User.findByIdAndUpdate(
                    userId,
                    { ownerProfile, role: "OWNER" },
                    { new: true }
                )

                if (mainOwnership.status != status) {
                    let announcementObj = {
                        title: 'ownership request',
                        content: "you're ownership request has accepted and now on you are considered as an owner. through ownership panel you can interact with admin for adding your properties or passing your credit cart number to be paid for earlier bookings if exist or ... , id you have any question about the process you can always get in touch with admin through either contact us form or ownership panel",
                        target: "USER",
                        user: userId
                    }

                    await Announcement.create({ ...announcementObj })
                }

            } else if (status == 'REJECTED' && mainOwnership.status != status) {
                let announcementObj = {
                    title: 'ownership request',
                    content: "you're ownership request has rejected. you can interact with admin via ticket panel or contact us panel",
                    target: "USER",
                    user: userId
                }
                await Announcement.create({ ...announcementObj })
            }

            return res.status(201).json(ownership)
        }

    } catch (err) {
        console.log(err)
        return res.status(500).json({ message: err, data: 'unknown err' })
    }
}