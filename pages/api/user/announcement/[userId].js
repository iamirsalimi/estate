import mongoose from "mongoose";

import dbConnect from "@/src/lib/dbConnect";
import User from "@/src/Models/User";
// import { authMiddleware } from "@/src/middlewares/authmiddleware";
// import { middleware } from "@/src/utils/middleware";

export default async function handler(req, res) {
    if (req.method !== "PATCH") {
        return res.status(405).json({ message: "Method not allowed" });
    }

    try {
        await dbConnect();

        // let reqAuthorization = req.headers.authorization;
        // await middleware(reqAuthorization, res, authMiddleware);

        const { userId } = req.query;

        const {
            announcements
        } = req.body;

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        console.log('api -> ', userId, announcements)

        // Update user
        await User.findOneAndUpdate(
            { _id: userId },
            {
                readAnnouncements: announcements,
            });

        return res.status(200).json({
            message: "Profile updated successfully",
        });
    } catch (err) {
        console.log(err)
        return res.status(500).json({
            message: "Failed to update profile",
            error: err.message,
        });
    }
}
