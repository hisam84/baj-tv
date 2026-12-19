import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { NewsEditorForm } from "@/components/admin/NewsEditorForm";

export const dynamic = "force-dynamic";

export default async function EditNewsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [article, categories, reporters] = await Promise.all([
    prisma.news.findUnique({
      where: { id },
      include: { tags: { include: { tag: true } } },
    }),
    prisma.category.findMany({
      select: { id: true, name: true, parentId: true },
      orderBy: [{ order: "asc" }, { name: "asc" }],
    }),
    prisma.reporter.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  if (!article) notFound();

  return (
    <NewsEditorForm
      initial={{
        id: article.id,
        title: article.title,
        subTitle: article.subTitle || "",
        slug: article.slug,
        excerpt: article.excerpt || "",
        contentHtml: article.contentHtml,
        featuredImage: article.featuredImage || "",
        imageCaption: article.imageCaption || "",
        status: article.status as "DRAFT" | "PUBLISHED" | "SCHEDULED" | "ARCHIVED",
        isBreaking: article.isBreaking,
        isLead: article.isLead,
        isFeatured: article.isFeatured,
        categoryId: article.categoryId,
        subCategoryId: article.subCategoryId || "",
        reporterId: article.reporterId || "",
        metaTitle: article.metaTitle || "",
        metaDescription: article.metaDescription || "",
        tags: article.tags.map((t) => t.tag.name).join(", "),
      }}
      categories={categories}
      reporters={reporters}
    />
  );
}
