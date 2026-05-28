 import {
  Check,
  ChevronRight,
  Clock3,
  Cloud,
  Disc3,
  ExternalLink,
  Heart,
  Library,
  ListMusic,
  LoaderCircle,
  LogIn,
  LogOut,
  Pause,
  Play,
  Plus,
  Radio,
  Search,
  SkipBack,
  SkipForward,
  Sparkles,
  UserRound,
  Volume2,
  X,
} from "lucide-react";
import { startTransition, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import "./App.css";
import { allTrackIds, moodOptions, musicCatalog } from "./data/musicCatalog";
import {
  addCloudLikedTrack,
  addCloudPlaylistTrack,
  createCloudPlaylist,
  ensureCloudLibrary,
  loadCloudLibrary,
  removeCloudLikedTrack,
  removeCloudPlaylist,
  removeCloudPlaylistTrack,
  updateCloudProfile,
  upsertCloudRecentTrack,
} from "./lib/cloudLibrary";
import { isSupabaseConfigured } from "./lib/appConfig";
import {
  clearSpotifyProviderTokens,
  readStoredSpotifyProviderToken,
  searchSpotifyTracks,
  SPOTIFY_OAUTH_SCOPES,
  storeSpotifyProviderTokens,
} from "./lib/spotify";
import {
  loadSpotifyPlaybackSdk,
  startSpotifyPlayback,
  transferSpotifyPlayback,
} from "./lib/spotifyPlayback";
import { supabase } from "./lib/supabaseClient";

const ACCOUNTS_STORAGE_KEY = "melody-sphere-accounts-v1";
const CURRENT_ACCOUNT_STORAGE_KEY = "melody-sphere-current-account-v1";
const GUEST_ACCOUNT_ID = "guest@melodysphere.local";

const localTracksById = Object.fromEntries(
  musicCatalog.map((track) => [track.id, track])
);

const categoryOptions = [
  "All",
  ...new Set(musicCatalog.flatMap((track) => track.categories)),
];

const languageOptions = [
  "All",
  ...new Set(musicCatalog.map((track) => track.language)),
];

const shelfDefinitions = [
  {
    id: "trending",
    title: "Trending Now",
    description: "Big energy and instant replays.",
    filter: (track) =>
      track.featured || track.categories.includes("Trending Now"),
  },
  {
    id: "hindi-hits",
    title: "Hindi Hits",
    description: "Melodic chart favorites and familiar hooks.",
    filter: (track) => track.categories.includes("Hindi Hits"),
  },
  {
    id: "bengali-bloom",
    title: "Bengali Bloom",
    description: "Romantic and soulful Bengali picks.",
    filter: (track) => track.categories.includes("Bengali Bloom"),
  },
  {
    id: "global-pop",
    title: "Global Pop",
    description: "English pop cuts for instant mood lift.",
    filter: (track) => track.categories.includes("Global Pop"),
  },
  {
    id: "punjabi-heat",
    title: "Punjabi Heat",
    description: "Drive-time anthems and smooth flex records.",
    filter: (track) => track.categories.includes("Punjabi Heat"),
  },
  {
    id: "late-night",
    title: "Late Night",
    description: "When you want the room to slow down.",
    filter: (track) => track.categories.includes("Late Night"),
  },
  {
    id: "workout-boost",
    title: "Workout Boost",
    description: "Confident, loud, and built for repeat.",
    filter: (track) =>
      track.categories.includes("Workout Boost") ||
      track.moods.includes("workout") ||
      track.moods.includes("intense"),
  },
  {
    id: "love-lines",
    title: "Love Lines",
    description: "Crush songs, late texts, and soft focus.",
    filter: (track) => track.categories.includes("Love Lines"),
  },
];

function createId(prefix) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}-${Date.now()
    .toString(36)
    .slice(-5)}`;
}

function formatTime(value) {
  if (!Number.isFinite(value) || value < 0) {
    return "0:00";
  }

  const minutes = Math.floor(value / 60);
  const seconds = Math.floor(value % 60)
    .toString()
    .padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function uniqueIds(values) {
  return [...new Set(values.filter(Boolean))];
}

function normalizeEmail(value) {
  return value.trim().toLowerCase();
}

function buildHandle(name, email) {
  const source = (name || email || "listener").toLowerCase().replace(/[^a-z0-9]+/g, "");
  return `@${source.slice(0, 14) || "listener"}`;
}

function buildStarterPlaylist(name = "My First Playlist") {
  return {
    id: createId("playlist"),
    name,
    songIds: [],
  };
}

function buildAccount({ name, email, selectedMood = "chill" }) {
  const normalizedEmail = normalizeEmail(email);
  const trimmedName = (name || "").trim();
  const starterPlaylist = buildStarterPlaylist();

  return {
    id: normalizedEmail,
    name: trimmedName || "New Listener",
    email: normalizedEmail,
    handle: buildHandle(trimmedName, normalizedEmail),
    selectedMood,
    likedSongIds: [],
    playlists: [starterPlaylist],
    activePlaylistId: starterPlaylist.id,
    recentlyPlayedIds: [],
    playCounts: {},
    joinedAt: new Date().toISOString(),
  };
}

function buildGuestAccount() {
  const starterPlaylist = buildStarterPlaylist("Guest Mix");

  return {
    id: GUEST_ACCOUNT_ID,
    name: "Guest Listener",
    email: GUEST_ACCOUNT_ID,
    handle: "@guestlistener",
    selectedMood: "chill",
    likedSongIds: [],
    playlists: [starterPlaylist],
    activePlaylistId: starterPlaylist.id,
    recentlyPlayedIds: [],
    playCounts: {},
    joinedAt: new Date().toISOString(),
  };
}

function mergeAccountDefaults(account) {
  const normalizedAccount = account || buildGuestAccount();
  const playlists =
    normalizedAccount.playlists && normalizedAccount.playlists.length > 0
      ? normalizedAccount.playlists.map((playlist) => ({
          id: playlist.id || createId("playlist"),
          name: playlist.name || "Untitled Playlist",
          songIds: uniqueIds(playlist.songIds || []),
        }))
      : [buildStarterPlaylist()];

  const activePlaylistId = playlists.some(
    (playlist) => playlist.id === normalizedAccount.activePlaylistId
  )
    ? normalizedAccount.activePlaylistId
    : playlists[0].id;

  return {
    ...normalizedAccount,
    id: normalizedAccount.id || normalizedAccount.email || GUEST_ACCOUNT_ID,
    name: normalizedAccount.name || "Listener",
    email: normalizedAccount.email || GUEST_ACCOUNT_ID,
    handle:
      normalizedAccount.handle ||
      buildHandle(normalizedAccount.name || "", normalizedAccount.email || ""),
    selectedMood: normalizedAccount.selectedMood || "chill",
    likedSongIds: uniqueIds(normalizedAccount.likedSongIds || []),
    playlists,
    activePlaylistId,
    recentlyPlayedIds: uniqueIds(normalizedAccount.recentlyPlayedIds || []).slice(0, 14),
    playCounts: normalizedAccount.playCounts || {},
    joinedAt: normalizedAccount.joinedAt || new Date().toISOString(),
  };
}

function safeParse(value, fallbackValue) {
  try {
    return JSON.parse(value);
  } catch (error) {
    return fallbackValue;
  }
}

function loadSessionState() {
  if (typeof window === "undefined") {
    const guestAccount = buildGuestAccount();
    return {
      accounts: {
        [guestAccount.id]: guestAccount,
      },
      currentAccountId: guestAccount.id,
    };
  }

  const storedAccounts = safeParse(
    window.localStorage.getItem(ACCOUNTS_STORAGE_KEY) || "{}",
    {}
  );
  const sanitizedEntries = Object.entries(storedAccounts).map(([key, value]) => [
    key,
    mergeAccountDefaults(value),
  ]);
  const guestAccount = buildGuestAccount();
  const accounts =
    sanitizedEntries.length > 0
      ? Object.fromEntries(sanitizedEntries)
      : { [guestAccount.id]: guestAccount };

  if (!accounts[GUEST_ACCOUNT_ID]) {
    accounts[GUEST_ACCOUNT_ID] = guestAccount;
  }

  const storedCurrentAccountId =
    window.localStorage.getItem(CURRENT_ACCOUNT_STORAGE_KEY) || guestAccount.id;
  const currentAccountId = accounts[storedCurrentAccountId]
    ? storedCurrentAccountId
    : Object.keys(accounts)[0];

  return {
    accounts,
    currentAccountId,
  };
}

function normalizeTrackPayload(track) {
  return {
    id: track.id,
    sourceType: track.sourceType || "local",
    sourceId: track.sourceId || track.id,
    title: track.title,
    artist: track.artist,
    src: track.src || "",
    cover: track.cover || "/images/CoverBG.jpg",
    album: track.album || "Music Catalog",
    language: track.language || "Local",
    categories: Array.isArray(track.categories) ? track.categories : ["Saved Tracks"],
    moods: Array.isArray(track.moods) ? track.moods : ["feel-good"],
    externalUrl: track.externalUrl || "",
    uri: track.uri || "",
    durationMs: track.durationMs || 0,
  };
}

function isSpotifyTrack(track) {
  return track?.sourceType === "spotify" && Boolean(track?.uri);
}

function mapSpotifySdkTrack(track) {
  return {
    id: `spotify:${track.id}`,
    sourceType: "spotify",
    sourceId: track.id,
    title: track.name,
    artist: (track.artists || []).map((artist) => artist.name).join(", "),
    src: "",
    cover: track.album?.images?.[0]?.url || "/images/CoverBG.jpg",
    album: track.album?.name || "Spotify Catalog",
    language: "Spotify",
    categories: ["Spotify Catalog", "Web Playback"],
    moods: ["feel-good"],
    externalUrl: "",
    uri: track.uri || "",
    durationMs: track.duration_ms || 0,
  };
}

function buildCloudAccount(user, cloudLibrary) {
  const playlists =
    cloudLibrary.playlists && cloudLibrary.playlists.length > 0
      ? cloudLibrary.playlists.map((playlist) => ({
          id: playlist.id,
          name: playlist.name,
          songIds: playlist.items.map((item) => item.id),
        }))
      : [buildStarterPlaylist("My Cloud Mix")];

  const displayName =
    cloudLibrary.profile?.display_name ||
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split("@")[0] ||
    "Cloud Listener";
  const activePlaylistId =
    playlists.find(
      (playlist) => playlist.id === cloudLibrary.profile?.active_playlist_id
    )?.id || playlists[0].id;

  return {
    id: user?.id || "cloud-listener",
    name: displayName,
    email: user?.email || "spotify-cloud-user",
    handle: cloudLibrary.profile?.handle || buildHandle(displayName, user?.email || ""),
    selectedMood: cloudLibrary.profile?.selected_mood || "chill",
    likedSongIds: uniqueIds((cloudLibrary.likedTracks || []).map((track) => track.id)),
    playlists,
    activePlaylistId,
    recentlyPlayedIds: uniqueIds(
      (cloudLibrary.recentTracks || []).map((track) => track.id)
    ),
    playCounts: cloudLibrary.profile?.play_counts || {},
    joinedAt: user?.created_at || new Date().toISOString(),
  };
}

function getRecommendationScore(track, account) {
  const likedTracks = account.likedSongIds
    .map((trackId) => localTracksById[trackId])
    .filter(Boolean);
  const recentTracks = account.recentlyPlayedIds
    .map((trackId) => localTracksById[trackId])
    .filter(Boolean);

  let score = 0;

  if (track.moods.includes(account.selectedMood)) {
    score += 8;
  }

  if (track.categories.some((category) => category === "Made For You")) {
    score += 2;
  }

  if (track.featured) {
    score += 1;
  }

  const matchingLikedArtist = likedTracks.some(
    (likedTrack) => likedTrack.artist === track.artist
  );
  const matchingLikedCategory = likedTracks.some((likedTrack) =>
    likedTrack.categories.some((category) => track.categories.includes(category))
  );
  const matchingRecentArtist = recentTracks.some(
    (recentTrack) => recentTrack.artist === track.artist
  );

  if (matchingLikedArtist) {
    score += 4;
  }

  if (matchingLikedCategory) {
    score += 2;
  }

  if (matchingRecentArtist) {
    score += 2;
  }

  if (account.recentlyPlayedIds.includes(track.id)) {
    score -= 1;
  }

  return score;
}

function buildRecommendations(account) {
  const rankedTracks = musicCatalog
    .map((track) => ({
      track,
      score: getRecommendationScore(track, account),
    }))
    .filter(({ score, track }) => score > 0 || track.moods.includes(account.selectedMood))
    .sort((left, right) => right.score - left.score || left.track.title.localeCompare(right.track.title))
    .slice(0, 8)
    .map(({ track }) => track);

  if (rankedTracks.length > 0) {
    return rankedTracks;
  }

  return musicCatalog.filter((track) => track.moods.includes(account.selectedMood)).slice(0, 8);
}

function combineTrackLookup(cloudLibrary, spotifySearchTracks) {
  const map = { ...localTracksById };

  (cloudLibrary.playlists || []).forEach((playlist) => {
    playlist.items.forEach((track) => {
      map[track.id] = normalizeTrackPayload(track);
    });
  });

  (cloudLibrary.likedTracks || []).forEach((track) => {
    map[track.id] = normalizeTrackPayload(track);
  });

  (cloudLibrary.recentTracks || []).forEach((track) => {
    map[track.id] = normalizeTrackPayload(track);
  });

  spotifySearchTracks.forEach((track) => {
    map[track.id] = normalizeTrackPayload(track);
  });

  return map;
}

function SectionHeader({ eyebrow, title, description, action }) {
  return (
    <div className="section-header">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
        <p className="section-copy">{description}</p>
      </div>
      {action ? <div className="section-action">{action}</div> : null}
    </div>
  );
}

function ChipButton({ active, icon: Icon, label, onClick }) {
  return (
    <button
      type="button"
      className={`chip-button ${active ? "chip-button--active" : ""}`}
      onClick={onClick}
    >
      {Icon ? <Icon size={14} /> : null}
      <span>{label}</span>
    </button>
  );
}

function TrackCard({
  track,
  isLiked,
  isActive,
  isPlaying,
  isInPlaylist,
  onPlayToggle,
  onToggleLike,
  onAddToPlaylist,
}) {
  return (
    <article className={`track-card ${isActive ? "track-card--active" : ""}`}>
      <div className="track-card__art">
        <img src={track.cover} alt={`${track.title} cover`} />
        <button
          type="button"
          className="track-card__play"
          onClick={onPlayToggle}
          aria-label={isActive && isPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
        >
          {isActive && isPlaying ? <Pause size={18} /> : <Play size={18} />}
        </button>
      </div>
      <div className="track-card__body">
        <div className="track-card__text">
          <h3>{track.title}</h3>
          <p>{track.artist}</p>
        </div>
        <div className="track-card__meta">
          <span>{track.language}</span>
          <span>{track.categories[0]}</span>
        </div>
        <div className="track-card__actions">
          <button
            type="button"
            className={`icon-pill ${isLiked ? "icon-pill--liked" : ""}`}
            onClick={onToggleLike}
            aria-label={isLiked ? `Remove ${track.title} from likes` : `Like ${track.title}`}
          >
            <Heart size={15} fill={isLiked ? "currentColor" : "none"} />
            <span>{isLiked ? "Liked" : "Like"}</span>
          </button>
          <button
            type="button"
            className={`icon-pill ${isInPlaylist ? "icon-pill--saved" : ""}`}
            onClick={onAddToPlaylist}
            aria-label={`Add ${track.title} to playlist`}
          >
            {isInPlaylist ? <Check size={15} /> : <Plus size={15} />}
            <span>{isInPlaylist ? "Saved" : "Add"}</span>
          </button>
          {track.externalUrl ? (
            <a
              className="icon-pill"
              href={track.externalUrl}
              target="_blank"
              rel="noreferrer"
            >
              <ExternalLink size={15} />
              <span>Open</span>
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}

function TrackRow({
  track,
  isActive,
  isPlaying,
  isLiked,
  onPlayToggle,
  onToggleLike,
  onRemove,
  removeLabel,
}) {
  return (
    <div className={`track-row ${isActive ? "track-row--active" : ""}`}>
      <button
        type="button"
        className="track-row__play"
        onClick={onPlayToggle}
        aria-label={isActive && isPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
      >
        {isActive && isPlaying ? <Pause size={16} /> : <Play size={16} />}
      </button>
      <img src={track.cover} alt="" className="track-row__cover" />
      <div className="track-row__copy">
        <strong>{track.title}</strong>
        <span>
          {track.artist} · {track.categories[0]}
        </span>
      </div>
      <button
        type="button"
        className={`track-row__ghost ${isLiked ? "track-row__ghost--liked" : ""}`}
        onClick={onToggleLike}
        aria-label={isLiked ? `Unlike ${track.title}` : `Like ${track.title}`}
      >
        <Heart size={15} fill={isLiked ? "currentColor" : "none"} />
      </button>
      {onRemove ? (
        <button
          type="button"
          className="track-row__ghost"
          onClick={onRemove}
          aria-label={removeLabel}
        >
          <X size={15} />
        </button>
      ) : null}
    </div>
  );
}

function ShelfRow({
  title,
  description,
  tracks,
  currentTrackId,
  isPlaying,
  likedSongIds,
  activePlaylistTrackIds,
  onPlayToggle,
  onToggleLike,
  onAddToPlaylist,
}) {
  if (!tracks.length) {
    return null;
  }

  const queueIds = tracks.map((track) => track.id);

  return (
    <section className="shelf-row">
      <div className="shelf-row__header">
        <div>
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
        <span className="shelf-row__count">{tracks.length} tracks</span>
      </div>
      <div className="shelf-row__scroller">
        {tracks.map((track) => (
          <article
            key={track.id}
            className={`shelf-card ${currentTrackId === track.id ? "shelf-card--active" : ""}`}
          >
            <button
              type="button"
              className="shelf-card__main"
              onClick={() => onPlayToggle(track.id, queueIds, title)}
            >
              <img src={track.cover} alt="" />
              <div className="shelf-card__gradient" />
              <div className="shelf-card__copy">
                <strong>{track.title}</strong>
                <span>{track.artist}</span>
              </div>
              <span className="shelf-card__play">
                {currentTrackId === track.id && isPlaying ? (
                  <Pause size={14} />
                ) : (
                  <Play size={14} />
                )}
              </span>
            </button>
            <div className="shelf-card__actions">
              <button
                type="button"
                className={`shelf-card__badge ${
                  likedSongIds.includes(track.id) ? "shelf-card__badge--liked" : ""
                }`}
                onClick={() => onToggleLike(track.id)}
                aria-label={
                  likedSongIds.includes(track.id)
                    ? `Unlike ${track.title}`
                    : `Like ${track.title}`
                }
              >
                <Heart size={13} fill={likedSongIds.includes(track.id) ? "currentColor" : "none"} />
              </button>
              <button
                type="button"
                className={`shelf-card__badge ${
                  activePlaylistTrackIds.includes(track.id)
                    ? "shelf-card__badge--saved"
                    : ""
                }`}
                onClick={() => onAddToPlaylist(track.id)}
                aria-label={`Save ${track.title} to playlist`}
              >
                {activePlaylistTrackIds.includes(track.id) ? (
                  <Check size={13} />
                ) : (
                  <Plus size={13} />
                )}
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function HeadphonesMeta({ label, value }) {
  return (
    <div className="headphones-meta">
      <small>{label}</small>
      <strong>{value}</strong>
    </div>
  );
}

function App() {
  const [localSession, setLocalSession] = useState(loadSessionState);
  const [accountForm, setAccountForm] = useState({ name: "", email: "" });
  const [playlistName, setPlaylistName] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const deferredSearch = useDeferredValue(searchQuery);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedLanguage, setSelectedLanguage] = useState("All");
  const [searchMode, setSearchMode] = useState("local");
  const [currentPage, setCurrentPage] = useState(1);
  const [feedback, setFeedback] = useState("");
  
  const ITEMS_PER_PAGE = 12;
  const [cloudAuth, setCloudAuth] = useState({
    loading: isSupabaseConfigured,
    session: null,
    user: null,
    providerToken: readStoredSpotifyProviderToken(),
    error: "",
  });
  const [cloudLibrary, setCloudLibrary] = useState({
    loading: false,
    error: "",
    profile: null,
    playlists: [],
    likedTracks: [],
    recentTracks: [],
  });
  const [spotifySearch, setSpotifySearch] = useState({
    loading: false,
    error: "",
    tracks: [],
  });
  const [spotifyPlayback, setSpotifyPlayback] = useState({
    loading: false,
    ready: false,
    deviceId: "",
    error: "",
    premiumRequired: false,
  });
  const [player, setPlayer] = useState({
    currentTrackId: null,
    isPlaying: false,
    queueIds: allTrackIds,
    queueLabel: "Your library",
    currentTime: 0,
    duration: 0,
    volume: 0.74,
    engine: "audio",
  });

  const audioRef = useRef(null);
  const isPlayingRef = useRef(player.isPlaying);
  const spotifyPlayerRef = useRef(null);
  const spotifyPlaybackRef = useRef({
    previousPosition: 0,
    previousDuration: 0,
  });

  const offlineAccount = mergeAccountDefaults(
    localSession.accounts[localSession.currentAccountId]
  );
  const isCloudMode = Boolean(cloudAuth.user);
  const cloudAccount = buildCloudAccount(cloudAuth.user, cloudLibrary);
  const currentAccount = isCloudMode ? cloudAccount : offlineAccount;
  const runtimeTrackMap = useMemo(
    () => combineTrackLookup(cloudLibrary, spotifySearch.tracks),
    [cloudLibrary, spotifySearch.tracks]
  );

  const getTrackById = (trackId) => runtimeTrackMap[trackId] || localTracksById[trackId];
  const canUseSpotifyPlayback =
    Boolean(cloudAuth.providerToken) &&
    Boolean(spotifyPlayback.ready) &&
    Boolean(spotifyPlayback.deviceId);
  const shouldUseSpotifySdkForTrack = (track) =>
    isSpotifyTrack(track) && canUseSpotifyPlayback;

  const localFilteredTracks = musicCatalog.filter((track) => {
    const query = deferredSearch.trim().toLowerCase();
    const searchableText = [
      track.title,
      track.artist,
      track.album,
      track.language,
      ...track.categories,
      ...track.moods,
    ]
      .join(" ")
      .toLowerCase();

    const matchesSearch = !query || searchableText.includes(query);
    const matchesCategory =
      selectedCategory === "All" || track.categories.includes(selectedCategory);
    const matchesLanguage =
      selectedLanguage === "All" || track.language === selectedLanguage;

    return matchesSearch && matchesCategory && matchesLanguage;
  });

  const allLibraryTracks =
    searchMode === "spotify" && isCloudMode ? spotifySearch.tracks : localFilteredTracks;
  
  // Reset to first page when search query changes
  useEffect(() => {
    setCurrentPage(1);
  }, [deferredSearch, selectedCategory, selectedLanguage, searchMode]);
  
  // Pagination calculation
  const totalPages = Math.ceil(allLibraryTracks.length / ITEMS_PER_PAGE);
  const startIdx = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIdx = startIdx + ITEMS_PER_PAGE;
  const libraryTracks = allLibraryTracks.slice(startIdx, endIdx);
  
  const activePlaylist =
    currentAccount.playlists.find(
      (playlist) => playlist.id === currentAccount.activePlaylistId
    ) || currentAccount.playlists[0];
  const activePlaylistTracks = activePlaylist.songIds
    .map((trackId) => getTrackById(trackId))
    .filter(Boolean);
  const likedSongs = currentAccount.likedSongIds
    .map((trackId) => getTrackById(trackId))
    .filter(Boolean);
  const recentSongs = currentAccount.recentlyPlayedIds
    .map((trackId) => getTrackById(trackId))
    .filter(Boolean);
  const currentMoodLabel =
    moodOptions.find((mood) => mood.id === currentAccount.selectedMood)?.label ||
    "Chill";
  const recommendations = buildRecommendations(currentAccount);
  const recommendationQueueIds = recommendations.map((track) => track.id);
  const heroTrack = recommendations[0] || musicCatalog[0];
  const playerTrack = player.currentTrackId
    ? getTrackById(player.currentTrackId) || heroTrack
    : heroTrack;
  const totalPlays = Object.values(currentAccount.playCounts).reduce(
    (sum, value) => sum + value,
    0
  );
  const libraryQueueIds = libraryTracks.map((track) => track.id);
  const shelfRows = shelfDefinitions
    .map((shelf) => ({
      ...shelf,
      tracks: musicCatalog.filter(shelf.filter).slice(0, 10),
    }))
    .filter((shelf) => shelf.tracks.length > 0);

  useEffect(() => {
    isPlayingRef.current = player.isPlaying;
  }, [player.isPlaying]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    window.localStorage.setItem(
      ACCOUNTS_STORAGE_KEY,
      JSON.stringify(localSession.accounts)
    );
    window.localStorage.setItem(
      CURRENT_ACCOUNT_STORAGE_KEY,
      localSession.currentAccountId
    );
  }, [localSession]);

  useEffect(() => {
    if (!feedback) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setFeedback("");
    }, 2600);

    return () => window.clearTimeout(timeoutId);
  }, [feedback]);

  useEffect(() => {
    const audioElement = audioRef.current;

    if (!audioElement) {
      return;
    }

    audioElement.volume = player.volume;
  }, [player.volume]);

  useEffect(() => {
    if (!spotifyPlayerRef.current || !canUseSpotifyPlayback) {
      return;
    }

    spotifyPlayerRef.current.setVolume(player.volume).catch(() => {});
  }, [canUseSpotifyPlayback, player.volume]);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      return undefined;
    }

    let active = true;

    async function bootstrapCloudAuth() {
      try {
        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();

        if (error) {
          throw error;
        }

        if (!active) {
          return;
        }

        if (session?.provider_token) {
          storeSpotifyProviderTokens(session);
        }

        setCloudAuth({
          loading: false,
          session,
          user: session?.user || null,
          providerToken: session?.provider_token || readStoredSpotifyProviderToken(),
          error: "",
        });
      } catch (error) {
        if (!active) {
          return;
        }

        setCloudAuth({
          loading: false,
          session: null,
          user: null,
          providerToken: readStoredSpotifyProviderToken(),
          error: error.message || "Unable to initialize cloud auth.",
        });
      }
    }

    bootstrapCloudAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.provider_token) {
        storeSpotifyProviderTokens(session);
      }

      if (!session) {
        clearSpotifyProviderTokens();
      }

      setCloudAuth({
        loading: false,
        session,
        user: session?.user || null,
        providerToken: session?.provider_token || readStoredSpotifyProviderToken(),
        error: "",
      });
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!isCloudMode || !cloudAuth.providerToken) {
      if (spotifyPlayerRef.current) {
        spotifyPlayerRef.current.disconnect();
        spotifyPlayerRef.current = null;
      }

      setSpotifyPlayback({
        loading: false,
        ready: false,
        deviceId: "",
        error: "",
        premiumRequired: false,
      });
      return undefined;
    }

    let cancelled = false;
    let sdkPlayer = null;

    setSpotifyPlayback((current) => ({
      ...current,
      loading: true,
      error: "",
    }));

    async function setupSpotifyPlayback() {
      try {
        const Spotify = await loadSpotifyPlaybackSdk();

        if (cancelled) {
          return;
        }

        sdkPlayer = new Spotify.Player({
          name: "Melody Sphere Browser Player",
          getOAuthToken: (callback) => callback(cloudAuth.providerToken),
          volume: 0.74,
        });
        spotifyPlayerRef.current = sdkPlayer;

        const setPlaybackError = (message, premiumRequired = false) => {
          if (cancelled) {
            return;
          }

          setSpotifyPlayback((current) => ({
            ...current,
            loading: false,
            ready: false,
            error: message,
            premiumRequired,
          }));
        };

        sdkPlayer.addListener("ready", ({ device_id: deviceId }) => {
          if (cancelled) {
            return;
          }

          setSpotifyPlayback({
            loading: false,
            ready: true,
            deviceId,
            error: "",
            premiumRequired: false,
          });
        });

        sdkPlayer.addListener("not_ready", () => {
          setPlaybackError("Spotify browser player went offline.");
        });
        sdkPlayer.addListener("initialization_error", ({ message }) => {
          setPlaybackError(message);
        });
        sdkPlayer.addListener("authentication_error", ({ message }) => {
          setPlaybackError(message);
        });
        sdkPlayer.addListener("account_error", ({ message }) => {
          setPlaybackError(message, true);
        });
        sdkPlayer.addListener("playback_error", ({ message }) => {
          setPlaybackError(message);
        });
        sdkPlayer.addListener("player_state_changed", (state) => {
          if (!state) {
            return;
          }

          spotifyPlaybackRef.current = {
            previousPosition: state.position || 0,
            previousDuration: state.duration || 0,
          };

          const sdkTrack = state.track_window?.current_track;
          const mappedTrack = sdkTrack ? mapSpotifySdkTrack(sdkTrack) : null;

          setPlayer((current) => {
            if (current.engine !== "spotify") {
              return current;
            }

            return {
              ...current,
              currentTrackId: mappedTrack?.id || current.currentTrackId,
              isPlaying: !state.paused,
              currentTime: (state.position || 0) / 1000,
              duration:
                (state.duration || mappedTrack?.durationMs || 0) / 1000,
            };
          });
        });

        const connected = await sdkPlayer.connect();

        if (!connected && !cancelled) {
          setPlaybackError("Spotify browser player could not connect.");
        }
      } catch (error) {
        if (cancelled) {
          return;
        }

        setSpotifyPlayback({
          loading: false,
          ready: false,
          deviceId: "",
          error:
            error.message || "Unable to load Spotify browser playback.",
          premiumRequired: false,
        });
      }
    }

    setupSpotifyPlayback();

    return () => {
      cancelled = true;

      if (sdkPlayer) {
        sdkPlayer.disconnect();
      }

      if (spotifyPlayerRef.current === sdkPlayer) {
        spotifyPlayerRef.current = null;
      }
    };
  }, [cloudAuth.providerToken, isCloudMode]);

  useEffect(() => {
    if (!isCloudMode) {
      setCloudLibrary({
        loading: false,
        error: "",
        profile: null,
        playlists: [],
        likedTracks: [],
        recentTracks: [],
      });
      if (searchMode === "spotify") {
        setSearchMode("local");
      }
      return undefined;
    }

    let cancelled = false;

    async function loadCloudData() {
      setCloudLibrary((current) => ({
        ...current,
        loading: true,
        error: "",
      }));

      try {
        await ensureCloudLibrary(cloudAuth.user, currentAccount.selectedMood);
        const data = await loadCloudLibrary(cloudAuth.user.id);

        if (cancelled) {
          return;
        }

        setCloudLibrary({
          loading: false,
          error: "",
          profile: data.profile,
          playlists: data.playlists,
          likedTracks: data.likedTracks,
          recentTracks: data.recentTracks,
        });
      } catch (error) {
        if (cancelled) {
          return;
        }

        setCloudLibrary((current) => ({
          ...current,
          loading: false,
          error:
            error.message ||
            "Cloud tables are not ready yet. Run the Supabase schema first.",
        }));
      }
    }

    loadCloudData();

    return () => {
      cancelled = true;
    };
  }, [cloudAuth.user, currentAccount.selectedMood, isCloudMode, searchMode]);

  useEffect(() => {
    if (searchMode !== "spotify" || !isCloudMode || !cloudAuth.providerToken) {
      setSpotifySearch({
        loading: false,
        error: "",
        tracks: [],
      });
      return undefined;
    }

    const query = deferredSearch.trim();

    if (query.length < 2) {
      setSpotifySearch({
        loading: false,
        error: "",
        tracks: [],
      });
      return undefined;
    }

    let cancelled = false;

    async function runSpotifySearch() {
      setSpotifySearch((current) => ({
        ...current,
        loading: true,
        error: "",
      }));

      try {
        const tracks = await searchSpotifyTracks(query, cloudAuth.providerToken);

        if (cancelled) {
          return;
        }

        setSpotifySearch({
          loading: false,
          error: "",
          tracks,
        });
      } catch (error) {
        if (cancelled) {
          return;
        }

        setSpotifySearch({
          loading: false,
          error:
            error.message ||
            "Spotify search failed. Try reconnecting your cloud session.",
          tracks: [],
        });
      }
    }

    runSpotifySearch();

    return () => {
      cancelled = true;
    };
  }, [cloudAuth.providerToken, deferredSearch, isCloudMode, searchMode]);

  useEffect(() => {
    if (player.engine !== "spotify" || !audioRef.current) {
      return;
    }

    audioRef.current.pause();
  }, [player.engine, player.currentTrackId]);

  useEffect(() => {
    const audioElement = audioRef.current;

    if (!audioElement || !player.currentTrackId) {
      return;
    }

    const nextTrack =
      runtimeTrackMap[player.currentTrackId] || localTracksById[player.currentTrackId];
    const prefersSpotifySdk =
      isSpotifyTrack(nextTrack) &&
      Boolean(cloudAuth.providerToken) &&
      Boolean(spotifyPlayback.ready) &&
      Boolean(spotifyPlayback.deviceId);

    console.log("Audio setup:", {
      trackId: player.currentTrackId,
      trackTitle: nextTrack?.title,
      hasSrc: Boolean(nextTrack?.src),
      srcLength: nextTrack?.src?.length || 0,
      prefersSpotifySdk,
      isSpotifyTrack: isSpotifyTrack(nextTrack),
    });

    if (!nextTrack || !nextTrack.src || prefersSpotifySdk) {
      if (!nextTrack?.src) {
        console.warn("No src for track:", nextTrack?.title);
      }
      return;
    }

    audioElement.src = nextTrack.src;
    audioElement.load();
    console.log("Audio src set to:", nextTrack.src.substring(0, 50) + "...");
    
    setPlayer((current) => ({
      ...current,
      currentTime: 0,
      duration: 0,
    }));

    if (isPlayingRef.current) {
      audioElement.play().catch((err) => {
        console.error("Audio play error:", err);
        setPlayer((current) => ({
          ...current,
          isPlaying: false,
        }));
      });
    }
  }, [
    cloudAuth.providerToken,
    player.currentTrackId,
    runtimeTrackMap,
    spotifyPlayback.deviceId,
    spotifyPlayback.ready,
  ]);

  useEffect(() => {
    const audioElement = audioRef.current;

    if (!audioElement || !player.currentTrackId) {
      return;
    }

    const nextTrack =
      runtimeTrackMap[player.currentTrackId] || localTracksById[player.currentTrackId];
    const prefersSpotifySdk =
      isSpotifyTrack(nextTrack) &&
      Boolean(cloudAuth.providerToken) &&
      Boolean(spotifyPlayback.ready) &&
      Boolean(spotifyPlayback.deviceId);

    if (!nextTrack?.src || prefersSpotifySdk) {
      return;
    }

    if (player.isPlaying) {
      audioElement.play().catch(() => {
        setPlayer((current) => ({
          ...current,
          isPlaying: false,
        }));
      });
    } else {
      audioElement.pause();
    }
  }, [
    cloudAuth.providerToken,
    player.currentTrackId,
    player.isPlaying,
    runtimeTrackMap,
    spotifyPlayback.deviceId,
    spotifyPlayback.ready,
  ]);

  function updateOfflineAccount(updater) {
    setLocalSession((currentSession) => {
      const activeAccount = mergeAccountDefaults(
        currentSession.accounts[currentSession.currentAccountId]
      );
      const updatedAccount = mergeAccountDefaults(updater(activeAccount));

      return {
        ...currentSession,
        accounts: {
          ...currentSession.accounts,
          [currentSession.currentAccountId]: updatedAccount,
        },
      };
    });
  }

  function patchCloudState(updater) {
    setCloudLibrary((current) => updater(current));
  }

  async function updateCloudMood(moodId) {
    patchCloudState((current) => ({
      ...current,
      profile: {
        ...current.profile,
        selected_mood: moodId,
      },
    }));

    try {
      await updateCloudProfile(cloudAuth.user.id, {
        selected_mood: moodId,
      });
      setFeedback(`Recommendations tuned for ${moodId}.`);
    } catch (error) {
      setFeedback(error.message || "Unable to save mood preference.");
    }
  }

  async function rememberTrackPlayback(track) {
    if (!track) {
      return;
    }

    if (isCloudMode) {
      const nextPlayCounts = {
        ...(cloudLibrary.profile?.play_counts || {}),
        [track.id]: ((cloudLibrary.profile?.play_counts || {})[track.id] || 0) + 1,
      };
      const normalizedTrack = normalizeTrackPayload(track);

      patchCloudState((current) => ({
        ...current,
        profile: {
          ...current.profile,
          play_counts: nextPlayCounts,
        },
        recentTracks: [
          normalizedTrack,
          ...current.recentTracks.filter((item) => item.id !== track.id),
        ].slice(0, 12),
      }));

      try {
        await Promise.all([
          updateCloudProfile(cloudAuth.user.id, {
            play_counts: nextPlayCounts,
          }),
          upsertCloudRecentTrack(cloudAuth.user.id, normalizedTrack),
        ]);
      } catch (error) {
        setFeedback(error.message || "Unable to save recent playback.");
      }

      return;
    }

    updateOfflineAccount((account) => {
      const nextRecent = [track.id, ...account.recentlyPlayedIds.filter((id) => id !== track.id)].slice(0, 12);
      const nextPlayCounts = {
        ...account.playCounts,
        [track.id]: (account.playCounts[track.id] || 0) + 1,
      };

      return {
        ...account,
        recentlyPlayedIds: nextRecent,
        playCounts: nextPlayCounts,
      };
    });
  }

  async function playTrack(trackId, queueIds = allTrackIds, queueLabel = "Your library") {
    const track = getTrackById(trackId);

    if (!track) {
      console.warn("Track not found for playback:", trackId);
      return;
    }

    console.log("Playing track:", {
      id: trackId,
      title: track.title,
      sourceType: track.sourceType,
      hasSrc: Boolean(track.src),
      hasUri: Boolean(track.uri),
    });

    const nextQueueIds = uniqueIds(queueIds).filter((id) => getTrackById(id));

    if (shouldUseSpotifySdkForTrack(track)) {
      const sdkPlayer = spotifyPlayerRef.current;

      if (!sdkPlayer || !cloudAuth.providerToken || !spotifyPlayback.deviceId) {
        setFeedback("Spotify browser playback is not ready yet.");
        return;
      }

      try {
        if (audioRef.current) {
          audioRef.current.pause();
        }

        await sdkPlayer.activateElement?.();
        await transferSpotifyPlayback({
          token: cloudAuth.providerToken,
          deviceId: spotifyPlayback.deviceId,
          play: false,
        });
        await startSpotifyPlayback({
          token: cloudAuth.providerToken,
          deviceId: spotifyPlayback.deviceId,
          uris: [track.uri],
        });

        setPlayer((current) => ({
          ...current,
          currentTrackId: trackId,
          isPlaying: true,
          queueIds: nextQueueIds.length > 0 ? nextQueueIds : allTrackIds,
          queueLabel,
          currentTime: 0,
          duration: (track.durationMs || 0) / 1000,
          engine: "spotify",
        }));
        await rememberTrackPlayback(track);
        return;
      } catch (error) {
        if (track.src) {
          setFeedback(
            "Spotify full playback was unavailable, so the app fell back to the available preview."
          );
        } else {
          setFeedback(
            "Preview not available for this track. Try searching for a different version."
          );
          return;
        }
      }
    }

    if (!track.src) {
      setFeedback("Preview not available for this track. Try searching for a different version.");
      await rememberTrackPlayback(track);
      return;
    }

    if (spotifyPlayerRef.current) {
      spotifyPlayerRef.current.pause().catch(() => {});
    }

    setPlayer((current) => ({
      ...current,
      currentTrackId: trackId,
      isPlaying: true,
      queueIds: nextQueueIds.length > 0 ? nextQueueIds : allTrackIds,
      queueLabel,
      engine: "audio",
    }));
    await rememberTrackPlayback(track);
  }

  function handleTrackPlayToggle(
    trackId,
    queueIds = allTrackIds,
    queueLabel = "Your library"
  ) {
    const track = getTrackById(trackId);

    if (!track) {
      console.warn("Track not found:", trackId);
      return;
    }

    console.log("Play toggle clicked:", {
      trackId,
      title: track.title,
      currentTrackId: player.currentTrackId,
      isCurrentTrack: player.currentTrackId === trackId,
      hasSrc: Boolean(track.src),
    });

    if (player.currentTrackId === trackId && track.src) {
      setPlayer((current) => ({
        ...current,
        isPlaying: !current.isPlaying,
        queueIds: uniqueIds(queueIds),
        queueLabel,
      }));

      if (!player.isPlaying) {
        void rememberTrackPlayback(track);
      }
      return;
    }

    if (player.currentTrackId === trackId && player.engine === "spotify") {
      const sdkPlayer = spotifyPlayerRef.current;

      if (!sdkPlayer) {
        return;
      }

      const togglePromise = player.isPlaying ? sdkPlayer.pause() : sdkPlayer.resume();
      togglePromise
        .then(() => {
          setPlayer((current) => ({
            ...current,
            isPlaying: !player.isPlaying,
            queueIds: uniqueIds(queueIds),
            queueLabel,
          }));

          if (!player.isPlaying) {
            void rememberTrackPlayback(track);
          }
        })
        .catch((error) => {
          setFeedback(error.message || "Unable to control Spotify playback.");
        });
      return;
    }

    console.log("Calling playTrack for:", track.title);
    void playTrack(trackId, queueIds, queueLabel);
  }

  function jumpToQueuedTrack(direction) {
    const queueIds = player.queueIds.length > 0 ? player.queueIds : allTrackIds;
    const currentIndex = Math.max(queueIds.indexOf(player.currentTrackId), 0);
    const nextIndex =
      (currentIndex + direction + queueIds.length) % queueIds.length;
    const nextTrackId = queueIds[nextIndex];

    if (nextTrackId) {
      void playTrack(nextTrackId, queueIds, player.queueLabel);
    }
  }

  function handlePlayerToggle() {
    if (!player.currentTrackId && heroTrack) {
      playTrack(heroTrack.id, recommendationQueueIds, `${currentMoodLabel} picks`);
      return;
    }

    const currentTrack = getTrackById(player.currentTrackId);

    if (player.engine === "spotify" && currentTrack) {
      const sdkPlayer = spotifyPlayerRef.current;

      if (!sdkPlayer) {
        return;
      }

      const togglePromise = player.isPlaying ? sdkPlayer.pause() : sdkPlayer.resume();
      togglePromise
        .then(() => {
          setPlayer((current) => ({
            ...current,
            isPlaying: !current.isPlaying,
          }));
          if (!player.isPlaying) {
            void rememberTrackPlayback(currentTrack);
          }
        })
        .catch((error) => {
          setFeedback(error.message || "Unable to control Spotify playback.");
        });
      return;
    }

    if (!currentTrack?.src) {
      if (currentTrack) {
        void playTrack(currentTrack.id, player.queueIds, player.queueLabel);
      }
      return;
    }

    setPlayer((current) => ({
      ...current,
      isPlaying: !current.isPlaying,
    }));

    if (!player.isPlaying && currentTrack) {
      void rememberTrackPlayback(currentTrack);
    }
  }

  async function handleToggleLike(trackId) {
    const track = getTrackById(trackId);

    if (!track) {
      return;
    }

    const alreadyLiked = currentAccount.likedSongIds.includes(trackId);

    if (isCloudMode) {
      patchCloudState((current) => ({
        ...current,
        likedTracks: alreadyLiked
          ? current.likedTracks.filter((item) => item.id !== trackId)
          : [normalizeTrackPayload(track), ...current.likedTracks.filter((item) => item.id !== trackId)],
      }));

      try {
        if (alreadyLiked) {
          await removeCloudLikedTrack(cloudAuth.user.id, trackId);
          setFeedback("Removed from liked songs.");
        } else {
          await addCloudLikedTrack(cloudAuth.user.id, normalizeTrackPayload(track));
          setFeedback("Added to liked songs.");
        }
      } catch (error) {
        setFeedback(error.message || "Unable to update liked songs.");
      }
      return;
    }

    updateOfflineAccount((account) => ({
      ...account,
      likedSongIds: alreadyLiked
        ? account.likedSongIds.filter((id) => id !== trackId)
        : [trackId, ...account.likedSongIds],
    }));

    setFeedback(
      alreadyLiked ? "Removed from liked songs." : "Added to liked songs."
    );
  }

  async function handleAddTrackToPlaylist(trackId) {
    const track = getTrackById(trackId);

    if (!track) {
      return;
    }

    const alreadySaved = activePlaylist.songIds.includes(trackId);

    if (alreadySaved) {
      setFeedback(`Already saved in ${activePlaylist.name}.`);
      return;
    }

    if (isCloudMode) {
      const normalizedTrack = normalizeTrackPayload(track);
      const nextPosition = activePlaylist.songIds.length;

      patchCloudState((current) => ({
        ...current,
        playlists: current.playlists.map((playlist) =>
          playlist.id === currentAccount.activePlaylistId
            ? {
                ...playlist,
                items: [...playlist.items, normalizedTrack],
              }
            : playlist
        ),
      }));

      try {
        await addCloudPlaylistTrack(
          cloudAuth.user.id,
          currentAccount.activePlaylistId,
          normalizedTrack,
          nextPosition
        );
        setFeedback(`Added to ${activePlaylist.name}.`);
      } catch (error) {
        setFeedback(error.message || "Unable to save the track to the playlist.");
      }
      return;
    }

    updateOfflineAccount((account) => ({
      ...account,
      playlists: account.playlists.map((playlist) =>
        playlist.id === account.activePlaylistId
          ? {
              ...playlist,
              songIds: [...playlist.songIds, trackId],
            }
          : playlist
      ),
    }));

    setFeedback(`Added to ${activePlaylist.name}.`);
  }

  async function handleRemoveTrackFromPlaylist(trackId) {
    if (isCloudMode) {
      patchCloudState((current) => ({
        ...current,
        playlists: current.playlists.map((playlist) =>
          playlist.id === currentAccount.activePlaylistId
            ? {
                ...playlist,
                items: playlist.items.filter((track) => track.id !== trackId),
              }
            : playlist
        ),
      }));

      try {
        await removeCloudPlaylistTrack(
          cloudAuth.user.id,
          currentAccount.activePlaylistId,
          trackId
        );
        setFeedback(`Removed from ${activePlaylist.name}.`);
      } catch (error) {
        setFeedback(error.message || "Unable to remove track from the playlist.");
      }
      return;
    }

    updateOfflineAccount((account) => ({
      ...account,
      playlists: account.playlists.map((playlist) =>
        playlist.id === account.activePlaylistId
          ? {
              ...playlist,
              songIds: playlist.songIds.filter((songId) => songId !== trackId),
            }
          : playlist
      ),
    }));

    setFeedback(`Removed from ${activePlaylist.name}.`);
  }

  async function handleCreatePlaylist(event) {
    event.preventDefault();

    const trimmedName = playlistName.trim();

    if (!trimmedName) {
      setFeedback("Give your playlist a name first.");
      return;
    }

    if (isCloudMode) {
      try {
        const playlist = await createCloudPlaylist(cloudAuth.user.id, trimmedName);

        patchCloudState((current) => ({
          ...current,
          playlists: [...current.playlists, { ...playlist, items: [] }],
          profile: {
            ...current.profile,
            active_playlist_id: playlist.id,
          },
        }));
        await updateCloudProfile(cloudAuth.user.id, {
          active_playlist_id: playlist.id,
        });
        setPlaylistName("");
        setFeedback(`Created ${trimmedName}.`);
      } catch (error) {
        setFeedback(error.message || "Unable to create the cloud playlist.");
      }
      return;
    }

    const newPlaylist = buildStarterPlaylist(trimmedName);

    updateOfflineAccount((account) => ({
      ...account,
      playlists: [...account.playlists, newPlaylist],
      activePlaylistId: newPlaylist.id,
    }));

    setPlaylistName("");
    setFeedback(`Created ${trimmedName}.`);
  }

  async function handleRemovePlaylist(playlistId) {
    if (currentAccount.playlists.length === 1) {
      setFeedback("Keep at least one playlist in the account.");
      return;
    }

    const playlistToRemove = currentAccount.playlists.find(
      (playlist) => playlist.id === playlistId
    );
    const fallbackPlaylist = currentAccount.playlists.find(
      (playlist) => playlist.id !== playlistId
    );

    if (isCloudMode) {
      patchCloudState((current) => ({
        ...current,
        playlists: current.playlists.filter((playlist) => playlist.id !== playlistId),
        profile: {
          ...current.profile,
          active_playlist_id: fallbackPlaylist ? fallbackPlaylist.id : null,
        },
      }));

      try {
        await removeCloudPlaylist(cloudAuth.user.id, playlistId);
        if (fallbackPlaylist) {
          await updateCloudProfile(cloudAuth.user.id, {
            active_playlist_id: fallbackPlaylist.id,
          });
        }
        setFeedback(`Removed ${playlistToRemove?.name || "playlist"}.`);
      } catch (error) {
        setFeedback(error.message || "Unable to remove the cloud playlist.");
      }
      return;
    }

    updateOfflineAccount((account) => ({
      ...account,
      playlists: account.playlists.filter((playlist) => playlist.id !== playlistId),
      activePlaylistId: fallbackPlaylist ? fallbackPlaylist.id : account.activePlaylistId,
    }));

    setFeedback(`Removed ${playlistToRemove?.name || "playlist"}.`);
  }

  async function handleSelectPlaylist(playlistId) {
    if (isCloudMode) {
      patchCloudState((current) => ({
        ...current,
        profile: {
          ...current.profile,
          active_playlist_id: playlistId,
        },
      }));

      try {
        await updateCloudProfile(cloudAuth.user.id, {
          active_playlist_id: playlistId,
        });
      } catch (error) {
        setFeedback(error.message || "Unable to switch playlists.");
      }
      return;
    }

    updateOfflineAccount((account) => ({
      ...account,
      activePlaylistId: playlistId,
    }));
  }

  function handleOfflineAccountSubmit(event) {
    event.preventDefault();

    const normalizedEmail = normalizeEmail(accountForm.email);
    const trimmedName = accountForm.name.trim();

    if (!normalizedEmail) {
      setFeedback("Enter an email to create or load an offline profile.");
      return;
    }

    setLocalSession((currentSession) => {
      const existingAccount = currentSession.accounts[normalizedEmail];

      if (existingAccount) {
        const mergedAccount = mergeAccountDefaults({
          ...existingAccount,
          name: trimmedName || existingAccount.name,
          handle: buildHandle(trimmedName || existingAccount.name, normalizedEmail),
        });

        return {
          accounts: {
            ...currentSession.accounts,
            [normalizedEmail]: mergedAccount,
          },
          currentAccountId: normalizedEmail,
        };
      }

      const nextAccount = buildAccount({
        name: trimmedName || normalizedEmail.split("@")[0],
        email: normalizedEmail,
        selectedMood: currentAccount.selectedMood,
      });

      return {
        accounts: {
          ...currentSession.accounts,
          [normalizedEmail]: nextAccount,
        },
        currentAccountId: normalizedEmail,
      };
    });

    setAccountForm({ name: "", email: "" });
    setFeedback(`Loaded offline profile for ${normalizedEmail}.`);
  }

  function handleSwitchToGuest() {
    setLocalSession((currentSession) => ({
      ...currentSession,
      currentAccountId: GUEST_ACCOUNT_ID,
    }));
    setFeedback("Switched back to guest mode.");
  }

  function handleMoodChange(moodId) {
    if (isCloudMode) {
      updateCloudMood(moodId);
      return;
    }

    updateOfflineAccount((account) => ({
      ...account,
      selectedMood: moodId,
    }));
    setFeedback(`Recommendations tuned for ${moodId}.`);
  }

  async function handleSpotifyLogin() {
    if (!supabase) {
      return;
    }

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "spotify",
        options: {
          redirectTo: window.location.origin,
          scopes: SPOTIFY_OAUTH_SCOPES,
        },
      });

      if (error) {
        throw error;
      }
    } catch (error) {
      setFeedback(error.message || "Unable to start Spotify sign-in.");
    }
  }

  async function handleSpotifyLogout() {
    if (!supabase) {
      return;
    }

    try {
      await supabase.auth.signOut();
      clearSpotifyProviderTokens();
      setSearchMode("local");
      setFeedback("Signed out from cloud mode.");
    } catch (error) {
      setFeedback(error.message || "Unable to sign out of cloud mode.");
    }
  }

  function handleAudioTimeUpdate() {
    const audioElement = audioRef.current;

    if (!audioElement) {
      return;
    }

    setPlayer((current) => ({
      ...current,
      currentTime: audioElement.currentTime || 0,
      duration: Number.isFinite(audioElement.duration)
        ? audioElement.duration
        : current.duration,
    }));
  }

  function handleAudioMetadataLoaded() {
    const audioElement = audioRef.current;

    if (!audioElement) {
      return;
    }

    setPlayer((current) => ({
      ...current,
      duration: Number.isFinite(audioElement.duration) ? audioElement.duration : 0,
    }));
  }

  function handleSeekChange(event) {
    const audioElement = audioRef.current;
    const nextValue = Number(event.target.value);

    if (player.engine === "spotify" && spotifyPlayerRef.current) {
      spotifyPlayerRef.current.seek(nextValue * 1000).catch((error) => {
        setFeedback(error.message || "Unable to seek Spotify playback.");
      });
      setPlayer((current) => ({
        ...current,
        currentTime: nextValue,
      }));
      return;
    }

    if (!audioElement) {
      return;
    }

    audioElement.currentTime = nextValue;
    setPlayer((current) => ({
      ...current,
      currentTime: nextValue,
    }));
  }

  function handleVolumeChange(event) {
    const nextValue = Number(event.target.value);
    setPlayer((current) => ({
      ...current,
      volume: nextValue,
    }));
  }

  return (
    <div className="app-shell">
      <audio
        ref={audioRef}
        crossOrigin="anonymous"
        onTimeUpdate={handleAudioTimeUpdate}
        onLoadedMetadata={handleAudioMetadataLoaded}
        onEnded={() => jumpToQueuedTrack(1)}
        onError={(e) => {
          console.error("Audio playback error:", e);
          setFeedback("Error playing audio.");
        }}
      />

      <header className="topbar">
        <a className="brand" href="#top">
          <span className="brand__badge">
          <img 
            src="/melody_sphere_logo.svg" 
            alt="Melody Sphere Logo" 
            className="logo-img" 
          />
    </span>
          <span>
            <strong>Melody Sphere</strong>
            <small>Where offline soul meets cloud horizons...</small>
          </span>
        </a>
        <nav className="topbar__nav">
          <a href="#for-you">For You</a>
          <a href="#library">Library</a>
          <a href="#playlists">Playlists</a>
          <a href="#categories">Categories</a>
        </nav>
        <div className="topbar__profile">
          <UserRound size={16} />
          <span>{currentAccount.name}</span>
        </div>
      </header>

      <main className="app-main" id="top">
        <section className="hero-grid">
          <article className="hero-card">
            <div className="hero-card__content">
              <p className="eyebrow">Modern music workspace</p>
              <h1>Your music, organized by mood.</h1>
              <p className="hero-copy">
                No complicated playlists. Just pure feeling. Melody Sphere captures your emotional wavelength and matches it with the perfect soundtrack—instantly synced and ready to stream.
              </p>

              <div className="hero-card__actions">
                <a className="primary-button" href="#library">
                  Browse all songs
                  <ChevronRight size={16} />
                </a>
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() =>
                    playTrack(
                      heroTrack.id,
                      recommendationQueueIds,
                      `${currentMoodLabel} picks`
                    )
                  }
                >
                  <Radio size={16} />
                  Play my mood mix
                </button>
              </div>

              <div className="hero-stats">
                <div>
                  <strong>{musicCatalog.length}</strong>
                  <span>Bundled local tracks</span>
                </div>
                <div>
                  <strong>{currentAccount.playlists.length}</strong>
                  <span>Playlists saved</span>
                </div>
                <div>
                  <strong>{currentAccount.likedSongIds.length}</strong>
                  <span>Liked songs</span>
                </div>
                <div>
                  <strong>{totalPlays}</strong>
                  <span>Total plays</span>
                </div>
              </div>
            </div>

            <div className="hero-spotlight">
              <img src={heroTrack.cover} alt="" />
              <div className="hero-spotlight__overlay" />
              <div className="hero-spotlight__copy">
                <span>Spotlight for {currentMoodLabel}</span>
                <h2>{heroTrack.title}</h2>
                <p>{heroTrack.artist}</p>
                <button
                  type="button"
                  className="hero-spotlight__button"
                  onClick={() =>
                    handleTrackPlayToggle(
                      heroTrack.id,
                      recommendationQueueIds,
                      `${currentMoodLabel} picks`
                    )
                  }
                >
                  {player.currentTrackId === heroTrack.id && player.isPlaying ? (
                    <Pause size={16} />
                  ) : (
                    <Play size={16} />
                  )}
                  <span>Play spotlight</span>
                </button>
              </div>
            </div>
          </article>

          <aside className="account-card" id="for-you">
            <SectionHeader
              eyebrow="Auth + storage"
              title="Cloud accounts are ready"
              
            />

            <div className="cloud-panel">
              <div className="cloud-panel__header">
                <div>
                  <strong>Cloud mode</strong>
                  
                </div>
                <span
                  className={`status-pill ${
                    isCloudMode
                      ? "status-pill--success"
                      : isSupabaseConfigured
                        ? "status-pill--ready"
                        : "status-pill--muted"
                  }`}
                >
                  <Cloud size={14} />
                  <span>
                    {isCloudMode
                      ? "Connected"
                      : isSupabaseConfigured
                        ? "Ready"
                        : "Setup needed"}
                  </span>
                </span>
              </div>

              {isSupabaseConfigured ? (
                <div className="cloud-panel__body">
                  {cloudAuth.loading ? (
                    <div className="cloud-note">
                      <LoaderCircle size={16} className="spin" />
                      <span>Checking cloud session...</span>
                    </div>
                  ) : null}

                  {isCloudMode && spotifyPlayback.loading ? (
                    <div className="cloud-note">
                      <LoaderCircle size={16} className="spin" />
                      <span>Preparing Spotify browser playback device...</span>
                    </div>
                  ) : null}

                  {cloudAuth.error ? (
                    <div className="cloud-note cloud-note--warning">
                      <span>{cloudAuth.error}</span>
                    </div>
                  ) : null}

                  {cloudLibrary.error ? (
                    <div className="cloud-note cloud-note--warning">
                      <span>
                        {cloudLibrary.error} Run the SQL in `supabase/schema.sql`.
                      </span>
                    </div>
                  ) : null}

                  {isCloudMode && spotifyPlayback.ready ? (
                    <div className="cloud-note">
                      <Cloud size={16} />
                      <span>
                        All set 🙌
                      </span>
                    </div>
                  ) : null}

                  {isCloudMode && spotifyPlayback.error ? (
                    <div className="cloud-note cloud-note--warning">
                      <span>
                        {spotifyPlayback.error}
                        {spotifyPlayback.premiumRequired
                          ? " Spotify Premium is required for full browser playback."
                          : ""}
                      </span>
                    </div>
                  ) : null}

                  <div className="cloud-actions">
                    {!isCloudMode ? (
                      <button
                        type="button"
                        className="primary-button primary-button--full"
                        onClick={handleSpotifyLogin}
                      >
                        <LogIn size={16} />
                        Continue with Spotify
                      </button>
                    ) : (
                      <>
                        <div className="cloud-user">
                          <div className="cloud-user__avatar">
                            <Cloud size={18} />
                          </div>
                          <div>
                            <strong>{cloudAccount.name}</strong>
                            <span>{cloudAccount.email}</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="ghost-button"
                          onClick={handleSpotifyLogout}
                        >
                          <LogOut size={15} />
                          Sign out
                        </button>
                      </>
                    )}
                  </div>

                </div>
              ) : (
                <div className="cloud-panel__body">
                  
                </div>
              )}
            </div>

            <form className="account-form" onSubmit={handleOfflineAccountSubmit}>
              <div className="field">
                <label htmlFor="account-name">Offline profile name</label>
                <input
                  id="account-name"
                  type="text"
                  placeholder="Ananya, Joy, Guest..."
                  value={accountForm.name}
                  onChange={(event) =>
                    setAccountForm((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                />
              </div>
              <div className="field">
                <label htmlFor="account-email">Offline profile email</label>
                <input
                  id="account-email"
                  type="email"
                  placeholder="listener@example.com"
                  value={accountForm.email}
                  onChange={(event) =>
                    setAccountForm((current) => ({
                      ...current,
                      email: event.target.value,
                    }))
                  }
                />
              </div>
              <div className="account-form__actions">
                <button type="submit" className="secondary-button">
                  <UserRound size={16} />
                  Save offline profile
                </button>
                {offlineAccount.id !== GUEST_ACCOUNT_ID ? (
                  <button
                    type="button"
                    className="ghost-button"
                    onClick={handleSwitchToGuest}
                  >
                    <LogOut size={15} />
                    Guest mode
                  </button>
                ) : null}
              </div>
            </form>

            <div className="account-summary">
              <div className="account-summary__identity">
                <div className="account-summary__avatar">
                  <UserRound size={18} />
                </div>
                <div>
                  <strong>{currentAccount.name}</strong>
                  <span>{currentAccount.handle}</span>
                </div>
              </div>
              <div className="account-summary__meta">
                <span>{currentAccount.email}</span>
                <span>{currentMoodLabel} mode active</span>
              </div>
            </div>

            <div className="mood-picker">
              <div className="mood-picker__header">
                <strong>How are you feeling?</strong>
              </div>
              <div className="mood-picker__chips">
                {moodOptions.map((mood) => (
                  <ChipButton
                    key={mood.id}
                    active={currentAccount.selectedMood === mood.id}
                    icon={Sparkles}
                    label={mood.label}
                    onClick={() => handleMoodChange(mood.id)}
                  />
                ))}
              </div>
            </div>

            {feedback ? <p className="feedback-banner">{feedback}</p> : null}
          </aside>
        </section>

        <section className="dashboard-grid">
          <article className="panel panel--wide">
            <SectionHeader
              eyebrow="Recommended"
              title={`Made for ${currentAccount.name}`}
              
            />
            <div className="card-grid">
              {recommendations.slice(0, 4).map((track) => (
                <TrackCard
                  key={track.id}
                  track={track}
                  isLiked={currentAccount.likedSongIds.includes(track.id)}
                  isActive={player.currentTrackId === track.id}
                  isPlaying={player.isPlaying}
                  isInPlaylist={activePlaylist.songIds.includes(track.id)}
                  onPlayToggle={() =>
                    handleTrackPlayToggle(
                      track.id,
                      recommendationQueueIds,
                      `${currentMoodLabel} picks`
                    )
                  }
                  onToggleLike={() => handleToggleLike(track.id)}
                  onAddToPlaylist={() => handleAddTrackToPlaylist(track.id)}
                />
              ))}
            </div>
          </article>

          <article className="panel" id="playlists">
            <SectionHeader
              eyebrow="Playlists"
              title="Build your own mixes"
              
            />
            <form className="playlist-form" onSubmit={handleCreatePlaylist}>
              <input
                type="text"
                placeholder="Road trip, Rainy night, Study mode..."
                value={playlistName}
                onChange={(event) => setPlaylistName(event.target.value)}
              />
              <button type="submit" className="primary-button">
                <Plus size={16} />
                New playlist
              </button>
            </form>

            <div className="playlist-list">
              {currentAccount.playlists.map((playlist) => (
                <div
                  key={playlist.id}
                  className={`playlist-tile ${
                    playlist.id === currentAccount.activePlaylistId
                      ? "playlist-tile--active"
                      : ""
                  }`}
                >
                  <button
                    type="button"
                    className="playlist-tile__main"
                    onClick={() => handleSelectPlaylist(playlist.id)}
                  >
                    <span className="playlist-tile__icon">
                      <ListMusic size={16} />
                    </span>
                    <span className="playlist-tile__copy">
                      <strong>{playlist.name}</strong>
                      <small>{playlist.songIds.length} songs</small>
                    </span>
                  </button>
                  {currentAccount.playlists.length > 1 ? (
                    <button
                      type="button"
                      className="playlist-tile__remove"
                      onClick={() => handleRemovePlaylist(playlist.id)}
                      aria-label={`Remove ${playlist.name}`}
                    >
                      <X size={15} />
                    </button>
                  ) : null}
                </div>
              ))}
            </div>

            <div className="playlist-detail">
              <div className="playlist-detail__header">
                <div>
                  <strong>{activePlaylist.name}</strong>
                  <span>{activePlaylist.songIds.length} saved songs</span>
                </div>
                <button
                  type="button"
                  className="secondary-button secondary-button--small"
                  onClick={() =>
                    activePlaylistTracks[0] &&
                    playTrack(
                      activePlaylistTracks[0].id,
                      activePlaylistTracks.map((track) => track.id),
                      activePlaylist.name
                    )
                  }
                  disabled={activePlaylistTracks.length === 0}
                >
                  <Play size={14} />
                  Play playlist
                </button>
              </div>

              <div className="playlist-detail__rows">
                {activePlaylistTracks.length === 0 ? (
                  <div className="empty-state">
                    <Library size={18} />
                    <p>Add songs from the library or shelves to fill this playlist.</p>
                  </div>
                ) : (
                  activePlaylistTracks.map((track) => (
                    <TrackRow
                      key={track.id}
                      track={track}
                      isActive={player.currentTrackId === track.id}
                      isPlaying={player.isPlaying}
                      isLiked={currentAccount.likedSongIds.includes(track.id)}
                      onPlayToggle={() =>
                        handleTrackPlayToggle(
                          track.id,
                          activePlaylistTracks.map((item) => item.id),
                          activePlaylist.name
                        )
                      }
                      onToggleLike={() => handleToggleLike(track.id)}
                      onRemove={() => handleRemoveTrackFromPlaylist(track.id)}
                      removeLabel={`Remove ${track.title} from ${activePlaylist.name}`}
                    />
                  ))
                )}
              </div>
            </div>
          </article>

          <article className="panel">
            <SectionHeader
              eyebrow="Saved context"
              title="Likes and recent plays"
              
            />

            <div className="stack-block">
              <div className="stack-block__header">
                <strong>Liked songs</strong>
                <span>{likedSongs.length}</span>
              </div>
              <div className="stack-block__rows">
                {likedSongs.length === 0 ? (
                  <div className="empty-state empty-state--compact">
                    <Heart size={16} />
                    <p>You like it  ?</p>
                  </div>
                ) : (
                  likedSongs.slice(0, 4).map((track) => (
                    <TrackRow
                      key={track.id}
                      track={track}
                      isActive={player.currentTrackId === track.id}
                      isPlaying={player.isPlaying}
                      isLiked
                      onPlayToggle={() =>
                        handleTrackPlayToggle(
                          track.id,
                          likedSongs.map((item) => item.id),
                          "Liked Songs"
                        )
                      }
                      onToggleLike={() => handleToggleLike(track.id)}
                    />
                  ))
                )}
              </div>
            </div>

            <div className="stack-block">
              <div className="stack-block__header">
                <strong>Recently played</strong>
                <span>{recentSongs.length}</span>
              </div>
              <div className="stack-block__rows">
                {recentSongs.length === 0 ? (
                  <div className="empty-state empty-state--compact">
                    <Clock3 size={16} />
                    <p>Start listening and your history will appear here.</p>
                  </div>
                ) : (
                  recentSongs.slice(0, 4).map((track) => (
                    <TrackRow
                      key={track.id}
                      track={track}
                      isActive={player.currentTrackId === track.id}
                      isPlaying={player.isPlaying}
                      isLiked={currentAccount.likedSongIds.includes(track.id)}
                      onPlayToggle={() =>
                        handleTrackPlayToggle(
                          track.id,
                          recentSongs.map((item) => item.id),
                          "Recently Played"
                        )
                      }
                      onToggleLike={() => handleToggleLike(track.id)}
                    />
                  ))
                )}
              </div>
            </div>
          </article>
        </section>

        <section className="panel panel--library" id="library">
          <SectionHeader
            eyebrow="Search + play"
            title="Find songs and play them instantly"
            description={
              searchMode === "spotify"
                ? "Search is currently running against Spotify's catalog."
                : "Search the bundled local catalog instantly."
            }
            action={
              <div className="results-pill">
                <Disc3 size={14} />
                <span>{libraryTracks.length} results</span>
              </div>
            }
          />

          <div className="library-toolbar">
            <label className="search-field">
              <Search size={17} />
              <input
                type="search"
                value={searchQuery}
                placeholder={
                  searchMode === "spotify"
                    ? "Search Spotify tracks"
                    : "Search by title, artist, album, category, or mood"
                }
                onChange={(event) =>
                  startTransition(() => setSearchQuery(event.target.value))
                }
              />
            </label>

            <div className="library-toolbar__groups">
              <div className="toolbar-group">
                <span>Source</span>
                <div className="toolbar-group__chips">
                  <ChipButton
                    active={searchMode === "local"}
                    icon={Library}
                    label="Local Catalog"
                    onClick={() => setSearchMode("local")}
                  />
                  {isCloudMode ? (
                    <ChipButton
                      active={searchMode === "spotify"}
                      icon={Cloud}
                      label="Spotify Catalog"
                      onClick={() => setSearchMode("spotify")}
                    />
                  ) : null}
                </div>
              </div>

              {searchMode === "local" ? (
                <>
                  <div className="toolbar-group">
                    <span>Category</span>
                    <div className="toolbar-group__chips">
                      {categoryOptions.map((category) => (
                        <ChipButton
                          key={category}
                          active={selectedCategory === category}
                          label={category}
                          onClick={() => setSelectedCategory(category)}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="toolbar-group">
                    <span>Language</span>
                    <div className="toolbar-group__chips">
                      {languageOptions.map((language) => (
                        <ChipButton
                          key={language}
                          active={selectedLanguage === language}
                          label={language}
                          onClick={() => setSelectedLanguage(language)}
                        />
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <div className="toolbar-group">
                  <span>Spotify search note</span>
                  <div className="cloud-note">
                    <span>
                      Type at least 2 characters.
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {searchMode === "spotify" && spotifySearch.loading ? (
            <div className="empty-state empty-state--library">
              <LoaderCircle size={18} className="spin" />
              <p>Searching Spotify catalog...</p>
            </div>
          ) : null}

          {searchMode === "spotify" && spotifySearch.error ? (
            <div className="empty-state empty-state--library">
              <Cloud size={18} />
              <p>{spotifySearch.error}</p>
            </div>
          ) : null}

          <div className="card-grid card-grid--library">
            {libraryTracks.length === 0 && !spotifySearch.loading ? (
              <div className="empty-state empty-state--library">
                <Search size={18} />
                <p>
                  {searchMode === "spotify"
                    ? "No Spotify tracks matched that search. Try another title or artist."
                    : "Nothing matched that filter. Try a different mood, language, or keyword."}
                </p>
              </div>
            ) : (
              libraryTracks.map((track) => (
                <TrackCard
                  key={track.id}
                  track={track}
                  isLiked={currentAccount.likedSongIds.includes(track.id)}
                  isActive={player.currentTrackId === track.id}
                  isPlaying={player.isPlaying}
                  isInPlaylist={activePlaylist.songIds.includes(track.id)}
                  onPlayToggle={() =>
                    handleTrackPlayToggle(
                      track.id,
                      libraryQueueIds,
                      searchMode === "spotify" ? "Spotify Search" : "Library Search"
                    )
                  }
                  onToggleLike={() => handleToggleLike(track.id)}
                  onAddToPlaylist={() => handleAddTrackToPlaylist(track.id)}
                />
              ))
            )}
          </div>
          
          {allLibraryTracks.length > ITEMS_PER_PAGE && (
            <div style={{ display: "flex", gap: "8px", justifyContent: "center", marginTop: "24px", marginBottom: "24px" }}>
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                style={{
                  padding: "8px 12px",
                  borderRadius: "4px",
                  border: "1px solid var(--color-border)",
                  background: currentPage === 1 ? "var(--color-background-secondary)" : "var(--color-background-tertiary)",
                  color: "var(--color-foreground)",
                  cursor: currentPage === 1 ? "not-allowed" : "pointer",
                  opacity: currentPage === 1 ? 0.5 : 1,
                }}
              >
                ← Prev
              </button>
              
              <div style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                color: "var(--color-foreground-secondary)",
                fontSize: "14px",
              }}>
                Page {currentPage} of {totalPages} ({allLibraryTracks.length} total)
              </div>
              
              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                style={{
                  padding: "8px 12px",
                  borderRadius: "4px",
                  border: "1px solid var(--color-border)",
                  background: currentPage === totalPages ? "var(--color-background-secondary)" : "var(--color-background-tertiary)",
                  color: "var(--color-foreground)",
                  cursor: currentPage === totalPages ? "not-allowed" : "pointer",
                  opacity: currentPage === totalPages ? 0.5 : 1,
                }}
              >
                Next →
              </button>
            </div>
          )}
        </section>

        <section className="category-section" id="categories">
          <SectionHeader
            eyebrow="Spotify-style shelves"
            title="Multiple categories, ready to browse"
            description="The local catalog still powers these rows so the homepage stays rich even before cloud services are configured."
          />

          <div className="category-stack">
            {shelfRows.map((shelf) => (
              <ShelfRow
                key={shelf.id}
                title={shelf.title}
                description={shelf.description}
                tracks={shelf.tracks}
                currentTrackId={player.currentTrackId}
                isPlaying={player.isPlaying}
                likedSongIds={currentAccount.likedSongIds}
                activePlaylistTrackIds={activePlaylist.songIds}
                onPlayToggle={handleTrackPlayToggle}
                onToggleLike={handleToggleLike}
                onAddToPlaylist={handleAddTrackToPlaylist}
              />
            ))}
          </div>
        </section>

        <footer className="footer">
          <div>
            <strong>Melody Sphere</strong>
            <p>
              Melody Sphere — Synced to the Cloud. ✨

              Your music journey just got a massive upgrade. Melody Sphere now brings you the ultimate hybrid listening experience—seamlessly blending your local vibe with the endless horizons of Spotify.
            </p>
          </div>
          <div className="footer__note">
            <Sparkles size={16} />
            <span>
              Synced to the Horizon. ⚡
            </span>
          </div>
        </footer>
      </main>

      <div className="player-dock">
        <div className="player-dock__now-playing">
          <img src={playerTrack.cover} alt="" />
          <div>
            <strong>{playerTrack.title}</strong>
            <span>
              {playerTrack.artist} · {player.queueLabel}
            </span>
          </div>
        </div>

        <div className="player-dock__center">
          <div className="player-dock__controls">
            <button type="button" onClick={() => jumpToQueuedTrack(-1)} aria-label="Previous track">
              <SkipBack size={16} />
            </button>
            <button
              type="button"
              className="player-dock__toggle"
              onClick={handlePlayerToggle}
              aria-label={player.isPlaying ? "Pause track" : "Play track"}
            >
              {player.isPlaying ? <Pause size={17} /> : <Play size={17} />}
            </button>
            <button type="button" onClick={() => jumpToQueuedTrack(1)} aria-label="Next track">
              <SkipForward size={16} />
            </button>
          </div>
          <div className="player-dock__timeline">
            <span>{formatTime(player.currentTime)}</span>
            <input
              type="range"
              min="0"
              max={player.duration || 0}
              step="1"
              value={Math.min(player.currentTime, player.duration || 0)}
              onChange={handleSeekChange}
            />
            <span>{formatTime(player.duration)}</span>
          </div>
        </div>

        <div className="player-dock__meta">
          <div className="player-dock__queue">
            <HeadphonesMeta label="Mood" value={currentMoodLabel} />
            <HeadphonesMeta label="Queue" value={player.queueIds.length.toString()} />
          </div>
          <label className="player-dock__volume">
            <Volume2 size={16} />
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={player.volume}
              onChange={handleVolumeChange}
            />
          </label>
        </div>
      </div>
    </div>
  );
}

export default App;
