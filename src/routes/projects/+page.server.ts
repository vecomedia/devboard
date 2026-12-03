import { fail } from '@sveltejs/kit';
import { randomUUID } from 'crypto';
import type { Actions, PageServerLoad } from './$types';
import { NewProjectSchema } from '$lib/schemas/project';
import { createProject, getProjects } from '$lib/server/projects';

export const load: PageServerLoad = async () => {
	const projects = await getProjects();
	return { projects };
};

export const actions: Actions = {
	createProject: async ({ request }) => {
		const formData = await request.formData();
		const parentValue = formData.get('parentId');
		const raw = {
			name: formData.get('name'),
			type: formData.get('type'),
			status: formData.get('status'),
			goal: formData.get('goal'),
			problem: formData.get('problem'),
			audience: formData.get('audience'),
			mvpScope: formData.get('mvpScope'),
			successCriteria: formData.get('successCriteria'),
			documentationTopics: formData.get('documentationTopics'),
			parentId: parentValue === '' ? null : parentValue
		};

		const result = NewProjectSchema.safeParse(raw);
		if (!result.success) {
			return fail(400, {
				data: raw,
				errors: result.error.flatten().fieldErrors
			});
		}

		if (
			result.data.parentId &&
			!(await getProjects()).some((project) => project.id === result.data.parentId)
		) {
			return fail(400, {
				data: raw,
				errors: {
					name: [],
					type: [],
					status: [],
					goal: [],
					problem: [],
					audience: [],
					mvpScope: [],
					successCriteria: [],
					documentationTopics: [],
					parentId: ['Choose an existing parent project.']
				}
			});
		}

		const project = {
			id: randomUUID(),
			createdAt: new Date(),
			...result.data
		};

		await createProject(project);
		return { success: true };
	}
};
