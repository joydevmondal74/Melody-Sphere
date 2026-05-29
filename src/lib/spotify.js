export const SPOTIFY_PROVIDER_TOKEN_KEY = "melody-sphere-spotify-provider-token";
export const SPOTIFY_PROVIDER_REFRESH_TOKEN_KEY =
  "melody-sphere-spotify-provider-refresh-token";

export const SPOTIFY_OAUTH_SCOPES = [
  "user-read-email",
  "user-read-private",
  "streaming",
  "user-modify-playback-state",
  "user-read-playback-state",
].join(" ");

function fallbackCover() {
  return "/images/CoverBG.jpg";
}

export function storeSpotifyProviderTokens(session) {
  if (typeof window === "undefined" || !session) {
    return;
  }

  if (session.provider_token) {
    window.localStorage.setItem(
      SPOTIFY_PROVIDER_TOKEN_KEY,
      session.provider_token
    );
  }

  if (session.provider_refresh_token) {
    window.localStorage.setItem(
      SPOTIFY_PROVIDER_REFRESH_TOKEN_KEY,
      session.provider_refresh_token
    );
  }
}

export function clearSpotifyProviderTokens() {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(SPOTIFY_PROVIDER_TOKEN_KEY);
  window.localStorage.removeItem(SPOTIFY_PROVIDER_REFRESH_TOKEN_KEY);
}

export function readStoredSpotifyProviderToken() {
  if (typeof window === "undefined") {
    return "";
  }

  return window.localStorage.getItem(SPOTIFY_PROVIDER_TOKEN_KEY) || "";
}

export function mapSpotifyTrack(track) {
  return {
    id: `spotify:${track.id}`,
    sourceType: "spotify",
    sourceId: track.id,
    title: track.name,
    artist: (track.artists || []).map((artist) => artist.name).join(", "),
    src: track.preview_url || "",
    cover: track.album?.images?.[0]?.url || fallbackCover(),
    album: track.album?.name || "Spotify Catalog",
    language: "Spotify",
    categories: ["Spotify Catalog", "Global Search"],
    moods: ["feel-good"],
    externalUrl: track.external_urls?.spotify || "",
    uri: track.uri || "",
    durationMs: track.duration_ms || 0,
  };
}

export async function searchSpotifyTracks(query, accessToken) {
  if (!query.trim()) {
    return [];
  }

  const params = new URLSearchParams();
  params.append("q", query.trim());
  params.append("type", "track");
  params.append("limit", "10");
  
  const url = `https://api.spotify.com/v1/search?${params.toString()}`;
  
  console.log("Spotify search URL:", url);
  
  const response = await fetch(url, {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("Spotify API error response:", errorText);
    try {
      const errorData = JSON.parse(errorText);
      throw new Error(
        `Spotify search failed (${response.status}): ${errorData.error?.message || errorText}`
      );
    } catch (e) {
      throw new Error(
        `Spotify search failed (${response.status}): ${errorText || "unknown error"}`
      );
    }
  }

  const payload = await response.json();
  const mappedTracks = (payload.tracks?.items || []).map(mapSpotifyTrack);
  
  console.log("Spotify search results:", {
    total: mappedTracks.length,
    withPreviews: mappedTracks.filter(t => t.src).length,
    samples: mappedTracks.slice(0, 3).map(t => ({
      title: t.title,
      hasSrc: Boolean(t.src),
      srcStart: t.src?.substring(0, 30) || "none"
    }))
  });
  
  return mappedTracks;
}
