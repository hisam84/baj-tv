import { prisma } from "@/lib/prisma";
import { NewsEditorForm } from "@/components/admin/NewsEditorForm";

export const dynamic = "force-dynamic";

export default async function NewNewsPage() {
  const [categories, reporters] = await Promise.all([
    prisma.category.findMany({
      select: { id: true, name: true, parentId: true },
      orderBy: [{ order: "asc" }, { name: "asc" }],
    }),
    prisma.reporter.findMany({
      where: { isActive: true },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <NewsEditorForm
      initial={{
        title: "",
        subTitle: "",
        slug: "",
        excerpt: "",
        contentHtml: "<p></p>",
        featuredImage: "",
        imageCaption: "",
        status: "DRAFT",
        isBreaking: false,
        isLead: false,
        isFeatured: false,
        categoryId: "",
        subCategoryId: "",
        reporterId: "",
        metaTitle: "",
        metaDescription: "",
        tags: "",
      }}
      categories={categories}
      reporters={reporters}
    />
  );
}
