import Image from "next/image";

/** Dupro logo (original artwork from duproconsultants.com, white background removed). */
export default function Logo({ className = "", priority = false }: { className?: string; priority?: boolean }) {
  return (
    <Image
      src="/images/logo.png"
      alt="Dupro Consultants Pvt Ltd"
      width={489}
      height={213}
      priority={priority}
      className={`h-auto select-none ${className}`}
      sizes="160px"
    />
  );
}
