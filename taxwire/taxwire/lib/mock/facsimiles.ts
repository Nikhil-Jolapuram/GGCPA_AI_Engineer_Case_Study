/**
 * The "PDF" is drawn, not photographed. Each source document is described once
 * as a set of labelled boxes in percentage coordinates; the viewer paints them
 * and the traceability layer highlights them. One definition, so a bounding box
 * can never drift away from the value it points at.
 */
export interface FacBox {
  key: string;
  label?: string;
  value?: string;
  x: number; y: number; w: number; h: number;
  mono?: boolean;
  size?: "sm" | "md" | "lg";
  align?: "left" | "right";
  weight?: "normal" | "bold";
  rule?: "none" | "top" | "double";
}

export interface Facsimile {
  id: string;
  header: string;
  subheader: string;
  corner: string;
  boxes: FacBox[];
}

const W2: Facsimile = {
  id: "w2",
  header: "Form W-2  Wage and Tax Statement",
  subheader: "Department of the Treasury — Internal Revenue Service",
  corner: "2025",
  boxes: [
    { key: "a", label: "a  Employee's social security number", value: "•••-••-4417", x: 3, y: 8, w: 45, h: 9, mono: true },
    { key: "b", label: "b  Employer identification number (EIN)", value: "87-2149906", x: 3, y: 18, w: 45, h: 9, mono: true },
    { key: "1", label: "1  Wages, tips, other compensation", value: "180,000.00", x: 50, y: 8, w: 25, h: 9, mono: true, align: "right" },
    { key: "2", label: "2  Federal income tax withheld", value: "31,406.00", x: 76, y: 8, w: 21, h: 9, mono: true, align: "right" },
    { key: "3", label: "3  Social security wages", value: "176,100.00", x: 50, y: 18, w: 25, h: 9, mono: true, align: "right" },
    { key: "4", label: "4  Social security tax withheld", value: "10,918.20", x: 76, y: 18, w: 21, h: 9, mono: true, align: "right" },
    { key: "c", label: "c  Employer's name, address, and ZIP code", value: "Halyard Robotics, Inc.\n1140 Ravenswood Ave\nChicago, IL 60613", x: 3, y: 28, w: 45, h: 20 },
    { key: "5", label: "5  Medicare wages and tips", value: "180,000.00", x: 50, y: 28, w: 25, h: 9, mono: true, align: "right" },
    { key: "6", label: "6  Medicare tax withheld", value: "2,610.00", x: 76, y: 28, w: 21, h: 9, mono: true, align: "right" },
    { key: "7", label: "7  Social security tips", value: "—", x: 50, y: 38, w: 25, h: 9, mono: true, align: "right" },
    { key: "8", label: "8  Allocated tips", value: "—", x: 76, y: 38, w: 21, h: 9, mono: true, align: "right" },
    { key: "d", label: "d  Control number", value: "HR-2025-0042", x: 3, y: 49, w: 45, h: 8, mono: true },
    { key: "e", label: "e  Employee's first name and initial, last name", value: "Dana R. Okonjo", x: 3, y: 58, w: 45, h: 10 },
    { key: "11", label: "11  Nonqualified plans", value: "—", x: 50, y: 48, w: 25, h: 9, mono: true, align: "right" },
    { key: "12a", label: "12a  See instructions for box 12", value: "D  18,000.00", x: 76, y: 48, w: 21, h: 9, mono: true },
    { key: "13", label: "13  Statutory employee / Retirement plan", value: "☑ Retirement plan", x: 50, y: 58, w: 25, h: 9, size: "sm" },
    { key: "12b", label: "12b", value: "—", x: 76, y: 58, w: 21, h: 9, mono: true },
    { key: "f", label: "f  Employee's address and ZIP code", value: "4419 N Hermitage Ave\nChicago, IL 60640", x: 3, y: 69, w: 45, h: 13 },
    { key: "15", label: "15  State / Employer's state ID no.", value: "IL  87-2149906", x: 50, y: 68, w: 25, h: 9, mono: true },
    { key: "16", label: "16  State wages, tips, etc.", value: "180,000.00", x: 76, y: 68, w: 21, h: 9, mono: true, align: "right" },
    { key: "17", label: "17  State income tax", value: "8,910.00", x: 50, y: 78, w: 25, h: 9, mono: true, align: "right" },
    { key: "18", label: "18  Local wages, tips, etc.", value: "—", x: 76, y: 78, w: 21, h: 9, mono: true, align: "right" },
  ],
};

const NEC: Facsimile = {
  id: "1099nec",
  header: "Form 1099-NEC  Nonemployee Compensation",
  subheader: "Copy B — For Recipient",
  corner: "2025",
  boxes: [
    { key: "payer", label: "PAYER'S name, street address, city, state, ZIP", value: "Cascade Systems LLC\n88 Wacker Dr, Suite 1400\nChicago, IL 60606", x: 3, y: 9, w: 45, h: 22 },
    { key: "1", label: "1  Nonemployee compensation", value: "122,650.00", x: 50, y: 9, w: 47, h: 13, mono: true, align: "right", size: "lg" },
    { key: "2", label: "2  Payer made direct sales totalling $5,000 or more", value: "☐", x: 50, y: 23, w: 47, h: 8, size: "sm" },
    { key: "ptin", label: "PAYER'S TIN", value: "36-4471182", x: 3, y: 32, w: 22, h: 9, mono: true },
    { key: "rtin", label: "RECIPIENT'S TIN", value: "87-2149906", x: 26, y: 32, w: 22, h: 9, mono: true },
    { key: "4", label: "4  Federal income tax withheld", value: "0.00", x: 50, y: 32, w: 47, h: 9, mono: true, align: "right" },
    { key: "rname", label: "RECIPIENT'S name", value: "Halyard Robotics, Inc.", x: 3, y: 42, w: 45, h: 9 },
    { key: "5", label: "5  State tax withheld", value: "0.00", x: 50, y: 42, w: 47, h: 9, mono: true, align: "right" },
    { key: "street", label: "Street address (including apt. no.)", value: "1140 Ravenswood Ave", x: 3, y: 52, w: 45, h: 9 },
    { key: "6", label: "6  State / Payer's state no.", value: "IL / 36-4471182", x: 50, y: 52, w: 47, h: 9, mono: true },
    { key: "city", label: "City or town, state, ZIP", value: "Chicago, IL 60613", x: 3, y: 62, w: 45, h: 9 },
    { key: "7", label: "7  State income", value: "122,650.00", x: 50, y: 62, w: 47, h: 9, mono: true, align: "right" },
    { key: "acct", label: "Account number (see instructions)", value: "CS-HAL-2025", x: 3, y: 72, w: 45, h: 9, mono: true },
  ],
};

const PL_ROWS: [string, string, ("none" | "top" | "double")?, ("normal" | "bold")?][] = [
  ["Consulting revenue", "428,900"],
  ["Product revenue", "316,400"],
  ["Support contracts", "122,650"],
  ["Other income", "8,120"],
  ["Total revenue", "876,070", "top", "bold"],
  ["Cost of goods sold", "214,380"],
  ["Officer compensation", "180,000"],
  ["Salaries and wages", "232,300"],
  ["Rent — 1140 Ravenswood", "96,000"],
  ["Taxes and licenses", "33,410"],
  ["Depreciation and amortization", "27,240"],
  ["Other operating expense", "38,930"],
  ["Total operating expense", "822,260", "top", "bold"],
  ["Net income", "53,810", "double", "bold"],
];

const PL: Facsimile = {
  id: "pl",
  header: "Halyard Robotics, Inc.",
  subheader: "Statement of Operations — Year ended December 31, 2025",
  corner: "UNAUDITED",
  boxes: [
    { key: "sec-rev", value: "REVENUE", x: 4, y: 12, w: 92, h: 4, size: "sm", weight: "bold" },
    ...PL_ROWS.slice(0, 5).map((r, i) => ({
      key: `row-${i}`, label: r[0], value: r[1],
      x: 4, y: 17 + i * 5.4, w: 92, h: 4.6,
      mono: true, align: "right" as const, rule: r[2] ?? "none", weight: r[3] ?? "normal",
    })),
    { key: "sec-exp", value: "OPERATING EXPENSE", x: 4, y: 46, w: 92, h: 4, size: "sm", weight: "bold" },
    ...PL_ROWS.slice(5).map((r, i) => ({
      key: `row-${i + 5}`, label: r[0], value: r[1],
      x: 4, y: 51 + i * 5.4, w: 92, h: 4.6,
      mono: true, align: "right" as const, rule: r[2] ?? "none", weight: r[3] ?? "normal",
    })),
  ],
};

const GENERIC: Facsimile = {
  id: "generic",
  header: "Source document",
  subheader: "Scanned upload — no extraction template matched",
  corner: "",
  boxes: Array.from({ length: 12 }, (_, i) => ({
    key: `g-${i}`,
    value: "",
    x: 6, y: 12 + i * 6.6, w: i % 3 === 0 ? 60 : 88, h: 3.2,
  })),
};

export const FACSIMILES: Record<string, Facsimile> = { w2: W2, "1099nec": NEC, pl: PL, generic: GENERIC };

export function facBox(fac: string, key: string): FacBox | undefined {
  return FACSIMILES[fac]?.boxes.find((b) => b.key === key);
}
