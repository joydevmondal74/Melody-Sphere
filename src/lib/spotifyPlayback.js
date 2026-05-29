let spotifySdkPromise = null;

export function loadSpotifyPlaybackSdk() {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Spotify Web Playback SDK requires a browser."));
  }

  if (window.Spotify?.Player) {
    return Promise.resolve(window.Spotify);
  }

  if (spotifySdkPromise) {
    return spotifySdkPromise;
  }

  spotifySdkPromise = new Promise((resolve, reject) => {
    const existingScript = document.querySelector(
      'script[src="https://sdk.scdn.co/spotify-player.js"]'
    );

    function handleReady() {
      if (window.Spotify?.Player) {
        resolve(window.Spotify);
      } else {
        reject(new Error("Spotify Web Playback SDK loaded without Player."));
      }
    }

    window.onSpotifyWebPlaybackSDKReady = handleReady;

    if (existingScript) {
      existingScript.addEventListener("error", () => {
        reject(new Error("Unable to load Spotify Web Playback SDK."));
      });
      return;
    }

    const script = document.createElement("script");
    script.src = "https://sdk.scdn.co/spotify-player.js";
    script.async = true;
    script.onerror = () => {
      reject(new Error("Unable to load Spotify Web Playback SDK."));
    };
    document.body.appendChild(script);
  });

  return spotifySdkPromise;
}

async function spotifyApiRequest(path, { token, method = "GET", body } = {}) {
  const response = await fetch(`https://api.spotify.com/v1${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok && response.status !== 204) {
    const message = await response.text();
    throw new Error(
      `Spotify playback request failed (${response.status}): ${message || "unknown error"}`
    );
  }

  return response.status !== 204 ? response.json() : undefined;
}

export async function transferSpotifyPlayback({ token, deviceId, play = false }) {
  return spotifyApiRequest("/me/player", {
    token,
    method: "PUT",
    body: {
      device_ids: [deviceId],
      play,
    },
  });
}

export async function startSpotifyPlayback({
  token,
  deviceId,
  uris,
  positionMs = 0,
}) {
  return spotifyApiRequest(`/me/player/play?device_id=${encodeURIComponent(deviceId)}`, {
    token,
    method: "PUT",
    body: {
      uris,
      position_ms: positionMs,
    },
  });
}
