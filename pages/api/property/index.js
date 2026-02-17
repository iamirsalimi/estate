import dbConnect from "@/src/lib/dbConnect";
import formidable from "formidable";
import fs from "fs";
import path from "path";


import Property from "@/src/Models/Property";
import mongoose from "mongoose";
import Users from '@/src/Models/User'
import Comments from '@/src/Models/Comment'
import Bookings from '@/src/Models/Booking'

export const config = {
  api: { bodyParser: false },
};

export default async function handler(req, res) {
  try {
    await dbConnect();

    // =========================
    // GET ALL PROPERTIES
    // =========================
    if (req.method === "GET") {
      const properties = await Property.find({})
        .populate("owner", "firstname lastname username")
        .sort({ createdAt: -1 });

      return res.status(200).json(properties);
    }

    // =========================
    // CREATE PROPERTY
    // =========================
    if (req.method === "POST") {
      const form = formidable({
        multiples: true,
        keepExtensions: true,
        maxFileSize: 10 * 1024 * 1024,
      });

      form.parse(req, async (err, fields, files) => {
        if (err) {
          return res.status(400).json({ message: "Form parse failed" });
        }

        try {
          const title = fields.title?.[0];
          const description = fields.description?.[0];

          const pricePerNight = Number(fields.pricePerNight?.[0]);
          const maxGuests = Number(fields.maxGuests?.[0]);
          const bathrooms = Number(fields.bathrooms?.[0]);
          const bedrooms = Number(fields.bedrooms?.[0]);

          const slug = fields.slug?.[0];
          const ownerId = fields.owner?.[0];

          const sliderFlag = fields.sliderFlag?.[0] === 'true';
          const isAvailable = fields.isAvailable?.[0] === 'true';

          const location = fields.location
            ? JSON.parse(fields.location[0])
            : undefined;

          const amenities = fields.amenities
            ? JSON.parse(fields.amenities[0])
            : undefined;

          if (!title || !description || !slug || !ownerId) {
            return res.status(400).json({
              message: "Missing required fields",
            });
          }

          /* -----------------------
             SLUG DUPLICATION CHECK
          ------------------------*/
          const slugExists = await Property.findOne({ slug });
          if (slugExists) {
            return res.status(400).json({
              message: "Slug already exists",
            });
          }

          /* -----------------------
             COVER IMAGE (REQUIRED)
          ------------------------*/
          //   console.log(files , fields)

          if (!files.coverImage) {
            return res.status(400).json({
              message: "Cover image is required",
            });
          }

          const uploadDir = path.join(process.cwd(), "public/uploads");
          if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
          }

          // Save cover image
          const coverFile = Array.isArray(files.coverImage)
            ? files.coverImage[0]
            : files.coverImage;
          const coverName = `${Date.now()}-${coverFile.originalFilename}`;
          const coverPath = path.join(uploadDir, coverName);
          fs.copyFileSync(coverFile.filepath, coverPath);

          const coverImage = `/uploads/${coverName}`;

          /* -----------------------
             GALLERY IMAGES (OPTIONAL)
          ------------------------*/
          const images = [];

          if (files.images) {
            const imageFiles = Array.isArray(files.images)
              ? files.images
              : [files.images];

            imageFiles.forEach((file) => {
              const filename = `${Date.now()}-${file.originalFilename}`;
              const finalPath = path.join(uploadDir, filename);

              fs.copyFileSync(file.filepath, finalPath);

              images.push({
                _id: new mongoose.Types.ObjectId(),
                url: `/uploads/${filename}`,
              });
            });
          }

          /* -----------------------
             CREATE PROPERTY
          ------------------------*/
          console.log(fields.amenities , amenities , allAmenities)

          const property = await Property.create({
            title,
            description,
            pricePerNight: Number(pricePerNight),
            maxGuests: Number(maxGuests),
            bathrooms: Number(bathrooms),
            bedrooms: Number(bedrooms),
            location,
            amenities : {...amenities},
            sliderFlag: fields.sliderFlag === "true",
            coverImage,
            images,
            owner: ownerId,
            slug,
            sliderFlag,
            isAvailable: true,
          });

          // console.log(property)

          return res.status(201).json(property);
        } catch (error) {
          console.error("CREATE PROPERTY ERROR:", error);
          return res.status(500).json({
            message: "Failed to create property",
          });
        }
      });

      return;
    }

    return res.status(405).end();
  } catch (error) {
    console.error("PROPERTY INDEX API ERROR:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}
