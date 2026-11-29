import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { CENTRAL_API } from "../api";

type DesktopPlatform = "macOS" | "Linux" | "Windows";
type DesktopVersion = { version: string; platforms: Record<DesktopPlatform, string> };
type AndroidVersion = { version: string; href: string };
type ReleaseCatalog = { desktop: DesktopVersion[]; android: AndroidVersion[] };
type MutableDesktopVersion = {
  version: string;
  platforms: Partial<Record<DesktopPlatform, string>>;
};
type HfTreeEntry = { path?: string; type?: string };

const HF_REPO_ID = "solm0/nautilus-releases";
const HF_API_TREE_URL = `https://huggingface.co/api/datasets/${HF_REPO_ID}/tree/main/releases?recursive=1&expand=0`;
const HF_RESOLVE_BASE = `https://huggingface.co/datasets/${HF_REPO_ID}/resolve/main`;
const CHROME_EXTENSION_URL =
  "https://chromewebstore.google.com/detail/nautilus/fedaaafnilhpkoknpbkkppicjkalgflk?hl=en-US&utm_source=ext_sidebar";
const GOOGLE_PLAY_URL = "https://play.google.com/store/apps/details?id=com.solmi.lema&pli=1";

async function readJsonOrThrow<T>(response: Response, fallbackMessage: string) {
  if (!response.ok || !response.headers.get("content-type")?.includes("application/json")) {
    throw new Error(fallbackMessage);
  }
  return response.json() as Promise<T>;
}

function compareVersionsDesc(a: string, b: string) {
  return b.localeCompare(a, undefined, { numeric: true, sensitivity: "base" });
}

function buildReleaseCatalogFromHfTree(entries: HfTreeEntry[]): ReleaseCatalog {
  const desktopReleases = new Map<string, MutableDesktopVersion>();
  const androidReleases = new Map<string, AndroidVersion>();

  for (const entry of entries) {
    if (entry.type !== "file" || typeof entry.path !== "string") continue;
    const parts = entry.path.split("/");
    if (parts.length < 4 || parts[0] !== "releases") continue;

    const platform = parts[1];
    const versionMatch = parts[2].match(/^app-(desktop|android)-v(\d+\.\d+\.\d+)$/);
    if (!versionMatch) continue;
    const version = versionMatch[2];

    if (platform === "desktop" && parts.length >= 5) {
      const artifactFolder = parts[3];
      const filename = parts.at(-1) ?? "";
      const platformKey = {
        "lema-electron-macos": "macOS",
        "lema-electron-linux": "Linux",
        "lema-electron-windows": "Windows",
        "nautilus-electron-macos": "macOS",
        "nautilus-electron-linux": "Linux",
        "nautilus-electron-windows": "Windows",
      }[artifactFolder] as DesktopPlatform | undefined;
      if (!platformKey) continue;
      if (platformKey === "macOS" && !filename.endsWith(".dmg")) continue;
      if (platformKey === "Linux" && !filename.endsWith(".AppImage")) continue;
      if (platformKey === "Windows" && !filename.endsWith(".exe")) continue;

      const release = desktopReleases.get(version) ?? { version, platforms: {} };
      release.platforms[platformKey] = `${HF_RESOLVE_BASE}/${entry.path}`;
      desktopReleases.set(version, release);
    }

    if (platform === "android" && parts.at(-1)?.endsWith(".apk")) {
      androidReleases.set(version, { version, href: `${HF_RESOLVE_BASE}/${entry.path}` });
    }
  }

  return {
    desktop: Array.from(desktopReleases.values())
      .filter((release) => Object.keys(release.platforms).length > 0)
      .sort((a, b) => compareVersionsDesc(a.version, b.version))
      .map((release) => ({
        version: release.version,
        platforms: release.platforms as Record<DesktopPlatform, string>,
      })),
    android: Array.from(androidReleases.values()).sort((a, b) =>
      compareVersionsDesc(a.version, b.version),
    ),
  };
}

async function loadReleaseCatalog() {
  const apiResponse = await fetch(`${CENTRAL_API}/releases`);
  if (apiResponse.ok) {
    return readJsonOrThrow<ReleaseCatalog>(apiResponse, "Could not load release catalog.");
  }
  if (apiResponse.status !== 404) throw new Error("Could not load release catalog.");
  return buildReleaseCatalogFromHfTree(
    await readJsonOrThrow<HfTreeEntry[]>(
      await fetch(HF_API_TREE_URL),
      "Could not load release catalog.",
    ),
  );
}

const downloadButtonClass =
  "inline-flex h-12 w-auto items-center justify-center gap-1 rounded-full border border-neutral-200 bg-neutral-100 px-4 text-sm font-medium text-neutral-600 transition-colors hover:bg-neutral-200 hover:text-neutral-700 md:h-10";

function LandingApp() {
  const [releaseCatalog, setReleaseCatalog] = useState<ReleaseCatalog>({
    desktop: [],
    android: [],
  });

  useEffect(() => {
    let cancelled = false;
    void loadReleaseCatalog()
      .then((catalog) => {
        if (!cancelled) setReleaseCatalog(catalog);
      })
      .catch((error) => console.error(error));
    return () => { cancelled = true; };
  }, []);

  return (
    <main className="min-h-screen bg-[var(--app-page-bg)] px-6 pb-16 pt-28 text-[var(--app-text)] md:px-10 md:pt-40">
      <section className="mx-auto w-full max-w-3xl">
        <h1 className="font-body mb-10 text-3xl font-medium tracking-[-0.02em] text-[var(--app-text-strong)] md:text-4xl">
          Download Lema
        </h1>
        <div className="flex flex-col gap-8">
          <div className="grid gap-3 sm:grid-cols-[10rem_1fr]">
            <p className="text-sm font-medium">Desktop App</p>
            <div className="flex flex-col gap-3">
              {releaseCatalog.desktop.slice(0, 1).map((desktopVersion) => (
                <div key={desktopVersion.version} className="flex flex-col gap-2">
                  <p className="text-xs text-[var(--app-neutral-500)]">v{desktopVersion.version}</p>
                  <div className="flex flex-wrap gap-3">
                    {Object.entries(desktopVersion.platforms).map(([label, href]) => (
                      <a key={`${desktopVersion.version}-${label}`} href={href} target="_blank" rel="noreferrer" className={downloadButtonClass}>
                        {label}<Download size={14} />
                      </a>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-[10rem_1fr]">
            <p className="text-sm font-medium">Chrome Extension</p>
            <a href={CHROME_EXTENSION_URL} target="_blank" rel="noreferrer" className={`${downloadButtonClass} w-fit`}>
              Chrome Web Store에서 다운로드
            </a>
          </div>
          <div className="grid gap-3 sm:grid-cols-[10rem_1fr]">
            <p className="text-sm font-medium">Android App</p>
            <a href={GOOGLE_PLAY_URL} target="_blank" rel="noreferrer" className={`${downloadButtonClass} w-fit`}>
              Google Play에서 다운로드
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}

export default LandingApp;
