import type { MetadataRoute } from "next";
import { students } from "@/lib/students";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl, lastModified: new Date(), changeFrequency: "weekly", priority: 1 },
    ...students.map((student) => ({ url: `${siteUrl}/students/${student.slug}`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: student.featured ? 0.9 : 0.7 })),
  ];
}
