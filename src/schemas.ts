import { z } from "zod";

export const searchImagesInputShape = {
  query: z.string().min(1).describe("Search keywords, e.g. 'mountain sunrise'"),
  count: z
    .number()
    .int()
    .min(1)
    .max(30)
    .optional()
    .describe("Number of candidates to return (default 6, max 30)"),
  orientation: z
    .enum(["landscape", "portrait", "squarish"])
    .optional()
    .describe("Filter by image orientation"),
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
    .describe("Filter by dominant color"),
};

export const useImageInputShape = {
  photoId: z.string().min(1).describe("The `id` of the photo returned by search_images"),
};
