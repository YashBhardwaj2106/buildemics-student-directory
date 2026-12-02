import { ProfileEditor } from "@/components/ProfileEditor";
import { getStudent } from "@/lib/students";

export const metadata = { title: "Create your profile", description: "Turn your resume and project work into a Buildemics student profile." };

export default function ProfilePage() {
  const student = getStudent("yash-bhardwaj");
  if (!student) return null;
  return <ProfileEditor initialStudent={student} />;
}
