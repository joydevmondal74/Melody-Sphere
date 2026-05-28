// src/AlbumPlaylist.jsx
import React from 'react';

const albums = [
    {
        id: 1,
        title: 'Album 1',
        artist: 'Artist 1',
        cover: 'https://via.placeholder.com/150',
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    },
    {
        id: 2,
        title: 'Album 2',
        artist: 'Artist 2',
        cover: 'https://via.placeholder.com/150',
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    },
    // Add more albums as needed
];

const AlbumPlaylist = () => {
    const handlePlay = (audioUrl) => {
        const audio = new Audio(audioUrl);
        audio.play();
    };

    // Inline styles
    const playlistStyle = {
        display: 'flex',
        flexWrap: 'wrap',
        gap: '20px',
        justifyContent: 'center',
        padding: '20px',
    };

    const cardStyle = {
        background: '#fff',
        borderRadius: '8px',
        boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
        textAlign: 'center',
        width: '200px',
        padding: '10px',
    };

    const coverStyle = {
        width: '100%',
        borderRadius: '8px',
    };

    const titleStyle = {
        fontSize: '18px',
        margin: '10px 0 5px',
    };

    const artistStyle = {
        fontSize: '14px',
        color: '#555',
        marginBottom: '10px',
    };

    const buttonStyle = {
        background: '#007bff',
        border: 'none',
        color: '#fff',
        padding: '10px',
        borderRadius: '5px',
        cursor: 'pointer',
        fontSize: '16px',
    };

    const buttonHoverStyle = {
        background: '#0056b3',
    };

    return (
        <div style={playlistStyle}>
            {albums.map((album) => (
                <div key={album.id} style={cardStyle}>
                    <img src={album.cover} alt={album.title} style={coverStyle} />
                    <h3 style={titleStyle}>{album.title}</h3>
                    <p style={artistStyle}>{album.artist}</p>
                    <button
                        onClick={() => handlePlay(album.audioUrl)}
                        style={buttonStyle}
                        onMouseOver={(e) => e.currentTarget.style.background = buttonHoverStyle.background}
                        onMouseOut={(e) => e.currentTarget.style.background = buttonStyle.background}
                    >
                        Play
                    </button>
                </div>
            ))}
        </div>
    );
};

export default AlbumPlaylist;
