# Dispersed Client Portal V3

The Dispersed Client portal V3 is a front end prototype I'm building during my
internship with Dispersed at Futures Lab. It bring the emissions results, life cycle assessments, reduction plans and ata collection tasks
into one place. The Overview changes according to the services available to each sample company.

**Project status: still in development**. My internship is still ongoing, and I'm continuing to update the prototype as I gateher feedback and
test changes. This README describres the current version.

## Project Goal
Dispersed's sustainability information, reports and requests can sit across several tools. The portal explores how a client could use one place to check results,
open the relevant service and see what they need to do next. It also demonstrates how Dispersed could configure the portal for the companies that use different services.
I refined the dashboard using feedback I've gathered from the Expo's that Mindlabs organizes after each portfolio submission as well as user testing with the stakeholders and their employees.
That feedbck informed the grouping of the Overview cards for example, the clearer labels for emissions sources and a file count ffor data collection.

### Review the Overview as a client

1. Switch **View as** dropdown in the header (on the top right)
2. Select **Demo Manufacturing** to see the carbon footprint and reduction roadmap example. The Overview brings together emissions results, progress towards the target and the outstanding Data collection.
3. Switch to **Northline Components** to see the LCA only example. Open the product assessment to explore the life cycle stage breakdown.

### Configure a company as Dispersed
1. Switch **View as** back to **Dispersed**, then open the **Client Management**
2. Select a company under **Company settings**, Choose the modules and charts that should be visible. Some charts also allow you to choose the display format.
3. Click **Save client access**, then **View company portal** to check what he selected company can see.
4. To try the layout controls, return to the Dispersed view and open a supported module. In its customization view, use the **Move** handle to reorder cards or the edge and corner handles to resize them. The handles also support arrow keys. Use **Reset layout** to restore
5. the default order and sizes.

6. ### Try accessibility and company branding
   - In **Settings**, use **Color vision support** to try a different display mode. Compare a chart with its legend and look for the patterns ad labels that help distinguish categories. The selected
   - mode takes priority over brand colors while it is still active.
   - The PDF import works best when the guide specifies color codes and names its fonts. Scanned PDFs have no text recognition in this prototype, so a text version of the guide or manual settings may be more useful.

### Check the import flow
Open **import** and try selecting a category and a sample file. The page shows the filename after selection and provides a downloadable CSV template. The reviceved file counts are based on the sample records displayed elsewhere in the portal.

## Run locally
Download or clone the full repository. From the folder containing index.html, runs this command with Python 3 installed:

```sh
python3 -m http.server 8000
```
Which you can then open in the browser. The prototype uses HTML, CSS and JavaScript and needs no build step. Keep the 'scripts/' and 'vendor/' folders alongside 'index.html'.

## Where to make chages
| File | Purpose |
| --- | --- |
| [`index.html`](index.html) and [`styles.css`](styles.css) | Page structure and styling |
| [`scripts/portal.js`](scripts/portal.js) | Portal pages and interactions |
| [`scripts/accounts.js`](scripts/accounts.js) | Sample company views and module settings |
| [`scripts/charts.js`](scripts/charts.js) | Chart formats and rendering |
| [`scripts/layouts.js`](scripts/layouts.js) and [`scripts/module-layout.js`](scripts/module-layout.js) | Default layouts and card controls |
| [`scripts/emissions-data.js`](scripts/emissions-data.js) and [`scripts/lca-data.js`](scripts/lca-data.js) | Sample emissions and product assessment data |
| [`scripts/branding.js`](scripts/branding.js) | Branding, PDF guide import and color vision settings |

## Review before handing over
| Check | Expected result |
| --- | --- |
| Switch between the two sample companies | The Overview and available modules reflect each company’s enabled services. |
| Change a company’s module settings and save | The company view reflects the saved selection. |
| Resize a card and reload | The browser restores the saved layout. **Reset layout** restores its defaults. |
| Select a color vision mode and reopen a chart | Supported charts use the cues for that mode, and the settings show the current selection. |
| Select a sample file on Import | The selected filename appears in the form. |

## Prototype scope
All the figures comapny views use sample data. Settings are saved in teh current browser. Company switching demonstrates module visibillity, and the import page demonstrates file selection. A live deployment would need real accounts, server side permissions and a way to receive and store submitted files.

## Suggested next steps
- Agree on how permissions should work before connecting real client data. The prototype shows the intended workflow, while a live portal would enforce company access on the server.
- Review which repots and data sources DIspersed wants to connect first. The current sample fules and CSV template can help discuss what information each sub,ission should contain.

## Dependency and credit
The brand guide importer uses [Mozilla PDF.js](https://github.com/mozilla/pdf.js) to read the selectable text and drawing colors. The portal uses that information to suggest a palette and recognize supported font names. the bundled license is in [`vendor/PDFJS-LICENSE.txt`](vendor/PDFJS-LICENSE.txt).
