import { useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { Profile } from "@/types/profile";

const ProfileDetails = () => {
  const { id } = useParams();
  const { data: profile, isPending, isError } = useQuery<Profile | null>({
    queryKey: ["profile", id],
    queryFn: async () => {
      if (!id) return null;

      const response = await fetch(`/api/profiles/${encodeURIComponent(id)}`);

      if (response.status === 404) return null;
      if (!response.ok) throw new Error("Could not load profile");

      return response.json();
    },
  });

  if (isPending) return <p role="status">Loading profile…</p>;
  if (isError) return <p role="alert">Could not load profile.</p>;

  if (!profile) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-black mb-4">Profile Not Found</h1>
          <p className="text-black/70">The profile you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Button
        variant="ghost"
        className="mb-6 text-black hover:text-white hover:bg-primary transition-colors duration-200"
        onClick={() => window.history.back()}
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Discover
      </Button>

      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-start gap-6">
          <img
            src={profile.avatar}
            alt={profile.name}
            className="w-32 h-32 rounded-full object-cover border-2 border-white/30 shadow-glow"
          />
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-black mb-2">{profile.name}</h1>
            <p className="text-black/70 mb-4">{profile.location}</p>
            {profile.openToCollaborate && (
              <span className="inline-block text-sm bg-green-900/60 text-green-300 px-3 py-1 rounded-full border border-green-500/30">
                Available for Collaboration
              </span>
            )}
          </div>
        </div>

        <div className="mt-8">
          <h2 className="text-xl font-semibold text-black mb-4">About</h2>
          <p className="text-black/80 mb-8">{profile.bio}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-lg font-semibold text-black mb-4">Skills</h3>
              <div className="flex flex-wrap gap-2">
                {profile.skills.map(skill => (
                  <span
                    key={skill}
                    className="text-sm bg-gray-100 border border-gray-200 px-3 py-1 rounded-full text-black/90"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-black mb-4">Tech Stack</h3>
              <div className="flex flex-wrap gap-2">
                {profile.techStack.map(tech => (
                  <span
                    key={tech}
                    className="text-sm bg-gray-100 border border-gray-200 px-3 py-1 rounded-full text-black/90"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-8">
            <h3 className="text-lg font-semibold text-black mb-4">Contact</h3>
            <div className="flex flex-wrap gap-4">
              {profile.github && (
                <a
                  href={profile.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-black/70 hover:text-black"
                >
                  GitHub
                </a>
              )}
              {profile.linkedin && (
                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-black/70 hover:text-black"
                >
                  LinkedIn
                </a>
              )}
              {profile.email && (
                <a
                  href={`mailto:${profile.email}`}
                  className="text-black/70 hover:text-black"
                >
                  Email
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileDetails; 