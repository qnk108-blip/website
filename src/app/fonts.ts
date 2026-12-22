import localFont from "next/font/local";

// خط Cairo (رخصة OFL). ملف للعربية وملف للأرقام واللاتينية، ويحمّل المتصفح ما يحتاجه فقط.
const arabic = localFont({
  src: "../fonts/cairo-arabic-wght-normal.woff2",
  variable: "--font-cairo-arabic",
  weight: "200 1000",
  display: "swap",
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value: "U+0600-06FF, U+0750-077F, U+0870-088E, U+08A0-08FF, U+200C-200E, U+FB50-FDFF, U+FE70-FEFC",
    },
  ],
});

const latin = localFont({
  src: "../fonts/cairo-latin-wght-normal.woff2",
  variable: "--font-cairo-latin",
  weight: "200 1000",
  display: "swap",
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0000-00FF, U+0131, U+0152-0153, U+02C6, U+02DA, U+02DC, U+2000-200B, U+200F-206F, U+20AC, U+2122, U+2212",
    },
  ],
});

export const fontVariables = `${arabic.variable} ${latin.variable}`;
