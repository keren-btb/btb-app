# Help page source

help.html (the app's Help page) is built from these files:

- staff-guide.md: the staff guide, in plain words.
- technical-guide.md: the technical guide (owners only in the app).
- help_template.html: the page around them (search, tabs, owner check).
- md2help.py: joins them.

To change the guide, edit the .md file, then from the repo folder run:

    python3 manuals/md2help.py manuals/staff-guide.md manuals/technical-guide.md manuals/help_template.html help.html

Format: "## " starts a section (becomes a teal card and a contents chip; its id is the title in lower case with dashes, the Technical ones start "tech-"), "### " a subsection, "- " a point, **bold** works. If a section's title changes, check btb_help.js still points at the right id.
No passwords or keys in these files: the repo is public.
