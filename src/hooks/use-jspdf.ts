import { useEffect, useState } from "react";

export type JsPdf = typeof import("jspdf").jsPDF;

/**
 * Loads the PDF library in the browser only, ahead of the click, so a download
 * button can build and save its file inside the click itself.
 */
export function useJsPdf(): JsPdf | null {
  const [ctor, setCtor] = useState<JsPdf | null>(null);
  useEffect(() => {
    let live = true;
    import("jspdf")
      .then((mod) => {
        if (live) setCtor(() => mod.jsPDF);
      })
      .catch((error: unknown) => console.error(error));
    return () => {
      live = false;
    };
  }, []);
  return ctor;
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
