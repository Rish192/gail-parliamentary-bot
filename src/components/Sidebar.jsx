import {
    Drawer,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    ListItemButton,
    Box,
    Typography,
    IconButton,
    useTheme,
    useMediaQuery,
    Divider,
} from '@mui/material'
import {
    Home,
    DataUsage,
    Settings,
    QuestionAnswer,
    GetApp,
    Note,
    History,
    AccountCircle,
    Help,
    ChevronLeft
} from '@mui/icons-material'

import DifferenceIcon from '@mui/icons-material/Difference';
import EditNoteIcon from '@mui/icons-material/EditNote';
import { MenuType } from '../constants/menuTypes'
import RecentSessions from './RecentSessions'
import FilePresentIcon from '@mui/icons-material/FilePresent';

const drawerWidth = 240
const collapsedWidth = 56

const menuItems = [
    { text: 'Notepad',  icon: <EditNoteIcon />, type: 'TOGGLE_NOTEPAD' },
    { text: 'Home', icon: <Home />, type: MenuType.NONE },
    //{ text: 'Formulate', icon: <DataUsage />, type: MenuType.FORMULATE },
    //{ text: 'Document Ingestion', icon: <DataUsage />, type: MenuType.DOCUMENT_INGESTION },
    //{ text: 'AI Configuration', icon: <Settings />, type: MenuType.AI_CONFIGURATION },
    { text: 'New Session', icon: <DifferenceIcon/>, type: 'NEW_SESSION' },
    { text: 'Saved Notes', icon: <Note />, type: MenuType.SAVED_NOTES },
    { text: 'Doc Management', icon: <FilePresentIcon />, type: '', disabled: true},    
    { text: 'FAQs', icon: <QuestionAnswer />, type: MenuType.FAQS },
    { text: 'Saved Queries', icon: <GetApp />, type: MenuType.SAVED_QUERIES },
    //{ text: 'Session Log', icon: <History />, type: MenuType.SESSION_LOG },
]

const bottomMenuItems = [
    { text: 'Profile', icon: <AccountCircle />, type: MenuType.NONE },
    { text: 'Support', icon: <Help />, type: MenuType.NONE },
]

const Sidebar = ({ open, handleDrawerToggle, onMenuClick, onNotepadToggle, activeMenu , showNotepad,
    sessions,
    activeSessionID,
    onSessionSelect,
    onRename,
    onDelete,
    onReset, }) => {
    const theme = useTheme()
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'))

    const handleMenuItemClick = (menuType) => {
        if (menuType === 'TOGGLE_NOTEPAD') {
            if (typeof onNotepadToggle === 'function') {
                onNotepadToggle()
            }
            return
        }

        if (menuType === 'NEW_SESSION') {
            if (typeof onMenuClick === 'function') {
                onMenuClick('NEW_SESSION')
            }
            return
        }
        if (menuType !== MenuType.NONE) {
            onMenuClick(menuType)
        }
    }

    const handleMenuClick = (menuType) => {
        if (menuType === 'NEW_SESSION') {
            setMessages([]);          
            setMessage('');           
            setActiveRightMenu(null); 
            return;
        }
        setActiveRightMenu(menuType);
    };

    const renderMenuItem = (item) => (
        <ListItemButton
            onClick={item.disabled ? undefined : () => handleMenuItemClick(item.type)}
        disabled={item.disabled}
            selected={item.type === 'TOGGLE_NOTEPAD' ? showNotepad : activeMenu === item.type}
            sx={{
                pl: 2,
                borderLeft: (item.type === 'TOGGLE_NOTEPAD' ? showNotepad : activeMenu === item.type)
                    ? '6px solid #303030'
                    : '4px solid transparent',
                bgcolor: 'transparent',
                '&:hover': {
                    bgcolor: 'transparent',
                },
                '&.Mui-selected': {
                    bgcolor: 'transparent',
                },
                '&.Mui-selected:hover': {
                    bgcolor: 'transparent',
                },
            }}
        >
            <ListItemIcon sx={{ color: 'inherit' }}>
                {item.type === 'TOGGLE_NOTEPAD' ? (
                    <Box
                        sx={{
                            bgcolor: '#FFD95C',
                            color: '#081A33',
                            borderRadius: '50%',
                            p: 1,
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            width: 32,
                            height: 32,
                        }}
                    >
                        <EditNoteIcon fontSize="small" />
                    </Box>
                ) : (
                    item.icon
                )}
            </ListItemIcon>
            <ListItemText
                primary={item.text}
                sx={{
                    '& .MuiListItemText-primary': {
                        color: item.type === 'TOGGLE_NOTEPAD'
                            ? '#303030'
                            : activeMenu === item.type
                            ? '#303030'
                            : '#081A3366',
                        fontWeight: item.type === 'TOGGLE_NOTEPAD' ? 600 : (activeMenu === item.type ? 600 : 300),
                    },
                }}
            />
        </ListItemButton>
    )

    const drawer = (
        <>
            <Box sx={{ px: 2, py: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
                <img src="/gail_logo.png" alt="Logo" style={{ width: 40, height: 40 }} />
                {open && (
                    <>
                    <Typography
                        variant="h6"
                        sx={{
                            fontWeight: 600,
                            fontSize: '16px',
                            color: '#000000',
                            whiteSpace: 'nowrap',
                        }}
                    >
                        GAIL (India)
                    </Typography>
                    <IconButton
                        onClick={handleDrawerToggle}
                        sx={{
                            position: 'absolute',
                            right: 8,
                            color: '#000000',
                            '&:hover': {
                                bgcolor: 'action.hover',
                            },
                        }}
                    >
                        <ChevronLeft />
                    </IconButton>
                </>
                )}
            </Box>
        
            <Box sx={{ px: 2, pb: 2, mx: -2 }}>
                <RecentSessions
                    embedded
                    open={open}                          
                    onToggle={handleDrawerToggle}       
                    sessions={sessions}
                    activeSessionID={activeSessionID}
                    onSessionSelect={onSessionSelect}
                    onRename={onRename}
                    onDelete={onDelete}
                    onReset={onReset}
                    />
            </Box>

            <Divider sx={{ mx: 2, my: 1, borderColor: '#e0e0e0' }} />
            <List>
                {/* Section 1: Home */}
                <ListItem disablePadding>{renderMenuItem(menuItems[0])}</ListItem>

                <Divider sx={{ mx: 2, my: 1, borderColor: '#e0e0e0' }} />


                {/* Section 2: Data Ingestion, AI Configuration, FAQs */}
                {menuItems.slice(1, 4).map((item) => (
                    <ListItem key={item.text} disablePadding>
                        {renderMenuItem(item)}
                    </ListItem>
                ))}

                <Divider sx={{ mx: 2, my: 1, borderColor: '#e0e0e0' }} />


                {/* Section 3: Saved Queries to Session Log */}
                {menuItems.slice(4).map((item) => (
                    <ListItem key={item.text} disablePadding>
                        {renderMenuItem(item)}
                    </ListItem>
                ))}
                <Divider sx={{ mx: 2, my: 1, borderColor: '#e0e0e0' }} />
            </List>

            <Box sx={{ mt: 'auto' }}>
                <List>
                    {bottomMenuItems.map((item) => (
                        <ListItem key={item.text} disablePadding>
                            <ListItemButton>
                                <ListItemIcon sx={{ color: activeMenu === item.type ? '#303030' : '#081A3366' }}>
                                    {item.icon}
                                </ListItemIcon>
                                <ListItemText
                                    primary={item.text}
                                    sx={{
                                        '& .MuiListItemText-primary': {
                                            color: '#081A3366',
                                        },
                                    }}
                                />
                            </ListItemButton>
                        </ListItem>
                    ))}
                </List>
            </Box>
        </>
    )

    return (
        <Box
            component="nav"
            sx={{
                width: { sm: open ? drawerWidth : collapsedWidth},
                flexShrink: { sm: 0 },
                overflowX: 'hidden',
                transition: theme.transitions.create('width', {
                    easing: theme.transitions.easing.sharp,
                    duration: theme.transitions.duration.enteringScreen,
                }),
            }}
        >
            <Drawer
                variant={isMobile ? 'temporary' : 'permanent'}
                open={isMobile ? open : true}
                onClose={handleDrawerToggle}
                ModalProps={{
                    keepMounted: true,
                }}
                sx={{
                    '& .MuiDrawer-paper': {
                        marginTop: '2.5vh',
                        height: '95vh',
                        marginLeft: '1.5vh',
                        boxSizing: 'border-box',
                        width: open ? drawerWidth : collapsedWidth,
                        bgcolor: '#FFFFFF',
                        borderRight: '0.5px solid rgba(255, 255, 255, 0.15)',
                        boxShadow: '0px 4px 8px rgba(18, 18, 18, 0.25)',
                        borderRadius: '15px',
                        transform: !open ? `translateX(-${drawerWidth - collapsedWidth}px)` : 'none',
                        transition: theme.transitions.create('transform', {
                            easing: theme.transitions.easing.sharp,
                            duration: theme.transitions.duration.enteringScreen,
                        }),
                        overflowX: 'hidden',
                    },
                }}
            >
                {drawer}
            </Drawer>
        </Box>
    )
}

export default Sidebar
