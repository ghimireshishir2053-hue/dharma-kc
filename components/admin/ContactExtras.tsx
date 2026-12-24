const link = { color: "#0077B0", textDecoration: "underline", overflowWrap: "anywhere" as const };

/** Email and attached file of a submission, when the sender gave them. */
export function ContactExtras({ refId, email, file }: { refId: string; email: string | null; file: string | null }) {
  return (
    <>
      {email && <> &nbsp;·&nbsp; ✉️ <a href={`mailto:${email}`} style={link}>{email}</a></>}
      {file && <> &nbsp;·&nbsp; 📎 <a href={`/admin/api/attachments?refId=${encodeURIComponent(refId)}`} style={link}>{file}</a></>}
    </>
  );
}
