import React, { useMemo, useState } from 'react';
import { ArrowRight, FolderKanban, X } from 'lucide-react';
import type { ProjectItem } from '../types/content';

interface ProjectsSectionProps {
  projects: ProjectItem[];
  compactHomeView?: boolean;
  onViewAllProjects?: () => void;
  onEnquireSimilar: (category: string) => void;
}

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({
  projects,
  compactHomeView = false,
  onViewAllProjects,
  onEnquireSimilar,
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.category)));
    return ['All', ...unique];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const list =
      activeCategory === 'All'
        ? projects
        : projects.filter((p) => p.category === activeCategory);
    return compactHomeView ? list.slice(0, 3) : list;
  }, [projects, activeCategory, compactHomeView]);

  const hasSampleItems = projects.some((p) => p.isSamplePlaceholder);

  return (
    <section id="projects" className="border-t border-slate-200/80 bg-[#F3F6FA] py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-blue-600">Projects &amp; Our Work</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Technology Solutions in Action
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Explore technical setups across networking, laptop upgrades, office IT
              deployments, and computer maintenance.
              {hasSampleItems && (
                <span className="block mt-1.5 text-sm text-slate-500">
                  Note: Initial showcase cards below are clearly marked sample placeholders
                  ready to be replaced with live Twistsystech client projects.
                </span>
              )}
            </p>
          </div>

          {compactHomeView && onViewAllProjects && (
            <button
              type="button"
              onClick={onViewAllProjects}
              className="inline-flex items-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 whitespace-nowrap shrink-0 transition-colors hover:border-slate-300 hover:bg-slate-50 md:self-auto"
            >
              <span>View Portfolio</span>
              <ArrowRight className="h-4 w-4 text-blue-600" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Interactive Category Filter Buttons */}
        {categories.length > 2 && (
          <div
            role="group"
            aria-label="Filter projects by category"
            className="mt-8 inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-white p-1"
          >
            {categories.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[#0B1120] text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}

        {/* Project Cards Grid */}
        {filteredProjects.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <p className="text-sm font-medium text-slate-600">
              No projects match this category yet.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project) => (
              <article
                key={project.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-colors hover:border-blue-300"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-900">
                  {project.imageUrl ? (
                    <img
                      src={project.imageUrl}
                      alt={project.title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0B1120] to-[#1E293B] p-6 text-center text-slate-300">
                      <FolderKanban className="h-8 w-8 text-cyan-400" aria-hidden="true" />
                      <span className="mt-2 text-xs font-medium">{project.category}</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-blue-600">{project.category}</span>
                      {project.isSamplePlaceholder && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>Sample Placeholder</span>
                        </>
                      )}
                    </div>

                    <h3 className="mt-2 font-display text-lg font-semibold leading-snug text-slate-900">
                      {project.title}
                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {project.shortDescription}
                    </p>
                  </div>

                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700"
                    >
                      <span>View Project Details</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Project Detail Modal */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
        >
          <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8">
            <button
              type="button"
              onClick={() => setSelectedProject(null)}
              aria-label="Close project details"
              className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-blue-600">{selectedProject.category}</span>
              {selectedProject.isSamplePlaceholder && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Sample Portfolio Placeholder</span>
                </>
              )}
            </div>

            <h3
              id="project-modal-title"
              className="mt-2 pr-8 font-display text-2xl font-bold text-slate-900"
            >
              {selectedProject.title}
            </h3>

            {selectedProject.imageUrl && (
              <div className="mt-5 aspect-[16/10] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-900">
                <img
                  src={selectedProject.imageUrl}
                  alt={selectedProject.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            <p className="mt-5 text-sm leading-relaxed text-slate-600">
              {selectedProject.scopeSummary}
            </p>

            {(selectedProject.beforeNote || selectedProject.afterNote) && (
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {selectedProject.beforeNote && (
                  <div className="rounded-xl border border-slate-200 bg-[#F3F6FA] p-4">
                    <p className="text-xs font-semibold text-slate-500">Initial Challenge (Before)</p>
                    <p className="mt-1.5 text-sm text-slate-700">{selectedProject.beforeNote}</p>
                  </div>
                )}
                {selectedProject.afterNote && (
                  <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4">
                    <p className="text-xs font-semibold text-blue-700">Delivered Outcome (After)</p>
                    <p className="mt-1.5 text-sm text-slate-800">{selectedProject.afterNote}</p>
                  </div>
                )}
              </div>
            )}

            <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
              <button
                type="button"
                onClick={() => {
                  const cat = selectedProject.category;
                  setSelectedProject(null);
                  onEnquireSimilar(cat);
                }}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
              >
                <span>Request a Similar Setup</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="text-sm font-medium text-slate-500 hover:text-slate-900"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
