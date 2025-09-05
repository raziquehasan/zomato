import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import '../../styles/reels.css'
import axios from 'axios'
import ReelFeed from '../../components/ReelFeed'

const Saved = () => {
    const [ videos, setVideos ] = useState([])
    const [ isLoading, setIsLoading ] = useState(true)
    const [ isAuthenticated, setIsAuthenticated ] = useState(false)
    const navigate = useNavigate()

    useEffect(() => {
        axios.get("http://localhost:3000/api/food/save", { withCredentials: true })
            .then(response => {
                const savedFoods = response.data.savedFoods.map((item) => ({
                    _id: item.food._id,
                    video: item.food.video,
                    description: item.food.description,
                    likeCount: item.food.likeCount,
                    savesCount: item.food.savesCount,
                    commentsCount: item.food.commentsCount,
                    foodPartner: item.food.foodPartner,
                }))
                setVideos(savedFoods)
                setIsAuthenticated(true)
                setIsLoading(false)
            })
            .catch((error) => {
                console.log("Authentication required for saved items:", error.response?.status)
                setIsAuthenticated(false)
                setIsLoading(false)
            })
    }, [])

    const removeSaved = async (item) => {
        try {
            await axios.post("http://localhost:3000/api/food/save", { foodId: item._id }, { withCredentials: true })
            setVideos((prev) => prev.map((v) => v._id === item._id ? { ...v, savesCount: Math.max(0, (v.savesCount ?? 1) - 1) } : v))
        } catch {
            // noop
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
                Loading your saved content...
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
                    Your Saved Collection 📚
                </h2>
                <p style={{ marginBottom: '30px', color: '#666', maxWidth: '400px' }}>
                    Sign in to view and manage your saved food videos and recipes.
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
            onSave={removeSaved}
            emptyMessage="No saved videos yet."
        />
    )
}

export default Saved