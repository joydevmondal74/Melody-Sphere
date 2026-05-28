import { Box, Text, SimpleGrid, Image } from '@chakra-ui/react';
import Header from './Header';

const albums = [
    { title: 'MONOPOLY MOVES', subtitle: 'King', image: '/images/Monopoly_Moves.jpg' },
    { title: 'EK THA RAJA', subtitle: 'Badshah', image: '/images/Ek-Tha-Raja.jpg' },
    { title: 'Champagne Talk', subtitle: 'King', image: '/images/champagne talk.jpeg' },
    { title: 'Hidden Gems', subtitle: 'Ap Dhillon, Gurinder Gill, Shinda Kahlon', image: '/images/Hidden Gems.jpg' },
    { title: 'New Life', subtitle: 'King', image: '/images/new life.jpeg' }
];

function LatestAlbums() {
    return (
        <Box py={10}>
            <Text fontSize="2xl" textAlign="center" mb={4}>See what's new</Text>
            <Text fontSize="4xl" textAlign="center" fontWeight="bold" mb={8}>LATEST ALBUMS</Text>
            <SimpleGrid
                columns={[1, 2, 3, 4, 5]}
                spacing={[5, 8, 10]}
                px={[4, 8, 12]}
            >
                {albums.map((album) => (
                    <Box
                        textAlign="center"
                        key={album.title}
                        overflow="hidden"
                        position="relative"
                        _hover={{
                            transform: 'scale(1.05)',
                            transition: 'transform 0.3s ease',
                        }}
                    >
                        <Box
                            bg="white"
                            boxShadow="lg"
                            borderRadius="md"
                            overflow="hidden"
                            height={['150px', '200px', '250px']}
                            width={['150px', '200px', '250px']}
                            display="flex"
                            alignItems="center"
                            justifyContent="center"
                            mx="auto" // Centering the box horizontally
                        >
                            <Image
                                src={album.image}
                                alt={album.title}
                                objectFit="cover"
                                width="100%"
                                height="100%"
                            />
                        </Box>
                        <Text fontSize={['md', 'lg', 'xl']} mt={4}>{album.title}</Text>
                        <Text color="gray.500" fontSize={['sm', 'md', 'lg']}>{album.subtitle}</Text>
                    </Box>
                ))}
            </SimpleGrid>
        </Box>
    );
}

export default LatestAlbums;
