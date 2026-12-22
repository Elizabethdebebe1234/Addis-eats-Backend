import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { mkdir, writeFile, unlink } from "node:fs/promises";
import { dirname, resolve, sep } from "node:path";

export interface StorageService {
  put(key: string, body: Buffer, contentType: string): Promise<void>;
  delete(key: string): Promise<void>;
  urlFor(key: string): string;
}

@Injectable()
export class LocalStorageService implements StorageService {
  private readonly root: string;

  constructor(configService: ConfigService) {
    this.root = resolve(
      configService.get<string>("UPLOAD_DIR") ?? "uploads",
    );
  }

  async put(
    key: string,
    body: Buffer,
    contentType: string,
  ): Promise<void> {
    void contentType;

    const filePath = this.safePath(key);

    await mkdir(dirname(filePath), { recursive: true });
    await writeFile(filePath, body);
  }

  async delete(key: string): Promise<void> {
    const filePath = this.safePath(key);

    try {
      await unlink(filePath);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
        throw error;
      }
    }
  }

  urlFor(key: string): string {
    const safeKey = key
      .split("/")
      .map((part) => encodeURIComponent(part))
      .join("/");

    return `/uploads/${safeKey}`;
  }

  private safePath(key: string): string {
    const filePath = resolve(this.root, key);
    const allowedPrefix = this.root + sep;

    if (!filePath.startsWith(allowedPrefix)) {
      throw new Error("Invalid storage key");
    }

    return filePath;
  }
}