import { useState } from 'react'
import {
    Box,
    Paper,
    Typography,
    IconButton,
    TextField,
    InputAdornment,
    List,
    ListItem,
    ListItemButton,  
    ListItemText,
    Chip,
    Stack,
    Button,
    Menu,
    MenuItem,
    Divider,
} from '@mui/material'
import {
    ChevronRight,
    Search as SearchIcon,
    FilterList as FilterIcon,
    Download,
    Edit,
    Delete,
    Add as AddIcon,
    MoreVert,
    History,
} from '@mui/icons-material'

const SessionList = ({ open, onToggle, sessions, activeSessionID, onSessionSelect, onRename, onDelete, onReset  }) => {
    const [anchorEl, setAnchorEl] = useState(null);
    const [menuSessionId, setMenuSessionId] = useState(null);
    

    const handleMenuClick = (event, sessionId) => {
        event.stopPropagation();
        setAnchorEl(event.currentTarget);
        setMenuSessionId(sessionId);
    };
    const handleMenuClose = () => {
        setAnchorEl(null);
        setMenuSessionId(null);
    };

    return (
        <Paper
            sx={{
                width: open ? 450 : 0,
                height: '95vh',
                position: 'fixed',
                right: '1.5vh',
                top: '2.5vh',
                bgcolor: 'background.sidebar',
                display: 'flex',
                flexDirection: 'column',
                transition: 'width 0.3s ease',
                overflow: 'hidden',
                borderLeft: '0.5px solid rgba(255, 255, 255, 0.15)',
                boxShadow: '0px 4px 8px rgba(18, 18, 18, 0.25)',
                borderRadius: '15px',
                zIndex: 1100,
            }}
        >
            <Box sx={{
                p: 3,
                position: 'relative',
                bgcolor: 'background.paper',
                borderBottom: '1px solid',
                borderColor: 'divider',
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: -3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <History /> 
                        <Typography variant="h6" sx={{ fontWeight: 600 }}>
                            Recent Sessions
                        </Typography>
                    </Box>
                    {open && (
                        <IconButton
                            onClick={onToggle}
                            sx={{
                                color: 'text.primary',
                                '&:hover': {
                                    bgcolor: 'action.hover',
                                },
                            }}
                        >
                            <ChevronRight />
                        </IconButton>
                    )}
                </Box>
            </Box>
            <Divider sx={{ my: 1, mx: -3, borderColor: '#e0e0e0' }} />
            <List sx={{ flexGrow: 1, overflow: 'auto', px: 2, py: 1 }}>
                {sessions.map(session => {
                    const isActive = session.id === activeSessionID;
                    return (
                    <ListItem
                        key={session.id}
                        onClick={() => onSessionSelect(session.id)}
                        sx={{
                        cursor: 'pointer',
                        color: '#fff',
                        borderRadius: 1,
                        mb: 1,
                        px: 2,
                        py: 1,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        bgcolor: isActive ? '#0088d7' : '#c0e1f4',
                        '&:hover': {
                            bgcolor: isActive ? '#0088d7' : '#79bbe5', 
                        },
                        '&:active': {
                            bgcolor: '#0087d6',
                        },
                        }}
                    >
                        <ListItemText
                        primary={session.name}
                        primaryTypographyProps={{
                            fontWeight: isActive ? 600 : 400,
                        }}
                        />

                        <IconButton
                        size="small"
                        onClick={e => handleMenuClick(e, session.id)}
                        sx={{ color: '#fff' }}
                        >
                        <MoreVert />
                        </IconButton>
                        <Menu
                        anchorEl={anchorEl}
                        open={Boolean(anchorEl) && menuSessionId === session.id}
                        onClose={handleMenuClose}
                        sx={{
                            '& .MuiPaper-root': {
                            bgcolor: 'rgba(164, 191, 255, 0.08)',
                            borderRadius: 1,
                            boxShadow: '0px 4px 8px rgba(18, 18, 18, 0.25)',
                            },
                        }}
                        >
                            <MenuItem
                            onClick={() => {
                            const newName = prompt('New name for this session', session.name)
                            if (newName) onRename(menuSessionId, newName)
                            handleMenuClose()
                            }}
                            >
                                Rename
                            </MenuItem>

                            <MenuItem
                                onClick={() => {
                                if (window.confirm('Are you sure you want to delete this session?'))
                                    onDelete(menuSessionId)
                                handleMenuClose()
                                }}
                            >
                                Delete
                            </MenuItem>

                            <MenuItem
                                onClick={() => {
                                if (window.confirm('Reset this session (clears its draft)?'))
                                    onReset(menuSessionId)
                                handleMenuClose()
                                }}
                            >
                                Reset
                            </MenuItem>

                            <MenuItem onClick={handleMenuClose}>Export</MenuItem>
                        </Menu>
                    </ListItem>
                    )
                })}
                </List>
        </Paper >
    )
}

export default SessionList
