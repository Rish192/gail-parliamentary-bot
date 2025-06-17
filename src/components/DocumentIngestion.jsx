import React, { useState, useEffect,  useRef } from 'react'
import axios from 'axios'
import {
    Box,
    Paper,
    Typography,
    TextField,
    Button,
    Divider,
    List,
    ListItem,
    ListItemText,
    IconButton,
    InputAdornment,
    Chip,
    Stack,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    MenuItem,
    Tooltip,
    Dialog, DialogTitle, DialogContent, DialogActions,
    Snackbar, Fade,
} from '@mui/material'
import {
    CloudUpload,
    Delete,
    ChevronRight,
    Search as SearchIcon,
    FilterList as FilterIcon,
    Add as AddIcon,
    ExpandMore as ExpandMoreIcon,
} from '@mui/icons-material'
import FilterListIcon from '@mui/icons-material/FilterList'
import AspectRatioIcon from '@mui/icons-material/AspectRatio';
import CloseFullscreenIcon from '@mui/icons-material/CloseFullscreen';
import FilePresentIcon from '@mui/icons-material/FilePresent'

const DocumentIngestion = ({ open, onToggle }) => {
    
    const [isWide, setIsWide] = useState(false);
    const [searchTerm, setSearchTerm] = useState('')
    const [documentList, setDocumentList] = useState({})
    const categoryOptions = ['All', 'Lok Sabha', 'Rajya Sabha', 'COPU', 'Standing Committee']
    const [selectedCategory, setSelectedCategory] = useState('All')
    const [uploadSource,   setUploadSource]   = useState('Lok Sabha')
    const fileInputRef = useRef(null)
    const [openDeleteDialog, setOpenDeleteDialog]     = useState(false);
    const [dialogDocName,    setDialogDocName]        = useState(null);
    const [uploadSnackOpen,  setUploadSnackOpen]      = useState(false);

    const handleDeleteDoc = async (docName) => {
    try {
            await axios.post(
                `${import.meta.env.VITE_CHAT_API_URL}/deactivate-documents`,
                { document_names: [docName] }
            );
        } catch (error) {
            console.error('Error deactivating document', error);
        } finally {
            setOpenDeleteDialog(false);
            setDialogDocName(null);
            await fetchDocuments();
    }
};

    const confirmDeleteDoc = () => {
      if (dialogDocName) {
        handleDeleteDoc(dialogDocName);
        }
    };

    const fetchDocuments = async () => {
        try {
            const { data } = await axios.get(
                `${import.meta.env.VITE_CHAT_API_URL}/list-documents`
            )
            setDocumentList(data.document_list || {})
        } catch (err) {
            console.error('Error loading documents', err)
        }
    }

    useEffect(() => {
        fetchDocuments()
    }, [])

    const handleUploadFiles = async (e) => {
        const files = Array.from(e.target.files)
        const tooBig = files.filter(f => f.size > 10 * 1024 * 1024)
        if (tooBig.length) {
            alert(`These file(s) exceed 10 MB and won’t be uploaded:\n${tooBig.map(f=>f.name).join('\n')}`)
            e.target.value = null
            return
        }
        const formData = new FormData()
        files.forEach(f => formData.append('files', f))
        formData.append('source', uploadSource)
        try {
        await axios.post(
            `${import.meta.env.VITE_CHAT_API_URL}/upload-docs`,
            formData,
            { headers: { 'Content-Type': 'multipart/form-data' } }
        )
        await fetchDocuments()
        setUploadSnackOpen(true)
        } catch (err) {
        console.error('Error uploading files', err)
        } finally {
        e.target.value = null
        }
    }

    const categories = ['HR', 'Finance', 'Group 1', 'Group 2']
    return (
        <Paper
            sx={{
                width: open ? (isWide ? 900 : 500) : 0,
                height: '93vh',
                position: 'fixed',
                right: '3.5vh',
                top: '3.5vh',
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
                bgcolor: 'background.sidebar',
                borderBottom: '1px solid',
                borderColor: 'divider',
            }}>

                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <FilePresentIcon sx={{color: '#081A33'}}/>
                        <Typography variant="h6" sx={{ fontWeight: 600, color: '#081A33' }}>
                            Document Management
                        </Typography>
                    </Box>
                    {open && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <IconButton
                                onClick={() => setIsWide(prev => !prev)}
                                sx={{
                                    color: 'text.primary',
                                    '&:hover': { bgcolor: 'action.hover' },
                                }}
                            >
                                {isWide ?
                                <Tooltip title="Collapse" placement="left" arrow> 
                                <CloseFullscreenIcon sx={{color: '#081A33'}}/> 
                                </Tooltip>: 
                                <Tooltip title="Expand" placement="left" arrow>
                                <AspectRatioIcon sx={{color: '#081A33'}}/>
                                </Tooltip>}
                            </IconButton>
                            <IconButton
                                onClick={onToggle}
                                sx={{
                                    color: '#081A33',
                                    '&:hover': {
                                        bgcolor: 'action.hover',
                                    },
                                }}
                            >
                                <Tooltip title="Close" placement="bottom" arrow>
                                <ChevronRight />
                                </Tooltip>
                            </IconButton>
                        </Box>
                    )}

                </Box>
                <Divider sx={{ my: 1, mx: -3, borderColor: '#e0e0e0' }} />
                
                                    {/* --- CATEGORY DROPDOWN FOR UPLOAD --- */}
                    <TextField
                    select
                    label="Source"
                    value={uploadSource}
                    onChange={e => setUploadSource(e.target.value)}
                    size="small"
                    sx={{
                        mt: 2,
                        mb: 2,
                        width: '100%',
                        '& label': {
                        color: '#081A33', // Label color
                        fontWeight: 500,
                        },
                        '& label.Mui-focused': {
                        color: '#081A33', // Focused label color
                        },
                        '& .MuiOutlinedInput-root': {
                        bgcolor: '#fff', // Background of dropdown
                        borderRadius: 2,
                        '& fieldset': {
                            borderColor: '#FFD95C', // Default border
                        },
                        '&:hover fieldset': {
                            borderColor: '#FEC636', // Hover border
                        },
                        '&.Mui-focused fieldset': {
                            borderColor: '#EDCC09', // Focus border
                        },
                        '& .MuiSelect-icon': {
                            color: '#081A33', // your desired icon color
                        },
                        },
                    }}
                    SelectProps={{
                        MenuProps: {
                        PaperProps: {
                            sx: {
                            bgcolor: '#FFFBEF', // Dropdown menu background
                            color: '#081A33',   // Text color
                            '& .MuiMenuItem-root:hover': {
                                bgcolor: '#FFD95C', // Hover effect on items
                            },
                            '& .Mui-selected': {
                                bgcolor: '#FFD95C !important', // Selected item background
                                fontWeight: 600,
                            },
                            }
                        }
                        }
                    }}
                    >
                    {categoryOptions.slice(1).map(cat => (
                        <MenuItem
                        key={cat}
                        value={cat.toLowerCase().replace(/ /g,'_')}
                        >
                        {cat}
                        </MenuItem>
                    ))}
                    </TextField>

                <Box
                    sx={{
                        border: 'none',
                        borderColor: 'primary.main',
                        borderRadius: 2,
                        p: 2,
                        textAlign: 'center',
                        
                        bgcolor: '#FFD95C1A',   //later
                        boxShadow: '0px 2px 8px #76767640',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 1,
                    }}
                    >
                    {/* hidden file input + upload handler */}
                    <input
                    type="file"
                    multiple
                    hidden
                    ref={fileInputRef}
                    onChange={handleUploadFiles}
                    />

                    <CloudUpload sx={{ fontSize: 40, color: '#081A33' }} /> 
                    
                    <Typography variant="caption" display="block" color="#515151"
                    sx={{ fontWeight: 500, fontSize: 16}}>
                        Choose a file
                    </Typography>
                    <Typography variant="caption" display="block" color="#515151"
                    sx={{ fontWeight: 500, fontSize: 16}}>
                        DOCX format, up to 10MB
                    </Typography>
                    
                    <Button
                        variant="contained"
                        onClick={() => fileInputRef.current.click()}
                        sx={{
                        borderRadius: 2,
                        bgcolor: '#FFD95C',
                        color: '#515151',
                        textTransform: 'none',
                        px: 3,
                        py: 0.5,
                        fontWeight: 500,
                        }}
                    >
                        Browse File
                    </Button>
                </Box>


                {/* <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1.5 }}>
                    <Button
                        variant="filled"
                        sx={{
                            borderRadius: 2,
                            textTransform: 'none',
                            bgcolor: '#0088D6',
                            color: '#FFFFFF',
                            px: 2.5,         //custom horizontal padding
                            py: 1,           //custom vertical padding
                            mx: 'auto',     
                        }}
                    >
                        Upload from notes
                    </Button>
                </Box> */}
            </Box>

            <Box
            sx={{
                p: 2,
                mt: -3,
                flexGrow: 1,
                display: 'flex',
                flexDirection: 'column',
                minHeight: 0, 
            }}>
                <Stack direction="row" spacing={0} sx={{ mb: 2, flexWrap: 'wrap', gap:1, rowGap: 1.5, columnGap: 0.5 }}>
                    {categoryOptions.map((cat) => (
                    <Chip
                        key={cat}
                        label={cat}
                        onClick={() => setSelectedCategory(cat)}
                        variant="filled"
                        size="small"
                        sx={{
                        px: 0.5,
                        fontWeight: 500,
                        color: '#081A33',
                        borderRadius: '16px',
                        bgcolor: selectedCategory === cat ? '#edcc09' : '#FFD95C',
                        '&:hover': { backgroundColor: '#FEC636' },
                        }}
                    />
                    ))}
                </Stack>
                <TextField
                    fullWidth
                    variant="outlined"
                    placeholder="Search here..."
                    size="small"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    sx={{
                        mb: 2,
                        '& .MuiOutlinedInput-root': {
                            bgcolor: '#0088D614',
                            boxShadow: '0px 2px 8px #76767640',
                            borderRadius: 2,
                            color: '#BABABA',
                            fontSize: '15.61px',
                            fontWeight: 300,
                            '& fieldset': {
                                borderColor: 'rgba(255, 255, 255, 0.2)', // Default border
                                },
                            '&:hover fieldset': {
                                borderColor: 'rgba(255, 255, 255, 0.2)', //no border color change on hover
                            },
                            '&.Mui-focused fieldset': {
                                borderColor: '#515151', // When focused or selecred border change
                            },
                        }
                    }}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon sx={{ color: '#67676799' }} />
                            </InputAdornment>
                        ),
                        endAdornment: (
                            <InputAdornment position="end">
                                <IconButton size="small">
                                    <FilterIcon sx={{ color: '#676767' }}/>
                                </IconButton>
                            </InputAdornment>
                        )
                    }}
                />

                {/* <Stack direction="row" spacing={0.5} sx={{ mb: 1, flexWrap: 'wrap', gap: 1}}>
                    {categories.map((category) => (
                        <Chip
                            key={category}
                            label={category}
                            variant="outlined"
                            size="small"
                            sx={{
                                p:1,
                                cursor: 'pointer',
                                borderRadius: '999px', 
                                color: '#081A33',
                                bgcolor: '#FFD95C',
                                boxShadow: '0px 1.95px 3.9px #4C4C4C40',
                                fontFamily: 'Inter',
                                fontSize: '15.61px',
                                fontWeight: 300,
                                '&:hover': { backgroundColor: '#FEC636' },
                            }}
                        />
                    ))}
                    <Chip
                        icon={<AddIcon/>}
                        size="small"
                        variant="outlined"
                        sx={{
                            position: 'relative',
                            borderRadius: '50%',
                            width: '25px',
                            height: '25px',
                            bgcolor: '#FFD95C',
                            // now style the icon slot
                            '& .MuiChip-icon': {
                                position: 'absolute',            
                                top: '50%',                      
                                left: '50%',
                                transform: 'translate(-50%, -50%)',
                                margin: 0,                       
                                color: '#081A33',               
                                fontSize: 16,
                            },
                        }}
                    />
                </Stack> */}

                <Box
                    sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        mb: 0.5,
                        pl: 3
                    }}
                    >
                    <Typography variant="subtitle2" sx={{ 
                        color: '#515151',
                        fontSize: '1rem', fontWeight: 300 }}>
                        Document Name
                    </Typography>
                </Box>

                <Box
                sx={{
                    px: 1,
                    flexGrow: 1,
                    overflowY: 'auto !important',
                    overflowX: 'hidden',
                    '&::-webkit-scrollbar': { 
                        width: '4px' 
                    },
                    '&::-webkit-scrollbar-track': { 
                        background: 'transparent'
                    },
                    '&::-webkit-scrollbar-thumb': {
                        backgroundColor: '#0088d7',
                        borderRadius: '3px',
                    },
                    scrollbarWidth: 'thin',
                    scrollbarColor: '#0088d7 transparent'
                }}>
                
                {/* determine which docs to show */}
                {(() => {
                    // flatten all docs if 'All', else pick selected category
                    const key = selectedCategory === 'All'
                    ? null
                    : selectedCategory.toLowerCase()
                    let docs = []
                    if (key) {
                    docs = documentList[key] || []
                    } else {
                    docs = Object.values(documentList).flat()
                    }
                    // filter by search
                    return (
                    <List sx={{ px: 0, mb: 1 }}>
                        {docs
                        .filter(name =>
                            name.toLowerCase().includes(searchTerm.toLowerCase())
                        )
                        .map(name => (
                            <ListItem
                            key={name}
                            disableGutters
                            sx={{
                                bgcolor: '#A9C7FF0D',
                                borderRadius: 2,
                                mb: 1,
                                px: 2,
                                py: 1,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                border: '0.5px solid #00000033',
                            }}
                            >
                            <Typography
                                sx={{
                                fontWeight: 600,
                                color: '#515151',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                }}
                            >
                                {name}
                            </Typography>
                            {/* --- Delete Confirmation Dialog --- */}
                        <Dialog
                            open={openDeleteDialog}
                            onClose={() => setOpenDeleteDialog(false)}
                            container={() => document.body}
                             BackdropProps={{
                                invisible: true,      // no built-in overlay color
                                sx: {
                                    backdropFilter: 'grayscale(0.5) brightness(0.5)'
                                }
                            }}
                            PaperProps={{
                                sx: {
                                borderRadius: 2,
                                width: 500,
                                px: 2,
                                pt: 1,
                                pb: 2,
                                bgcolor: '#F5F7FA',        // or whatever light grey
                                boxShadow: '0px 4px 8px rgba(18,18,18,0.25)',
                                }
                            }}  
                            >
                            <DialogTitle
                            sx={{
                                display: 'flex',
                                flexDirection: 'row',
                                alignItems: 'center',
                                gap: 1,
                                textAlign: 'center',
                                justifyContent: 'center',
                                gap: 2,
                                pb: 1,
                                mb: 1,
                                color: '#687382',
                            }}>
                                <Delete/> Delete Document?</DialogTitle>
                            <DialogContent
                            sx={{
                                display: 'flex',
                                flexDirection: 'row',
                                alignItems: 'center',
                                textAlign: 'center',
                                justifyContent: 'center',
                                color: '#687382',
                                }}>
                                <Typography>Are you sure you want to delete this document?</Typography>
                            </DialogContent>
                            <DialogActions
                            sx={{
                                display: 'flex',
                                flexDirection: 'row',
                                alignItems: 'center',
                                textAlign: 'center',
                                justifyContent: 'center',
                                }}>
                                <Button 
                                    sx={{
                                    color: '#687382',
                                    width: 200,
                                    borderRadius: 999,
                                    }}
                                    onClick={() => setOpenDeleteDialog(false)}>Cancel</Button>
                                <Button
                                variant="contained"
                                sx={{
                                    backgroundColor: '#0088d7',
                                    py: 1,
                                    width: 200,
                                    borderRadius: 999,
                                    color: '#fff',
                                    '&:hover': {
                                    backgroundColor: '#0072b1',
                                    }
                                }}
                                onClick={confirmDeleteDoc}
                                >
                                Delete
                                </Button>
                            </DialogActions>
                        </Dialog>
                            <IconButton 
                            size="small"
                            onClick={e => {
                                    e.stopPropagation();
                                    setDialogDocName(name);
                                    setOpenDeleteDialog(true);
                                }}>
                                <Tooltip title='Delete' placement='bottom' arrow>
                                <Delete sx={{ fontSize: 16, color: '#f08a8a' }} />
                                </Tooltip>
                            </IconButton>
                            </ListItem>
                        ))}
                    </List>
                    )
                })()}
                </Box>

            </Box>
            {/* upload notification */}
            <Snackbar
                open={uploadSnackOpen}
                onClose={() => setUploadSnackOpen(false)}
                message="Document uploaded successfully"
                autoHideDuration={3000}
                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
                TransitionComponent={Fade}
            />
        </Paper>
    )
}

export default DocumentIngestion