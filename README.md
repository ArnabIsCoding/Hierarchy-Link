# hl Hierarchy Link Obsidian Plugin

This is a simple plugin for Obsidian that takes a selected indented markdown list and creates a new file for each item, automatically adding a backlink to its parent item.

## to Build and Install

You must have Node.js (for npm)

clone repositry.

Open Terminal.
do,
npm install
npm run build


Locate and copy main.js and manifest.json.

## Install in Obsidian:

Go to \.obsidian\plugins

Create a new folder - hl Hierarchy Link

Copy the main.js and manifest.json files from your build folder into the new folder.

## Enable the Plugin:

Restart Obsidian

Go back to Settings > Community Plugins.

Find plugin in the list and toggle it on.

## How to Use

In an Obsidian note, write or paste your indented list. It must use the *  (asterisk followed by a space) format.

* parent file 1
  * parent file 2
    * child 3
    * child 3
  * parent file 2
    * child 3


Select the entire list.

Open the Command Palette (Ctrl+P).

Search and select -> hl Hierarchy Link: Create linked files from selection.

The plugin will create new files replacing text with hyperlink.
