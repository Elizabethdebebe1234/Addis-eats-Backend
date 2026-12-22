import {
  Controller,
  Post,
  Param,
  ParseIntPipe,
  UploadedFile,
  UseInterceptors,
  Req,
  BadRequestException,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { memoryStorage } from "multer";
import { UploadsService } from "./uploads.service";

const uploadOptions = {
  storage: memoryStorage(),
  limits: {
    fileSize: 2 * 1024 * 1024,
    files: 1,
  },
};

@Controller()
export class UploadsController {
  constructor(private readonly uploads: UploadsService) {}

  @Post("restaurants/:id/image")
  @UseInterceptors(FileInterceptor("file", uploadOptions))
  uploadRestaurantImage(
    @Param("id", ParseIntPipe) id: number,
    @UploadedFile() file: Express.Multer.File,
    @Req() req: any,
  ) {
    if (!file) throw new BadRequestException("Upload a file using field name 'file'");
    return this.uploads.restaurantImage(id, file, req.user);
  }

  @Post("dishes/:id/image")
  @UseInterceptors(FileInterceptor("file", uploadOptions))
  uploadDishImage(
    @Param("id", ParseIntPipe) id: number,
    @UploadedFile() file: Express.Multer.File,
    @Req() req: any,
  ) {
    if (!file) throw new BadRequestException("Upload a file using field name 'file'");
    return this.uploads.dishImage(id, file, req.user);
  }
}