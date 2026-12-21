<div align="center">

# YSSE Internship Portfolio

**Tariful Hoque · IT Intern, AI Integration & Cybersecurity Wing**
Youth School for Social Entrepreneurs (YSSE)

A week-by-week log of my internship: the classes, meetings and live shows I joined, and every assignment I delivered.

[**Open the live site**](https://internshipportfoloi1.netlify.app/) · [LinkedIn](https://www.linkedin.com/in/tariful-hoque-582321259/) · [GitHub](https://github.com/LCTarif)

<a href="https://internshipportfoloi1.netlify.app/"><img src="docs/preview.jpg" width="900" alt="Home page of the internship portfolio"></a>

</div>

## At a glance

| | |
|---|---|
| **Started** | 23 September 2026 |
| **Covered so far** | Weeks 1–8 (months 1 and 2) |
| **Activities logged** | 58 |
| **Assignments delivered** | 8, each with its full report |
| **Status** | In progress. Month 3 will be added next |

## Assignments

| # | Assignment | What it covers | Report |
|---|---|---|---|
| 1 | Token Cost | AI concepts and tokens | [PDF](assets/docs/assignment-1-report.pdf) |
| 2 | Tool Exploration | Five AI tools compared | [PDF](assets/docs/assignment-2-report.pdf) |
| 3 | Risk Assessment | AI and cybersecurity basics | [PDF](assets/docs/assignment-3-report.pdf) |
| 4 | Prompt Lab | Prompt engineering | [PDF](assets/docs/assignment-4-report.pdf) |
| 5 | Jachai | AI fake news hub | [PDF](assets/docs/assignment-5-report.pdf) |
| 6 | Fact-Check | AI and human verification | [PDF](assets/docs/assignment-6-report.pdf) |
| 7 | Classify & Review | AI labels, human decisions | [PDF](assets/docs/assignment-7-report.pdf) |
| 8 | Testing Tools | Postman, Playwright, k6 and OWASP ZAP | [PDF](assets/docs/assignment-8-report.pdf) |

Assignments 5 to 8 build on one project, **Jachai**: [see its repository](https://github.com/LCTarif/jachai-ai-fake-news-hub).

## Week by week

| Week | Focus |
|---|---|
| 1 | Onboarding & first training |
| 2 | Data, writing & AI tools |
| 3 | AI + cybersecurity basics |
| 4 | Prompt engineering & career skills |
| 5 | AI output verification |
| 6 | Human fact-checking & Google Sheets |
| 7 | AI classification & human review |
| 8 | Testing tools & web security |

## Built with

HTML, CSS and vanilla JavaScript. There is no framework, build step or backend.

```text
internship-portfolio/
├── index.html        page structure
├── css/              style.css, dev.css (dark theme)
├── js/
│   ├── data.js       all content: weeks, activities, assignments
│   └── main.js       rendering and interactions
├── assets/
│   ├── docs/         reports, weekly decks, CV
│   └── img/          photos and screenshots
└── docs/             README preview image
```

New weeks are added in `js/data.js`; the page renders from that file.

## Run it locally

```bash
git clone https://github.com/LCTarif/internship-portfolio.git
cd internship-portfolio
python -m http.server 8000
```

Then open `http://localhost:8000`.

---

© 2026 Tariful Hoque. Shared for portfolio and educational purposes.
