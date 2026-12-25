"use client";

import { useEffect, useRef } from "react";

const FIT_SCRIPT = `
(function () {
  function fit() {
    var wrap = document.getElementById("ad-wrap");
    if (!wrap) return;
    var rect = wrap.getBoundingClientRect();
    var naturalWidth = (window.atOptions && window.atOptions.width) || rect.width || 0;
    var naturalHeight = (window.atOptions && window.atOptions.height) || rect.height || 0;
    if (!naturalWidth || !naturalHeight) return;

    var available = document.documentElement.clientWidth;
    var scale = Math.min(1, available / naturalWidth);
    wrap.style.transformOrigin = "top left";
    wrap.style.transform = "scale(" + scale + ")";

    var scaledHeight = Math.ceil(naturalHeight * scale);
    document.body.style.height = scaledHeight + "px";
    if (window.frameElement) window.frameElement.style.height = scaledHeight + "px";
  }

  var tries = 0;
  var timer = setInterval(function () {
    fit();
    tries++;
    if (tries > 20) clearInterval(timer);
  }, 250);
  window.addEventListener("resize", fit);
})();
`;

export default function HtmlAdFrame({ html }: { html: string }) {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const doc = iframeRef.current?.contentDocument;
    if (!doc) return;
    doc.open();
    doc.write(
      `<!DOCTYPE html><html><head><base target="_blank">` +
        `<style>html,body{margin:0;padding:0;overflow:hidden;}#ad-wrap{display:inline-block;}</style></head>` +
        `<body><div id="ad-wrap">${html}</div><script>${FIT_SCRIPT}</script></body></html>`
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
