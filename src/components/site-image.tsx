import "server-only";
import Image, { type ImageProps } from "next/image";
import { supabaseUrl } from "@/lib/env";

/** يضغط الصور المعروفة المصدر، ويعرض أي رابط خارجي آخر كما هو بدل أن تتعطل الصفحة. */
export function SiteImage({ src, alt, ...props }: Omit<ImageProps, "src"> & { src: string }) {
  const optimized =
    src.startsWith("/") ||
    src.startsWith("https://images.unsplash.com/") ||
    (src.startsWith("https://") && src.startsWith(`${supabaseUrl()}/storage/`));
  return <Image src={src} alt={alt} unoptimized={!optimized} {...props} />;
}
