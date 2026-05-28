import { Box, Flex, Text, Button, Link } from '@chakra-ui/react';
import backgroundImage from './images/background.jpg';

function Header() {
    return (
        <Box bg="black"
            color="white"
            py={4}
            backgroundImage={`url(${backgroundImage})`}
            backgroundSize="cover"
            backgroundPosition="center"
            backgroundRepeat="no-repeat">
            <Flex justify="space-between" align="center" px={8}>
                <Text fontSize="2xl" fontWeight="bold">Melody Sphere</Text>
                <Flex>
                    <Link href="#" ml={3}>Home</Link>
                    <Link href="#" ml={3}>Albums</Link>
                    <Link href="#" ml={3}>Events</Link>
                    <Link href="#" ml={3}>Playlist</Link>
                    <Link href="#" ml={3}>Contact</Link>
                    <Link href="#" ml={3}>Login</Link>
                    {/* <Link href="#" mx={2}>Login/Register</Link> */}
                </Flex>
            </Flex>
            <Box textAlign="center" mt={10}>
                <Text fontSize="4xl">LATEST ALBUM</Text>
                <Text fontSize="6xl" fontWeight="bold">T Series Music</Text>
                <Button mt={6} colorScheme="teal">Discover</Button>
            </Box>
        </Box>
    );
}

export default Header;
