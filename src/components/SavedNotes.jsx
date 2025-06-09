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
    Tooltip,
    Divider
} from '@mui/material'
import {
    ChevronRight,
    Search as SearchIcon,
    FilterList as FilterIcon,
    Download,
    Edit,
    Delete,
    Note,
    Add as AddIcon,
} from '@mui/icons-material'

const SavedNotes = ({ open, onToggle }) => {
    const categories = ['All', 'HR', 'Finance', 'Procurement']
    const notes = [
        {
            title: 'Note 1',
            content: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed porta arcu quam, at lobortis leo ultricies sit amet. Donec porttitor dui nulla, sed dictum tortor viverra id.',
        },
        {
            title: 'Note 2',
            content: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed porta arcu quam, at lobortis leo ultricies sit amet. Donec porttitor dui nulla, sed dictum tortor viverra id.',
        },
        {
            title: 'Note 3',
            content: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed porta arcu quam, at lobortis leo ultricies sit amet. Donec porttitor dui nulla, sed dictum tortor viverra id.',
        },
        {
            title: 'Note 4',
            content: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed porta arcu quam, at lobortis leo ultricies sit amet. Donec porttitor dui nulla, sed dictum tortor viverra id.',
        },
    ]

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
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Note /> 
                        <Typography variant="h6" sx={{ fontWeight: 600 }}>
                            Saved Notes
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
                                <IconButton size="small">
                                    <FilterIcon sx={{ color: '#b1b8bb' }}/>
                                </IconButton>
                            </InputAdornment>
                        )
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
                            },
                        }}
                        />
                    ))}
                    <Tooltip title="Add Category" arrow>
                        <IconButton
                        size="small"
                        sx={{
                            backgroundColor: '#0087d6',
                            color: '#fff',
                            width: 24,
                            height: 24,
                            borderRadius: '50%',
                            boxShadow: 1,
                            '&:hover': {
                            backgroundColor: '#007ac2',
                            },
                        }}
                        >
                        <AddIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                    </Tooltip>
                </Stack>

            </Box>

            <List sx={{ flexGrow: 1, overflow: 'auto', px: 2, py: 1 }}>
                {notes.map((note, index) => (
                    <ListItem
                        key={index}
                        sx={{
                            bgcolor: '#f8eecf',
                            borderRadius: 1,
                            mb: 1,
                            p: 2,
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'stretch',
                        }}
                    >
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                            <Typography variant="subtitle2" sx={{ flexGrow: 1, fontWeight: '600', fontSize: 'large' }}>
                                {note.title}
                            </Typography>
                            <Stack direction="row" spacing={1}>
                                <IconButton size="smaller" sx={{height: 24, width: 24, bgcolor: '#0087d6',  borderRadius: 1,}}>
                                    <Download sx={{ fontSize: '0.8rem' ,color: '#fff', }} />
                                </IconButton>
                                <IconButton size="small" sx={{height: 24, width: 24, bgcolor: '#0087d6',  borderRadius: 1,}}>
                                    <Edit sx={{ fontSize: '0.8rem' ,color: '#fff'}} />
                                </IconButton>
                                <IconButton size="small" sx={{height: 24, width: 24, bgcolor: '#0087d6',  borderRadius: 1,}}>
                                    <Delete sx={{ fontSize: '0.8rem' ,color: '#fff'}} />
                                </IconButton>
                            </Stack>
                        </Box>
                        <Typography variant="body2">
                            {note.content}
                        </Typography>
                    </ListItem>
                ))}
            </List>

            <Box sx={{ p: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                <Button
                    variant="contained"
                    sx={{
                        borderRadius: 2,
                        textTransform: 'none',
                        mx: 'auto',
                        display: 'block',
                        color: '#fff',
                        bgcolor: '#0087d6'
                    }}
                >
                    Save and update
                </Button>
            </Box>
        </Paper>
    )
}

export default SavedNotes 