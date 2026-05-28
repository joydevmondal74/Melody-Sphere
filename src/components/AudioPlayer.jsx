import { Box, Text, Image, Flex } from '@chakra-ui/react';
import Header from './Header';

function AudioPlayer() {
    return (
        <Box
            py={{ base: 6, md: 10 }} // Adjust padding for mobile and larger screens
            bgImage="url('images/KKbackground.jpg')"
            bgSize="cover"
            bgPosition="center"
            bgRepeat="no-repeat"
            minH="80vh"
            color="white"
        >
            <Flex
                direction={{ base: 'column', md: 'row' }} // Stack items vertically on mobile, horizontally on larger screens
                justify="center"
                align="center"
                px={{ base: 4, md: 8 }} // Adjust padding for mobile and larger screens
                minH="100%"
            >
                <Image
                    src="/images/arijit_singh.jpg"
                    alt="Featured Artist"
                    width={{ base: '80%', md: '50%' }} // Adjust width for mobile and larger screens
                    mb={{ base: 4, md: 0 }} // Add margin below image on mobile
                />
                <Box ml={{ base: 0, md: 10 }} textAlign={{ base: 'center', md: 'left' }}>
                    <Text fontSize={{ base: 'xl', md: '2xl' }} mb={4}>
                        Today's lesson is
                    </Text>
                    <Text mb={6}>
                        Turn up the volume, close your eyes, and let the music take over your soul...
                    </Text>
                    <Flex direction="column" align={{ base: 'center', md: 'flex-start' }}>
                        <Text mb={2}>01. Deewani Mastani</Text>
                        <audio controls>
                            <source src="songs/Deewani Mastani.mp3" type="audio/mpeg" />
                        </audio>
                        <Text mt={4} mb={2}>02. Diamond Ni</Text>
                        <audio controls>
                            <source src="songs/Diamond Ni.mp3" type="audio/mpeg" />
                        </audio>
                    </Flex>
                </Box>
            </Flex>
        </Box>
    );
}

export default AudioPlayer;
