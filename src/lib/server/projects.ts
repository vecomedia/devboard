import { readFile, writeFile } from 'fs/promises';
import path from 'path';
import type { Project } from '$lib/schemas/project';
import { ProjectSchema } from '$lib/schemas/project';

const dataFile = path.resolve('static/projects.json');

export async function getProjects(): Promise<Project[]> {
	const file = await readFile(dataFile, 'utf-8');
	if (!file.trim()) {
		return [];
	}

	return ProjectSchema.array().parse(JSON.parse(file));
}

export async function createProject(project: Project): Promise<Project> {
	const projects = await getProjects();

	if (project.parentId && !projects.some((existing) => existing.id === project.parentId)) {
		throw new Error(`Parent project ${project.parentId} not found`);
	}

	projects.push(project);
	await writeFile(dataFile, JSON.stringify(projects, null, 2), 'utf-8');
	return project;
}
