
import { z } from "zod";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

const ALLOWED_FILE_TYPES = [
  "application/pdf",
  "text/plain",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

export const uploadSchema = z.object({
  name: z.string().trim().min(1).max(200),
  file: z
    .instanceof(File)
    .refine(
      (file) => file.size > 0,
      "The file cannot be empty.",
    )
    .refine(
      (file) => file.size <= MAX_FILE_SIZE,
      "The file must be smaller than 10 MB.",
    )
    .refine(
      (file) => ALLOWED_FILE_TYPES.includes(file.type),
      "Only PDF, TXT, and DOCX files are supported.",
    ),
});