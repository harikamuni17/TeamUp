import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Filter } from "lucide-react";
import BackgroundAnimation from "@/components/BackgroundAnimation";
import { useToast } from "@/hooks/use-toast";
import FilterPanel from "@/components/discover/FilterPanel";
import SearchBar from "@/components/discover/SearchBar";
import AppliedFilters from "@/components/discover/AppliedFilters";
import ProfileCard from "@/components/discover/ProfileCard";
import { useQuery } from "@tanstack/react-query";
import type { Profile } from "@/types/profile";


const Discover = () => {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [availableOnly, setAvailableOnly] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const profilesPerPage = 3;

  const { data: profiles = [], isPending, isError } = useQuery<Profile[]>({
    queryKey: ["profiles"],
    queryFn: async () => {
      const response = await fetch("/api/profiles");

      if (!response.ok) {
        throw new Error("Could not load profiles");
      }

      return response.json();
    },
  });

  const skills = [...new Set(profiles.flatMap(profile => profile.skills))].sort();
  const locations = [...new Set(profiles.map(profile => profile.location).filter(Boolean))].sort();

  const filteredProfiles = profiles.filter(profile => {
    const searchMatch = 
      profile.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      profile.bio.toLowerCase().includes(searchTerm.toLowerCase()) ||
      profile.skills.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const skillsMatch = 
      selectedSkills.length === 0 || 
      selectedSkills.every(skill => profile.skills.includes(skill));
    
    const locationMatch = 
      selectedLocations.length === 0 || 
      selectedLocations.includes(profile.location);
    
    const availabilityMatch = 
      !availableOnly || profile.openToCollaborate;
    
    return searchMatch && skillsMatch && locationMatch && availabilityMatch;
  });

  // Calculate pagination
  const totalPages = Math.ceil(filteredProfiles.length / profilesPerPage);
  const indexOfLastProfile = currentPage * profilesPerPage;
  const indexOfFirstProfile = indexOfLastProfile - profilesPerPage;
  const currentProfiles = filteredProfiles.slice(indexOfFirstProfile, indexOfLastProfile);

  const handlePageChange = (pageNumber: number) => {
    setCurrentPage(pageNumber);
  };

  const toggleSkill = (skill: string) => {
    setSelectedSkills(prev => 
      prev.includes(skill) 
        ? prev.filter(s => s !== skill) 
        : [...prev, skill]
    );
    toast({
      title: selectedSkills.includes(skill) ? "Skill removed" : "Skill added",
      description: skill,
      duration: 1500,
    });
  };

  const toggleLocation = (location: string) => {
    setSelectedLocations(prev => 
      prev.includes(location) 
        ? prev.filter(l => l !== location) 
        : [...prev, location]
    );
    toast({
      title: selectedLocations.includes(location) ? "Location removed" : "Location added",
      description: location,
      duration: 1500,
    });
  };

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedSkills([]);
    setSelectedLocations([]);
    setAvailableOnly(false);
    toast({
      title: "Filters cleared",
      duration: 1500,
    });
  };

  return (
    <div className="min-h-screen bg-white">
      <BackgroundAnimation />
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold mb-2 text-black">Discover Teammates</h1>
            <p className="text-muted-foreground">
              Find the perfect people to collaborate with on your next hackathon
            </p>
          </div>
          <Button 
            variant="outline" 
            className="mt-4 md:mt-0 flex items-center bg-white text-black"
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter className="mr-2 h-4 w-4" />
            Filters
            {(selectedSkills.length > 0 || selectedLocations.length > 0 || availableOnly) && (
              <span className="ml-2 bg-primary text-white text-xs px-2 py-0.5 rounded-full">
                {selectedSkills.length + selectedLocations.length + (availableOnly ? 1 : 0)}
              </span>
            )}
          </Button>
        </div>

        <SearchBar 
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
        />

        {showFilters && (
          <FilterPanel
            skills={skills}
            locations={locations}
            selectedSkills={selectedSkills}
            selectedLocations={selectedLocations}
            availableOnly={availableOnly}
            onToggleSkill={toggleSkill}
            onToggleLocation={toggleLocation}
            onToggleAvailability={() => setAvailableOnly(!availableOnly)}
            onClearFilters={clearFilters}
          />
        )}

        <AppliedFilters
          selectedSkills={selectedSkills}
          selectedLocations={selectedLocations}
          availableOnly={availableOnly}
          onToggleSkill={toggleSkill}
          onToggleLocation={toggleLocation}
          onToggleAvailability={() => setAvailableOnly(!availableOnly)}
          onClearFilters={clearFilters}
        />

        {isPending && <p role="status">Loading profiles…</p>}
        {isError && <p role="alert">Could not load profiles.</p>}
        {!isPending && !isError && (
          <p className="text-sm text-muted-foreground mb-6">
            Showing {filteredProfiles.length} {filteredProfiles.length === 1 ? 'result' : 'results'}
          </p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {currentProfiles.map((profile) => (
            <ProfileCard key={profile.id} profile={profile} />
          ))}
        </div>

        {!isPending && !isError && filteredProfiles.length === 0 && (
          <div className="text-center py-12">
            <p className="text-lg font-semibold">No results found</p>
            <p className="text-muted-foreground">Try adjusting your filters or search term</p>
          </div>
        )}

        <div className="mt-8 flex justify-center">
          <div className="flex border border-gray-200 rounded-md overflow-hidden">
            <Button 
              variant="ghost" 
              size="sm" 
              disabled={currentPage === 1} 
              className="text-black"
              onClick={() => handlePageChange(currentPage - 1)}
            >
              Previous
            </Button>
            {[...Array(totalPages)].map((_, index) => (
              <Button
                key={index + 1}
                variant="ghost"
                size="sm"
                className={`${currentPage === index + 1 ? 'bg-gray-100' : ''} text-black`}
                onClick={() => handlePageChange(index + 1)}
              >
                {index + 1}
              </Button>
            ))}
            <Button 
              variant="ghost" 
              size="sm" 
              disabled={currentPage >= totalPages}
              className="text-black"
              onClick={() => handlePageChange(currentPage + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Discover;
