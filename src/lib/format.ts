// كل الأوقات تُعرض بتوقيت واحد، لأن الخادم يعمل بتوقيت UTC.
const TIME_ZONE = "Europe/Istanbul";
const LOCALE = "ar-u-nu-latn-ca-gregory";

const dateTime = new Intl.DateTimeFormat(LOCALE, {
  timeZone: TIME_ZONE,
  dateStyle: "long",
  timeStyle: "short",
});
const day = new Intl.DateTimeFormat(LOCALE, { timeZone: TIME_ZONE, dateStyle: "long" });
const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export const formatDateTime = (value: string) => dateTime.format(new Date(value));
export const formatDate = (value: string) => day.format(new Date(value));
/** محاط بعلامتي عزل الاتجاه (LRI و PDI)، فيظهر $299 صحيحاً داخل أي نص عربي. */
export const formatPrice = (value: number) => `\u2066${money.format(value)}\u2069`;

/** ٠١٢ و ۰۱۲ إلى 012، فلوحات المفاتيح العربية تكتب الأرقام بأشكال مختلفة. */
export const toLatinDigits = (value: string) =>
  value
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0));
