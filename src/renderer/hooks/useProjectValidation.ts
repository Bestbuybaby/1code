import { useAtomValue } from "jotai";
import { useMemo } from "react";
import { selectedProjectAtom } from "../features/agents/atoms";
import { trpc } from "../lib/trpc";

export function useProjectValidation() {
  const selectedProject = useAtomValue(selectedProjectAtom);

  // Fetch projects to validate selectedProject exists
  const { data: projects, isLoading: isLoadingProjects } =
    trpc.projects.list.useQuery();

  // Validated project - only valid if exists in DB
  const validatedProject = useMemo(() => {
    if (!selectedProject) return null;
    // While loading, trust localStorage value to prevent flicker
    if (isLoadingProjects) return selectedProject;
    // After loading, validate against DB
    if (!projects) return null;
    const exists = projects.some((p) => p.id === selectedProject.id);
    return exists ? selectedProject : null;
  }, [selectedProject, projects, isLoadingProjects]);

  return {
    validatedProject,
    isLoadingProjects,
  };
}
