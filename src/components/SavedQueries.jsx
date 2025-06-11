import {
    Box,
    Paper,
    Typography,
    IconButton,
    TextField,
    InputAdornment,
    List,
    ListItem,
    ListItemText,
    Chip,
    Stack,
    Button,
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
    ContentCopy,
} from '@mui/icons-material'

import FilterListIcon from '@mui/icons-material/FilterList';
import PushPinIcon from '@mui/icons-material/PushPin';


const SavedQueries = ({ open, onToggle }) => {
    const categories = ['All', 'HR', 'Finance', 'Procurement']
    const notes = [
        {
            title: 'Oil and Gas Budget',
            content: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed porta arcu quam, at lobortis leo ultricies sit amet. Donec porttitor dui nulla, sed dictum tortor viverra id.',
        },
        {
            title: 'Oil and Gas Budget',
            content: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed porta arcu quam, at lobortis leo ultricies sit amet. Donec porttitor dui nulla, sed dictum tortor viverra id.',
        },
        {
            title: 'Oil and Gas Budget',
            content: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed porta arcu quam, at lobortis leo ultricies sit amet. Donec porttitor dui nulla, sed dictum tortor viverra id.',
        },
        {
            title: 'Oil and Gas Budget',
            content: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed porta arcu quam, at lobortis leo ultricies sit amet. Donec porttitor dui nulla, sed dictum tortor viverra id.',
        },
    ]

    return (
        <Paper
            sx={{
                width: open ? 500 : 0,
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
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Download/> 
                        <Typography variant="h6" sx={{ fontWeight: 600 }}>
                            Saved Queries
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

                <Divider sx={{ my: 1, mx: -3, borderColor: '#e0e0e0' }} />
                <TextField
                    fullWidth
                    variant="outlined"
                    placeholder="Search here..."
                    size="small"
                    sx={{
                        mb: 2,
                        '& .MuiOutlinedInput-root': {
                            bgcolor: '#c0e1f4',
                            borderRadius: 10,
                        }
                    }}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon sx={{ color: '#b1b8bb' }} />
                            </InputAdornment>
                        ),
                        endAdornment: (
                            <InputAdornment position="end">
                                <FilterListIcon sx={{ color: '#b1b8bb' }} />
                            </InputAdornment>
                        ),
                    }}
                />

                <Stack direction="row" spacing={1} sx={{ mb: -1, flexWrap: 'wrap', gap: 1 }}>
                    {categories.map((category) => (
                        <Chip
                            key={category}
                            label={category}
                            variant="filled"
                            size="small"
                            sx={{
                                px: 1,
                                fontWeight: 500,
                                color: '#fff',
                                borderRadius: '16px',
                                bgcolor: '#0087d6',
                                '&:hover': {
                                backgroundColor: '#007ac2',
                                }
                            }}
                        />
                    ))}
                </Stack>
            </Box>

            <List sx={{ flexGrow: 1, overflow: 'auto', px: 2, py: 1 }}>
                {notes.map((note, index) => (
                    <ListItem
                        key={index}
                            sx={{
                            bgcolor: '#fef2cb',
                            borderRadius: 3,
                            mb: 1,
                            px: 2,
                            pt: 1,
                            pb: 0.5,
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'stretch',
                            position: 'relative',
                        }}
                    >
                    `   <Box sx={{ position: 'absolute', top: 8, left: 8 }}>
                            <IconButton size="small" >
                                <PushPinIcon sx={{ fontSize: '1rem', color: '#444' }} />
                            </IconButton>
                        </Box>  
                        <Box sx={{ position: 'absolute', top: 8, right: 8 }}>
                            <Stack direction="row" spacing={1}>
                                <IconButton size="small" sx={{ height: 24, width: 24, bgcolor: '#0087d6', borderRadius: 1 }}>
                                <ContentCopy sx={{ fontSize: '0.8rem', color: '#fff' }} />
                                </IconButton>
                                <IconButton size="small" sx={{ height: 24, width: 24, bgcolor: '#0087d6', borderRadius: 1 }}>
                                <Download sx={{ fontSize: '0.8rem', color: '#fff' }} />
                                </IconButton>
                            </Stack>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 0.5, mt: 0.5 }}>
                            <Typography variant="subtitle2" sx={{ flexGrow: 1, fontWeight: '600', fontSize: 'large'}}>
                                {note.title}
                            </Typography>
                        </Box>
                        <Typography variant="body2">
                            {note.content}
                        </Typography>
                        {/* Bottom Bar: Date + Delete */}
                        <Box sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            mt: 0.5,
                        }}>
                            <Typography variant="caption" sx={{ color: '#aaa' }}>
                                05-06-2025
                            </Typography>
                            <IconButton size="small" sx={{ p: 0.5 }}>
                                <Delete sx={{ fontSize: '1rem', color: '#f08a8a' }} />
                            </IconButton>
                        </Box>

                    </ListItem>
                ))}
            </List>

        </Paper>
    )
}

export default SavedQueries 