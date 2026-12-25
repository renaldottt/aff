"use client";

import { useEffect, useRef } from "react";

export default function HtmlAdFrame({ html }: { html: string }) {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const doc = iframeRef.current?.contentDocument;
    if (!doc) return;
    doc.open();
    doc.write(
      `<!DOCTYPE html><html><head><base target="_blank"></head>` +
        `<body style="margin:0;display:flex;align-items:center;justify-content:center;overflow:hidden;">${html}</body></html>`
    );
    doc.close();
  }, [html]);

  return (
    <iframe
      ref={iframeRef}
      title="Iklan"
      className="block w-full border-0"
      style={{ height: 100 }}
      scrolling="no"
    />
  );
}
