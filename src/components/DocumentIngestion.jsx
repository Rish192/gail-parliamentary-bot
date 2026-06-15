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
    Menu,
    MenuItem,
    Tooltip,
    Dialog, DialogTitle, DialogContent, DialogActions,
    Backdrop, Snackbar, Fade, SnackbarContent, LinearProgress,
    GlobalStyles,
    CircularProgress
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
import HistoryIcon from '@mui/icons-material/History';
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import ErrorIcon from '@mui/icons-material/Error'
import CloseIcon from '@mui/icons-material/Close'
import FolderCopyIcon from '@mui/icons-material/FolderCopy';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import NotificationsIcon from '@mui/icons-material/Notifications'
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth'
import ClearIcon from '@mui/icons-material/Clear';

const globalStyles = {
    '@keyframes toastProgress': {
        '0%':   { width: '0%'   },
        '100%': { width: '100%' },
    },
};

const DocumentIngestion = ({ open, onToggle }) => {
    
    const [isWide, setIsWide] = useState(false);
    const [searchTerm, setSearchTerm] = useState('')
    const [documentList, setDocumentList] = useState({})
    //const categoryOptions = ['All', 'Lok Sabha', 'Rajya Sabha', 'COPU', 'Standing Committee']
    const [categoryOptions, setCategoryOptions] = useState(['All', 'Lok Sabha', 'Rajya Sabha', 'COPU', 'Standing Committee', 'Reference Document'])
    const [selectedCategory, setSelectedCategory] = useState('All')
    const [uploadSource,   setUploadSource]   = useState('lok_sabha')
    const [selectedFiles, setSelectedFiles] = useState([])
    const fileInputRef = useRef(null)
    const [openInputDialog, setOpenInputDialog] = useState(false);
    const [newCategoryName, setNewCategoryName] = useState('');
    const [openDeleteDialog, setOpenDeleteDialog]     = useState(false);
    const [dialogDocName,    setDialogDocName]        = useState(null);
    const [rawDocuments, setRawDocuments] = useState([]);
    const [isDocsLoading, setIsDocsLoading] = useState(false);
    const docsLoadingTimeoutRef = useRef(null);

    const [uploadSnackOpen,  setUploadSnackOpen]      = useState(false);
    const [uploadStatus, setUploadStatus] = useState('idle')
    const [uploadProgressKey, setUploadProgressKey] = useState(0)
    const [stats, setStats] = useState(null);
    const [uploadDuration, setUploadDuration] = useState(5);
    const [documentLink, setDocumentLink] = useState('');
    const [documentLinkError, setDocumentLinkError] = useState(false);

    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [tempStartDate, setTempStartDate] = useState('');
    const [tempEndDate, setTempEndDate] = useState('');
    const [calendarAnchor, setCalendarAnchor] = useState(null);

    const handleOpenCalendar = (event) => {
        setTempStartDate(startDate);
        setTempEndDate(endDate);
        setCalendarAnchor(event.currentTarget);
    };

    const handleCloseCalendar = () => setCalendarAnchor(null);

    const handleApplyDate = () => {
        setStartDate(tempStartDate);
        setEndDate(tempEndDate);
        handleCloseCalendar();
    };

    const handleClearDate = () => {
        setStartDate('');
        setEndDate('');
        setTempStartDate('');
        setTempEndDate('');
        handleCloseCalendar();
    };

    const sentenceCase = str =>
    str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();

    const handleDropdownChange = (e) => {
        const value = e.target.value;
        if (value === 'add_new_category_trigger') {
            setOpenInputDialog(true);
        } else {
            setUploadSource(value);
        }
    }

    const handleSaveCategory = () => {
        const trimmedName = newCategoryName.trim();
        if (trimmedName && !categoryOptions.includes(trimmedName)) {
            setCategoryOptions([...categoryOptions, trimmedName]);
            const uniqueValue = trimmedName.toLowerCase().replace(/ /g,'_');

            setUploadSource(uniqueValue);
            setSelectedCategory(trimmedName);
        }
        setNewCategoryName('');
        setOpenInputDialog(false);
    }

    const handleCancelCategory = () => {
        setNewCategoryName('');
        setOpenInputDialog(false);
    };

    const handleDeleteDoc = async (docName) => {
        try {
            const normalize = (str) => str ? str.replace(/\.pdf$/i, '').trim().toLowerCase() : '';
            const normalizedDocName = normalize(docName);

            const isReferenceDoc = Object.keys(documentList).some(key => {
                const normalizedKey = key.replace(/_/g, ' ').trim().toLowerCase();
                if (normalizedKey === 'reference document' || normalizedKey === 'reference documents') {
                    const arr = documentList[key] || [];
                    return arr.some(name => normalize(name) === normalizedDocName);
                }
                return false;
            }) || rawDocuments.some(d => {
                const normalizedType = d.document_type ? d.document_type.replace(/_/g, ' ').trim().toLowerCase() : '';
                return normalize(d.document_name) === normalizedDocName && 
                    (normalizedType === 'reference document' || normalizedType === 'reference documents');
            });
            
            const endpoint = isReferenceDoc
                ? 'deactivate-reference-documents' 
                : 'deactivate-documents';
            
            let payloadDocName = docName;
            if (isReferenceDoc && !payloadDocName.toLowerCase().endsWith('.pdf')) {
                payloadDocName = `${payloadDocName}.pdf`;
            }
            console.log(endpoint);
            console.log(payloadDocName);

            await axios.post(
                `${import.meta.env.VITE_CHAT_API_URL}/${endpoint}`,
                { document_names: [payloadDocName] }
            );
        } catch(error) {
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
            setIsDocsLoading(true);
            if (docsLoadingTimeoutRef.current) {
                clearTimeout(docsLoadingTimeoutRef.current);
                docsLoadingTimeoutRef.current = null;
            }
            docsLoadingTimeoutRef.current = setTimeout(() => {
                setIsDocsLoading(false);
                docsLoadingTimeoutRef.current = null;
            }, 30000);

            const { data } = await axios.get(
                `${import.meta.env.VITE_CHAT_API_URL}/list-documents`
            )
            setDocumentList(data.document_list || {})
            setRawDocuments(data.documents || [])
        } catch (err) {
            console.error('Error loading documents', err)
        } finally {
            if (docsLoadingTimeoutRef.current) {
                clearTimeout(docsLoadingTimeoutRef.current);
                docsLoadingTimeoutRef.current = null;
            }
            setIsDocsLoading(false);
        }
    };

    // Helper to parse "dd-mm-yyyy HH:MM:SS" securely into a real Date instance
    const parseCustomDate = (dateStr) => {
        if (!dateStr) return null;
        try {
            // Splitting "dd-mm-yyyy HH:MM:SS"
            const [datePart, timePart] = dateStr.split(' ');
            const [day, month, year] = datePart.split('-');
            // Reassembling into standard ISO: "YYYY-MM-DDTHH:mm:ss"
            return new Date(`${year}-${month}-${day}T${timePart}`);
        } catch (e) {
            return null;
        }
    };

    const latestDocument = React.useMemo(() => {
        if (!rawDocuments || rawDocuments.length === 0) return null;

        // Filter out entries without a valid uploaded_at string, then find the newest one
        return rawDocuments
            .filter(doc => doc.uploaded_at)
            .reduce((latest, current) => {
                if (!latest) return current;
                
                const latestDate = parseCustomDate(latest.uploaded_at);
                const currentDate = parseCustomDate(current.uploaded_at);
                
                return currentDate > latestDate ? current : latest;
            }, null);
    }, [rawDocuments]);

    const getDocDate = (docName) => {
        const docMeta = rawDocuments.find(d => d.document_name === docName);
        if (!docMeta || !docMeta.uploaded_at) return '';

        return docMeta.uploaded_at.split(' ')[0];
    }

    const collectStats = async () => {
    try {
        const { data } = await axios.get(
        `${import.meta.env.VITE_CHAT_API_URL}/collection_stats`
        );
        setStats(data);
    } catch (error) {
        console.error('Error fetching stats', error);
    }
    };

    useEffect(() => {
        // collectStats();
        fetchDocuments();

        // const POLLING_INTERVAL = 5000; 
        // const intervalId = setInterval(() => {
        //     fetchDocuments();
        // }, POLLING_INTERVAL);
        // // Clean up on component unmount to prevent memory leaks
        // return () => clearInterval(intervalId);
    }, [])

    useEffect(() => {
        return () => {
            if (docsLoadingTimeoutRef.current) clearTimeout(docsLoadingTimeoutRef.current);
        };
    }, []);

    const handleSelectFiles = (e) => {
        const files = Array.from(e.target.files || [])
        const MAX_SIZE = 512 * 1024 * 1024;
        const tooBig = files.filter(f => f.size > MAX_SIZE)
        if (tooBig.length) {
            alert(`These file(s) exceed 512 MB and won't be added:\n${tooBig.map(f=>f.name).join('\n')}`)
        }

        const validFiles = files.filter(f => f.size <= MAX_SIZE)
        if (validFiles.length) {
            setSelectedFiles(prev => {
                const existing = new Set(prev.map(file => `${file.name}-${file.size}-${file.lastModified}`))
                const nextFiles = validFiles.filter(file => !existing.has(`${file.name}-${file.size}-${file.lastModified}`))
                return [...prev, ...nextFiles]
            })
        }

        e.target.value = null
    }

    const handleRemoveFile = (indexToRemove) => {
        setSelectedFiles(prev => prev.filter((_, index) => index !== indexToRemove))
    }

    const handleUploadFiles = async (filesToUpload) => {
        if (!filesToUpload.length) {
            alert('Please select at least one file to upload.')
            return
        }

        const isReferenceDoc = uploadSource === 'reference_document';

        const startMs = Date.now();
        const formData = new FormData()
        filesToUpload.forEach(f => formData.append('files', f))
        let uploadUrl = `${import.meta.env.VITE_CHAT_API_URL}/upload-docs`;

        if (isReferenceDoc) {
            if (!documentLink.trim()) {
                setDocumentLinkError(true);
                return;
            }

            const today = new Date();
            
            // Extracting and padding date components
            const day = String(today.getDate()).padStart(2, '0');
            const month = String(today.getMonth() + 1).padStart(2, '0'); // Months are 0-indexed
            const year = today.getFullYear();
            
            const hours = String(today.getHours()).padStart(2, '0');
            const minutes = String(today.getMinutes()).padStart(2, '0');
            const seconds = String(today.getSeconds()).padStart(2, '0');
            
            // Constructing the "DD-MM-YYYY HH:mm:ss" string
            const formattedDate = `${day}-${month}-${year} ${hours}:${minutes}:${seconds}`;

            uploadUrl = `${import.meta.env.VITE_CHAT_API_URL}/upload_docs_draft_response`;
            formData.append('document_link', documentLink.trim());
            formData.append('report_date', formattedDate);
        } else {
            const formattedSource = uploadSource.toLowerCase().replace(/_/g, ' ');
            formData.append('source', formattedSource)
        }

        console.group('Upload Parameters Debugger', 'font-weight: bold;');
        console.log('Target URL:', uploadUrl);
        console.log('Upload Source:', uploadSource);
        console.log('Document Link:', documentLink.trim());
        console.log('Is Reference Doc:', isReferenceDoc);
        
        console.log('FormData Payload Entries:');
        for (let [key, value] of formData.entries()) {
            if (value instanceof File) {
                console.log(` ${key}: File -> Name: ${value.name}, Size: ${value.size} bytes`);
            } else {
                console.log(` ${key}:`, value);
            }
        }
        console.groupEnd();

        try {
            setUploadStatus('loading')
            setUploadSnackOpen(true)
            setUploadProgressKey(prev => prev + 1) // reset progress bar animation

            await axios.post(uploadUrl, formData);

            const elapsed = Math.max(1, (Date.now() - startMs) / 1000);
            setUploadDuration(elapsed);

            await fetchDocuments()
            setSelectedFiles([])
            setDocumentLink('')
            setDocumentLinkError(false)
            setUploadStatus('success')
            setTimeout(() => setUploadSnackOpen(false), 4000)
        } catch (err) {
            console.error('Error uploading files', {
                message: err.message,
                status: err.response?.status,
                data: err.response?.data,
                files: filesToUpload.map(file => ({
                    name: file.name,
                    size: file.size,
                    type: file.type,
                })),
                source: uploadSource,
                document_link: documentLink,
            })
            setUploadStatus('error')
            setTimeout(() => setUploadSnackOpen(false), 4000)
        }
    }

    const panelRef = useRef<HTMLDivElement>(null);
    const uploadBoxRef = useRef(null);

    return (
        <>
            <GlobalStyles styles={globalStyles} />
            <Paper
                sx={{
                    width: open ? (isWide ? '46.88vw' : '26.04vw') : 0,
                    height: '87.5vh',
                    position: 'fixed',
                    right: '1.4vw',
                    top: '9.5vh',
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
                    p: 1,
                    position: 'relative',
                    bgcolor: 'background.sidebar',
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                }}>

                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <FilePresentIcon sx={{color: '#081A33', fontSize: '1.25vw'}}/>
                            <Typography variant="h6" sx={{ fontWeight: 600, color: '#081A33', fontSize: '1.25vw' }}>
                                Data Manager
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
                                    <CloseFullscreenIcon sx={{color: '#081A33', fontSize: '1.25vw'}}/> 
                                    </Tooltip>: 
                                    <Tooltip title="Expand" placement="left" arrow>
                                    <AspectRatioIcon sx={{color: '#081A33', fontSize: '1.25vw'}}/>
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
                                    <ChevronRight sx={{fontSize: '1.25vw'}}/>
                                    </Tooltip>
                                </IconButton>
                            </Box>
                        )}

                    </Box>
                    <Divider sx={{ my: 1, mx: -3, borderColor: '#e0e0e0' }} /> 
                </Box>    
                <Box
                ref={uploadBoxRef}
                sx={{
                    position: 'relative', 
                    p: 1.5,
                    mb: 1,
                    ml: 3,
                    mr: 3,
                    bgcolor: '#e9f5fc',
                    border: '1px solid #008cff',
                    borderRadius: 2,
                    boxShadow: '0px 2px 4px rgba(0,0,0,0.1)',
                    transform: 'translateZ(0)',
                }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 600, fontSize: '0.7292vw' }}>
                            Upload files
                        </Typography>
                        <InsertDriveFileIcon sx={{ color: '#081A33', fontWeight: 600, fontSize: '0.833vw'  }} />
                    </Box>

                    {uploadSnackOpen && (
                        <Backdrop
                        open
                        sx={{
                            position: 'absolute',
                            top: 0, left: 0,
                            width: '100%', height: '100%',
                            backdropFilter: 'blur(2px)',
                            backgroundColor: 'rgba(255,255,255,0)',
                            zIndex: theme => theme.zIndex.snackbar - 1,
                        }}
                        />
                    )}
                    {/* upload notification */}
                    <Snackbar
                    open={uploadSnackOpen}
                    anchorOrigin={{ vertical: 'center', horizontal: 'center' }}
                    TransitionComponent={Fade}
                    key={uploadProgressKey}
                    sx={{ position: 'absolute',
                        top: '0%',
                        }} 
                    >
                    <SnackbarContent
                        sx={{
                            position: 'relative',
                            overflow: 'hidden',
                            mr: 1,
                            mt: 1,
                        backgroundColor:
                            uploadStatus === 'success'
                            ? '#e6f4ea'
                            : uploadStatus === 'error'
                            ? '#fce8e6'
                            : '#f0f0f0',
                        color: '#081A33',
                        border: `1px solid ${
                            uploadStatus === 'success'
                            ? '#137333'
                            : uploadStatus === 'error'
                            ? '#d93025'
                            : '#999'
                        }`,
                        borderRadius: 2,
                        boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
                        width: 360,
                        px: 2,
                        pt: 1,
                        pb: 0.5,
                        fontFamily: 'Inter, sans-serif',
                        }}
                        message={
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            {uploadStatus === 'success' && (
                                <CheckCircleIcon sx={{ color: '#137333', fontSize: 20 }} />
                            )}
                            {uploadStatus === 'error' && (
                                <ErrorIcon sx={{ color: '#d93025', fontSize: 20 }} />
                            )}
                            <Typography fontWeight={600} fontSize={14} sx={{ color: '#081A33' }}>
                                {uploadStatus === 'success' && 'Upload successful'}
                                {uploadStatus === 'error' && 'Upload failed'}
                                {uploadStatus === 'loading' && 'Uploading document...'}
                            </Typography>
                            </Box>

                            {uploadStatus === 'loading' && (
                                <Box
                                    sx={{
                                    position: 'absolute',
                                    bottom: 0,
                                    left: 0,
                                    width: '100%',
                                    height: 4,
                                    bgcolor: '#f0f0f0',
                                    overflow: 'hidden',
                                    }}
                                >
                                    <Box
                                    sx={{
                                        height: '100%',
                                        bgcolor: '#0088D6',
                                        animation: `toastProgress ${uploadDuration}s linear forwards`,
                                    }}
                                    />
                                </Box>
                            )}
                            {uploadStatus !== 'loading' && (
                            <Typography variant="caption" sx={{ color: '#081A33' }}>
                                This message will close in 4 seconds.
                            </Typography>
                            )}
                        </Box>
                        }
                        action={
                            <>
                                <NotificationsIcon sx={{ color: '#081A33', mr: 1, fontSize: 20 }} />
                                <IconButton
                                    size="small"
                                    onClick={() => setUploadSnackOpen(false)}
                                    sx={{ color: '#081A33' }}
                                >
                                    <CloseIcon sx={{ fontSize: 16 }} />
                                </IconButton>
                            </>
                        }
                    />
                    </Snackbar>
                    <Box
                        sx={{
                            border: 'none',
                            borderColor: 'primary.main',
                            borderRadius: 2,
                            p: 1,
                            textAlign: 'center',
                            bgcolor: '#FFD95C1A',   //later
                            boxShadow: '0px 2px 8px #76767640',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: 0.5,
                        }}
                    >
                        
                        {/* --- CATEGORY DROPDOWN FOR UPLOAD --- */}
                        <TextField
                        required
                        select
                        label="Select the Category"
                        value={uploadSource}
                        onChange={handleDropdownChange}
                        //size="medium"
                        sx={{
                            mt: '0.4167vw',
                            //mb: '0.4167vw',
                            width: '90%',
                            '& label': {
                                color: '#081A33', // Label color
                                fontWeight: 500,
                                fontSize: '0.875rem',
                            },
                            '& label.Mui-focused': {
                                color: '#081A33', // Focused label color
                            },
                            '& .MuiOutlinedInput-root': {
                                bgcolor: '#fff', // Background of dropdown
                                borderRadius: 2,
                                '& .MuiSelect-select': {
                                    fontSize: '0.875rem',
                                    paddingTop: '12px',
                                    paddingBottom: '12px',
                                    '@media (max-width: 1366px)': {
                                        paddingTop: '8px',
                                        paddingBottom: '8px',
                                    },
                                },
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
                                    right: '7px',
                                    '@media (max-width: 1366px)': {
                                        fontSize: '1.25rem', // Shrinks the arrow block slightly
                                        top: 'calc(50% - 10px)', // Keeps it perfectly centered vertical
                                    },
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
                                    sx={{
                                        display: 'block',
                                        textAlign: 'left',  }}
                                    >
                                    <Typography variant="body2" sx={{ textAlign: 'left', fontSize: '0.7292vw' }}>
                                        {cat}
                                    </Typography>
                                </MenuItem>
                            ))}
                            <hr style={{ border: '0.5px solid #FFD95C', margin: '4px 0'}} />
                            <MenuItem
                                value="add_new_category_trigger"
                                sx={{
                                    display: 'block',
                                    textAlign: 'left',
                                    color: '#008cff',
                                    fontWeight: 'bold'
                                }}
                            >
                                <Typography variant="body2" sx={{ textAlign: 'left', fontSize: '0.7292vw', fontWeight: 600 }}>
                                    + Add New Category
                                </Typography>
                            </MenuItem>
                        </TextField>

                        {uploadSource === 'reference_document' && (
                            <TextField
                                required
                                error={documentLinkError}
                                label="Document Link"
                                placeholder="https://abc.sharepoint.com/..."
                                value={documentLink}
                                onChange={(e) => {
                                    const nextValue = e.target.value;
                                    setDocumentLink(nextValue);
                                    if (nextValue.trim()) {
                                        setDocumentLinkError(false);
                                    }
                                }}
                                InputLabelProps={{ shrink: true }}
                                sx={{
                                    width: '90%',
                                    mt: 1,
                                    '& label': {
                                        color: documentLinkError ? '#d93025' : '#081A33',
                                        fontWeight: 500,
                                        fontSize: '0.875rem',
                                    },
                                    '& label.Mui-focused': {
                                        color: documentLinkError ? '#d93025' : '#081A33',
                                    },
                                    '& .MuiFormLabel-asterisk': {
                                        color: documentLinkError ? '#d93025' : 'inherit',
                                    },
                                    '& .MuiOutlinedInput-root': {
                                        bgcolor: '#fff',
                                        borderRadius: 2,
                                        '& input': {
                                            fontSize: '0.75rem',
                                            paddingTop: '12px',
                                            paddingBottom: '12px',
                                            textAlign: 'left',
                                            '@media (max-width: 1366px)': {
                                                paddingTop: '8px',
                                                paddingBottom: '8px',
                                            },
                                        },
                                        '& fieldset': { borderColor: documentLinkError ? '#d93025' : '#FFD95C' },
                                        '&:hover fieldset': { borderColor: documentLinkError ? '#d93025' : '#FEC636' },
                                        '&.Mui-focused fieldset': { borderColor: documentLinkError ? '#d93025' : '#EDCC09' },
                                    },
                                }}
                            />
                        )}

                        {/* hidden file input + upload handler */}
                        <input
                        type="file"
                        multiple
                        hidden
                        ref={fileInputRef}
                        onChange={handleSelectFiles}
                        accept={uploadSource === 'reference_document' ? '.pdf' : '.docx'}
                        />

                        <CloudUpload sx={{ fontSize: '2.0833vw', color: '#081A33' }} /> 
                        
                        <Typography variant="caption" display="block" color="#515151"
                        sx={{ fontWeight: 500, fontSize: '0.625vw', mt: -1}}>
                            Choose files
                        </Typography>
                        <Typography variant="caption" display="block" color="#515151"
                        sx={{ fontWeight: 500, fontSize: '0.625vw', mt: -1}}>
                            {uploadSource === 'reference_document'
                                ? 'PDF format, up to 512MB'
                                : 'DOCX format, up to 512MB'
                            }
                        </Typography>
                        {latestDocument?.uploaded_at && (
                            <Typography
                                variant="caption"
                                display="block"
                                color="#515151"
                                sx={{ fontWeight: 500, fontSize: '0.625vw', mt: -1}}
                            >
                                Last updated on {latestDocument.uploaded_at}
                            </Typography>
                        )}
                        
                        {selectedFiles.length === 0 ? (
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
                                fontSize: '0.7292vw',
                                mb:1,
                                }}
                            >
                                Browse File
                            </Button>
                        ) : (
                            <Box sx={{display: 'flex', flexDirection: 'column', gap: '0.4167vw', width: '90%'}}>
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
                                    fontSize: '0.7292vw',
                                    mb:1,
                                    alignSelf: 'center',
                                    }}
                                >
                                    Browse File
                                </Button>
                                {selectedFiles.map((file, index) => (
                                    <Box
                                        key={`${file.name}-${file.size}-${file.lastModified}`}
                                        sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        width: '100%',
                                        mt: 0.5
                                        }}
                                    >
                                        <Typography
                                            variant="caption"
                                            sx={{
                                                fontSize: '0.7292vw',
                                                fontWeight: 600,
                                                minWidth: 0,
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                                whiteSpace: 'nowrap',
                                                textAlign: 'left',
                                            }}
                                        >
                                            {file.name}
                                        </Typography>
                                        <IconButton
                                            size="small"
                                            onClick={() => handleRemoveFile(index)}
                                            sx={{padding: '2px', color: '#081A33', flexShrink: 0}}
                                        >
                                            <CloseIcon sx={{fontSize: '0.7292vw'}} />
                                        </IconButton>
                                    </Box>
                                ))}
                                <Button
                                    variant="contained"
                                    disabled={uploadStatus === 'loading'}
                                    onClick={() => handleUploadFiles(selectedFiles)}
                                    sx={{
                                    borderRadius: 2,
                                    bgcolor: '#FFD95C',
                                    color: '#515151',
                                    textTransform: 'none',
                                    fontWeight: 500,
                                    fontSize: '0.7292vw',
                                    '&.Mui-disabled': {
                                        bgcolor: '#E0E0E0',
                                        color: '#8A8A8A',
                                    },
                                    }}
                                >
                                    Upload
                                </Button>
                            </Box>
                        )}
                    </Box>
                    {/* POPUP MODAL DIALOG */}
                    <Dialog 
                        open={openInputDialog} 
                        onClose={handleCancelCategory} 
                        fullWidth 
                        maxWidth="xs"
                        PaperProps={{
                            sx: {
                                bgcolor: '#FFFFFF', // Clean, solid bright white background
                                borderRadius: 3, // Softer, modern rounded corners
                                boxShadow: '0px 10px 30px rgba(0, 0, 0, 0.2)', // Pronounced shadow to stand out over overlay
                                border: '1px solid #FFD95C', // Subtle border matching your layout accent color
                                p: 1,
                            }
                        }}
                    >
                        <DialogTitle 
                            sx={{ 
                                color: '#081A33', // Deep blue text
                                fontWeight: 700, 
                                fontSize: '1.25rem',
                                pb: 1 
                            }}
                        >
                            Add New Category
                        </DialogTitle>
                        
                        <DialogContent sx={{ pb: 1 }}>
                            <Typography variant="body2" sx={{ color: '#5A6E85', mb: 1.5, fontSize: '0.875rem' }}>
                                Enter a unique name below to create a new category option.
                            </Typography>
                            <TextField
                                autoFocus
                                margin="dense"
                                label="Category Name"
                                type="text"
                                fullWidth
                                variant="outlined"
                                value={newCategoryName}
                                onChange={(e) => setNewCategoryName(e.target.value)}
                                sx={{ 
                                    mt: 0.5,
                                    '& label': {
                                        color: '#081A33',
                                        fontWeight: 500,
                                    },
                                    '& label.Mui-focused': { color: '#081A33' },
                                    '& .MuiOutlinedInput-root': {
                                        bgcolor: '#FFFBEF', // Soft bright off-white background inside input field
                                        borderRadius: 2,
                                        '& fieldset': { borderColor: '#FFD95C' },
                                        '&:hover fieldset': { borderColor: '#FEC636' },
                                        '&.Mui-focused fieldset': { borderColor: '#EDCC09' },
                                    }
                                }}
                            />
                        </DialogContent>
                        
                        <DialogActions sx={{ pb: 2, px: 3, gap: 1 }}>
                            <Button 
                                onClick={handleCancelCategory} 
                                variant="text" 
                                sx={{ 
                                    color: '#081A33', 
                                    fontWeight: 600,
                                    textTransform: 'none',
                                    px: 2,
                                    '&:hover': { bgcolor: 'rgba(8, 26, 51, 0.05)' }
                                }}
                            >
                                Cancel
                            </Button>
                            <Button 
                                onClick={handleSaveCategory} 
                                variant="contained" 
                                disableElevation
                                sx={{ 
                                    bgcolor: '#EDCC09', // High-visibility bright accent color
                                    color: '#081A33', // Clean dark text contrast
                                    fontWeight: 600,
                                    textTransform: 'none',
                                    borderRadius: 2,
                                    px: 3,
                                    py: 1,
                                    '&:hover': { bgcolor: '#FEC636' } 
                                }}
                            >
                                Save Category
                            </Button>
                        </DialogActions>
                    </Dialog>
                </Box> 
                {latestDocument && (
                <Box
                    sx={{
                    px: 1.5,
                    py:0.5,
                    ml: 3,
                    mr: 3,
                    mb: 1,
                    background: 'linear-gradient(to right, rgba(230, 240, 250, 1), rgba(204, 229, 255, 1))',
                    borderRadius: 2,
                    border: '1px solid #CBD0DC',
                    boxShadow: '0px 2px 4px rgba(0,0,0,0.1)',
                    }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 600, fontSize: '0.7292vw' }}>
                            Last Updated File
                        </Typography>
                        <HistoryIcon sx={{ color: '#081A33', fontWeight: 600, fontSize: '0.833vw'  }} />
                    </Box>
                    <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                    }}
                    >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography sx={{ fontSize: '0.625vw',fontWeight: 500 }}>
                        {latestDocument.document_name} 
                        </Typography>
                        <Typography variant="caption" sx={{ fontSize: '0.52vw', fontWeight: 500 }}>
                        • {sentenceCase(latestDocument.document_type || '')}
                        </Typography>
                    </Box>
                    <Typography variant="caption" sx={{ color: '#515151', fontSize: '0.52vw' }}>
                        {latestDocument.uploaded_at}
                    </Typography>
                    </Box>
                </Box>
                )}

                <Box
                    sx={{
                    p: 1,
                    ml: 3,
                    mr: 3,
                    mb: 1,
                    bgcolor: '#e9f5fc',
                    borderRadius: 2,
                    border: '1px solid #008cff',
                    boxShadow: '0px 2px 4px rgba(0,0,0,0.1)',
                    }}
                >
                    <Stack direction="row" sx={{  flexWrap: 'wrap', gap: '0.2083vw' }}>
                        {categoryOptions.map((cat) => (
                        <Chip
                            key={cat}
                            label={cat}
                            onClick={() => setSelectedCategory(cat)}
                            variant="filled"
                            size="small"
                            sx={{
                                px: '0.3vw',
                                py: '0.5vw',
                                fontWeight: 500,
                                fontSize: '0.625vw',
                                color: '#081A33',
                                borderRadius: '16px',
                                bgcolor: selectedCategory === cat ? '#edcc09' : '#FFD95C',
                                '&:hover': { backgroundColor: '#FEC636' },
                            }}
                        />
                        ))}
                    </Stack>
                </Box>
                <Box
                    ref={panelRef}
                    sx={{
                        px: 1.5,
                        py: 0.5,
                        ml: 3, mr: 3,
                        mb: 2,
                        borderRadius: 2,
                        flexGrow: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        minHeight: 0,
                        border: '1px solid #008cff',
                        transform: 'translateZ(0)',
                        bgcolor: '#e9f5fc',
                    }}
                >
                    <Backdrop
                        open={isDocsLoading}
                        container={() => panelRef.current}
                        sx={{
                            position: 'absolute',
                            inset: 0,
                            bgcolor: 'rgba(245,250,255,0.85)',
                            zIndex: (theme) => theme.zIndex.snackbar - 1,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 1.5
                        }}
                    >
                        <Typography
                            variant="subtitle2"
                            sx={{ fontWeight: 600, fontSize: '0.8854vw', color: '#081A33' }}
                        >
                            Loading...
                        </Typography>
                        <CircularProgress size="1.667vw" />
                    </Backdrop>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 600, fontSize: '0.7292vw' }}>
                            Document Repository
                        </Typography>
                        <FolderCopyIcon sx={{ color: '#081A33', fontWeight: 600, fontSize: '0.833vw' }} />
                    </Box>

                    {/* Search & Calendar Row Container */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                        <TextField
                            fullWidth
                            variant="outlined"
                            placeholder="Search here..."
                            size="small"
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    bgcolor: '#0088D614',
                                    boxShadow: '0px 2px 8px #76767640',
                                    borderRadius: 2,
                                    color: '#BABABA',
                                    fontSize: '0.8333vw',
                                    fontWeight: 300,
                                    '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.2)' },
                                    '&:hover fieldset': { borderColor: 'rgba(255, 255, 255, 0.2)' },
                                    '&.Mui-focused fieldset': { borderColor: '#515151' },
                                    '& .MuiOutlinedInput-input': { py: 0.5 }
                                }
                            }}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <SearchIcon sx={{ color: '#67676799', fontSize: '0.833vw' }} />
                                    </InputAdornment>
                                ),
                            }}
                        />

                        {/* Calendar Action Button */}
                        <IconButton
                            size="small"
                            onClick={handleOpenCalendar}
                            sx={{
                                bgcolor: (startDate || endDate) ? '#0088d7' : '#0088D614',
                                color: (startDate || endDate) ? '#fff' : '#676767',
                                borderRadius: 2,
                                p: '6px',
                                boxShadow: '0px 2px 8px #76767640',
                                border: (startDate || endDate) ? '1px solid #008cff' : '1px solid rgba(255, 255, 255, 0.2)',
                                '&:hover': {
                                    bgcolor: (startDate || endDate) ? '#0072b1' : 'rgba(0, 136, 214, 0.15)',
                                }
                            }}
                        >
                            <CalendarMonthIcon sx={{ fontSize: '1vw' }} />
                        </IconButton>

                        {/* Dedicated Popover Dropdown for Date Selection */}
                        <Menu
                            anchorEl={calendarAnchor}
                            open={Boolean(calendarAnchor)}
                            onClose={handleCloseCalendar}
                            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                            PaperProps={{
                                sx: {
                                    p: 1,
                                    mt: 0.5,
                                    boxShadow: '0px 4px 20px rgba(0,0,0,0.15)',
                                    borderRadius: 2,
                                    bgcolor: '#fff',
                                    display: 'flex',
                                    gap: 1.5
                                }
                            }}
                        >
                            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                <Typography variant="caption" sx={{ color: '#515151', fontWeight: 600 }}>Start Date</Typography>
                                <input
                                    type="date"
                                    value={tempStartDate}
                                    onChange={(e) => setTempStartDate(e.target.value)}
                                    style={{
                                        padding: '6px 10px',
                                        borderRadius: '6px',
                                        border: '1px solid #008cff',
                                        fontFamily: 'inherit',
                                        fontSize: '14px',
                                        outline: 'none',
                                        color: '#515151'
                                    }}
                                />
                            </Box>
                            <Box sx={{ display: 'flex', flexDirection: 'column', mt: 0.5 }}>
                                <Typography variant="caption" sx={{ color: '#515151', fontWeight: 600 }}>End Date</Typography>
                                <input
                                    type="date"
                                    value={tempEndDate}
                                    onChange={(e) => setTempEndDate(e.target.value)}
                                    style={{
                                        padding: '6px 10px',
                                        borderRadius: '6px',
                                        border: '1px solid #008cff',
                                        fontFamily: 'inherit',
                                        fontSize: '14px',
                                        outline: 'none',
                                        color: '#515151'
                                    }}
                                />
                            </Box>
                            <Button 
                                variant="contained" 
                                disabled={!tempStartDate || !tempEndDate}
                                onClick={handleApplyDate}
                                sx={{ 
                                    borderRadius: 2,
                                    textTransform: 'none',
                                    px: 2,
                                    py: 0.5,
                                    mt: 0.5,
                                    
                                    fontWeight: 500,
                                    fontSize: '0.75rem', 
                                    bgcolor: '#0088d7',
                                    color: 'white',
                                    textTransform: 'none',
                                    '&:hover': { bgcolor: '#0072b1' }
                                }}
                            >
                                Apply
                            </Button>
                        </Menu>
                    </Box>
                    {(startDate || endDate) && (
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 1, width: '100%' }}>
                            <Box 
                                sx={{ 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    gap: 0.5, 
                                    bgcolor: '#0088d7', 
                                    color: '#fff', 
                                    px: 1, 
                                    py: 0.5, 
                                    borderRadius: 2,
                                    boxShadow: '0px 2px 6px rgba(0, 136, 214, 0.3)',
                                }}
                            >
                                <Typography sx={{ fontSize: '0.75vw', fontWeight: 500, whiteSpace: 'nowrap' }}>
                                    Range: {startDate ? startDate.split('-').reverse().join('-') : '...'} to {endDate ? endDate.split('-').reverse().join('-') : '...'}
                                </Typography>
                                <IconButton 
                                    size="small" 
                                    onClick={() => { setStartDate(''); setEndDate(''); }}
                                    sx={{ p: 0, color: '#fff', '&:hover': { color: '#f08a8a' } }}
                                >
                                    <ClearIcon sx={{ fontSize: '0.9vw' }} />
                                </IconButton>
                            </Box>
                        </Box>
                    )}
                    
                    <Box
                        sx={{
                            flexGrow: 1,
                            overflowY: 'auto !important',
                            overflowX: 'hidden',
                            '&::-webkit-scrollbar': { width: '0.2083vw' },
                            '&::-webkit-scrollbar-track': { background: 'transparent' },
                            '&::-webkit-scrollbar-thumb': {
                                backgroundColor: '#0088d7',
                                borderRadius: '3px',
                            },
                            scrollbarWidth: 'thin',
                            scrollbarColor: '#0088d7 transparent'
                        }}
                    >
                        {(() => {
                            const key = selectedCategory === 'All' ? null : selectedCategory.toLowerCase();
                            let docs = [];
                            if (key) {
                                docs = documentList[key] || [];
                            } else {
                                docs = Object.values(documentList).flat();
                            }

                            const parseDocDate = (name) => {
                                const docDateStr = getDocDate(name);
                                if (!docDateStr) return new Date(0);

                                if (docDateStr.includes('-') && docDateStr.split('-')[0].length === 2) {
                                    const [d, m, y] = docDateStr.split('-');
                                    return new Date(`${y}-${m}-${d}`);
                                }
                                return new Date(docDateStr);
                            };

                            return (
                                <>
                                <List sx={{ px: 0, mb: 1 }}>
                                    {docs
                                        .sort((a, b) => parseDocDate(b) - parseDocDate(a)) // Sort by descending date
                                        .filter(name => name.toLowerCase().includes(searchTerm.toLowerCase()))
                                        .filter(name => {
                                            if (!startDate && !endDate) return true;

                                            const targetDocDate = parseDocDate(name);
                                            targetDocDate.setHours(0,0,0,0);

                                            if (startDate) {
                                                const startCompare = new Date(startDate);
                                                startCompare.setHours(0,0,0,0);
                                                if (targetDocDate < startCompare) return false;
                                            }

                                            if (endDate) {
                                                const endCompare = new Date(endDate);
                                                endCompare.setHours(0,0,0,0);
                                                if (targetDocDate > endCompare) return false;
                                            } return true;
                                        })
                                        .map(name => (
                                            <ListItem
                                                key={name}
                                                disableGutters
                                                sx={{
                                                    bgcolor: '#A9C7FF0D',
                                                    borderRadius: 2,
                                                    mb: '0.2083vw',
                                                    px: 2,
                                                    py: 0.5,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'space-between',
                                                    border: '0.5px solid #00000033',
                                                }}
                                            >
                                                <Box sx={{ display: 'flex', flexDirection: 'column', minWidth: 0, flexGrow: 1}}>
                                                    <Typography
                                                        sx={{
                                                            fontWeight: 600,
                                                            color: '#515151',
                                                            whiteSpace: 'nowrap',
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis',
                                                            fontSize: '0.8333vw'
                                                        }}
                                                    >
                                                        {isWide
                                                            ? name
                                                            : (() => {
                                                                const dotIdx = name.lastIndexOf('.');
                                                                const ext    = dotIdx >= 0 ? name.slice(dotIdx) : '';
                                                                const base   = dotIdx >= 0 ? name.slice(0, dotIdx) : name;
                                                                return base.length > 20 ? `${base.slice(0,20)}...${ext}` : name;
                                                            })()
                                                        }
                                                    </Typography>
                                                    {getDocDate(name) && (
                                                        <Typography
                                                            variant="caption"
                                                            sx={{
                                                                color: '#8A99AD',
                                                                fontSize: '0.625vw',
                                                                fontWeight: 500,
                                                            }}
                                                        >
                                                            Uploaded on: {getDocDate(name)}
                                                        </Typography>
                                                    )}
                                                </Box>
                                                
                                                <IconButton 
                                                    size="small"
                                                    onClick={e => {
                                                        e.stopPropagation();
                                                        setDialogDocName(name);
                                                        setOpenDeleteDialog(true);
                                                    }}
                                                >
                                                    <Tooltip title='Delete' placement='bottom' arrow>
                                                        <Delete sx={{ fontSize: '0.8333vw', color: '#f08a8a' }} />
                                                    </Tooltip>
                                                </IconButton>
                                            </ListItem>
                                        ))}
                                </List>
                                </>
                            );
                        })()}
                    </Box>
                </Box>
                <Dialog
                    open={openDeleteDialog}
                    onClose={() => setOpenDeleteDialog(false)}
                    container={() => panelRef.current}
                    disablePortal
                    BackdropProps={{ sx: { backgroundColor: 'rgba(255, 255, 255, 0)' , backdropFilter: 'blur(1px)',
                        position: 'absolute',
                        inset: 0,
                    } }}
                    PaperProps={{
                        sx: {
                            borderRadius: 2,
                            width: '80%',
                            maxWidth: 400,
                            px: 1,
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
                        textAlign: 'center',
                        justifyContent: 'center',
                        pb: 0.5,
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
                        mt:-2,
                        mb:1,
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
            </Paper>
        </>
    )
}

export default DocumentIngestion
