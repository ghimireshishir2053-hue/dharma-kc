"use client";

import { useLang } from "@/lib/i18n";

/** Explains a failed submission. `code` is the API's error code. */
export default function FormError({ code }: { code: string | null }) {
  const { lang } = useLang();
  if (!code) return null;
  const en = lang === "en";
  let msg = en ? "We couldn't save this. Please try again in a moment." : "सुरक्षित गर्न सकिएन। कृपया केही समयपछि फेरि प्रयास गर्नुहोस्।";
  if (code === "rate_limited") msg = en ? "Too many submissions from your connection. Please try again later." : "धेरै पटक पेश गरियो। कृपया केही समयपछि फेरि प्रयास गर्नुहोस्।";
  if (code === "invalid_value:phone") msg = en ? "Please check the phone number." : "कृपया फोन नम्बर जाँच गर्नुहोस्।";
  else if (code === "invalid_value:ward") msg = en ? "That ward doesn't exist in the selected palika." : "छानिएको पालिकामा यो वडा छैन।";
  else if (code === "invalid_value:cat") msg = en ? "Please choose a category." : "कृपया विषय छान्नुहोस्।";
  else if (code.startsWith("invalid_value")) msg = en ? "One of the answers is too long or not valid. Use short text without links or phone numbers for quantity and price." : "कुनै विवरण धेरै लामो वा अमान्य छ। परिमाण र मूल्यमा लिङ्क वा फोन नम्बर नराखी छोटो लेख्नुहोस्।";
  return (
    <div role="alert" style={{ margin: "16px 0", padding: "11px 14px", borderRadius: 8, fontSize: 14, color: "#B23A3A", background: "rgba(217,74,74,0.08)", border: "1px solid rgba(217,74,74,0.35)" }}>
      {msg}
    </div>
  );
}
