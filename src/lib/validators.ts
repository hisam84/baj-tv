import { z } from "zod";

export function isSafeHref(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  if (trimmed.startsWith("#")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

const safeOptionalUrlSchema = z
  .string()
  .optional()
  .nullable()
  .refine((val) => !val || isSafeHref(val), {
    message: "Only http://, https://, or relative / URLs are allowed",
  });

const safeRequiredHrefSchema = z
  .string()
  .min(1, "URL is required")
  .refine((val) => isSafeHref(val), {
    message: "Only http://, https://, or relative / URLs are allowed",
  });

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(4, "Password is required"),
});

export const newsSchema = z.object({
  title: z.string().min(3, "Title is required"),
  subTitle: z.string().optional().nullable(),
  slug: z.string().optional().nullable(),
  excerpt: z.string().optional().nullable(),
  contentHtml: z.string().min(5, "Content is required"),
  featuredImage: z.string().optional().nullable(),
  imageCaption: z.string().optional().nullable(),
  status: z.enum(["DRAFT", "PUBLISHED", "SCHEDULED", "ARCHIVED"]).default("DRAFT"),
  isBreaking: z.boolean().default(false),
  isLead: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  publishedAt: z.string().optional().nullable(),
  metaTitle: z.string().optional().nullable(),
  metaDescription: z.string().optional().nullable(),
  categoryId: z.string().min(1, "Category is required"),
  subCategoryId: z.string().optional().nullable(),
  reporterId: z.string().optional().nullable(),
  tags: z.array(z.string()).optional().default([]),
});

export const categorySchema = z.object({
  name: z.string().min(2, "Category name is required"),
  slug: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  parentId: z.string().optional().nullable(),
  order: z.coerce.number().int().default(0),
  showInNav: z.boolean().default(true),
  showOnHome: z.boolean().default(true),
  isActive: z.boolean().default(true),
});

export const reporterSchema = z.object({
  name: z.string().min(2, "Name is required"),
  slug: z.string().optional().nullable(),
  designation: z.string().optional().nullable(),
  bio: z.string().optional().nullable(),
  avatarUrl: z.string().optional().nullable(),
  email: z.string().email().optional().or(z.literal("")).nullable(),
  phone: z.string().optional().nullable(),
  isActive: z.boolean().default(true),
});

export const userSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email is required"),
  password: z.string().min(6, "Minimum 6 characters").optional().or(z.literal("")),
  roleId: z.string().min(1, "Role is required"),
  bio: z.string().optional().nullable(),
  avatarUrl: z.string().optional().nullable(),
  isActive: z.boolean().default(true),
});

export const commentSubmitSchema = z.object({
  newsId: z.string().min(1),
  authorName: z.string().min(2, "নাম লিখুন").max(80),
  authorEmail: z.string().email("সঠিক ইমেইল লিখুন"),
  content: z.string().min(5, "অন্তত ৫ অক্ষরের মন্তব্য লিখুন").max(2000),
  captchaToken: z.string().optional().nullable(),
});

export const adSlotSchema = z.object({
  name: z.string().min(2, "Name is required"),
  position: z.enum([
    "HEADER_BANNER",
    "SIDEBAR_TOP",
    "SIDEBAR_MID",
    "HOME_MID",
    "ARTICLE_INLINE",
    "FOOTER_BANNER",
    "PHOTOCARD_BOTTOM",
  ]),
  type: z.enum(["IMAGE", "HTML"]).default("IMAGE"),
  imageUrl: z.string().optional().nullable(),
  linkUrl: safeOptionalUrlSchema,
  htmlCode: z.string().optional().nullable(),
  isActive: z.boolean().default(true),
  order: z.coerce.number().int().default(0),
});

export const menuItemSchema = z.object({
  location: z.enum(["HEADER", "FOOTER"]).default("HEADER"),
  label: z.string().min(1, "Label is required"),
  href: safeRequiredHrefSchema,
  parentId: z.string().optional().nullable(),
  order: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
});

export const staticPageSchema = z.object({
  title: z.string().min(2, "Title is required"),
  slug: z.string().optional().nullable(),
  contentHtml: z.string().min(1, "Content is required"),
  metaTitle: z.string().optional().nullable(),
  metaDescription: z.string().optional().nullable(),
  isPublished: z.boolean().default(true),
});

export const videoMediaSchema = z.object({
  title: z.string().min(2, "Title is required"),
  videoPlatform: z.enum(["YOUTUBE", "VIMEO", "DIRECT"]).default("YOUTUBE"),
  videoUrl: z.string().url("Enter a valid video URL"),
  thumbnailUrl: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  showInGallery: z.boolean().default(true),
});
