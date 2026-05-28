import { Box, Text, Flex, Input, Textarea, Button, useToast } from '@chakra-ui/react';
import { useState } from 'react';

function FooterWithContact() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        message: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const toast = useToast();

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prevState => ({
            ...prevState,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Validation
        if (!formData.name || !formData.email || !formData.subject || !formData.message) {
            toast({
                title: 'Error',
                description: 'Please fill in all fields',
                status: 'error',
                duration: 3000,
                isClosable: true,
            });
            return;
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            toast({
                title: 'Error',
                description: 'Please enter a valid email address',
                status: 'error',
                duration: 3000,
                isClosable: true,
            });
            return;
        }

        setIsSubmitting(true);
        
        try {
            // Simulate form submission (in a real app, you would send this to a backend API)
            console.log('Form Data:', formData);
            
            // Show success message
            toast({
                title: 'Success',
                description: 'Your message has been sent successfully!',
                status: 'success',
                duration: 3000,
                isClosable: true,
            });

            // Reset form
            setFormData({
                name: '',
                email: '',
                subject: '',
                message: ''
            });
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Something went wrong. Please try again.',
                status: 'error',
                duration: 3000,
                isClosable: true,
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Box
            py={10}
            bgImage="url('/images/CoverBG.jpg')"
            bgSize="cover"
            bgPosition="center"
            color="white"
            bgRepeat="no-repeat"
        >
            <Box px={8} textAlign="center">
                <Text fontSize="2xl" mb={6} fontWeight="bold">Get in Touch</Text>
                <Flex direction="column" maxW="600px" mx="auto" as="form" onSubmit={handleSubmit}>
                    <Input
                        placeholder="Name"
                        mb={4}
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        bg="rgba(255, 255, 255, 0.9)"
                        color="black"
                        _placeholder={{ color: 'gray.500' }}
                    />
                    <Input
                        placeholder="E-mail"
                        mb={4}
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        bg="rgba(255, 255, 255, 0.9)"
                        color="black"
                        _placeholder={{ color: 'gray.500' }}
                    />
                    <Input
                        placeholder="Subject"
                        mb={4}
                        name="subject"
                        value={formData.subject}
                        onChange={handleInputChange}
                        bg="rgba(255, 255, 255, 0.9)"
                        color="black"
                        _placeholder={{ color: 'gray.500' }}
                    />
                    <Textarea
                        placeholder="Message"
                        mb={4}
                        name="message"
                        value={formData.message}
                        onChange={handleInputChange}
                        bg="rgba(255, 255, 255, 0.9)"
                        color="black"
                        _placeholder={{ color: 'gray.500' }}
                    />
                    <Button
                        colorScheme="teal"
                        mx="auto"
                        display="block"
                        type="submit"
                        isLoading={isSubmitting}
                    >
                        Send
                    </Button>
                </Flex>
            </Box>
            <Box textAlign="center" mt={10}>
                <Text fontSize="xl" fontWeight="bold">Melody Sphere</Text>
                <Text fontSize="sm">Copyright ©2024 All rights reserved</Text>
            </Box>
        </Box>
    );
}

export default FooterWithContact;
