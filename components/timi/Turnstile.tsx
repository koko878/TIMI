"use client";

import Script from "next/script";
import { useEffect, useEffectEvent, useImperativeHandle, useRef, useState, type Ref } from "react";
import { cn } from "@/lib/utils";

/**
 * Widget anti-robot Cloudflare Turnstile (rendu explicite).
 *
 * - Ne charge rien et ne rend rien si NEXT_PUBLIC_TURNSTILE_SITE_KEY n'est pas
 *   défini (mode démo du POC) : le formulaire doit alors fonctionner sans jeton.
 * - Le jeton n'a de valeur que vérifié côté serveur (Edge Function
 *   `creer-commande`, avec TURNSTILE_SECRET). Il est à usage unique et expire
 *   après 300 s : après un envoi refusé, appeler `ref.current.reset()`.
 * - La clé de site est publique par nature ; la clé secrète n'est jamais ici.
 */

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";
const SCRIPT_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

/** Sous-ensemble de l'API globale `window.turnstile` utilisé ici. */
interface TurnstileApi {
  render(
    conteneur: HTMLElement,
    options: {
      sitekey: string;
      callback: (jeton: string) => void;
      "expired-callback": () => void;
      "error-callback": (code: string) => boolean | void;
      theme: "light" | "dark";
      language: string;
      size: "normal" | "flexible" | "compact";
      action?: string;
    },
  ): string | undefined;
  reset(widgetId: string): void;
  remove(widgetId: string): void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

export interface TurnstileHandle {
  /** Redemande un jeton (après un envoi refusé ou un jeton consommé). */
  reset(): void;
}

/** Vrai si le widget sera affiché (clé de site définie au build). */
export const TURNSTILE_ACTIF = SITE_KEY !== "";

export function Turnstile({
  onToken,
  onExpire,
  onError,
  theme = "light",
  action,
  className,
  ref,
}: {
  /** Jeton à joindre à la requête (`turnstileToken`). */
  onToken: (jeton: string) => void;
  /** Le jeton a expiré : l'effacer côté formulaire (Turnstile en redemande un seul). */
  onExpire?: () => void;
  /** Échec du défi ou du chargement du script (`"script"`). */
  onError?: (code: string) => void;
  theme?: "light" | "dark";
  /** Libellé analytique côté Cloudflare (a-z, 0-9, - et _ ; 32 caractères max). */
  action?: string;
  className?: string;
  ref?: Ref<TurnstileHandle>;
}) {
  const conteneur = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | undefined>(undefined);
  const [scriptPret, setScriptPret] = useState(false);
  const [echec, setEchec] = useState(false);

  // Les callbacks lisent toujours les dernières props sans recréer le widget.
  const surJeton = useEffectEvent((jeton: string) => {
    setEchec(false);
    onToken(jeton);
  });
  const surExpiration = useEffectEvent(() => onExpire?.());
  const surErreur = useEffectEvent((code: string) => {
    setEchec(true);
    onError?.(code);
  });

  useImperativeHandle(ref, () => ({
    reset() {
      if (widgetId.current && window.turnstile) window.turnstile.reset(widgetId.current);
    },
  }), []);

  useEffect(() => {
    const api = window.turnstile;
    const el = conteneur.current;
    if (!scriptPret || !api || !el || !SITE_KEY) return;

    const id = api.render(el, {
      sitekey: SITE_KEY,
      callback: (jeton) => surJeton(jeton),
      "expired-callback": () => surExpiration(),
      "error-callback": (code) => {
        surErreur(code);
        // Pas de « return true » : Turnstile garde sa relance automatique.
      },
      theme,
      language: "fr",
      size: "flexible",
      action,
    });
    widgetId.current = id;

    return () => {
      if (id) window.turnstile?.remove(id);
      widgetId.current = undefined;
    };
  }, [scriptPret, theme, action]);

  if (!SITE_KEY) return null;

  return (
    <div className={cn("w-full", className)}>
      <Script
        id="cf-turnstile"
        src={SCRIPT_SRC}
        strategy="afterInteractive"
        // onReady : appelé au premier chargement ET à chaque montage ultérieur.
        onReady={() => setScriptPret(true)}
        onError={() => {
          setEchec(true);
          onError?.("script");
        }}
      />
      {/* Hauteur réservée (65 px) : pas de saut de mise en page à l'apparition. */}
      <div
        ref={conteneur}
        role="group"
        aria-label="Vérification anti-robot"
        className="min-h-[65px] w-full"
      />
      <p role="status" aria-live="polite" className={cn("turnstile-etat", !echec && "sr-only")}>
        {echec
          ? "La vérification anti-robot n'a pas abouti. Vérifiez votre connexion, réessayez, ou écrivez-nous sur WhatsApp."
          : ""}
      </p>
    </div>
  );
}
