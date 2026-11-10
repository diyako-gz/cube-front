/**
 * Visual brand of the page. Coaches and their athletes get "sport" (green on black / white);
 * teachers and language students keep the default CUBE look. It is a data attribute on <html>
 * (see the CUBE SPORT block in globals.css) and is remembered so the next page load has no flash.
 */
const KEY = "daftar_brand";
export type Brand = "sport" | null;

export function applyBrand(brand: Brand, remember = false) {
  const root = document.documentElement;
  if (brand) root.setAttribute("data-brand", brand);
  else root.removeAttribute("data-brand");
  if (remember) {
    try {
      if (brand) localStorage.setItem(KEY, brand);
      else localStorage.removeItem(KEY);
    } catch { /* storage may be blocked */ }
  }
}

export function storedBrand(): Brand {
  try { return localStorage.getItem(KEY) === "sport" ? "sport" : null; } catch { return null; }
}
