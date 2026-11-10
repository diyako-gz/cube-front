// "use client";
// import { useEffect, useState } from "react";
// import { receiptURL, tokenStore } from "@/lib/api";

// /** Loads a receipt image that requires the login token, with a click-to-enlarge view. */
// export function ReceiptImage({ transferId, className = "" }: { transferId: string; className?: string }) {
//   const [src, setSrc] = useState<string | null>(null);
//   const [open, setOpen] = useState(false);

//   useEffect(() => {
//     let blobURL: string | null = null;
//     const token = tokenStore.get();
//     fetch(receiptURL(transferId), { headers: token ? { Authorization: `Bearer ${token}` } : {} })
//       .then((r) => (r.ok ? r.blob() : Promise.reject()))
//       .then((b) => { blobURL = URL.createObjectURL(b); setSrc(blobURL); })
//       .catch(() => {});
//     return () => { if (blobURL) URL.revokeObjectURL(blobURL); };
//   }, [transferId]);

//   if (!src) return <div className={`grid place-items-center rounded-xl border border-line bg-panel/50 text-xs text-muted ${className}`}>در حال بارگذاری عکس…</div>;
//   return (
//     <>
//       <button type="button" onClick={() => setOpen(true)} className={`block overflow-hidden rounded-xl border border-line ${className}`}>
//         {/* eslint-disable-next-line @next/next/no-img-element */}
//         <img src={src} alt="عکس رسید واریز" className="h-full w-full object-cover" />
//       </button>
//       {open && (
//         <div className="animate-fade fixed inset-0 z-[100] grid place-items-center bg-black/80 p-4" onClick={() => setOpen(false)}>
//           {/* eslint-disable-next-line @next/next/no-img-element */}
//           <img src={src} alt="عکس رسید واریز" className="max-h-[90vh] max-w-full animate-pop rounded-xl" />
//         </div>
//       )}
//     </>
//   );
// }



"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { receiptURL, tokenStore } from "@/lib/api";

type Props = {
  transferId: string;
  className?: string;
};

/** Loads a receipt image that requires the login token, with a portal-based lightbox. */
export function ReceiptImage({
  transferId,
  className = "",
}: Props) {
  const [src, setSrc] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    let blobURL: string | null = null;
    let cancelled = false;

    const token = tokenStore.get();

    fetch(receiptURL(transferId), {
      headers: token
        ? { Authorization: `Bearer ${token}` }
        : {},
    })
      .then((r) => (r.ok ? r.blob() : Promise.reject()))
      .then((blob) => {
        if (cancelled) return;

        blobURL = URL.createObjectURL(blob);
        setSrc(blobURL);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      if (blobURL) URL.revokeObjectURL(blobURL);
    };
  }, [transferId]);

  // Lock page scrolling and support Escape while the modal is open.
  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  if (!src) {
    return (
      <div
        className={`grid place-items-center rounded-xl border border-line bg-panel/50 text-xs text-muted ${className}`}
      >
        در حال بارگذاری عکس…
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="بزرگ‌نمایی عکس رسید"
        className={`block overflow-hidden rounded-xl border border-line ${className}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt="عکس رسید واریز"
          className="h-full w-full object-cover"
        />
      </button>

      {open &&
        mounted &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="نمایش تصویر رسید"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="بستن تصویر"
              className="absolute right-4 top-4 z-[100000] grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-white/10 text-2xl text-white transition hover:bg-white/20"
            >
              ×
            </button>

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt="عکس رسید واریز"
              onClick={(event) => event.stopPropagation()}
              className="max-h-[90dvh] max-w-[95vw] rounded-xl object-contain shadow-2xl"
            />
          </div>,
          document.body
        )}
    </>
  );
}
