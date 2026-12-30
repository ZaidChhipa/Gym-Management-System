"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

export default function RegistrationQr({ url }: { url: string }) {
  const [image, setImage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!url) return;
    let current = true;
    QRCode.toDataURL(url, { width: 260, margin: 2, color: { dark: "#141414", light: "#ffffff" } })
      .then(value => { if (current) { setImage(value); setError(""); } })
      .catch(() => { if (current) setError("The QR code could not be generated. Please try again."); });
    return () => { current = false; };
  }, [url]);

  if (error) return <p className="error-text" role="alert">{error}</p>;
  return image ? <img className="registration-qr qr-image" src={image} width={220} height={220} alt="Scan to open the member registration form"/> : <div className="registration-qr qr-image qr-loading muted">Generating QR…</div>;
}
