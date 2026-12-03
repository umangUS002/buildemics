import { ImageResponse } from "next/og";
import { getPublicProfileBySlug } from "@/lib/directory-service";

export const alt = "Buildemics Student Profile Card";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const profile = await getPublicProfileBySlug(slug);

  if (!profile) {
    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            background: "#F1F5F6",
            color: "#252829",
            fontFamily: "sans-serif",
          }}
        >
          <div style={{ fontSize: 44, fontWeight: 700 }}>
            Buildemics Student Directory
          </div>
        </div>
      ),
      { ...size }
    );
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background:
            "radial-gradient(circle at 90% 10%, #EADFFF 0%, #F4F2FF 35%, #FFFFFF 78%)",
          color: "#252829",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top Row */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: "linear-gradient(135deg, #5C1FD0 0%, #2F1AA3 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#FFFFFF",
                fontSize: 22,
                fontWeight: 700,
              }}
            >
              B
            </div>
            <div style={{ fontSize: 26, fontWeight: 700, color: "#252829" }}>
              buildemics directory
            </div>
          </div>

          {profile.isBuildemicsResearcher && (
            <div
              style={{
                padding: "10px 22px",
                borderRadius: 999,
                background: "#F4F2FF",
                border: "2px solid #BA8CEE",
                color: "#5C1FD0",
                fontSize: 20,
                fontWeight: 700,
              }}
            >
              ★ Buildemics Researcher
            </div>
          )}
        </div>

        {/* Center Identity */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ fontSize: 58, fontWeight: 800, lineHeight: 1.08 }}>
            {profile.fullName}
          </div>
          <div
            style={{
              fontSize: 28,
              fontWeight: 500,
              color: "#43484A",
              lineHeight: 1.32,
              maxWidth: 980,
            }}
          >
            {profile.headline}
          </div>
          <div style={{ fontSize: 20, color: "#5C1FD0", fontWeight: 600 }}>
            {[
              profile.grade ? `Grade ${profile.grade}` : null,
              profile.school,
              `${profile.projects.length} Research & Build ${
                profile.projects.length === 1 ? "Project" : "Projects"
              }`,
            ]
              .filter(Boolean)
              .join("  ·  ")}
          </div>
        </div>

        {/* Bottom Skills */}
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          {profile.skills.slice(0, 5).map((skill) => (
            <div
              key={skill}
              style={{
                padding: "10px 20px",
                borderRadius: 999,
                background: "#F1F5F6",
                border: "1px solid #D8DFE2",
                color: "#252829",
                fontSize: 19,
                fontWeight: 600,
              }}
            >
              {skill}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size }
  );
}
