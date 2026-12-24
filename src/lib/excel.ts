import { downloadBlob } from "@/hooks/use-jspdf";

export type SheetCell = string | number;

/** Builds an .xlsx file in the browser from a header row and data rows, and downloads it. */
export async function downloadExcel(fileName: string, sheet: string, header: string[], rows: SheetCell[][]) {
  const { default: writeXlsxFile } = await import("write-excel-file/browser");
  const data = [
    header.map((value) => ({ value, fontWeight: "bold" as const })),
    ...rows.map((row) =>
      row.map((value) =>
        typeof value === "number" ? { value, type: Number } : { value, type: String },
      ),
    ),
  ];
  const blob = await writeXlsxFile(data, { sheet }).toBlob();
  downloadBlob(blob, fileName);
}
