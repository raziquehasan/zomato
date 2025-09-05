import React, { useEffect, useState } from 'react'
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import '../../styles/reels.css'
import ReelFeed from '../../components/ReelFeed'

const Home = () => {
    const [ videos, setVideos ] = useState([])
    const [ isLoading, setIsLoading ] = useState(true)
    const [ isAuthenticated, setIsAuthenticated ] = useState(false)
    const navigate = useNavigate()

    useEffect(() => {
        // Add a small delay to ensure cookies are properly set after registration
        const checkAuth = async () => {
            try {
                const response = await axios.get("http://localhost:3000/api/food", { withCredentials: true })
                console.log("Food data loaded:", response.data);
                setVideos(response.data.foodItems)
                setIsAuthenticated(true)
                setIsLoading(false)
            } catch (error) { 
                console.log("Authentication required:", error.response?.status)
                setIsAuthenticated(false)
                setIsLoading(false)
            }
        }

        // Small delay to ensure cookies are set after registration/login
        const timer = setTimeout(checkAuth, 100)
        return () => clearTimeout(timer)
    }, [])

    // Using local refs within ReelFeed; keeping map here for dependency parity if needed

    async function likeVideo(item) {
        if (!isAuthenticated) {
            navigate('/user/login')
            return
        }

        try {
            const response = await axios.post("http://localhost:3000/api/food/like", { foodId: item._id }, {withCredentials: true})

            if(response.data.like){
                console.log("Video liked");
                setVideos((prev) => prev.map((v) => v._id === item._id ? { ...v, likeCount: v.likeCount + 1 } : v))
            }else{
                console.log("Video unliked");
                setVideos((prev) => prev.map((v) => v._id === item._id ? { ...v, likeCount: v.likeCount - 1 } : v))
            }
        } catch (error) {
            console.log("Error liking video:", error)
        }
    }

    async function saveVideo(item) {
        if (!isAuthenticated) {
            navigate('/user/login')
            return
        }

        try {
            const response = await axios.post("http://localhost:3000/api/food/save", { foodId: item._id }, { withCredentials: true })
            
            if(response.data.save){
                setVideos((prev) => prev.map((v) => v._id === item._id ? { ...v, savesCount: v.savesCount + 1 } : v))
            }else{
                setVideos((prev) => prev.map((v) => v._id === item._id ? { ...v, savesCount: v.savesCount - 1 } : v))
            }
        } catch (error) {
            console.log("Error saving video:", error)
        }
    }

    // Show loading state
    if (isLoading) {
        return (
            <div style={{ 
                display: 'flex', 
                justifyContent: 'center', 
                alignItems: 'center', 
                height: '100vh',
                fontSize: '18px',
                color: '#666'
            }}>
                Loading delicious content...
            </div>
        )
    }

    // Show login prompt if not authenticated
    if (!isAuthenticated) {
        return (
            <div style={{ 
                display: 'flex', 
                flexDirection: 'column',
                justifyContent: 'center', 
                alignItems: 'center', 
                height: '100vh',
                padding: '20px',
                textAlign: 'center'
            }}>
                <h2 style={{ marginBottom: '20px', color: '#333' }}>
                    Welcome to Food Discovery! 🍕
                </h2>
                <p style={{ marginBottom: '30px', color: '#666', maxWidth: '400px' }}>
                    Sign in to discover amazing food content, like your favorites, and save recipes for later.
                </p>
                <div style={{ display: 'flex', gap: '15px' }}>
                    <button 
                        onClick={() => navigate('/user/login')}
                        style={{
                            padding: '12px 24px',
                            backgroundColor: '#ff6b6b',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            fontSize: '16px',
                            cursor: 'pointer',
                            fontWeight: '500'
                        }}
                    >
                        Sign In
                    </button>
                    <button 
                        onClick={() => navigate('/user/register')}
                        style={{
                            padding: '12px 24px',
                            backgroundColor: 'transparent',
                            color: '#ff6b6b',
                            border: '2px solid #ff6b6b',
                            borderRadius: '8px',
                            fontSize: '16px',
                            cursor: 'pointer',
                            fontWeight: '500'
                        }}
                    >
                        Create Account
                    </button>
                </div>
            </div>
        )
    }

    return (
        <ReelFeed
            items={videos}
            onLike={likeVideo}
            onSave={saveVideo}
            emptyMessage="No videos available."
        />
    )
}

export default Home