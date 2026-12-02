import React, { useEffect, useState } from "react";
import { getProductWhatsAppUrl } from "../utils/whatsapp";

function getImageUrl(src) {
  if (typeof src !== "string" || !src.trim()) {
    return "";
  }

  try {
    const url = new URL(src.trim());
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.toString()
      : "";
  } catch {
    return "";
  }
}

export default function ProductImage({ src, alt, className = "" }) {
  const imageUrl = getImageUrl(src);
  const [unavailable, setUnavailable] = useState(!imageUrl);
  const whatsappUrl = getProductWhatsAppUrl(alt);

  useEffect(() => {
    setUnavailable(!imageUrl);
  }, [imageUrl]);

  if (unavailable) {
    return (
      <a
        className={`${className} product-image-placeholder`}
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Contacter WhatsApp au sujet de ${alt}`}
      >
        Image indisponible
      </a>
    );
  }

  return (
    <a
      className="product-image-link"
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Contacter WhatsApp au sujet de ${alt}`}
    >
      <img
        src={imageUrl}
        alt={alt}
        className={className}
        onError={() => setUnavailable(true)}
      />
    </a>
  );
}
