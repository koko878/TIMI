/**
 * envoyerDemande (lib/commande.ts) avec un Supabase simulé : fetch remplacé,
 * variables d'env posées par vi.stubEnv. Le module lit process.env à chaque
 * appel (pas à l'import), donc aucun re-import n'est nécessaire.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { demandeSchema, envoyerDemande, type Demande } from "@/lib/commande";
import { ligne } from "./fixtures/lignes";

const URL_SUPABASE = "https://projet-test.supabase.co";
const ANON = "anon-cle-test";

const demande: Demande = demandeSchema.parse({
  articles: [ligne()],
  client: { nom: "Sara El Amrani", telephone: "0612345678", ville: "Rabat", adresse: "3 avenue Hassan II" },
  consentement: true,
  total_affiche_dh: 119,
});

function reponse(statut: number, corps: unknown): Response {
  return new Response(corps === undefined ? null : typeof corps === "string" ? corps : JSON.stringify(corps), {
    status: statut,
    headers: { "Content-Type": "application/json" },
  });
}

const fetchSimule = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchSimule.mockReset();
  vi.stubGlobal("fetch", fetchSimule);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("envoyerDemande sans Supabase (démo)", () => {
  it("renvoie { mode: 'demo' } sans appel réseau", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    await expect(envoyerDemande(demande, "jeton")).resolves.toEqual({ mode: "demo" });
    expect(fetchSimule).not.toHaveBeenCalled();
  });
});

describe("envoyerDemande avec Supabase simulé", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", `${URL_SUPABASE}/`);
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", ANON);
  });

  it("succès : POST vers creer-commande, renvoie l'id", async () => {
    fetchSimule.mockResolvedValue(reponse(201, { id: "cmd_123" }));
    await expect(envoyerDemande(demande, "jeton-turnstile")).resolves.toEqual({ mode: "supabase", id: "cmd_123" });

    expect(fetchSimule).toHaveBeenCalledTimes(1);
    const [url, init] = fetchSimule.mock.calls[0];
    expect(url).toBe(`${URL_SUPABASE}/functions/v1/creer-commande`);
    expect(init?.method).toBe("POST");
    const entetes = init?.headers as Record<string, string>;
    expect(entetes.apikey).toBe(ANON);
    expect(entetes.Authorization).toBe(`Bearer ${ANON}`);
    expect(entetes["Content-Type"]).toBe("application/json");
    expect(JSON.parse(String(init?.body))).toEqual({ demande, turnstileToken: "jeton-turnstile" });
    expect(init?.signal).toBeInstanceOf(AbortSignal);
  });

  it("erreur HTTP avec message serveur : Error portant ce message", async () => {
    fetchSimule.mockResolvedValue(reponse(400, { erreur: "Vérification anti-robot échouée." }));
    await expect(envoyerDemande(demande)).rejects.toThrow("Vérification anti-robot échouée.");
  });

  it("erreur HTTP sans corps JSON : Error générique en français", async () => {
    fetchSimule.mockResolvedValue(reponse(500, "<html>oups</html>"));
    const e = await envoyerDemande(demande).catch((x: unknown) => x);
    expect(e).toBeInstanceOf(Error);
    expect((e as Error).message).toMatch(/n'a pas pu être enregistrée/);
    expect((e as Error).message).toMatch(/WhatsApp/);
  });

  it("erreur réseau : Error en français", async () => {
    fetchSimule.mockRejectedValue(new TypeError("Failed to fetch"));
    await expect(envoyerDemande(demande)).rejects.toThrow(/Vérifiez votre connexion/);
  });

  it("réponse 200 sans id : Error en français", async () => {
    fetchSimule.mockResolvedValue(reponse(200, { ok: true }));
    await expect(envoyerDemande(demande)).rejects.toThrow(/Réponse inattendue/);
  });

  it("URL sans clé anon : Error de configuration, sans appel réseau", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
    await expect(envoyerDemande(demande)).rejects.toThrow(/n'est pas configuré/);
    expect(fetchSimule).not.toHaveBeenCalled();
  });

  it("délai dépassé : la requête est annulée et l'erreur est en français", async () => {
    vi.useFakeTimers();
    try {
      fetchSimule.mockImplementation(
        (_url, init) =>
          new Promise((_ok, ko) => {
            init?.signal?.addEventListener("abort", () => ko(new DOMException("Aborted", "AbortError")));
          }),
      );
      const promesse = envoyerDemande(demande).catch((x: unknown) => x);
      await vi.advanceTimersByTimeAsync(15_000);
      const e = await promesse;
      expect((e as Error).message).toMatch(/Impossible d'envoyer votre demande/);
    } finally {
      vi.useRealTimers();
    }
  });
});
