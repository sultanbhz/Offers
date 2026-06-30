# Offers

## Cursor Cloud specific instructions

This repository is **data-only**. It contains no application code, build system, tests, lint config, or services. The contents are:

- `compensation_offer_comparison.xlsx` — an Excel workbook comparing a current compensation package against a draft offer (sheets: `Comparison`, `Current Package`, `Draft Offer`, `Scenario Comparison`, `Assumptions`, `PDF Text Extracts`). All currency values are SAR.
- `README.md` — a one-line title.

There is nothing to "build", "lint", "test", or "serve". The development workflow is reading/editing the workbook programmatically.

### Working with the workbook

- Use Python with `openpyxl` (formula-aware reads/writes) and/or `pandas` (tabular reads). Both are installed by the update script.
- Non-obvious layout gotcha: data sheets have a **title row, a subtitle row, a blank row, then the header row**. So table headers are on **row 4** (use `pandas.read_excel(..., header=3)`), and the `Comparison` sheet's recommendation/reason live in `B4`/`B5`, not `B3`.
- The numeric cells store literal values (not Excel formulas), so `data_only` does not matter for reads.

Quick sanity check that the toolchain works (loads the workbook, reads the headline recommendation, and reconciles the `Scenario Comparison` arithmetic):

```python
import openpyxl, pandas as pd
PATH = "compensation_offer_comparison.xlsx"
wb = openpyxl.load_workbook(PATH)
print(wb["Comparison"]["B4"].value)  # -> "Draft offer is financially better overall."
sc = pd.read_excel(PATH, sheet_name="Scenario Comparison", header=3)
print((sc[["Draft Fixed Package","Draft Benefits","Draft STI","Draft LTI"]].sum(axis=1)
       == sc["Draft Total"]).all())  # -> True
```
