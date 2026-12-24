/** Round emblem of the Federal Parliament of Nepal, used beside the MP's name. */
export default function Logo({ size }: { size: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/logo.webp" alt="संघीय संसद, नेपाल" width={size} height={size} style={{ width: size, height: size, flexShrink: 0, display: "block" }} />;
}
