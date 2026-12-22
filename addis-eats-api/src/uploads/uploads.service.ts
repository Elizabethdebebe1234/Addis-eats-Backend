import {
  Injectable,
  Inject,
  ForbiddenException,
  NotFoundException,
} from "@nestjs/common";
import { randomUUID } from "node:crypto";
import { STORAGE } from "../storage/storage.module";
import type { StorageService } from "../storage/storage.service";
import { ImageProcessingService } from "../storage/image-processing.service";
import { RestaurantsService } from "../restaurants/restaurants.service";
import { DishesService } from "../dishes/dishes.service";

interface UploadUser {
  roles?: string[];
  restaurantId?: number;
}

@Injectable()
export class UploadsService {
  constructor(
    @Inject(STORAGE) private readonly storage: StorageService,
    private readonly images: ImageProcessingService,
    private readonly restaurants: RestaurantsService,
    private readonly dishes: DishesService,
  ) {}

  async restaurantImage(id: number, file: Express.Multer.File, user: UploadUser) {
    if (!user.roles?.includes("staff")) {
      throw new ForbiddenException("Staff only");
    }

    if (user.restaurantId !== id) {
      throw new ForbiddenException("You cannot upload for this restaurant");
    }

    this.restaurants.find(id);

    return this.saveImage(
      `restaurants/${id}`,
      file,
      (metadata) => this.restaurants.setImage(id, metadata),
    );
  }

  async dishImage(id: number, file: Express.Multer.File, user: UploadUser) {
    if (!user.roles?.includes("staff")) {
      throw new ForbiddenException("Staff only");
    }

    const dish = this.dishes.find(id);

    if (user.restaurantId !== dish.restaurantId) {
      throw new ForbiddenException("You cannot upload for this dish");
    }

    return this.saveImage(
      `dishes/${id}`,
      file,
      (metadata) => this.dishes.setImage(id, metadata),
    );
  }

  private async saveImage(
    folder: string,
    file: Express.Multer.File,
    updateRecord: (metadata: {
      imageKey: string;
      thumbnailKey: string;
      imageOriginalName: string;
      imageMimeType: string;
      imageSize: number;
    }) => { imageKey: string; thumbnailKey: string } | undefined,
  ) {
    if (!file) {
      throw new NotFoundException("Please upload a file using field name 'file'");
    }

    const processed = await this.images.process(file.buffer);
    const id = randomUUID();

    const imageKey = `${folder}/${id}.webp`;
    const thumbnailKey = `${folder}/${id}-thumbnail.webp`;

    let fullSaved = false;
    let thumbnailSaved = false;

    try {
      await this.storage.put(imageKey, processed.full, "image/webp");
      fullSaved = true;

      await this.storage.put(
        thumbnailKey,
        processed.thumbnail,
        "image/webp",
      );
      thumbnailSaved = true;

      const previous = updateRecord({
        imageKey,
        thumbnailKey,
        imageOriginalName: file.originalname,
        imageMimeType: processed.contentType,
        imageSize: file.size,
      });

      if (previous) {
        await this.storage.delete(previous.imageKey);
        await this.storage.delete(previous.thumbnailKey);
      }

      return {
        message: "Image uploaded successfully",
        imageUrl: this.storage.urlFor(imageKey),
        thumbnailUrl: this.storage.urlFor(thumbnailKey),
      };
    } catch (error) {
      if (fullSaved) await this.storage.delete(imageKey);
      if (thumbnailSaved) await this.storage.delete(thumbnailKey);
      throw error;
    }
  }
}