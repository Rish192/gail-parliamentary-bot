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
import { Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material'
import {
    ChevronRight,
    Search as SearchIcon,
    FilterList as FilterIcon,
    IosShare,
    Edit,
    Delete,
    Add as AddIcon,
    MoreVert,
    History,
} from '@mui/icons-material'

const SessionList = ({ embedded = false, open, onToggle, sessions, activeSessionID, onSessionSelect, onRename, onDelete, onReset  }) => {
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

    const content = (
        <Box
        sx={{
            flex: 1,
            minHeight: embedded ? 125 : 'auto',
            maxHeight: embedded ? 125 : 'auto',
            overflowY: embedded ? 'auto !important' : 'hidden',
            overflowX: 'hidden',
            ...(embedded && {
            // Chrome, Edge, Safari
            '&::-webkit-scrollbar': {
                width: '4px',
            },
            '&::-webkit-scrollbar-track': {
                background: 'transparent',
            },
            '&::-webkit-scrollbar-thumb': {
                backgroundColor: '#0088d7',
                borderRadius: '3px',
            },
            scrollbarWidth: 'thin',
            scrollbarColor: '#0088d7 transparent',
            }),
        }}>
        <List sx={{
            px: embedded ? 0 : 2,
            py: 1,
        }}>
            {sessions.map(session => {
            const isActive = session.id === activeSessionID;
            return (
                <ListItem
                key={session.id}
                onClick={() => onSessionSelect(session.id)}
                sx={{
                        cursor: 'pointer',
                        borderRadius: 1,
                        mb: 1,
                        px: embedded ? 1 : 2,
                        py: embedded ? 0 : 1,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        bgcolor: isActive ? '#0088d7' : 'transparent',
                        '&:hover': {
                        bgcolor: isActive ? '#0088d7' : '#f5f5f5',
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
                    color: isActive
                        ? (session.name === 'Session 1' ? '#fff' : '#fff')
                        : '#000',
                    }}
                />
                <IconButton size="small" onClick={e => handleMenuClick(e, session.id)} sx={{ color: isActive ? '#fff' : '#000' }}>
                    <MoreVert />
                </IconButton>
                <Menu
                    anchorEl={anchorEl}
                    open={Boolean(anchorEl) && menuSessionId === session.id}
                    onClose={handleMenuClose}
                    PaperProps={{ sx: { bgcolor: '#fff', borderRadius: 1, boxShadow: '0px 4px 8px rgba(18,18,18,0.25)' } }}
                    >
                    <MenuItem onClick={() => { if (confirm('Reset?')) onReset(menuSessionId); handleMenuClose() }}>
                        <History sx={{ fontSize: 20, mr: 1 }} />
                        Reset
                    </MenuItem>
                    <MenuItem
                        onClick={() => {
                        alert('Export clicked!');
                        handleMenuClose();
                        }}
                    >
                        <IosShare sx={{ fontSize: 20, mr: 1 }} />
                        Export
                    </MenuItem>
                    <MenuItem onClick={() => {
                        const newName = prompt('New name?', session.name);
                        if (newName) onRename(menuSessionId, newName);
                        handleMenuClose();
                    }}>
                        <Edit sx={{ fontSize: 20, mr: 1 }} />
                        Rename
                    </MenuItem>
                    <MenuItem 
                        onClick={() => { if (confirm('Delete?')) onDelete(menuSessionId); handleMenuClose() }}
                        sx={{
                            color: '#f44336', 
                            '& svg': { color: '#f44336' }, 
                        }}>
                        <Delete sx={{ fontSize: 20, mr: 1 }} />
                        Delete
                    </MenuItem>
                    </Menu>
                </ListItem>
                )
            })}
            </List>
        </Box>
    )
    if (embedded) {
        return <Box sx={{ px: 2, pt: 1 }}>{content}</Box>
    }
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
                borderLeft: '0.5px solid rgba(255,255,255,0.15)',
                boxShadow: '0px 4px 8px rgba(18,18,18,0.25)',
                borderRadius: '15px',
                zIndex: 1100,
            }}
        >
        {content}
    </Paper>
    )
}

export default SessionList
