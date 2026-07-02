import { z } from "zod";

export const searchImagesInputShape = {
  query: z.string().min(1).describe("検索キーワード（例: '山 夕焼け'）"),
  count: z
    .number()
    .int()
    .min(1)
    .max(30)
    .optional()
    .describe("返す候補の数（デフォルト6、最大30）"),
  orientation: z
    .enum(["landscape", "portrait", "squarish"])
    .optional()
    .describe("画像の向きで絞り込む"),
  color: z
    .enum([
      "black_and_white",
      "black",
      "white",
      "yellow",
      "orange",
      "red",
      "purple",
      "magenta",
      "green",
      "teal",
      "blue",
    ])
    .optional()
    .describe("主要な色で絞り込む"),
};

export const useImageInputShape = {
  photoId: z.string().min(1).describe("search_imagesが返した写真の `id`"),
};
