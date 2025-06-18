import { Paper, Box, Typography, IconButton, } from '@mui/material'

import { useState } from 'react'

import mainFullIcon from '../assets/mainFull.png'
import expandIcon from '../assets/75.png'
import collapseIcon from '../assets/25.png'
import formulateFullIcon from '../assets/formulateFull.png'
// import collapseIcon from '../assets/collapse.png'
// import expandIcon   from '../assets/expand.png'
// import fullscreenIcon from '../assets/full.png'
import AspectRatioIcon from '@mui/icons-material/AspectRatio'

const TopPanel = ({ layoutMode, leftSidebarOpen, setLayoutMode}) => {

    const [showLayoutIcons, setShowLayoutIcons] = useState(false)
    const toggleLayoutIcons = () => setShowLayoutIcons(v => !v)
return (
    <Box
            sx={{
                position: 'fixed',
                //border: '1px solid black',
                top: '2.5vh',
                marginLeft: '1vh',
                right: '1vh',
                width: leftSidebarOpen ? '84vw' : '95vw',
                transition: 'width 0.3s ease',
                height: '6vh',
                display: 'flex',
                justifyContent: 'space-between',
                gap: 1,
                alignItems: 'center',
                px: '0.5vh', 
                zIndex: 1000,
                bgcolor:'none'
            }}
        >
            {/* Left Paper */}
            <Paper
                elevation={1}
                sx={{
                    height: '100%',
                    width: '96%',
                    borderRadius: '15px',
                    bgcolor: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                }}
            >
                <Box sx={{
                    ml: 2,
                }}>
                    <Typography variant="subtitle1" 
                    sx={{ fontWeight: 600, fontSize: 16, color: '#081A33'}}>
                        Parliamentary Bot
                    </Typography>
                </Box>
            </Paper>

            {/* Right Paper */}
            <Paper
                elevation={1}
                sx={{
                    height: '100%',
                    width: showLayoutIcons ? '15%' : '4%',
                    borderRadius: '15px',
                    bgcolor: '#FFFFFF',
                    display: 'flex',
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                    position: 'relative',
                    overflow: 'hidden',
                    px: 2,
                    transition: 'width 0.3s ease'
                }}
            >
                <Box sx={{ display: 'flex', position: 'absolute'  }}>
                    {showLayoutIcons && (
                        <Box sx={{display: 'flex', gap: leftSidebarOpen ? 0.5 : 1, mr: leftSidebarOpen ? 1 : 1.5}}>
                        <IconButton size="small" onClick={() => setLayoutMode('fullscreenMain')}>
                            <img src={mainFullIcon} alt="Expand Main / Collapse Formulate" style={{ width: 20, height: 20 }} />
                        </IconButton>
                        <IconButton size="small" onClick={() => setLayoutMode('expand')}>
                            <img src={expandIcon} alt="Expand Main / Collapse Formulate" style={{ width: 20, height: 20 }} />
                        </IconButton>
                        <IconButton size="small" onClick={() => setLayoutMode('collapse')}>
                            <img src={collapseIcon} alt="Collapse Main / Expand Formulate" style={{ width: 20, height: 20 }} />
                        </IconButton>
                        <IconButton size="small" onClick={() => setLayoutMode('fullscreenFormulate')}>
                            <img src={formulateFullIcon} alt="Collapse Main / Expand Formulate" style={{ width: 20, height: 20 }} />
                        </IconButton>
                        </Box>
                    )}
                    <IconButton 
                        size="small" 
                        onClick={toggleLayoutIcons} 
                        sx={{
                            backgroundColor: '#ffd24e',
                            color: '#081A33',
                            borderRadius: 1,
                            '&:hover': {
                                backgroundColor: '#FFD700',
                            },
                        }}>
                        <AspectRatioIcon fontSize="small" style={{ width: 20, height: 20 }} />
                    </IconButton>
                </Box>
            </Paper>
        </Box>
  )
}

export default TopPanel