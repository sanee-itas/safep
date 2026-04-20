export function WavySineDivider({
  flip = false,
  className = "",
}: {
  flip?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`w-full overflow-hidden leading-[0] ${flip ? "rotate-180" : ""} ${className}`}
    >
      <svg
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="w-full h-[60px] sm:h-[90px] md:h-[120px]"
      >
        {/* Layer 1 — deep wave */}
        <path
          d="M0,60 C120,100 240,20 360,60 C480,100 600,20 720,60 C840,100 960,20 1080,60 C1200,100 1320,20 1440,60 L1440,120 L0,120 Z"
          fill="var(--background)"
        />
        {/* Layer 2 — mid wave, offset */}
        <path
          d="M0,70 C120,95 240,45 360,70 C480,95 600,45 720,70 C840,95 960,45 1080,70 C1200,95 1320,45 1440,70 L1440,120 L0,120 Z"
          fill="var(--background)"
          opacity="0.7"
        />
        {/* Layer 3 — front wave, subtle */}
        <path
          d="M0,80 C120,100 240,60 360,80 C480,100 600,60 720,80 C840,100 960,60 1080,80 C1200,100 1320,60 1440,80 L1440,120 L0,120 Z"
          fill="var(--background)"
          opacity="0.5"
        />
      </svg>
    </div>
  );
}

export function WaveDividerColored({
  color = "var(--card)",
  flip = false,
  className = "",
}: {
  color?: string;
  flip?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`w-full overflow-hidden leading-[0] ${flip ? "rotate-180" : ""} ${className}`}
    >
      <svg
        viewBox="0 0 1440 100"
        preserveAspectRatio="none"
        className="w-full h-[50px] sm:h-[80px] md:h-[100px]"
      >
        <path
          d="M0,50 C180,90 360,10 540,50 C720,90 900,10 1080,50 C1260,90 1440,50 1440,50 L1440,100 L0,100 Z"
          fill={color}
        />
        <path
          d="M0,60 C180,85 360,35 540,60 C720,85 900,35 1080,60 C1260,85 1440,60 1440,60 L1440,100 L0,100 Z"
          fill={color}
          opacity="0.6"
        />
      </svg>
    </div>
  );
}

/**
 * A photo banner with a wavy sine-curve bottom edge.
 * Place between two sections so the photo "flows" into the next one.
 */
import type { StaticImageData } from "next/image";

export function WavyPhotoDivider({
  imageUrl,
  height = "h-[250px] sm:h-[350px] md:h-[400px]",
  className = "",
  children,
}: {
  imageUrl: string | StaticImageData;
  height?: string;
  className?: string;
  children?: React.ReactNode;
}) {
  const resolvedImageUrl =
    typeof imageUrl === "string" ? imageUrl : imageUrl.src;

  return (
    <div className={`relative ${height} ${className}`}>
      {/* Photo background */}
      <img
        src={resolvedImageUrl}
        alt=""
        loading="lazy"
        width={1920}
        height={800}
        className="absolute inset-0 w-full h-full object-cover"
      />
      {/* Dark overlay for contrast */}
      <div className="absolute inset-0 bg-black/40" />

      {/* Content overlay */}
      {children && (
        <div className="relative z-10 h-full flex items-center justify-center">
          {children}
        </div>
      )}

      {/* Wavy bottom edge */}
      <svg
        className="absolute bottom-0 left-0 w-full"
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        style={{ height: "60px" }}
      >
        <path
          d="M0,60 C120,100 240,20 360,60 C480,100 600,20 720,60 C840,100 960,20 1080,60 C1200,100 1320,20 1440,60 L1440,120 L0,120 Z"
          fill="var(--background)"
        />
        <path
          d="M0,75 C120,98 240,52 360,75 C480,98 600,52 720,75 C840,98 960,52 1080,75 C1200,98 1320,52 1440,75 L1440,120 L0,120 Z"
          fill="var(--background)"
          opacity="0.7"
        />
      </svg>
    </div>
  );
}

export { WavySineDivider as CurvedDivider };
export { WaveDividerColored as WaveDivider };
