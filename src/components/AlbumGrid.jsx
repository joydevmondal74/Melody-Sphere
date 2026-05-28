
//import Header from './Header';
import React, { useState, useMemo, } from 'react';   //useRef
import { Box, SimpleGrid, Image, Text, IconButton, Button } from '@chakra-ui/react';
import { TfiControlPlay, TfiControlPause } from "react-icons/tfi";
import { FaWhatsapp } from "react-icons/fa"; // Import WhatsApp icon
import {
    Input,

    Flex,
    Heading,
    Menu,
    MenuButton,
    MenuList,
    MenuItem,
    useBreakpointValue,
} from "@chakra-ui/react";
import { ChevronDownIcon, SearchIcon } from "@chakra-ui/icons";


const albums = [
    { title: 'Tere Ho Ke', subtitle: 'King, Bella', image: '/images/Tere Ho Ke.jpg', song: '/songs/Tere Ho Ke.mp3' },
    { title: 'WARCRY', subtitle: 'King', image: '/images/Monopoly_Moves.jpg', song: '/songs/Warcry.mp3' },
    { title: 'SAZA', subtitle: 'King, RealMCHeam', image: '/images/SAZA.jpg', song: '/songs/SAZA.mp3' },
    { title: 'Pyaar Humara', subtitle: 'King', image: '/images/Pyaar Humara.jpg', song: '/songs/Pyaar Humara.mp3' },
    { title: 'STILL THE SAME', subtitle: 'King, Abhijay Sharma', image: '/images/STILL THE SAME.jpg', song: '/songs/STILL THE SAME.mp3' },
    { title: 'WAY BIGGER', subtitle: 'King', image: '/images/WAY BIGGER.jpg', song: '/songs/WAY BIGGER.mp3' },
    { title: 'Bawe Main Check', subtitle: 'King, Raga', image: '/images/Bawe-Main-Check.jpg', song: '/songs/Bawe-Main-Check.mp3' },
    { title: 'God Damn', subtitle: 'Badshah, Karan Aujla', image: '/images/God Damn.jpg', song: '/songs/God Damn Ek Tha Raja.mp3' },
    { title: 'Soulmate', subtitle: 'Badshah, Arijit Singh', image: '/images/Soulmate.jpg', song: '/songs/Soulmate.mp3' },
    { title: 'O Sajna', subtitle: 'Badshah, Divine', image: '/images/O Sajna.jpg', song: '/songs/O Sajna.mp3' },
    { title: 'Surma', subtitle: 'Badshah', image: '/images/Surma.jpg', song: '/songs/Surma.mp3' },
    { title: 'Naraaz', subtitle: 'Badshah, Dino James, and Ikka Singh', image: '/images/Ek-Tha-Raja.jpg', song: '/songs/Naraaz.mp3' },
    { title: 'Body On Me', subtitle: 'Badshah, Nora Fatehi', image: '/images/Ek-Tha-Raja.jpg', song: '/songs/Body On Me.mp3' },
    { title: 'Hola At Your Boy', subtitle: 'Badshah, KR$NA, Prajina', image: '/images/Ek-Tha-Raja.jpg', song: '/songs/Hola At Your Boy.mp3' },
    { title: 'Drinks On Me', subtitle: 'Badshah, MC STAN', image: '/images/Drinks On Me.jpg', song: '/songs/Drinks On Me.mp3' },
    { title: 'Like A Snake', subtitle: 'Aastha Gill, Badshah, Raftaar', image: '/images/Like A Snake.jpeg', song: '/songs/Like A Snake.mp3' },
    { title: 'Bajenge', subtitle: 'Badshah, Seedhe Maut', image: '/images/Ek-Tha-Raja.jpg', song: '/songs/Bajenge.mp3' },
    { title: 'Red And Blue', subtitle: 'Badshah, Shai', image: '/images/Ek-Tha-Raja.jpg', song: '/songs/Red And Blue.mp3' },
    { title: 'AMG', subtitle: 'Badshah, Mehar Vaani', image: '/images/Ek-Tha-Raja.jpg', song: '/songs/Amg.mp3' },
    { title: 'Daaku', subtitle: 'Badshah, Hiten, Sharvi Yadav', image: '/images/Daaku.jpg', song: '/songs/Daaku.mp3' },
    { title: 'Na Ja Tu', subtitle: 'King', image: '/images/Na Ja Tu.jpeg', song: '/songs/Na Ja Tu.mp3' },
    { title: 'Broken Dreams', subtitle: 'King', image: '/images/Na Ja Tu.jpeg', song: '/songs/Broken Dreams.mp3' },
    { title: 'Maan Meri Jaan', subtitle: 'King', image: '/images/Maan Meri Jaan.jpg', song: '/songs/Maan Meri Jaan.mp3' },
    { title: 'Oops', subtitle: 'King', image: '/images/Oops.jpg', song: '/songs/Oops.mp3' },
    { title: 'Dejalo', subtitle: 'King', image: '/images/Dejalo.jpg', song: '/songs/Dejalo.mp3' },
    { title: 'Pablo', subtitle: 'King', image: '/images/Pablo.jpeg', song: '/songs/Pablo.mp3' },
    { title: 'Champagne Talk', subtitle: 'King', image: '/images/champagne talk.jpeg', song: '/songs/Champagne Talk.mp3' },
    { title: 'Me & Me', subtitle: 'King', image: '/images/Na Ja Tu.jpeg', song: '/songs/Me & Me.mp3' },
    { title: 'Desires', subtitle: 'AP Dhillon, Gurinder Gill', image: '/images/Desires.jpg', song: '/songs/Desires.mp3' },
    { title: 'Spaceship', subtitle: 'AP Dhillon, Gminxr, Gurinder Gill', image: '/images/Spaceship.jpg', song: '/songs/Spaceship.mp3' },
    { title: 'Excuses', subtitle: 'AP Dhillon, Gurinder Gill, INTENSE', image: '/images/Excuses.jpeg', song: '/songs/Excuses.mp3' },
    { title: 'Aafat', subtitle: 'King', image: '/images/Aafat.jpg', song: '/songs/Aafat.mp3' },
    { title: 'Runaway', subtitle: 'King, Julia Michaels', image: '/images/new life.jpeg', song: '/songs/Runaway.mp3' },
    { title: 'Tu Jaana Na Piya', subtitle: 'King', image: '/images/Tu Jaana Na Piya.jpg', song: '/songs/Tu Jaana Na Piya.mp3' },
    { title: 'Good Trip', subtitle: 'King', image: '/images/new life.jpeg', song: '/songs/Good Trip.mp3' },
    { title: 'Tum Saath Rehnaa', subtitle: 'King', image: '/images/Tum Saath Rehnaa.jpg', song: '/songs/Tum Saath Rehnaa.mp3' },
    { title: 'Legends', subtitle: 'King', image: '/images/new life.jpeg', song: '/songs/Legends.mp3' },
    { title: 'Crown', subtitle: 'King, Natania Lalwani', image: '/images/Crown.jpg', song: '/songs/Crown.mp3' },
    { title: 'Legends (B Side)', subtitle: 'King', image: '/images/new life.jpeg', song: '/songs/Legends (B Side).mp3' },
    { title: 'Sarkaare', subtitle: 'King', image: '/images/Sarkaare.jpg', song: '/songs/Sarkaare.mp3' },
    { title: 'No Loss', subtitle: 'King', image: '/images/No Loss.jpg', song: '/songs/No Loss.mp3' },
    { title: 'We Are The Ones', subtitle: 'King', image: '/images/We Are The Ones.jpg', song: '/songs/We Are The Ones.mp3' },





    // Add more albums as needed
];

function AlbumGrid() {
    const [visibleAlbums, setVisibleAlbums] = useState(12);
    const [currentSong, setCurrentSong] = useState(null);
    const [playingIndex, setPlayingIndex] = useState(null);
    const [sortBy, setSortBy] = useState("title");
    // const [viewMode, setViewMode] = useState("list");
    const [searchQuery, setSearchQuery] = useState("");
    // const audioRef = useRef(null);

    const sortedSongs = useMemo(() => {
        return [...albums].sort((a, b) => {
            switch (sortBy) {
                case "title":
                    return a.title.localeCompare(b.title);
                case "Artist":
                    return a.subtitle.localeCompare(b.subtitle);
                default:
                    return 0;
            }
        });
    }, [sortBy]);

    const filteredSongs = useMemo(() => {
        return sortedSongs.filter((album) =>
            album.title.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [sortedSongs, searchQuery]);


    // const handlePlaySong = (songUrl) => {
    //     if (audioRef.current) {
    //         audioRef.current.src = songUrl;
    //         audioRef.current.play();
    //     }
    // };

    // const gridColumns = useBreakpointValue({ base: "repeat(1, 1fr)", md: "repeat(2, 1fr)", lg: "repeat(3, 1fr)" });
    const loadMoreAlbums = () => {
        setVisibleAlbums((prevVisibleAlbums) => prevVisibleAlbums + 6);
    };

    const handlePlayPause = (song, index) => {
        if (currentSong && playingIndex === index) {
            // If the song is playing and it's the same one, pause it
            currentSong.pause();
            setCurrentSong(null);
            setPlayingIndex(null);
        } else {
            // Otherwise, stop the current song if any and play the new song
            if (currentSong) {
                currentSong.pause();
            }
            const audio = new Audio(song);
            audio.play();
            setCurrentSong(audio);
            setPlayingIndex(index);
        }


    };
    const handleShare = (title) => {
        const url = `https://api.whatsapp.com/send?text=Check out this song: ${title}`;
        window.open(url, '_blank');
    };


    return (
        <Box py={{ base: 6, md: 10 }} bg="gray.50">
            <Text fontSize={{ base: "2xl", md: "3xl" }} textAlign="center" mb={{ base: 4, md: 8 }}>
                Featured Album Songs
            </Text>
            <Flex direction={{ base: "column", md: "row" }} align="center" justify="space-between" wrap="wrap">
                <Flex align="center" gap="4" mb={{ base: 4, md: 0 }}>
                    <Heading size="lg">Playlist</Heading>
                    <Menu>
                        <MenuButton as={Button} variant="outline" rightIcon={<ChevronDownIcon />}>
                            Sort by: {sortBy}
                        </MenuButton>
                        <MenuList>
                            <MenuItem onClick={() => setSortBy("title")}>Title</MenuItem>
                            <MenuItem onClick={() => setSortBy("artist")}>Artist</MenuItem>
                            {/* <MenuItem onClick={() => setSortBy("duration")}>Duration</MenuItem> */}
                        </MenuList>
                    </Menu>
                </Flex>
                <Flex align="center" gap="4" flexGrow={1} maxWidth={{ base: "100%", md: "auto" }} mt={{ base: 2, md: 0 }}>
                    <Box position="relative" flexGrow={1}>
                        <SearchIcon position="absolute" left="3" top="50%" transform="translateY(-50%)" w="4" h="4" color="gray.500" />
                        <Input
                            type="search"
                            placeholder="Search songs..."
                            pl="10"
                            pr="4"
                            py="2"
                            borderRadius="md"
                            bg="gray.100"
                            focusBorderColor="blue.500"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            w={{ base: "100%", md: "auto" }}
                        />
                    </Box>
                </Flex>
            </Flex>

            <SimpleGrid columns={{ base: 1, sm: 2, md: 3, lg: 4, xl: 6 }} spacing={{ base: 4, md: 6 }} px={{ base: 4, md: 8 }}>
                {filteredSongs.slice(0, visibleAlbums).map((album, index) => (
                    <Box
                        key={index}
                        textAlign="center"
                        p={{ base: 2, md: 4 }}
                        bg="	#F2F3F4"
                        borderRadius="md"
                        boxShadow="md"
                        position="relative"
                        _hover={{
                            '.album-image': { transform: 'scale(1.05)' },
                            '.play-button': { opacity: 1 },
                            '.share-button': { opacity: 1, transform: 'translateY(0)' } // Enhance button animation // Show whatsapp share button on hover
                        }}
                        className="hover-zoom" // Add class for hover effect
                    >
                        <Box
                            height={{ base: "150px", md: "200px" }}
                            width={{ base: "150px", md: "200px" }}
                            mx="auto" // Center the image box
                            position="relative"
                            overflow="hidden"
                            borderRadius="md"
                        >
                            <Image
                                src={album.image}
                                alt={album.title}
                                className="album-image"
                                objectFit="cover"
                                width="100%"
                                height="100%"
                                transition="transform 0.3s ease" // Smooth scaling effect
                            />
                            <IconButton
                                icon={currentSong && playingIndex === index ? <TfiControlPause /> : <TfiControlPlay />}
                                colorScheme="teal"
                                aria-label={currentSong && playingIndex === index ? "Pause song" : "Play song"}
                                size="lg"
                                position="absolute"
                                top="50%"
                                left="50%"
                                transform="translate(-50%, -50%)"
                                onClick={() => handlePlayPause(album.song, index)}
                                opacity={0}
                                transition="opacity 0.3s ease"
                                className="play-button" // Add class for play button style
                            />
                            <IconButton
                                icon={<FaWhatsapp />}
                                colorScheme="whatsapp"
                                aria-label="Share on WhatsApp"
                                size="lg"
                                position="absolute"
                                bottom="10%"
                                right="10%"
                                transform="translate(-50%, -50%)"
                                onClick={() => handleShare(album.title)}
                                opacity={0}
                                transition="opacity 0.3s ease"
                                className="share-button"
                                borderRadius="full" // Rounded WhatsApp button
                                bg="white" // White background for contrast
                                color="green.500" // WhatsApp green color
                                boxShadow="lg" // Shadow effect for WhatsApp button
                            />
                        </Box>
                        <Text fontSize={{ base: "md", md: "xl" }} mt={4}>{album.title}</Text>
                        <Text color="gray.500" fontSize={{ base: "sm", md: "md" }}>{album.subtitle}</Text>
                    </Box>
                ))}
            </SimpleGrid>
            {visibleAlbums < filteredSongs.length && (
                <Box textAlign="center" mt={10}>
                    <Button onClick={loadMoreAlbums} colorScheme="teal" size="lg">
                        Load More
                    </Button>
                </Box>
            )}
        </Box>

    );
}

export default AlbumGrid;
