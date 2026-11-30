# The Balance Atlas
**ECH 3023 · Material & Energy Balances · University of Florida · Fall 2026**

[Open the interactive study guide](https://logzmort.github.io/MEB-Atlas/) · [Download the Word edition](https://github.com/logzmort/MEB-Atlas/raw/refs/heads/main/ECH3023_Study_Guide.docx)

Start with a process sketch, choose a system boundary, and follow the material or energy through it. The atlas pairs course notes with equations, adjustable diagrams, and worked problems. The November 30, 2026 edition includes **17 chapters, 131 equation entries, 17 visual labs, 17 worked examples, and 51 practice problems**.

![The Balance Atlas student interface](docs/atlas-preview.png)

## Study with the atlas

- [Browse the chapters](https://logzmort.github.io/MEB-Atlas/#contents). Each chapter has notes, a visual lab, a worked example, and three practice problems. In the lab, change the input and compare the diagram with the calculated quantities.
- [Find an equation](https://logzmort.github.io/MEB-Atlas/#equations). Search a topic such as “manometer” or “selectivity” for the relationship, its assumptions, and a link back to the lesson. Press **/** to search the whole guide.
- [Practice by chapter](https://logzmort.github.io/MEB-Atlas/#practice). Sketch the process and solve on paper, then select **Show worked solution** to compare the setup, units, and result.

| Chapters | What you’ll practice |
| --- | --- |
| 01–04 · Foundations | Units and data, process variables, manometers and buoyancy, single-unit material balances |
| 05–07 · Material balances | Recycle, bypass and purge, reaction extent and atomic balances, combustion and excess air |
| 08–10 · Gases and phases | Ideal and real gases, Raoult’s law, bubble and dew points, flash calculations, humidity and separations |
| 11–13 · Energy balances | The first law, mechanical energy, steam tables and phase changes, heat exchange, Hess’s law and reaction enthalpy |
| 14–15 · Unsteady processes | Changing inventories, mixing and reaction, transient heating and cooling, cumulative heat transfer |
| 16–17 · Engineering practice | Integrated flowsheets, balance closure, uncertainty, and engineering judgment |

## Offline, print, and Canvas

**Offline.** Open the [standalone HTML file on GitHub](ECH3023_Balance_Atlas.html), select **Download raw file**, and open the saved file in a browser with JavaScript enabled. The lessons, labs, solutions, and Word download are included. External readings require an internet connection.

**Print.** The [Word guide](ECH3023_Study_Guide.docx) contains the complete textbook, equations, and a linked answer key. Use this edition to print the whole book. Browser printing covers the current view.

**Canvas.** Share the live guide as an external URL, or upload both the HTML and Word files for students to download. If an attachment preview hides the interactive content, open the live link or download the HTML and open it in a browser. A chapter or lab URL can also be copied directly into an assignment.

## Maintain and publish

Student access requires no installation. To work on the guide, use Node.js 22 or later and Python 3.10 or later. The build and validation use their standard libraries.

1. Edit chapter notes and practice in `src/chapters.json`, visual models in `src/labs.js` and `src/safety.js`, and navigation or styles in `src/app.js` and `src/style.css`. `src/sources.json` supplies the reading list. Update the standalone DOCX alongside any teaching-content changes. Equation entries include the source expression, display markup, and explanation.
2. From the repository root, rebuild and validate both editions:

   ```sh
   node build.mjs
   python3 scripts/check_release.py
   ```

3. Open `index.html` locally. Try a changed chapter, its lab controls and solutions, and its Word download. Commit both generated HTML files with the source edits. Pull requests and pushes to `main` run the release checks.
4. After the checks pass on `main`, publish that commit with `git push origin main:gh-pages` from an up-to-date checkout. GitHub Pages serves the root of `gh-pages`. Follow the **pages build and deployment** run in [Actions](https://github.com/logzmort/MEB-Atlas/actions), then open the live guide.

For content corrections, [open an issue](https://github.com/logzmort/MEB-Atlas/issues) with the chapter, equation or problem number, and the change you suggest.
