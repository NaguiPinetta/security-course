// Everything course-specific that the app engine needs. The engine files read only this.
// To start a new course from this engine: copy app/, then edit this file.
export default {
	title: 'Security for builders',
	// lines of the pixel title on the home page (letters A–Z, digits and spaces)
	pixel: ['SECURITY', 'FOR BUILDERS'],
	tagline: 'Secure the service you build and run, from threat model to incident drill',
	// number of lessons the outline must have (checked by the tests)
	lessons: 101,
	// the section heading that becomes a writing card
	noteHeading: 'Record note',
	kitName: 'Security kit',
	kitLede: 'Each module adds one tool to your security kit: templates, policies and ready files for your service at work.',
	// folder the learner cloned the course into, for the "run it" box
	repoDir: 'security-course',
	// our other courses that are online; links to one that is not show as plain text
	coursesOnline: ['system-design-course', 'docker-course', 'api-design-course'],
	// localStorage key prefix (keeps two courses on one browser apart)
	storage: 'sb',
	cardTypes: [
		['Watch', 'A short video for the lesson.', 'w'],
		['Read', 'The key points, with the full lesson text one tap away.', 'r'],
		['Try', 'Steps to run against your local lab, then what you should see.', 't'],
		['At work', 'The same idea on your own service, safely.', 'e'],
		['Check', 'The lesson questions, answer hidden until you ask.', 'c'],
		['Write', 'Your notes for the Security record, kept here.', 'n']
	]
};
