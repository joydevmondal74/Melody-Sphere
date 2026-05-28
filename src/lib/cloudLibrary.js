import { supabase } from "./supabaseClient";

const DEFAULT_PLAYLIST_NAME = "My Cloud Mix";

function ensureSupabase() {
  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }
}

export async function ensureCloudLibrary(user, fallbackMood = "chill") {
  ensureSupabase();

  const defaultDisplayName =
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    user.email?.split("@")[0] ||
    "Listener";
  const defaultHandle = `@${defaultDisplayName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "")
    .slice(0, 14) || "listener"}`;

  const { data: existingProfile, error: profileError } = await supabase
    .from("listener_profiles")
    .select("user_id, active_playlist_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (profileError) {
    throw profileError;
  }

  let activePlaylistId = existingProfile?.active_playlist_id || null;

  const { data: existingPlaylists, error: playlistError } = await supabase
    .from("user_playlists")
    .select("id, name")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });

  if (playlistError) {
    throw playlistError;
  }

  if (!existingPlaylists || existingPlaylists.length === 0) {
    const { data: playlistInsert, error: playlistInsertError } = await supabase
      .from("user_playlists")
      .insert({
        user_id: user.id,
        name: DEFAULT_PLAYLIST_NAME,
      })
      .select("id")
      .single();

    if (playlistInsertError) {
      throw playlistInsertError;
    }

    activePlaylistId = playlistInsert.id;
  } else if (!activePlaylistId) {
    activePlaylistId = existingPlaylists[0].id;
  }

  const { error: upsertError } = await supabase.from("listener_profiles").upsert(
    {
      user_id: user.id,
      display_name: defaultDisplayName,
      handle: defaultHandle,
      selected_mood: fallbackMood,
      active_playlist_id: activePlaylistId,
      updated_at: new Date().toISOString(),
    },
    {
      onConflict: "user_id",
      ignoreDuplicates: false,
    }
  );

  if (upsertError) {
    throw upsertError;
  }
}

export async function loadCloudLibrary(userId) {
  ensureSupabase();

  const [
    profileResponse,
    playlistsResponse,
    playlistItemsResponse,
    likedTracksResponse,
    recentTracksResponse,
  ] = await Promise.all([
    supabase
      .from("listener_profiles")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle(),
    supabase
      .from("user_playlists")
      .select("id, name, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: true }),
    supabase
      .from("playlist_items")
      .select("playlist_id, position, track_payload, source_id")
      .eq("user_id", userId)
      .order("position", { ascending: true }),
    supabase
      .from("liked_tracks")
      .select("track_payload, source_id, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false }),
    supabase
      .from("recent_tracks")
      .select("track_payload, source_id, played_at")
      .eq("user_id", userId)
      .order("played_at", { ascending: false })
      .limit(18),
  ]);

  const responses = [
    profileResponse,
    playlistsResponse,
    playlistItemsResponse,
    likedTracksResponse,
    recentTracksResponse,
  ];
  const failedResponse = responses.find((response) => response.error);

  if (failedResponse?.error) {
    throw failedResponse.error;
  }

  const profile = profileResponse.data;
  const playlists = (playlistsResponse.data || []).map((playlist) => ({
    id: playlist.id,
    name: playlist.name,
    items: (playlistItemsResponse.data || [])
      .filter((item) => item.playlist_id === playlist.id)
      .map((item) => item.track_payload),
  }));

  return {
    profile,
    playlists,
    likedTracks: (likedTracksResponse.data || []).map((item) => item.track_payload),
    recentTracks: (recentTracksResponse.data || []).map((item) => item.track_payload),
  };
}

export async function updateCloudProfile(userId, patch) {
  ensureSupabase();

  const { error } = await supabase.from("listener_profiles").upsert(
    {
      user_id: userId,
      ...patch,
      updated_at: new Date().toISOString(),
    },
    {
      onConflict: "user_id",
      ignoreDuplicates: false,
    }
  );

  if (error) {
    throw error;
  }
}

export async function createCloudPlaylist(userId, name) {
  ensureSupabase();

  const { data, error } = await supabase
    .from("user_playlists")
    .insert({
      user_id: userId,
      name,
    })
    .select("id, name")
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function removeCloudPlaylist(userId, playlistId) {
  ensureSupabase();

  const { error } = await supabase
    .from("user_playlists")
    .delete()
    .eq("user_id", userId)
    .eq("id", playlistId);

  if (error) {
    throw error;
  }
}

export async function addCloudPlaylistTrack(userId, playlistId, trackPayload, position) {
  ensureSupabase();

  const { error } = await supabase.from("playlist_items").upsert(
    {
      user_id: userId,
      playlist_id: playlistId,
      source_id: trackPayload.id,
      track_payload: trackPayload,
      position,
    },
    {
      onConflict: "playlist_id,source_id",
      ignoreDuplicates: false,
    }
  );

  if (error) {
    throw error;
  }
}

export async function removeCloudPlaylistTrack(userId, playlistId, sourceId) {
  ensureSupabase();

  const { error } = await supabase
    .from("playlist_items")
    .delete()
    .eq("user_id", userId)
    .eq("playlist_id", playlistId)
    .eq("source_id", sourceId);

  if (error) {
    throw error;
  }
}

export async function addCloudLikedTrack(userId, trackPayload) {
  ensureSupabase();

  const { error } = await supabase.from("liked_tracks").upsert(
    {
      user_id: userId,
      source_id: trackPayload.id,
      track_payload: trackPayload,
    },
    {
      onConflict: "user_id,source_id",
      ignoreDuplicates: false,
    }
  );

  if (error) {
    throw error;
  }
}

export async function removeCloudLikedTrack(userId, sourceId) {
  ensureSupabase();

  const { error } = await supabase
    .from("liked_tracks")
    .delete()
    .eq("user_id", userId)
    .eq("source_id", sourceId);

  if (error) {
    throw error;
  }
}

export async function upsertCloudRecentTrack(userId, trackPayload) {
  ensureSupabase();

  const { error } = await supabase.from("recent_tracks").upsert(
    {
      user_id: userId,
      source_id: trackPayload.id,
      track_payload: trackPayload,
      played_at: new Date().toISOString(),
    },
    {
      onConflict: "user_id,source_id",
      ignoreDuplicates: false,
    }
  );

  if (error) {
    throw error;
  }
}
