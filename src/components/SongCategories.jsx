import { useState, useRef } from 'react';
import { Box, Text, SimpleGrid, Image, VStack, IconButton, Flex } from '@chakra-ui/react';
import { FaPlay, FaPause } from 'react-icons/fa';   //FaRedo
import Header from './Header';

// Song list component
function SongList({ songs, currentSongIndex, currentCategoryIndex, isPlaying, onPlayPause, categoryIndex }) {
    return (
        <VStack align="start" spacing={3}>
            {songs.map((song, songIndex) => (
                <Box key={songIndex} display="flex" alignItems="center" w="100%">
                    <Image src={song.image} alt={song.title} boxSize="50px" mr={4} />
                    <Box flex="1">
                        <Text fontSize="sm" fontWeight="bold">{song.title}</Text>
                        <Text fontSize="xs" color="gray.500">{song.artist}</Text>
                    </Box>
                    <IconButton
                        icon={
                            isPlaying &&
                                currentSongIndex === songIndex &&
                                currentCategoryIndex === categoryIndex
                                ? <FaPause />
                                : <FaPlay />
                        }
                        aria-label={
                            isPlaying &&
                                currentSongIndex === songIndex &&
                                currentCategoryIndex === categoryIndex
                                ? 'Pause'
                                : 'Play'
                        }
                        variant="ghost"
                        size="lg"
                        colorScheme="teal"
                        onClick={() => onPlayPause(song, categoryIndex, songIndex)}
                    />
                </Box>
            ))}
        </VStack>
    );
}

function SongCategories() {
    const [currentSongIndex, setCurrentSongIndex] = useState(null);
    const [currentCategoryIndex, setCurrentCategoryIndex] = useState(null);
    const [isPlaying, setIsPlaying] = useState(false);
    //const [looping, setLooping] = useState(false);
    const audioRef = useRef(new Audio());

    const categories = [
        {
            title: 'Bengali Songs',
            description: "Vibe With Bengali Songs",
            image: '/images/bengali.jpg',
            songs: [
                { title: 'Jane Mon Tui Jibon', artist: 'Jeet Gannguli, Prasen', image: '/images/Jane_Mon.jpg', url: '/songs/Jane Mon Tui Jibon.mp3' },
                { title: 'Dugga Elo', artist: 'Monali Thakur', image: '/images/Dugga_elo.jpg', url: '/songs/Dugga Elo.mp3' },
                { title: 'Jawl Phoring 2.0', artist: 'Anupam Roy', image: '/images/Jawl phoring 2.jpeg', url: '/songs/Jawl phoring 2.mp3' },
                { title: 'Oi Dakche Aakash', artist: 'Pawandeep', image: '/images/oi dakche aakash.jpeg', url: '/songs/Oi Dakche Aakash.mp3' },
                { title: 'Tor Ek Kothaye', artist: 'Arijit Singh', image: '/images/Tor Ek Kothaye.jpg', url: '/songs/Tor Ek Kothaye.mp3' },
                { title: 'Ei Bhalo Ei Kharap', artist: 'Arijit Singh, Monali Thakur', image: '/images/Ei Bhalo Ei Kharap.jpg', url: '/songs/Ei Bhalo Ei Kharap.mp3' },
                { title: 'Ureche Mon', artist: 'Arijit Singh', image: '/images/Ureche Mon.jpeg', url: '/songs/Ureche Mon.mp3' },
                { title: 'Mon Boleche Amar', artist: 'Jeet Ganguly', image: '/images/Mon Boleche Amar.jpeg', url: '/songs/Mon Boleche Amar.mp3' },
                { title: 'Dushtu Kokil', artist: 'Dilshad Nahar Kona, Akassh', image: '/images/Dushtu-Kokil.jpg', url: '/songs/Dushtu-Kokil.mp3' },
                { title: 'Oboseshe', artist: 'Arijit Singh', image: '/images/Oboseshe.jpg', url: '/songs/Oboseshe.mp3' },
                // Add more songs as necessary
            ],
        },
        {
            title: 'Hindi Songs',
            description: "Vibe With Hindi Songs",
            image: '/images/hindi.jpg',
            songs: [
                { title: 'Antidote', artist: 'Bella', image: '/images/Antidote.png', url: '/songs/Antidote.mp3' },
                { title: 'Role Mode', artist: 'KR$NA', image: '/images/Role Model.png', url: '/songs/Role Model.mp3' },
                { title: 'Pyaar Humara', artist: 'King', image: ' /images/Pyaar Humara.png', url: '/songs/Pyaar Humara.mp3' },
                { title: 'Teri Ho Na Saki', artist: 'King', image: ' /images/Teri Ho Na Saki.png', url: '/songs/Teri Ho Na Saki.mp3' },
                { title: 'Bakasur', artist: 'Naaz', image: '/images/Bakasur.png', url: '/songs/Bakasur.mp3' },
                { title: 'Lump Sum', artist: 'Spectram', image: '/images/Lump Sum.png', url: '/songs/Lump Sum.mp3' },
                { title: 'Sajni', artist: 'Arijit Sing', image: '/images/Sajni.png', url: 'songs/Sajni.mp3' },
                { title: 'Aaoge Tum Kabhi', artist: 'The Local Train', image: '/images/Aaoge Tum Kabhi.png', url: '/songs/Aaoge Tum Kabhi.mp3' },
                { title: 'Kho Gaye', artist: 'Taaruk Rain', image: '/images/Kho Gaye.png', url: '/songs/Kho Gaye.mp3' },
                { title: 'Nadaaniya', artist: 'Akshath', image: '/images/Nadaaniyan.png', url: '/songs/Nadaaniyan.mp3' },
            ],
        },
        {
            title: 'English Songs',
            description: "Vibe With Pop Songs",
            image: '/images/Pop.jpg',
            songs: [
                { title: 'On My Way', artist: 'Alan Walker', image: '/images/On My Way.png', url: '/songs/On My Way.mp3' },
                { title: 'Lover', artist: 'Taylor Swift', image: '/images/Lover.png', url: '/songs/Lover.mp3' },
                { title: 'Falling', artist: 'Trevor Daniel', image: '/images/Falling.png', url: '/songs/Falling.mp3' },
                { title: 'Let me down slowly', artist: 'Alec Benjamin', image: '/images/Let me down slowly.png', url: '/songs/Let me down slowly.mp3' },
                { title: 'Believer', artist: 'Imagine Dragons', image: '/images/Believer.png', url: '/songs/Believer.mp3' },
                { title: 'Im a mess', artist: 'Bebe Rexha', image: '/images/I_m a mess.png', url: '/songs/I_m a mess.mp3' },
                { title: 'Blinding lights', artist: 'The Weekend', image: '/images/Blinding lights.png', url: '/songs/Blinding lights.mp3' },
                { title: 'Levitating', artist: 'Dua Lipa', image: '/images/Levitating.png', url: '/songs/Levitating.mp3' },
                { title: 'Play Date', artist: 'Melanie Martinez', image: '/images/Play Date.png', url: '/songs/Play Date.mp3' },
                { title: 'Umbrella', artist: 'Ember Island', image: '/images/Umbrella.png', url: '/songs/Umbrella.mp3' },
                // Add more songs as necessary
            ],
        },
    ];

    const playSong = (song, categoryIndex, songIndex) => {
        if (currentSongIndex === songIndex && currentCategoryIndex === categoryIndex && isPlaying) {
            audioRef.current.pause();
            setIsPlaying(false);
        } else {
            if (currentSongIndex !== songIndex || currentCategoryIndex !== categoryIndex) {
                audioRef.current.src = song.url;
                setCurrentCategoryIndex(categoryIndex);
                setCurrentSongIndex(songIndex);
            }
            audioRef.current.play();
            setIsPlaying(true);
        }
    };

    // const playNextSong = () => {
    //     if (currentSongIndex < categories[currentCategoryIndex].songs.length - 1) {
    //         playSong(categories[currentCategoryIndex].songs[currentSongIndex + 1], currentCategoryIndex, currentSongIndex + 1);
    //     } else {
    //         setIsPlaying(false);
    //     }
    // };

    // const toggleLooping = () => {
    //     setLooping(!looping);
    //     audioRef.current.onended = () => {
    //         if (looping) {
    //             playNextSong();
    //         } else {
    //             setIsPlaying(false);
    //         }
    //     };
    // };

    return (
        <Box py={10} bg="gray.50">
            <Flex justify="flex-end" p={4}>
                {/* <IconButton
                    icon={<FaRedo />}
                    aria-label="Loop"
                    variant={looping ? 'solid' : 'ghost'}
                    size="lg"
                    colorScheme="teal"
                    onClick={toggleLooping}
                    mr={4}
                /> */}
            </Flex>
            <SimpleGrid columns={[1, null, 3]} spacing={10} px={8}>
                {categories.map((category, categoryIndex) => (
                    <Box key={categoryIndex} textAlign="center" p={4} bg="	#FAEBD7" borderRadius="md" boxShadow="md">
                        <Text fontSize="xl" mb={2} fontWeight="bold">{category.title}</Text>
                        <Text color="	#007FFF" mb={4}>{category.description}</Text>
                        <SongList
                            songs={category.songs}
                            currentSongIndex={currentSongIndex}
                            currentCategoryIndex={currentCategoryIndex}
                            isPlaying={isPlaying}
                            onPlayPause={playSong}
                            categoryIndex={categoryIndex}
                        />
                    </Box>
                ))}
            </SimpleGrid>
        </Box>
    );
}

export default SongCategories;