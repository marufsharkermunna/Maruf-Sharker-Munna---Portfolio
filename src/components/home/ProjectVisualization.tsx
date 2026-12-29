type SceneKind =
  | "health"
  | "editorial"
  | "climate"
  | "recycling"
  | "delivery"
  | "property"
  | "neural"
  | "platform";

type ProjectVisualizationProps = {
  title: string;
  description?: string | null;
  technologies?: string[] | null;
};

const sceneLabels: Record<SceneKind, string> = {
  health: "Medical sharing",
  editorial: "Live news feed",
  climate: "Climate intelligence",
  recycling: "Circular economy",
  delivery: "Delivery network",
  property: "Property platform",
  neural: "AI data model",
  platform: "Digital product",
};

function getSceneKind(title: string, description = "", technologies: string[] = []): SceneKind {
  const content = `${title} ${description} ${technologies.join(" ")}`.toLowerCase();

  if (/medixon|medical|medicine|health|patient|clinic|hospital/.test(content)) return "health";
  if (/newspaper|journal|editorial|publication|blog|news|stellar/.test(content)) return "editorial";
  if (/recycl|waste|trash|circular economy/.test(content)) return "recycling";
  if (/climate|enso|flood|weather|ocean|forecast|earthquake/.test(content)) return "climate";
  if (/delivery|food|restaurant|rider|logistic|shipping/.test(content)) return "delivery";
  if (/rental|property|real estate|housing|building|accommodation/.test(content)) return "property";
  if (/artificial intelligence|\bai\b|machine learning|neural|dataset|prediction/.test(content)) return "neural";

  return "platform";
}

function SceneArtwork({ kind }: { kind: SceneKind }) {
  if (kind === "health") {
    return (
      <>
        <rect x="12" y="12" width="296" height="156" rx="18" fill="var(--scene-paper)" />
        <g className="project-health-interface">
          <rect x="25" y="25" width="270" height="130" rx="13" fill="var(--scene-paper-panel)" stroke="var(--scene-border)" />
          <rect x="36" y="36" width="91" height="108" rx="9" fill="var(--scene-paper-panel)" stroke="var(--scene-border)" />
          <rect x="46" y="46" width="71" height="55" rx="8" fill="var(--scene-tint)" />
          <rect x="66" y="56" width="31" height="34" rx="8" fill="var(--scene-c2)" />
          <path d="M78 64h7v7h7v7h-7v7h-7v-7h-7v-7h7z" fill="#fff" />
          <rect x="47" y="110" width="45" height="4" rx="2" fill="var(--scene-ink)" opacity=".72" />
          <rect x="47" y="120" width="61" height="4" rx="2" fill="var(--scene-muted)" opacity=".55" />
          <rect x="139" y="36" width="143" height="108" rx="9" fill="var(--scene-paper-panel)" stroke="var(--scene-border)" />
          <rect x="151" y="47" width="47" height="4" rx="2" fill="var(--scene-muted)" opacity=".55" />
          <rect x="151" y="57" width="72" height="6" rx="3" fill="var(--scene-ink)" opacity=".8" />
          <path className="project-health-route" d="M153 103c18-21 30-23 45-9 13 13 22 13 35 0s21-11 34-27" fill="none" stroke="var(--scene-c1)" strokeDasharray="3 5" strokeLinecap="round" strokeWidth="2.5" />
          <circle cx="153" cy="103" r="4" fill="var(--scene-c1)" />
          <circle cx="267" cy="67" r="5" fill="var(--scene-c2)" />
          <g>
            <rect x="217" y="78" width="31" height="15" rx="7.5" fill="var(--scene-c2)" />
            <path d="M232.5 79v13" stroke="#fff" strokeWidth="1.5" />
          </g>
          <rect x="151" y="123" width="31" height="4" rx="2" fill="var(--scene-muted)" opacity=".45" />
          <rect x="188" y="123" width="41" height="4" rx="2" fill="var(--scene-muted)" opacity=".3" />
        </g>
      </>
    );
  }

  if (kind === "editorial") {
    return (
      <>
        <rect x="12" y="12" width="296" height="156" rx="18" fill="var(--scene-paper)" />
        <g className="project-editorial-interface">
          <rect x="25" y="25" width="270" height="130" rx="13" fill="var(--scene-paper-panel)" stroke="var(--scene-border)" />
          <rect x="37" y="37" width="104" height="73" rx="8" fill="var(--scene-tint)" />
          <circle cx="112" cy="53" r="16" fill="var(--scene-c2)" opacity=".82" />
          <path d="M39 98 67 72l18 13 15-17 39 34v8H39z" fill="var(--scene-c1)" opacity=".83" />
          <rect x="153" y="40" width="59" height="4" rx="2" fill="var(--scene-muted)" opacity=".5" />
          <rect x="153" y="51" width="125" height="7" rx="3.5" fill="var(--scene-ink)" opacity=".82" />
          <rect x="153" y="65" width="108" height="4" rx="2" fill="var(--scene-muted)" opacity=".6" />
          <rect x="153" y="74" width="91" height="4" rx="2" fill="var(--scene-muted)" opacity=".4" />
          <g>
            <path d="M39 121h239" stroke="var(--scene-border)" />
            <rect x="40" y="130" width="49" height="5" rx="2.5" fill="var(--scene-muted)" opacity=".5" />
            <rect x="101" y="130" width="50" height="5" rx="2.5" fill="var(--scene-muted)" opacity=".35" />
            <g>
              <path d="M166 140v-17m27 17v-25m27 25v-12m27 12v-35m26 35v-23" stroke="var(--scene-c1)" strokeLinecap="round" strokeWidth="7" opacity=".3" />
              <path className="project-editorial-trend" pathLength="1" d="m166 132 27-9 27 5 27-16 26 4" fill="none" stroke="var(--scene-c2)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              <circle className="project-editorial-live" cx="273" cy="116" r="3" fill="var(--scene-c2)" />
            </g>
          </g>
        </g>
      </>
    );
  }

  if (kind === "climate") {
    return (
      <>
        <ellipse cx="160" cy="151" rx="95" ry="15" fill="var(--c1)" opacity=".12" />
        <g className="project-visualization-model">
          <g>
            <circle cx="148" cy="91" r="47" fill="color-mix(in srgb, var(--c1) 18%, var(--card))" stroke="var(--c1)" strokeWidth="2" />
            <path d="M103 91h90M148 44c-15 15-21 31-21 47s6 33 21 47m0-94c15 15 21 31 21 47s-6 33-21 47M111 67c22 12 52 12 74 0m-74 48c22-12 52-12 74 0" fill="none" stroke="var(--c1)" opacity=".55" />
          </g>
          <path className="project-climate-signal" pathLength="1" d="m178 106 18-12 17 4 14-22" fill="none" stroke="var(--c2)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" />
          <path d="m222 76 5 0-1 6" fill="none" stroke="var(--c2)" strokeLinecap="round" strokeWidth="2" />
          <circle className="project-visualization-node" cx="227" cy="76" r="4" fill="var(--c2)" />
          <path d="m181 129 16-8 12 3 12-10" fill="none" stroke="var(--c1)" strokeDasharray="4 5" strokeWidth="2" />
        </g>
      </>
    );
  }

  if (kind === "recycling") {
    return (
      <>
        <ellipse cx="160" cy="151" rx="91" ry="15" fill="var(--c1)" opacity=".12" />
        <g className="project-visualization-model">
          <path d="m118 80 38-21 38 21v43l-38 21-38-21z" fill="color-mix(in srgb, var(--c1) 19%, var(--card))" stroke="var(--c1)" strokeWidth="2" />
          <path d="m118 80 38 22 38-22m-38 22v42" fill="none" stroke="var(--c1)" strokeWidth="2" />
          <g className="project-recycling-flow">
            <path d="m118 80 20-11 13 8-11 6m54-3-13-8-1-15 11 7m-23 84 1-15 13-7-1 12" fill="none" stroke="var(--c2)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" />
            <path d="m136 82 7-1-4-6m48-12 1 7 6-4m-31 85 6-4-7-3" fill="none" stroke="var(--c2)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" />
          </g>
          <circle className="project-visualization-node" cx="157" cy="101" r="5" fill="var(--ink)" />
        </g>
      </>
    );
  }

  if (kind === "delivery") {
    return (
      <>
        <ellipse cx="160" cy="151" rx="92" ry="15" fill="var(--c1)" opacity=".12" />
        <g className="project-visualization-model">
          <path d="m107 83 48-27 53 29-51 29z" fill="color-mix(in srgb, var(--c1) 22%, var(--card))" stroke="var(--c1)" />
          <path d="M107 83v39l50 28v-36z" fill="color-mix(in srgb, var(--c1) 35%, var(--card))" />
          <path d="m157 114 51-29v39l-51 26z" fill="color-mix(in srgb, var(--c1) 58%, var(--card))" />
          <path d="m155 58 1 56m-1-56 26 14-26 14-25-14z" fill="none" stroke="var(--c2)" strokeWidth="2" />
          <path d="M76 118c16-34 34-40 50-31m84 32c14 3 24 11 32 25" fill="none" stroke="var(--c2)" strokeDasharray="5 7" strokeLinecap="round" strokeWidth="3" />
          <circle className="project-visualization-node" cx="243" cy="144" r="5" fill="var(--c2)" />
        </g>
      </>
    );
  }

  if (kind === "property") {
    return (
      <>
        <ellipse cx="160" cy="151" rx="94" ry="15" fill="var(--c1)" opacity=".12" />
        <g className="project-visualization-model">
          <path d="m113 83 38-21 39 22v54l-39 21-38-22z" fill="color-mix(in srgb, var(--c1) 23%, var(--card))" stroke="var(--c1)" />
          <path d="m151 62 39 22v54l-39-22z" fill="color-mix(in srgb, var(--c1) 52%, var(--card))" />
          <path d="m113 83 38 22 39-21m-39 21v54" fill="none" stroke="var(--c1)" strokeWidth="2" />
          <path d="m128 85 13-7v15l-13 7zm31-16 13 8v15l-13-8zm-31 45 13-7v16l-13 7zm31-2 13 8v16l-13-8z" fill="var(--c2)" opacity=".8" />
          <circle className="project-visualization-node" cx="208" cy="68" r="4" fill="var(--c2)" />
        </g>
      </>
    );
  }

  if (kind === "neural") {
    return (
      <>
        <ellipse cx="160" cy="151" rx="94" ry="15" fill="var(--c1)" opacity=".12" />
        <g className="project-visualization-model">
          <path d="m89 65 67 34 71-39m-138 73 67-34 71 38m-71-38V54m0 45v56m-67-90v47m138-86v117" fill="none" stroke="var(--c1)" strokeDasharray="4 6" opacity=".65" />
          <path d="m108 65 48 34 47-39m-95 73 48-34 47 38" fill="none" stroke="var(--c2)" opacity=".6" />
          <circle className="project-visualization-node" cx="89" cy="65" r="7" fill="var(--c1)" />
          <circle className="project-visualization-node" cx="89" cy="133" r="7" fill="var(--c2)" />
          <circle className="project-visualization-node" cx="156" cy="99" r="11" fill="var(--c1)" />
          <circle className="project-visualization-node" cx="227" cy="60" r="7" fill="var(--c2)" />
          <circle className="project-visualization-node" cx="227" cy="137" r="7" fill="var(--c1)" />
        </g>
      </>
    );
  }

  return (
    <>
      <ellipse cx="160" cy="151" rx="94" ry="15" fill="var(--c1)" opacity=".12" />
      <g className="project-visualization-model">
        <path d="m77 71 85-28 81 28-83 31z" fill="color-mix(in srgb, var(--c1) 22%, var(--card))" stroke="var(--c1)" />
        <path d="M77 71v54l83 31v-54z" fill="color-mix(in srgb, var(--c1) 31%, var(--card))" />
        <path d="m160 102 83-31v54l-83 31z" fill="color-mix(in srgb, var(--c1) 55%, var(--card))" />
        <path d="m94 83 50-17v30l-50 18zm83-13 47-17v17l-47 18z" fill="var(--card)" opacity=".85" />
        <path d="m96 123 48-17m-48 27 48-17m23 0 46-17m-46 28 46-17" stroke="var(--c2)" strokeLinecap="round" strokeWidth="3" />
        <circle className="project-visualization-node" cx="226" cy="49" r="5" fill="var(--c2)" />
      </g>
    </>
  );
}

export default function ProjectVisualization({ title, description, technologies }: ProjectVisualizationProps) {
  const kind = getSceneKind(title, description ?? "", technologies ?? []);

  return (
    <div
      className={`project-visualization project-visualization-${kind}`}
      role="img"
      aria-label={`${sceneLabels[kind]} concept visual for ${title}`}
    >
      <svg className="project-visualization-svg" viewBox="0 0 320 180" aria-hidden="true">
        <SceneArtwork kind={kind} />
      </svg>
    </div>
  );
}
