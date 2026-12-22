
import { Module } from "@nestjs/common";
import { LocalStorageService } from "./storage.service";
import { ImageProcessingService } from "./image-processing.service";

export const STORAGE = "STORAGE";

@Module({
  providers: [
    {
      provide: STORAGE,
      useClass: LocalStorageService,
    },
    ImageProcessingService,
  ],
  exports: [
    STORAGE,
    ImageProcessingService,
  ],
})
export class StorageModule {}
