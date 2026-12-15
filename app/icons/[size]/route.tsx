import { ImageResponse } from "next/og";

// Ícone gerado (fundo azul + ✓). Troque por PNGs em /public se quiser uma arte própria.
export async function GET(_: Request, { params }: { params: Promise<{ size: string }> }) {
  const s = [180, 192, 512].includes(Number((await params).size)) ? Number((await params).size) : 192;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: "#2563eb", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: s * 0.2, height: s * 0.4, marginTop: -s * 0.08, borderRight: `${s * 0.08}px solid #fff`, borderBottom: `${s * 0.08}px solid #fff`, transform: "rotate(45deg)" }} />
      </div>
    ),
    { width: s, height: s },
  );
}
