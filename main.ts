import { App, Editor, MarkdownView, Notice, Plugin, TFile } from 'obsidian';

export default class HierarchyLinkerPlugin extends Plugin {

	async onload() {
		this.addCommand({
			id: 'create-linked-hierarchy',
			name: 'Create linked files from selection',
			editorCallback: async (editor: Editor, view: MarkdownView) => {
				const selection = editor.getSelection();
				if (!selection) {
					new Notice("Please select an indented list first.");
					return;
				}
				const currentFile = view.file;
				let parentPath = "/";
				if (currentFile instanceof TFile && currentFile.parent) {
					parentPath = currentFile.parent.path;
				}

				try {
					await this.createFilesFromHierarchy(editor, selection, parentPath);
				} catch (e) {
					console.error("Hierarchy Linker Error:", e);
					new Notice("Error creating file hierarchy. Check console for details.");
				}
			},
		});
	}

	onunload() {
	}

	sanitizeFileName(name: string): string {
		return name.replace(/[\\/*:?"<>|]/g, "-").replace(/\//g, "-");
	}

	async createFilesFromHierarchy(editor: Editor, text: string, parentPath: string) {
		const lines = text.split('\n').filter(line => line.trim() !== '');

		const stack: { name: string; indent: number }[] = [];

		const itemRegex = /^(\s*)\* (.*)$/;
		let filesCreated = 0;
		const newLines: string[] = [];

		for (const line of lines) {
			const match = line.match(itemRegex);

			if (!match) {
				newLines.push(line);
				continue;
			}

			const indentSpaces = match[1];
			const indentLength = indentSpaces.length;
			const itemName = match[2].trim();
			const sanitizedName = this.sanitizeFileName(itemName);

			const newFilePath = parentPath === '/' ? `${sanitizedName}.md` : `${parentPath}/${sanitizedName}.md`;

			while (stack.length > 0 && stack[stack.length - 1].indent >= indentLength) {
				stack.pop();
			}

			const parent = stack.length > 0 ? stack[stack.length - 1] : null;

			let content = "";
			if (parent) {
				content = `[[${parent.name}]]\n\n`;
			}

			try {
				const existingFile = this.app.vault.getAbstractFileByPath(newFilePath);

				if (existingFile) {
					console.log(`File ${newFilePath} already exists. Skipping creation.`);
				} else {
					await this.app.vault.create(newFilePath, content);
					filesCreated++;
				}

				stack.push({ name: sanitizedName, indent: indentLength });

				const linkText = sanitizedName === itemName ? `[[${itemName}]]` : `[[${sanitizedName}|${itemName}]]`;
				newLines.push(`${indentSpaces}* ${linkText}`);

			} catch (e) {
				console.error(`Failed to create file: ${newFilePath}`, e);
				newLines.push(line);
				new Notice(`Error creating file: ${sanitizedName}.md`);
			}
		}

		editor.replaceSelection(newLines.join('\n'));

		new Notice(`Successfully created ${filesCreated} new linked files!`);
	}
}
