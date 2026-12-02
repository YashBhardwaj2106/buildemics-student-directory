import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ProfileView } from "@/components/ProfileView";
import { getStudent, students } from "@/lib/students";
import { siteUrl } from "@/lib/site";

type PageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return students.map((student) => ({ slug: student.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const student = getStudent(slug);
  if (!student) return { title: "Student not found" };
  return {
    title: student.name,
    description: student.headline,
    alternates: { canonical: `/students/${student.slug}` },
    openGraph: { title: `${student.name} · Buildemics`, description: student.headline, type: "profile", url: `/students/${student.slug}` },
  };
}

export default async function StudentProfile({ params }: PageProps) {
  const { slug } = await params;
  const student = getStudent(slug);
  if (!student) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: student.name,
    url: `${siteUrl}/students/${student.slug}`,
    description: student.headline,
    alumniOf: { "@type": "EducationalOrganization", name: student.school },
    knowsAbout: [...student.skills, ...student.interests],
    address: { "@type": "PostalAddress", addressLocality: student.location },
    hasOccupation: { "@type": "Occupation", name: "Student researcher" },
    sameAs: Object.values(student.links).filter(Boolean),
  };

  return (
    <>
      <Header />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ProfileView initialStudent={student} />
      <Footer />
    </>
  );
}
