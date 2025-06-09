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
    Divider,
    Stack,
} from '@mui/material'
import {
    QuestionAnswer,
    ChevronRight,
    Search as SearchIcon,
    KeyboardArrowRight,
} from '@mui/icons-material'

import FilterListIcon from '@mui/icons-material/FilterList';

const FAQs = ({ open, onToggle }) => {
    const categories = ['All', 'HR', 'Finance', 'Procurement']
    const faqs = [
        {
            question: "What is GAIL's role in India's energy sector?",
            isExpanded: false,
        },
        {
            question: "What initiatives has GAIL undertaken for expanding the natural gas pipeline network?",
            isExpanded: false,
        },
        {
            question: "How does GAIL support government initiatives like 'Make in India' and 'Aatmanirbhar Bharat'?",
            isExpanded: false,
        },
    ]

    return (
        <Paper
            sx={{
                width: open ? 450 : 0,
                marginTop: '2.5vh',
                height: '95vh',
                position: 'fixed',
                right: '1.5vh',
                top: 0,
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
                        <QuestionAnswer /> 
                        <Typography variant="h6" sx={{ fontWeight: 600 }}>
                            FAQs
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

                <Stack direction="row" spacing={0.5} sx={{ mb: -2 }}>
                    {categories.map((category) => (
                        <Chip
                            key={category}
                            label={category}
                            variant={category === 'ALL' ? 'filled' : 'outlined'}
                            sx={{
                                px: 0.5,
                                fontSize: '10px',
                                bgcolor: '#0087d6',
                                color: '#fff',
                            }}
                        />
                    ))}
                </Stack>
            </Box>

            <List sx={{ flexGrow: 1, overflow: 'auto', px: 2, py: 1 }}>
                {faqs.map((faq, index) => (
                    <ListItem
                        key={index}
                        sx={{
                            bgcolor: '#f8eecf',
                            borderRadius: 3,
                            mb: 1,
                            p: 2,
                            cursor: 'pointer',
                            '&:hover': {
                                bgcolor: '#ffd350',
                            },
                        }}
                    >
                        <ListItemText
                            primary={faq.question}
                            primaryTypographyProps={{
                                variant: 'body2',
                                sx: { color: 'text.primary', fontWeight: '600' }
                            }}
                        />
                        <KeyboardArrowRight sx={{ color: '#000' }} />
                    </ListItem>
                ))}
            </List>
        </Paper>
    )
}

export default FAQs 