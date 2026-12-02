export type Project = {
  title: string;
  description: string;
  tags: string[];
  link?: string;
};

export type Student = {
  slug: string;
  name: string;
  initials: string;
  school: string;
  grade: string;
  location: string;
  headline: string;
  bio: string;
  skills: string[];
  interests: string[];
  projects: Project[];
  featured: boolean;
  available: boolean;
  links: {
    github?: string;
    linkedin?: string;
    portfolio?: string;
    email?: string;
  };
  privateFields?: string[];
};
