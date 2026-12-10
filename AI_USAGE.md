# AI Development Section

## AI tool used

- GitHub Copilot using the VS Code Copilot SDK
- Playwright browser automation for visual and interaction verification
- FFmpeg for video format conversion and narration/audio verification
- Git and GitHub CLI for version control and remote synchronization

## Representative prompts

- “Build a small web application for weekly team check-ins and emerging-technology evaluations.”
- “Create a responsive dashboard that shows submissions, team counts, tool counts, search, and CSV export.”
- “Add the required fields for accomplishments, goals, blockers, tool details, optional links, and 1–5 ratings.”
- “Make submissions accessible to different users and persist them across browser sessions.”
- “Review the assignment instructions and identify every missing requirement.”
- “Create screenshots and a short Loom-style tutorial for the submitted application.”
- “Create a narrated MP4 and WebM tutorial recording with a clear walkthrough of the application.”
- “Create a submission checklist that references every project deliverable.”
- “Remove test submissions and synchronize the finished project with the GitHub repository.”

## How AI improved the project

AI was used to generate the initial HTML, CSS, JavaScript, and Node.js persistence server. It also helped structure the form and dashboard, implement search and CSV export, improve desktop/mobile responsiveness, add a submission-detail dialog, verify submission and reload behavior, and document the assignment deliverables. I reviewed the generated output, tested the browser flows, and corrected issues found during verification.

AI also helped create and verify assignment artifacts, including dashboard, form, and details screenshots, tutorial scripts, narrated WebM and MP4 recordings, the final source ZIP, and the submission checklist. Playwright was used to exercise the form and dashboard; FFmpeg was used to package and verify the recordings. I reviewed each generated change and tested the application behavior rather than relying only on generated output.
