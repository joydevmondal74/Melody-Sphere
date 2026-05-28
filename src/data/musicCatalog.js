const fallbackCoverByLanguage = {
  Bengali: "/images/bengali.jpg",
  English: "/images/rock.jpg",
  Hindi: "/images/CoverBG.jpg",
  Punjabi: "/images/Hidden Gems.jpg",
  Global: "/images/CoverBG.jpg",
};

const slugify = (value) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const createTrack = ({
  title,
  artist,
  file,
  cover,
  album,
  language,
  categories,
  moods,
  featured = false,
  year = 2024,
}) => ({
  id: slugify(title),
  title,
  artist,
  src: `/songs/${file || `${title}.mp3`}`,
  cover: cover || fallbackCoverByLanguage[language] || fallbackCoverByLanguage.Global,
  album,
  language,
  categories,
  moods,
  featured,
  year,
});

const kingTrack = (title, overrides = {}) =>
  createTrack({
    title,
    artist: "King",
    album: "King Essentials",
    language: "Hindi",
    categories: ["Hindi Hits", "Late Night", "Made For You"],
    moods: ["romantic", "feel-good", "chill"],
    featured: true,
    ...overrides,
  });

const badshahTrack = (title, overrides = {}) =>
  createTrack({
    title,
    artist: "Badshah",
    album: "Party Starters",
    language: "Hindi",
    categories: ["Party Starters", "Trending Now", "Workout Boost"],
    moods: ["party", "workout", "feel-good"],
    featured: true,
    ...overrides,
  });

const bengaliTrack = (title, overrides = {}) =>
  createTrack({
    title,
    artist: "Bengali Select",
    album: "Bengali Bloom",
    language: "Bengali",
    categories: ["Bengali Bloom", "Soulful Stories", "Late Night"],
    moods: ["soulful", "chill", "romantic"],
    ...overrides,
  });

const englishTrack = (title, overrides = {}) =>
  createTrack({
    title,
    artist: "Global Pop",
    album: "Global Pop",
    language: "English",
    categories: ["Global Pop", "Mood Boosters"],
    moods: ["feel-good", "chill"],
    ...overrides,
  });

const punjabiTrack = (title, overrides = {}) =>
  createTrack({
    title,
    artist: "Punjabi Select",
    album: "Punjabi Heat",
    language: "Punjabi",
    categories: ["Punjabi Heat", "Drive Time", "Trending Now"],
    moods: ["party", "feel-good", "chill"],
    featured: true,
    ...overrides,
  });

const indieTrack = (title, overrides = {}) =>
  createTrack({
    title,
    artist: "Indie Select",
    album: "Fresh Finds",
    language: "Hindi",
    categories: ["Fresh Finds", "Indie Glow", "Focus Flow"],
    moods: ["focus", "soulful", "chill"],
    ...overrides,
  });

const openFormatTrack = (title, overrides = {}) =>
  createTrack({
    title,
    artist: "Open Format",
    album: "Open Format",
    language: "Global",
    categories: ["Fresh Finds", "Mood Boosters"],
    moods: ["feel-good", "party"],
    ...overrides,
  });

export const moodOptions = [
  { id: "chill", label: "Chill" },
  { id: "romantic", label: "Romantic" },
  { id: "focus", label: "Focus" },
  { id: "party", label: "Party" },
  { id: "workout", label: "Workout" },
  { id: "soulful", label: "Soulful" },
  { id: "feel-good", label: "Feel Good" },
  { id: "intense", label: "Intense" },
];

export const musicCatalog = [
  kingTrack("Tere Ho Ke", {
    artist: "King, Bella",
    cover: "/images/Tere Ho Ke.jpg",
    album: "Monopoly Moves",
    moods: ["romantic", "feel-good", "chill"],
  }),
  kingTrack("Warcry", {
    cover: "/images/Monopoly_Moves.jpg",
    album: "Monopoly Moves",
    categories: ["Trending Now", "Workout Boost", "Hindi Hits"],
    moods: ["intense", "workout", "feel-good"],
  }),
  kingTrack("SAZA", {
    artist: "King, RealMCH",
    cover: "/images/SAZA.jpg",
    album: "Monopoly Moves",
    categories: ["Hindi Hits", "Late Night", "Fresh Finds"],
    moods: ["romantic", "soulful", "chill"],
  }),
  kingTrack("Pyaar Humara", {
    cover: "/images/Pyaar Humara.jpg",
    moods: ["romantic", "soulful", "chill"],
  }),
  kingTrack("STILL THE SAME", {
    artist: "King, Abhijay Sharma",
    cover: "/images/STILL THE SAME.jpg",
    album: "Monopoly Moves",
    categories: ["Trending Now", "Hindi Hits", "Late Night"],
    moods: ["feel-good", "romantic", "chill"],
  }),
  kingTrack("WAY BIGGER", {
    cover: "/images/WAY BIGGER.jpg",
    album: "Monopoly Moves",
    categories: ["Trending Now", "Workout Boost", "Hindi Hits"],
    moods: ["workout", "intense", "feel-good"],
  }),
  kingTrack("Bawe Main Check", {
    artist: "King, Raga",
    file: "Bawe-Main-Check.mp3",
    cover: "/images/Bawe-Main-Check.jpg",
    album: "Monopoly Moves",
    categories: ["Trending Now", "Workout Boost", "Hindi Hits"],
    moods: ["workout", "intense", "party"],
  }),
  badshahTrack("God Damn", {
    artist: "Badshah, Karan Aujla",
    file: "God Damn Ek Tha Raja.mp3",
    cover: "/images/God Damn.jpg",
    album: "Ek Tha Raja",
    categories: ["Trending Now", "Party Starters", "Punjabi Heat"],
    moods: ["party", "workout", "feel-good"],
  }),
  badshahTrack("Soulmate", {
    artist: "Badshah, Arijit Singh",
    cover: "/images/Soulmate.jpg",
    album: "Ek Tha Raja",
    categories: ["Trending Now", "Love Lines", "Hindi Hits"],
    moods: ["romantic", "feel-good", "chill"],
  }),
  badshahTrack("O Sajna", {
    artist: "Badshah, Divine",
    cover: "/images/O Sajna.jpg",
    album: "Ek Tha Raja",
    categories: ["Party Starters", "Late Night", "Hindi Hits"],
    moods: ["party", "feel-good", "chill"],
  }),
  badshahTrack("Surma", {
    cover: "/images/Surma.jpg",
    album: "Ek Tha Raja",
    categories: ["Party Starters", "Punjabi Heat", "Trending Now"],
    moods: ["party", "workout", "feel-good"],
  }),
  badshahTrack("Naraaz", {
    artist: "Badshah, Dino James, Ikka",
    cover: "/images/Ek-Tha-Raja.jpg",
    album: "Ek Tha Raja",
    categories: ["Trending Now", "Workout Boost", "Hindi Hits"],
    moods: ["intense", "workout", "feel-good"],
  }),
  badshahTrack("Body On Me", {
    artist: "Badshah, Nora Fatehi",
    cover: "/images/Ek-Tha-Raja.jpg",
    album: "Ek Tha Raja",
    categories: ["Party Starters", "Trending Now", "Love Lines"],
    moods: ["party", "romantic", "feel-good"],
  }),
  badshahTrack("Hola At Your Boy", {
    artist: "Badshah, KR$NA, Prajina",
    cover: "/images/Ek-Tha-Raja.jpg",
    album: "Ek Tha Raja",
    categories: ["Workout Boost", "Party Starters", "Trending Now"],
    moods: ["workout", "intense", "party"],
  }),
  badshahTrack("Drinks On Me", {
    artist: "Badshah, MC Stan",
    cover: "/images/Drinks On Me.jpg",
    album: "Ek Tha Raja",
    categories: ["Party Starters", "Trending Now", "Late Night"],
    moods: ["party", "workout", "feel-good"],
  }),
  badshahTrack("Like A Snake", {
    artist: "Aastha Gill, Badshah, Raftaar",
    cover: "/images/Like A Snake.jpeg",
    album: "Snake Energy",
    categories: ["Party Starters", "Workout Boost", "Trending Now"],
    moods: ["party", "workout", "intense"],
  }),
  badshahTrack("Bajenge", {
    artist: "Badshah, Seedhe Maut",
    cover: "/images/Ek-Tha-Raja.jpg",
    album: "Ek Tha Raja",
    categories: ["Workout Boost", "Trending Now", "Party Starters"],
    moods: ["intense", "workout", "party"],
  }),
  badshahTrack("Red And Blue", {
    artist: "Badshah, Shai",
    cover: "/images/Ek-Tha-Raja.jpg",
    album: "Ek Tha Raja",
    categories: ["Party Starters", "Late Night", "Hindi Hits"],
    moods: ["feel-good", "party", "chill"],
  }),
  badshahTrack("AMG", {
    artist: "Badshah, Mehar Vaani",
    file: "Amg.mp3",
    cover: "/images/Ek-Tha-Raja.jpg",
    album: "Ek Tha Raja",
    categories: ["Workout Boost", "Trending Now", "Party Starters"],
    moods: ["workout", "party", "intense"],
  }),
  badshahTrack("Daaku", {
    artist: "Badshah, Sharvi Yadav",
    cover: "/images/Daaku.jpg",
    album: "Ek Tha Raja",
    categories: ["Party Starters", "Trending Now", "Love Lines"],
    moods: ["party", "romantic", "feel-good"],
  }),
  kingTrack("Na Ja Tu", {
    cover: "/images/Na Ja Tu.jpeg",
    album: "Na Ja Tu",
    categories: ["Love Lines", "Late Night", "Hindi Hits"],
    moods: ["romantic", "soulful", "chill"],
  }),
  kingTrack("Broken Dreams", {
    cover: "/images/Na Ja Tu.jpeg",
    categories: ["Focus Flow", "Late Night", "Hindi Hits"],
    moods: ["soulful", "focus", "chill"],
  }),
  kingTrack("Maan Meri Jaan", {
    cover: "/images/Maan Meri Jaan.jpg",
    album: "Champagne Talk",
    categories: ["Love Lines", "Trending Now", "Hindi Hits"],
    moods: ["romantic", "feel-good", "chill"],
  }),
  kingTrack("Oops", {
    cover: "/images/Oops.jpg",
    album: "Champagne Talk",
    categories: ["Party Starters", "Trending Now", "Hindi Hits"],
    moods: ["party", "feel-good", "chill"],
  }),
  kingTrack("Dejalo", {
    cover: "/images/Dejalo.jpg",
    album: "Champagne Talk",
    categories: ["Party Starters", "Late Night", "Made For You"],
    moods: ["party", "feel-good", "romantic"],
  }),
  kingTrack("Pablo", {
    cover: "/images/Pablo.jpeg",
    album: "Champagne Talk",
    categories: ["Trending Now", "Hindi Hits", "Workout Boost"],
    moods: ["workout", "feel-good", "party"],
  }),
  kingTrack("Champagne Talk", {
    cover: "/images/champagne talk.jpeg",
    album: "Champagne Talk",
    categories: ["Late Night", "Hindi Hits", "Made For You"],
    moods: ["chill", "feel-good", "romantic"],
  }),
  kingTrack("Me & Me", {
    file: "Me & Me.mp3",
    cover: "/images/new life.jpeg",
    album: "New Life",
    categories: ["Focus Flow", "Late Night", "Made For You"],
    moods: ["focus", "chill", "soulful"],
  }),
  punjabiTrack("Desires", {
    artist: "AP Dhillon, Gurinder Gill",
    cover: "/images/Desires.jpg",
    album: "Hidden Gems",
    categories: ["Punjabi Heat", "Love Lines", "Drive Time"],
    moods: ["romantic", "feel-good", "chill"],
  }),
  punjabiTrack("Spaceship", {
    artist: "AP Dhillon, Gminxr, Gurinder Gill",
    cover: "/images/Spaceship.jpg",
    album: "Hidden Gems",
    categories: ["Punjabi Heat", "Late Night", "Drive Time"],
    moods: ["chill", "feel-good", "soulful"],
  }),
  punjabiTrack("Excuses", {
    artist: "AP Dhillon, Gurinder Gill, Intense",
    cover: "/images/Excuses.jpeg",
    album: "Hidden Gems",
    categories: ["Punjabi Heat", "Love Lines", "Drive Time"],
    moods: ["romantic", "chill", "feel-good"],
  }),
  kingTrack("Aafat", {
    cover: "/images/Aafat.jpg",
    album: "Monopoly Moves",
    categories: ["Trending Now", "Party Starters", "Hindi Hits"],
    moods: ["party", "workout", "feel-good"],
  }),
  kingTrack("Runaway", {
    artist: "King, Julia Michaels",
    cover: "/images/new life.jpeg",
    album: "New Life",
    categories: ["Late Night", "Global Pop", "Made For You"],
    language: "English",
    moods: ["chill", "romantic", "feel-good"],
  }),
  kingTrack("Tu Jaana Na Piya", {
    cover: "/images/Tu Jaana Na Piya.jpg",
    categories: ["Love Lines", "Late Night", "Hindi Hits"],
    moods: ["romantic", "soulful", "chill"],
  }),
  kingTrack("Good Trip", {
    cover: "/images/new life.jpeg",
    album: "New Life",
    categories: ["Mood Boosters", "Drive Time", "Made For You"],
    moods: ["feel-good", "chill", "party"],
  }),
  kingTrack("Tum Saath Rehnaa", {
    cover: "/images/Tum Saath Rehnaa.jpg",
    categories: ["Love Lines", "Late Night", "Hindi Hits"],
    moods: ["romantic", "soulful", "chill"],
  }),
  kingTrack("Legends", {
    cover: "/images/new life.jpeg",
    album: "New Life",
    categories: ["Made For You", "Workout Boost", "Trending Now"],
    moods: ["intense", "feel-good", "workout"],
  }),
  kingTrack("Crown", {
    artist: "King, Natania Lalwani",
    cover: "/images/Crown.jpg",
    categories: ["Trending Now", "Hindi Hits", "Love Lines"],
    moods: ["romantic", "feel-good", "chill"],
  }),
  kingTrack("Legends (B Side)", {
    file: "Legends (B Side).mp3",
    cover: "/images/new life.jpeg",
    album: "New Life",
    categories: ["Focus Flow", "Late Night", "Made For You"],
    moods: ["focus", "soulful", "chill"],
  }),
  kingTrack("Sarkaare", {
    cover: "/images/Sarkaare.jpg",
    categories: ["Party Starters", "Hindi Hits", "Trending Now"],
    moods: ["party", "feel-good", "romantic"],
  }),
  kingTrack("No Loss", {
    cover: "/images/No Loss.jpg",
    categories: ["Workout Boost", "Trending Now", "Hindi Hits"],
    moods: ["intense", "workout", "feel-good"],
  }),
  kingTrack("We Are The Ones", {
    cover: "/images/We Are The Ones.jpg",
    categories: ["Workout Boost", "Trending Now", "Made For You"],
    moods: ["intense", "workout", "feel-good"],
  }),
  kingTrack("CANT AFFORD", {
    file: "CANT AFFORD.mp3",
    cover: "/images/new life.jpeg",
    album: "New Life",
    categories: ["Focus Flow", "Late Night", "Made For You"],
    moods: ["focus", "chill", "soulful"],
  }),
  bengaliTrack("Jane Mon Tui Jibon", {
    artist: "Jeet Gannguli, Prasen",
    cover: "/images/Jane_Mon.jpg",
    album: "Bengali Bloom",
    categories: ["Bengali Bloom", "Love Lines", "Soulful Stories"],
    moods: ["romantic", "soulful", "chill"],
  }),
  bengaliTrack("Dugga Elo", {
    artist: "Monali Thakur",
    cover: "/images/dugga_elo.jpg",
    categories: ["Bengali Bloom", "Mood Boosters", "Fresh Finds"],
    moods: ["feel-good", "party", "soulful"],
  }),
  bengaliTrack("Jawl Phoring 2.0", {
    artist: "Anupam Roy",
    file: "Jawl Phoring 2.mp3",
    cover: "/images/Jawl phoring 2.jpeg",
    categories: ["Bengali Bloom", "Late Night", "Soulful Stories"],
    moods: ["chill", "romantic", "soulful"],
  }),
  bengaliTrack("Oi Dakche Aakash", {
    artist: "Pawandeep Rajan",
    file: "Oi Dakche Aakash.mp3",
    cover: "/images/oi dakche aakash.jpeg",
    categories: ["Bengali Bloom", "Soulful Stories", "Late Night"],
    moods: ["soulful", "chill", "focus"],
  }),
  bengaliTrack("Tor Ek Kothaye", {
    artist: "Arijit Singh",
    cover: "/images/Tor Ek Kothaye.jpg",
    categories: ["Bengali Bloom", "Love Lines", "Soulful Stories"],
    moods: ["romantic", "soulful", "chill"],
  }),
  bengaliTrack("Ei Bhalo Ei Kharap", {
    artist: "Arijit Singh, Monali Thakur",
    cover: "/images/Ei Bhalo Ei Kharap.jpg",
    categories: ["Bengali Bloom", "Soulful Stories", "Love Lines"],
    moods: ["romantic", "soulful", "chill"],
  }),
  bengaliTrack("Ureche Mon", {
    artist: "Arijit Singh",
    cover: "/images/Ureche Mon.jpeg",
    categories: ["Bengali Bloom", "Love Lines", "Late Night"],
    moods: ["romantic", "chill", "feel-good"],
  }),
  bengaliTrack("Mon Boleche Amar", {
    artist: "Jeet Gannguli",
    cover: "/images/Mon Boleche Amar.jpeg",
    categories: ["Bengali Bloom", "Love Lines", "Soulful Stories"],
    moods: ["romantic", "soulful", "chill"],
  }),
  bengaliTrack("Dushtu Kokil", {
    artist: "Kona, Akassh",
    file: "Dushtu-Kokil.mp3",
    cover: "/images/Dushtu-Kokil.jpg",
    categories: ["Bengali Bloom", "Mood Boosters", "Fresh Finds"],
    moods: ["feel-good", "party", "romantic"],
  }),
  bengaliTrack("Oboseshe", {
    artist: "Arijit Singh",
    cover: "/images/Oboseshe.jpg",
    categories: ["Bengali Bloom", "Late Night", "Soulful Stories"],
    moods: ["soulful", "focus", "chill"],
  }),
  indieTrack("Antidote", {
    artist: "Bella",
    cover: "/images/Antidote.png",
    categories: ["Fresh Finds", "Workout Boost", "Indie Glow"],
    moods: ["intense", "workout", "focus"],
  }),
  indieTrack("Role Model", {
    artist: "KR$NA",
    cover: "/images/Role Model.png",
    categories: ["Fresh Finds", "Workout Boost", "Indie Glow"],
    moods: ["workout", "intense", "focus"],
  }),
  kingTrack("Teri Ho Na Saki", {
    cover: "/images/Teri Ho Na Saki.png",
    categories: ["Love Lines", "Late Night", "Hindi Hits"],
    moods: ["romantic", "soulful", "chill"],
  }),
  indieTrack("Bakasur", {
    artist: "Nazz",
    cover: "/images/Bakasur.png",
    categories: ["Fresh Finds", "Workout Boost", "Indie Glow"],
    moods: ["workout", "intense", "focus"],
  }),
  indieTrack("Lump Sum", {
    artist: "Spectra",
    cover: "/images/Lump Sum.png",
    categories: ["Fresh Finds", "Indie Glow", "Focus Flow"],
    moods: ["focus", "feel-good", "chill"],
  }),
  indieTrack("Sajni", {
    artist: "Arijit Singh",
    cover: "/images/Sajni.png",
    categories: ["Love Lines", "Fresh Finds", "Hindi Hits"],
    moods: ["romantic", "soulful", "chill"],
  }),
  indieTrack("Aaoge Tum Kabhi", {
    artist: "The Local Train",
    cover: "/images/Aaoge Tum Kabhi.png",
    categories: ["Fresh Finds", "Indie Glow", "Late Night"],
    moods: ["soulful", "focus", "chill"],
  }),
  indieTrack("Kho Gaye", {
    artist: "Taaruk Raina",
    cover: "/images/Kho Gaye.png",
    categories: ["Fresh Finds", "Love Lines", "Indie Glow"],
    moods: ["romantic", "chill", "feel-good"],
  }),
  indieTrack("Nadaaniyan", {
    artist: "Akshath",
    cover: "/images/Nadaaniyan.png",
    categories: ["Fresh Finds", "Love Lines", "Mood Boosters"],
    moods: ["romantic", "feel-good", "chill"],
  }),
  englishTrack("On My Way", {
    artist: "Alan Walker, Sabrina Carpenter, Farruko",
    cover: "/images/On My Way.png",
    categories: ["Global Pop", "Workout Boost", "Mood Boosters"],
    moods: ["workout", "feel-good", "party"],
  }),
  englishTrack("Lover", {
    artist: "Taylor Swift",
    cover: "/images/Lover.png",
    categories: ["Global Pop", "Love Lines", "Made For You"],
    moods: ["romantic", "chill", "feel-good"],
  }),
  englishTrack("Falling", {
    artist: "Trevor Daniel",
    cover: "/images/Falling.png",
    categories: ["Global Pop", "Late Night", "Made For You"],
    moods: ["soulful", "chill", "romantic"],
  }),
  englishTrack("Let Me Down Slowly", {
    artist: "Alec Benjamin",
    file: "Let me down slowly.mp3",
    cover: "/images/Let me down slowly.png",
    categories: ["Global Pop", "Late Night", "Made For You"],
    moods: ["soulful", "chill", "focus"],
  }),
  englishTrack("Believer", {
    artist: "Imagine Dragons",
    cover: "/images/Believer.png",
    categories: ["Global Pop", "Workout Boost", "Mood Boosters"],
    moods: ["workout", "intense", "feel-good"],
  }),
  englishTrack("I'm a Mess", {
    artist: "Bebe Rexha",
    file: "I_m a mess.mp3",
    cover: "/images/I_m a mess.png",
    categories: ["Global Pop", "Late Night", "Made For You"],
    moods: ["soulful", "feel-good", "chill"],
  }),
  englishTrack("Blinding Lights", {
    artist: "The Weeknd",
    cover: "/images/Blinding Lights.png",
    categories: ["Global Pop", "Trending Now", "Drive Time"],
    moods: ["feel-good", "party", "workout"],
    featured: true,
  }),
  englishTrack("Levitating", {
    artist: "Dua Lipa",
    cover: "/images/Levitating.png",
    categories: ["Global Pop", "Party Starters", "Mood Boosters"],
    moods: ["party", "feel-good", "workout"],
  }),
  englishTrack("Play Date", {
    artist: "Melanie Martinez",
    cover: "/images/Play Date.png",
    categories: ["Global Pop", "Mood Boosters", "Fresh Finds"],
    moods: ["feel-good", "party", "chill"],
  }),
  englishTrack("Umbrella", {
    artist: "Ember Island",
    cover: "/images/Umbrella.png",
    categories: ["Global Pop", "Late Night", "Made For You"],
    moods: ["chill", "romantic", "feel-good"],
  }),
  openFormatTrack("Big Dawgs", {
    artist: "Hanumankind, Kalmi",
    file: "Big Dawgs.mp3",
    cover: "/images/BigDawgs-Hanumankind.jpeg",
    categories: ["Trending Now", "Workout Boost", "Fresh Finds"],
    moods: ["workout", "intense", "party"],
    featured: true,
  }),
  openFormatTrack("Deewani Mastani", {
    artist: "Shreya Ghoshal",
    cover: "/images/Deewani-Mastani.jpg",
    language: "Hindi",
    categories: ["Soulful Stories", "Love Lines", "Fresh Finds"],
    moods: ["romantic", "soulful", "chill"],
  }),
  punjabiTrack("Diamond Ni", {
    artist: "Punjabi Select",
    file: "Diamond Ni.mp3",
    categories: ["Punjabi Heat", "Drive Time", "Mood Boosters"],
    moods: ["feel-good", "party", "chill"],
  }),
  openFormatTrack("G Yaan", {
    artist: "Open Format",
    file: "G Yaan.mp3",
    language: "Hindi",
    categories: ["Fresh Finds", "Workout Boost", "Party Starters"],
    moods: ["workout", "party", "feel-good"],
  }),
  kingTrack("Mushk", {
    cover: "/images/mushk.jpg",
    categories: ["Love Lines", "Late Night", "Hindi Hits"],
    moods: ["romantic", "soulful", "chill"],
  }),
  openFormatTrack("danda tudung tudung", {
    artist: "Viral Select",
    file: "danda tudung tudung.mp3",
    language: "Hindi",
    categories: ["Fresh Finds", "Party Starters", "Mood Boosters"],
    moods: ["party", "feel-good", "workout"],
  }),
  openFormatTrack("tui tui tui", {
    artist: "Viral Select",
    file: "tui tui tui.mp3",
    language: "Bengali",
    categories: ["Bengali Bloom", "Mood Boosters", "Fresh Finds"],
    moods: ["feel-good", "party", "chill"],
  }),
];

export const allTrackIds = musicCatalog.map((track) => track.id);
