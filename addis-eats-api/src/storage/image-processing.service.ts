
import { Injectable, UnprocessableEntityException } from "@nestjs/common";
import sharp from "sharp";
import { fileTypeFromBuffer } from "file-type";

@Injectable()
export class ImageProcessingService {
  async process(buffer: Buffer) {
    const detected = await fileTypeFromBuffer(buffer);

    if (
      !detected ||
      !["image/jpeg", "image/png", "image/webp"].includes(detected.mime)
    ) {
      throw new UnprocessableEntityException(
        "Only genuine JPEG, PNG, and WebP images are allowed",
      );
    }

    try {
      const full = await sharp(buffer)
        .rotate()
        .resize(1200, 800, { fit: "inside", withoutEnlargement: true })
        .webp({ quality: 82 })
        .toBuffer();

      const thumbnail = await sharp(buffer)
        .rotate()
        .resize(320, 240, { fit: "cover" })
        .webp({ quality: 70 })
        .toBuffer();

      return {
        full,
        thumbnail,
        contentType: "image/webp",
      };
    } catch {
      throw new UnprocessableEntityException("Invalid or corrupted image");
    }
  }
}
