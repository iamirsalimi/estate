import dbConnect from "@/src/lib/dbConnect";
import Property from "@/src/Models/Property";
import formidable from "formidable";
import fs from "fs";
import path from "path";
import mongoose from "mongoose";

export const config = {
  api: { bodyParser: false },
};

export default async function handler(req, res) {
  if (!["GET", "PUT", "DELETE"].includes(req.method)) {
    return res.status(405).end();
  }

  try {
    await dbConnect();
    const { propertyId } = req.query;

    if (req.method == "GET") {
      const property = await Property.findOne({
        _id: propertyId
      });
      console.log(property)
      return res.status(200).json(property);

    }


    if (req.method === "PUT") {
      const form = formidable({
        multiples: true,
        keepExtensions: true,
        maxFileSize: 10 * 1024 * 1024,
      });

      form.parse(req, async (err, fields, files) => {
        if (err) {
          return res.status(400).json({ message: "Form parse failed" });
        }

        const property = await Property.findById(propertyId);
        if (!property) {
          return res.status(404).json({ message: "Property not found" });
        }

        /* -----------------------
           SLUG CHECK (SAFE)
        ------------------------*/
        if (fields.slug && fields.slug !== property.slug) {
          const slugExists = await Property.findOne({
            slug: fields.slug,
            _id: { $ne: property._id },
          });
          if (slugExists) {
            return res.status(400).json({
              message: "Slug already exists",
            });
          }
        }

        /* -----------------------
           DELETE IMAGES (INDEXES)
        ------------------------*/
        if (fields.deletedImages) {
          const deletedIndexes = JSON.parse(fields.deletedImages)
            .map(Number)
            .sort((a, b) => b - a); // VERY IMPORTANT

          deletedIndexes.forEach((index) => {
            const img = property.images[index];
            if (!img) return;

            const imgPath = path.join(process.cwd(), "public", img.url);
            if (fs.existsSync(imgPath)) {
              fs.unlinkSync(imgPath);
            }

            property.images.splice(index, 1);
          });
        }

        /* -----------------------
           ADD NEW IMAGES
        ------------------------*/
        if (files.images) {
          const images = Array.isArray(files.images)
            ? files.images
            : [files.images];

          const uploadDir = path.join(process.cwd(), "public/uploads");
          if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
          }

          images.forEach((file) => {
            const filename = `${Date.now()}-${file.originalFilename}`;
            const finalPath = path.join(uploadDir, filename);

            fs.copyFileSync(file.filepath, finalPath);

            property.images.push({
              _id: new mongoose.Types.ObjectId(),
              url: `/uploads/${filename}`,
            });
          });
        }

        /* -----------------------
           UPDATE COVER IMAGE
        ------------------------*/
        if (files.coverImage) {
          const uploadDir = path.join(process.cwd(), "public/uploads");
          if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
          }

          if (property.coverImage) {
            const oldCoverPath = path.join(
              process.cwd(),
              "public",
              property.coverImage
            );
            if (fs.existsSync(oldCoverPath)) {
              fs.unlinkSync(oldCoverPath);
            }
          }

          // Save cover image
          const coverFile = Array.isArray(files.coverImage)
            ? files.coverImage[0]
            : files.coverImage;
          const coverName = `${Date.now()}-${coverFile.originalFilename}`;
          const coverPath = path.join(uploadDir, coverName);
          fs.copyFileSync(coverFile.filepath, coverPath);

          const coverImage = `/uploads/${coverName}`;
          property.coverImage = `/uploads/${coverName}`;
        }

        /* -----------------------
           TEXT FIELDS
        ------------------------*/
        property.title = fields.title?.[0];
        property.description = fields.description?.[0];

        property.pricePerNight = Number(fields.pricePerNight?.[0]);
        property.maxGuests = Number(fields.maxGuests?.[0]);
        property.bathrooms = Number(fields.bathrooms?.[0]);
        property.bedrooms = Number(fields.bedrooms?.[0]);

        property.slug = fields.slug?.[0];
        property.ownerId = fields.owner?.[0];

        property.sliderFlag = fields.sliderFlag?.[0] === 'true';
        property.isAvailable = fields.isAvailable?.[0] === 'true';
        property.location = fields.location
          ? JSON.parse(fields.location[0])
          : undefined;

        property.amenities = fields.amenities
          ? JSON.parse(fields.amenities[0])
          : undefined;

        await property.save();
        return res.status(200).json(property);
      });
    }

    // =======================
    // DELETE PROPERTY
    // =======================
    if (req.method === "DELETE") {
      const property = await Property.findById(propertyId);
      if (!property) {
        return res.status(404).json({ message: "Property not found" });
      }

      property.images.forEach((img) => {
        const imgPath = path.join(process.cwd(), "public", img.url);
        if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
      });

      if (property.coverImage) {
        const coverPath = path.join(process.cwd(), "public", property.coverImage);
        if (fs.existsSync(coverPath)) fs.unlinkSync(coverPath);
      }

      await property.deleteOne();
      return res.status(204).end();
    }
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal server error" });
  }
}
