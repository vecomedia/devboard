import { z } from 'zod';

export const ProjectType = z.enum(['Product', 'Learning', 'Content', 'Other']);
export const ProjectStatus = z.enum([
	'Idea',
	'Discovery',
	'Planned',
	'In Progress',
	'Paused',
	'Done'
]);

export const ProjectSchema = z.object({
	id: z.string().uuid(),
	name: z.string().trim().min(1, 'Project name is required').max(120),
	type: ProjectType,
	status: ProjectStatus,
	goal: z.string().trim().max(2000).default(''),
	problem: z.string().trim().max(2000).default(''),
	audience: z.string().trim().max(1000).default(''),
	mvpScope: z.string().trim().max(3000).default(''),
	successCriteria: z.string().trim().max(2000).default(''),
	documentationTopics: z.string().trim().max(3000).default(''),
	parentId: z.string().uuid().nullable().default(null),
	createdAt: z.coerce.date()
});

export const NewProjectSchema = ProjectSchema.omit({ id: true, createdAt: true });

export type Project = z.infer<typeof ProjectSchema>;
export type ProjectType = z.infer<typeof ProjectType>;
export type ProjectStatus = z.infer<typeof ProjectStatus>;
export type NewProjectInput = z.infer<typeof NewProjectSchema>;
