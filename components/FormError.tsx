"use client";

import { useLang } from "@/lib/i18n";

/** Explains a failed submission. `code` is the API's error code. */
export default function FormError({ code }: { code: string | null }) {
  const { lang } = useLang();
  if (!code) return null;
  const en = lang === "en";
  let msg = en ? "We couldn't save this. Please try again in a moment." : "सुरक्षित गर्न सकिएन। कृपया केही समयपछि फेरि प्रयास गर्नुहोस्।";
  if (code === "rate_limited") msg = en ? "Too many submissions from your connection. Please try again later." : "धेरै पटक पेश गरियो। कृपया केही समयपछि फेरि प्रयास गर्नुहोस्।";
  if (code === "already_listed") msg = en ? "This phone number is already listed as a buyer for this produce. Contact the office to change it." : "यो फोन नम्बर यस उत्पादनको व्यापारीका रूपमा पहिले नै सूचीमा छ। परिवर्तन गर्न कार्यालयमा सम्पर्क गर्नुहोस्।";
  if (code === "invalid_value:consent") msg = en ? "Please tick the box to agree that your details will be public." : "विवरण सार्वजनिक हुने कुरामा सहमति जनाउन कृपया बाकसमा चिन्ह लगाउनुहोस्।";
  else if (code === "invalid_value:phone") msg = en ? "Please check the phone number." : "कृपया फोन नम्बर जाँच गर्नुहोस्।";
  else if (code === "invalid_value:email") msg = en ? "Please check the email address." : "कृपया इमेल ठेगाना जाँच गर्नुहोस्।";
  else if (code === "invalid_value:words") msg = en ? "Please keep the details to 500 words." : "कृपया विवरण ५०० शब्दभित्र लेख्नुहोस्।";
  else if (code === "invalid_value:fileSize" || code === "too_large") msg = en ? "The file is too large. The limit is 10 MB." : "फाइल धेरै ठूलो छ। अधिकतम १० MB सम्म मात्र पठाउन मिल्छ।";
  else if (code === "invalid_value:fileType" || code === "invalid_value:file") msg = en ? "This file can't be accepted. Please choose one of the file types listed." : "यो फाइल स्वीकार गर्न सकिएन। कृपया माथि उल्लेख गरिएको प्रकारको फाइल छान्नुहोस्।";
  else if (code === "invalid_value:fileStorage") msg = en ? "We can't take attachments right now. Please send the form without the file." : "अहिले फाइल लिन सकिएन। कृपया फाइल बिना नै फारम पठाउनुहोस्।";
  else if (code === "invalid_value:ward") msg = en ? "That ward doesn't exist in the selected palika." : "छानिएको पालिकामा यो वडा छैन।";
  else if (code === "invalid_value:cat") msg = en ? "Please choose a category." : "कृपया विषय छान्नुहोस्।";
  else if (code.startsWith("invalid_value")) msg = en ? "One of the answers is too long or not valid. Use short text without links or extra phone numbers." : "कुनै विवरण धेरै लामो वा अमान्य छ। लिङ्क वा थप फोन नम्बर नराखी छोटो लेख्नुहोस्।";
  return (
    <div role="alert" style={{ margin: "16px 0", padding: "11px 14px", borderRadius: 8, fontSize: 14, color: "#B23A3A", background: "rgba(217,74,74,0.08)", border: "1px solid rgba(217,74,74,0.35)" }}>
      {msg}
    </div>
  );
}
