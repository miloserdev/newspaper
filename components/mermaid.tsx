"use client";

import { useEffect, useId, useState } from "react";
import { useTheme } from "next-themes";

export function Mermaid({ chart }: { chart: string }) {
  const uid = useId().replace(/:/g, "");
  const { resolvedTheme } = useTheme();
  const [svg, setSvg] = useState("");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!resolvedTheme) return;
    let cancelled = false;
    (async () => {
      try {
        const mermaid = (await import("mermaid")).default;
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          suppressErrorRendering: true,
          theme: resolvedTheme === "light" ? "neutral" : "dark",
          htmlLabels: true,
          markdownAutoWrap: true,
          wrap: true,
          flowchart: { useMaxWidth: false, wrappingWidth: 260 },
          sequence: { useMaxWidth: false, wrap: true, wrapPadding: 8 },
          state: { useMaxWidth: false },
        });
        const { svg } = await mermaid.render(`mermaid-${uid}`, chart);
        if (cancelled) return;
        setSvg(svg);
        setFailed(false);
      } catch {
        if (cancelled) return;
        setSvg("");
        setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [chart, resolvedTheme, uid]);

  if (failed)
    return (
      <pre className="not-prose my-6 overflow-x-auto rounded-lg border bg-[#0d1117] p-4 font-mono text-[13px] leading-relaxed">
        <code className="language-mermaid">{chart}</code>
      </pre>
    );

  if (!svg) return null;

  return (
    <div
      role="img"
      aria-label="Mermaid diagram"
      className="not-prose my-6 overflow-x-auto [&_svg]:mx-auto [&_svg]:block [&_svg]:max-w-none"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
