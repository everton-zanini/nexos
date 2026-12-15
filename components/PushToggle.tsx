"use client";
import { useEffect, useState } from "react";
import { savePushSubscription } from "@/app/actions";

const key = (b64: string) => {
  const s = atob((b64 + "=".repeat((4 - (b64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(s, (c) => c.charCodeAt(0));
};

export default function PushToggle() {
  const [state, setState] = useState<"?" | "off" | "on" | "unsupported" | "denied">("?");

  useEffect(() => {
    (async () => {
      if (!("serviceWorker" in navigator) || !("PushManager" in window)) return "unsupported";
      if (Notification.permission === "denied") return "denied";
      const s = await (await navigator.serviceWorker.ready).pushManager.getSubscription();
      return s ? "on" : "off";
    })().then(setState);
  }, []);

  async function enable() {
    if ((await Notification.requestPermission()) !== "granted") return setState("denied");
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!) });
    await savePushSubscription(sub.toJSON());
    setState("on");
  }

  if (state === "unsupported")
    return <p className="muted">Este navegador não suporta notificações. No iPhone, primeiro adicione o app à Tela de Início (Compartilhar → Adicionar à Tela de Início) e abra por lá.</p>;
  if (state === "denied") return <p className="muted">Notificações bloqueadas. Libere nas configurações do navegador/celular.</p>;
  if (state === "on")
    return (
      <div className="row" style={{ alignItems: "center" }}>
        <span>✅ Notificações ativas neste aparelho</span>
        <button className="btn ghost" onClick={enable}>Testar</button>
      </div>
    );
  return <button className="btn" disabled={state === "?"} onClick={enable}>🔔 Ativar lembretes neste aparelho</button>;
}
