# Phoenix UI Automation

Playwright UI automation scaffold using JavaScript and the Page Object Model (POM).

## Project structure

```text
.
├── components/       # Reusable page sections and widgets
├── fixtures/         # Shared Playwright fixtures and test setup
├── pages/            # Page objects; keep UI locators and actions here
├── test-data/        # Test input data
├── tests/            # Specs grouped by feature or test type
├── utils/            # Shared helpers that are not page-specific
├── playwright.config.js
└── package.json
```

Keep selectors and UI actions in page objects. Tests should describe behavior
and assertions rather than duplicate locator logic.

## Getting started

```powershell
npm install
npx playwright install chromium
$env:BASE_URL = "http://127.0.0.1:3000"
npm test
```

Start the application under test before running the sample spec, and set
`BASE_URL` to its root URL. The sample test is a starting point: update its
expectations and the page object to match the application's UI.

Run tests headed with `npm run test:headed`, use Playwright's UI with
`npm run test:ui`, and open the HTML report with `npm run report`.
Run the sanity suite with `npm run test:sanity`, or pass the `@sanity` tag
directly with `npx.cmd playwright test --grep @sanity`. Add `--headed` to either
command to run the suite with a visible browser.
Playwright runs also write Allure results to `allure-results`. Generate the
Allure report with `npm run allure:report`; open `allure-report/index.html` to
view it.

## GitHub Actions

The workflow in `.github/workflows/playwright.yml` runs the sanity suite on
pushes, pull requests, and manual dispatch. It installs Chromium, runs the
tests headlessly, and uploads Playwright and Allure artifacts even when a test
fails. Configure `BASE_URL` and the role usernames as repository variables
using the `PHOENIX_*_USERNAME` names listed below. Keep role passwords in
repository secrets using the `PHOENIX_*_PASSWORD` names; `PHOENIX_PASSWORD`
can provide a shared password. Passwords should not be stored as visible
variables.

## Sign-in and Create Job scenario

The POM-based scenario in `tests/sign-in-as-fd.spec.js` signs in, accepts an
optional "Change your password" browser dialog or page prompt, and opens Create
Job after checking that it is visible and enabled. It fills the device and
customer details with randomized dropdown selections and Faker-generated
customer data, selects `Front camera not working` as the reported problem, then
submits the form and captures the `JOB_######` ID from the confirmation. The ID
is stored in `globalThis.JOB_ID`, written to the ignored
`test-results/job-id.json` handoff file, and printed to the test output. The
page-object method also returns the ID for passing directly to another helper
or script.
A second serial test signs in, opens Dashboard, searches for that ID, and
verifies it appears in the Job Number column. Playwright skips this verification
test if the Create Job test fails.

```powershell
npx.cmd playwright test --headed
```

The configured projects enforce the order FD -> supervisor -> engineer and pass
the saved `JOB_ID` to each downstream spec. A project does not run if its
dependency fails. `BASE_URL` can be set to override the default website URL.
The base URL and sign-in URL are defined in `config/app-config.js`. No test
credentials are hardcoded. Set `PHOENIX_FD_USERNAME`, `PHOENIX_SUP_USERNAME`,
`PHOENIX_ENG_USERNAME`, and `PHOENIX_QC_USERNAME`, plus each role's password
variable (`PHOENIX_FD_PASSWORD`, `PHOENIX_SUP_PASSWORD`,
`PHOENIX_ENG_PASSWORD`, and `PHOENIX_QC_PASSWORD`) or the shared
`PHOENIX_PASSWORD`. Store credentials in environment variables or GitHub
Actions secrets; never commit them.

## Engineer repair

`tests/sign-in-as-eng.spec.js` signs in as an engineer, finds the supplied job
ID in the Repair Job list without using the global job-search field, and submits
a repair using a randomly selected problem. It reads the shared `JOB_ID`
produced by the FD project and runs only after the supervisor project succeeds.

## Supervisor job assignment

`tests/sign-in-as-sup.spec.js` assigns an existing job to Markzuk and verifies
its Pending For Repair status. The dashboard navigation is checked to end in
`/dashboard`, then the Pending for repair table is opened. The test locates the
provided job ID in the page's table rows without using the global job-search
textbox and verifies its Action Status. Provide the job ID from a previous run
through the shared handoff file written by the FD project.

## Quality check

`tests/sign-in-as-qc.spec.js` signs in as QC, opens Quality Check, and begins QC
for the shared `JOB_ID` by selecting its table row rather than using the global
job-search textbox. It verifies the job on the QC form, submits QC, checks the
success message, and returns to the QC dashboard. Run it with
`npx.cmd playwright test --project=qc`; the QC project runs after FD, supervisor,
and engineer so the shared job ID remains available throughout the workflow.
