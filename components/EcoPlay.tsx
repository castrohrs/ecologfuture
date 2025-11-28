import React, { useState, useEffect, useRef } from 'react';

// Extend the Window interface to include the YouTube API callback and player object
declare global {
    interface Window {
        onYouTubeIframeAPIReady: () => void;
        YT: any;
    }
}

const EcoPlay: React.FC = () => {
    const [videoUrl, setVideoUrl] = useState('');
    const [videoId, setVideoId] = useState('jfKfPfyJRdk'); // Default video
    const playerRef = useRef<any>(null);

    // Function to extract video ID from various YouTube URL formats
    const getYouTubeId = (url: string) => {
        let ID = '';
        const urlObj = new URL(url);
        if (urlObj.hostname === 'youtu.be') {
            ID = urlObj.pathname.slice(1);
        } else if (urlObj.hostname === 'www.youtube.com' || urlObj.hostname === 'youtube.com') {
            ID = urlObj.searchParams.get('v') || '';
        }
        return ID;
    };

    const handleLoadVideo = () => {
        try {
            const id = getYouTubeId(videoUrl);
            if (id) {
                setVideoId(id);
                playerRef.current?.loadVideoById(id);
            } else {
                alert('URL do YouTube inválida.');
            }
        } catch (error) {
            alert('URL inválida. Por favor, insira uma URL completa do YouTube.');
        }
    };
    
    useEffect(() => {
        // This function will be called by the YouTube API script
        window.onYouTubeIframeAPIReady = () => {
            playerRef.current = new window.YT.Player('youtube-player', {
                height: '100%',
                width: '100%',
                videoId: videoId,
                playerVars: {
                    'playsinline': 1,
                    'autoplay': 0,
                    'controls': 1,
                    'modestbranding': 1,
                },
            });
        };
        
        // If the API is already loaded, initialize the player
        if (window.YT && window.YT.Player) {
            window.onYouTubeIframeAPIReady();
        }

    }, [videoId]);


    return (
        <div className="bg-bg-card rounded-lg p-5 shadow-lg flex flex-col h-[calc(100vh-200px)]">
             <h2 className="text-2xl font-bold text-light mb-4 flex items-center gap-3">
                <i className="fab fa-youtube text-red-500"></i> EcoPlay - Player de Mídia
            </h2>

            <div className="flex flex-col sm:flex-row gap-2 mb-4">
                <input 
                    type="text"
                    value={videoUrl}
                    onChange={e => setVideoUrl(e.target.value)}
                    placeholder="Cole o link do YouTube aqui..."
                    className="flex-grow p-3 bg-bg-main border border-border-color rounded-md text-light focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <button onClick={handleLoadVideo} className="px-5 py-3 bg-primary text-white font-semibold rounded-md hover:bg-opacity-90 flex items-center justify-center gap-2">
                    <i className="fas fa-play"></i> Carregar Vídeo
                </button>
            </div>
            
            <div className="flex-grow w-full rounded-lg overflow-hidden bg-black">
                <div id="youtube-player" className="w-full h-full"></div>
            </div>

            <div className="flex justify-center items-center gap-4 mt-4 p-4 bg-bg-main rounded-lg">
                <button onClick={() => playerRef.current?.playVideo()} className="control-btn bg-green-600 hover:bg-green-700">
                    <i className="fas fa-play"></i> Play
                </button>
                 <button onClick={() => playerRef.current?.pauseVideo()} className="control-btn bg-yellow-500 hover:bg-yellow-600">
                    <i className="fas fa-pause"></i> Pause
                </button>
                 <button onClick={() => playerRef.current?.stopVideo()} className="control-btn bg-red-600 hover:bg-red-700">
                    <i className="fas fa-stop"></i> Stop
                </button>
            </div>
            <style>{`
                .control-btn {
                    padding: 1rem 2rem;
                    border: none;
                    border-radius: 8px;
                    font-weight: 600;
                    color: white;
                    cursor: pointer;
                    transition: all 0.2s ease;
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                }
                .control-btn:hover {
                    transform: scale(1.05);
                }
            `}</style>
        </div>
    );
};

export default EcoPlay;