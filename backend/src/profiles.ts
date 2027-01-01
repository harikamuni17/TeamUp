interface PublicProfile {
  id: string;
  name: string;
  bio: string;
  avatar: string;
  skills: string[];
  techStack: string[];
  location: string;
  openToCollaborate: boolean;
}

export const sampleProfiles: PublicProfile[] = [
  {
    id: "1",
    name: "Asha Rao",
    bio: "Frontend developer looking for teammates to build a climate app.",
    avatar: "/placeholder.svg",
    skills: ["React", "TypeScript"],
    techStack: ["Vite", "Tailwind CSS"],
    location: "Hyderabad",
    openToCollaborate: true,
  },
  {
    id: "2",
    name: "Dev Patel",
    bio: "Backend developer interested in civic tech projects.",
    avatar: "/placeholder.svg",
    skills: ["Node.js", "SQL"],
    techStack: ["Express", "PostgreSQL"],
    location: "Pune",
    openToCollaborate: true,
  },
];