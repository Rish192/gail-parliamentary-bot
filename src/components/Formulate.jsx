import {
    Box,
    Paper,
    Typography,
    TextField,
    Button,
    IconButton,
    InputAdornment,
    Slider,
    Avatar,
} from '@mui/material'
import {
    Mic,
    Send,
    CloudUpload,
    ChevronRight,
    ContentCopy,
    Download,
    Flag,
    VolumeUp,
    Source,
    IosShare,
    NavigateBefore,
    NavigateNext,
    Person,
    PersonAdd,
    AutoFixHigh,
} from '@mui/icons-material'

import { useState, useEffect, useRef  } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

import axios from 'axios'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'
import FilterAltIcon from '@mui/icons-material/FilterAlt';

const Formulate = ({ open, onToggle, content, layoutMode }) => {

    const [message, setMessage] = useState('')
    const [messages, setMessages] = useState([])
    const [cutoff, setCutoff] = useState(0.8)
    const [loading, setLoading] = useState(false)
    const messageRefs = useRef({})
    const messagesEndRef = useRef(null)

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, [messages])

    const handleSend = async () => {
        const query = message.trim()
        if (!query) return
        setMessage('')

        const userMessage = {
        type: 'user',
        content: query,
        timestamp: new Date().toISOString(),
        }
        setMessages(prev => [...prev, userMessage])
        setLoading(true)

        try {
        const resp = await axios.post(`${apiUrl}/query`, { query, cutoff })
        const results = resp.data?.results || []
        const text = resp.data?.message

        if (results.length === 0) {
            setMessages(prev => [
            ...prev,
            {
                type: 'ai',
                content: { error: false, text: text || 'No results. Draft response?' },
                needsDraft: true,
                originalQuery: query,
                timestamp: new Date().toISOString(),
            },
            ])
        } else {
            setMessages(prev => [
            ...prev,
            { type: 'ai', pages: results, currentPage: 0, timestamp: new Date().toISOString() },
            ])
        }
        } catch (err) {
        console.error(err)
        let errorMessage = "I couldn't process that request."
        if (err.response?.status === 404) {
            errorMessage = "No relevant information found."
        } else if (err.request) {
            errorMessage = "Connection issue. Check your internet."
        }
        setMessages(prev => [
            ...prev,
            { type: 'ai', content: { error: true, message: errorMessage }, isError: true, timestamp: new Date().toISOString() },
        ])
        } finally {
        setLoading(false)
        }
    }

    const formatResponse = resp => {
        if (!resp) return ''
        if (resp.text !== undefined) return resp.text
        if (resp.error) return `**ERROR:** ${resp.message}`
        if (resp.answers) return resp.answers
        // For structured fields, map key-value pairs
        return JSON.stringify(resp)
    }

    const goToPage = (idx, delta) => {
        setMessages(prev =>
        prev.map((m, i) =>
            i === idx && m.type === 'ai' && Array.isArray(m.pages)
            ? { ...m, currentPage: Math.min(Math.max(m.currentPage + delta, 0), m.pages.length - 1) }
            : m
        )
        )
    }

    const handleCopy = (text, page) => {
        let toCopy = `ANSWER: ${text}`
        if (page) toCopy += `\n\nSOURCE:\n${formatResponse(page)}`
        navigator.clipboard.writeText(toCopy).catch(console.error)
    }

    const handleDownload = async idx => {
        const el = messageRefs.current[idx]
        if (!el) return
        const wrapper = document.createElement('div')
        wrapper.style.backgroundColor = '#fff'
        wrapper.appendChild(el.cloneNode(true))
        document.body.appendChild(wrapper)
        const canvas = await html2canvas(wrapper, { backgroundColor: '#fff', scale: 2, useCORS: true })
        document.body.removeChild(wrapper)
        const img = canvas.toDataURL('image/png')
        const pdf = new jsPDF()
        const props = pdf.getImageProperties(img)
        const width = pdf.internal.pageSize.getWidth()
        const height = (props.height * width) / props.width
        pdf.addImage(img, 'PNG', 0, 0, width, height)
        pdf.save('response.pdf')
    }

    return (
    <Paper
        sx={{
        width:
            !open || layoutMode === 'fullscreen' ? 0 :
            layoutMode === 'collapse' ? 900 :
            layoutMode === 'expand' ? 500 :
            700,
        height: '95vh',
        position: 'fixed',
        right: '1.5vh',
        top: '2.5vh',
        bgcolor: 'background.sidebar',
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.3s ease',
        overflow: 'hidden',
        borderLeft: '1px solid',
        borderColor: 'divider',
        zIndex: 1100,
        borderRadius: '15px',
        }}
    >
        {/* Top Bar */}
        <Box
        sx={{
            p: 3,
            position: 'relative',
            bgcolor: 'background.paper',
            borderBottom: '1px solid',
            borderColor: 'divider',
        }}
        >
        <Box
            sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            mb: 0.5,
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <AutoFixHigh /> 
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    Formulate Response
                </Typography>
            </Box>
            {open && (
            <IconButton
                onClick={onToggle}
                sx={{
                color: 'text.primary',
                display: 'none',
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

        <Box
        sx={{
            flexGrow: 1,
            px: 2,
            pt: 1,
            overflowY: 'auto',
        }}
        >
            <Typography variant="subtitle1" sx={{ mb: 1, color: '#515151', pl: 1 }}>
                Drafted Response
            </Typography>
        <Paper
            elevation={0}
            sx={{
            p: 2,
            bgcolor: '#0088d7',
            color: '#ffffff',
            borderRadius: 1,
            minHeight: '100px',
            overflowWrap: 'break-word',
            fontSize: '0.9rem',
            lineHeight: 1.5,
            }}
        >
            {content ? (
            // ─── NEW: render the markdown as formatted text ─────────────────────────
            <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                p: ({ node, ...props }) => (
                    <Typography
                    {...props}
                    sx={{ fontSize: '0.9rem', lineHeight: 1.5, mb: 1 }}
                    />
                ),
                ul: ({ node, ...props }) => (
                    <Box component="ul" sx={{ pl: 2, mb: 1, '& li': { mb: 0.5 } }} {...props} />
                ),
                ol: ({ node, ...props }) => (
                    <Box component="ol" sx={{ pl: 2, mb: 1, '& li': { mb: 0.5 } }} {...props} />
                ),
                li: ({ node, ...props }) => (
                    <Typography component="li" sx={{ fontSize: '0.9rem', lineHeight: 1.5 }} {...props} />
                ),
                strong: ({ node, ...props }) => (
                    <Typography component="strong" sx={{ fontWeight: 600 }} {...props} />
                ),
                em: ({ node, ...props }) => (
                    <Typography component="em" sx={{ fontStyle: 'italic' }} {...props} />
                ),
                a: ({ node, ...props }) => (
                    <Typography
                    component="a"
                    sx={{ color: 'primary.main', textDecoration: 'underline' }}
                    {...props}
                    />
                ),
                }}
            >
                {content}
            </ReactMarkdown>
            ) : (
            <Typography variant="body2" color="#ffffff">
                No draft yet. Click “Yes” in the main chat to generate one.
            </Typography>
            )}
        </Paper>
        </Box>

        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <Box sx={{ flexGrow: 1, overflow: 'auto', p: 2 }}>
        {messages.map((msg, idx) => {
        const isPaged = msg.type === 'ai' && Array.isArray(msg.pages)
        const content = isPaged ? msg.pages[msg.currentPage] : msg.content
        const answer = msg.type === 'ai' && msg.content.answers ? msg.content.answers : msg.content

        return (
        <Box key={idx} sx={{ display: 'flex', mb: 3 }}>
        <Avatar sx={{ bgcolor: msg.type === 'user' ? '#FFD95C' : '#0088d7' }}>
        {msg.type === 'user' ? <Person /> : <PersonAdd />}
        </Avatar>
        <Box sx={{ ml: 2, flex: 1 }} ref={el => { messageRefs.current[idx] = el }}>  
        <Paper sx={{ p: 2, bgcolor: msg.isError ? 'rgba(252,72,72,0.3)' : msg.type === 'user' ? '#FFD95C1A' : '#0088d7', color: msg.type === 'user' || msg.isError ? '#303308' : '#fff' }}>
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
        {formatResponse(content)}
        </ReactMarkdown>
        {msg.needsDraft && (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1, gap: 1 }}>
            <Button size="small" onClick={() => {}}>Yes</Button>
            <Button size="small" disabled>No</Button>
        </Box>
        )}
        {msg.type === 'ai' && (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1, gap: 1 }}>
            <IconButton onClick={() => handleCopy(answer, isPaged ? content : null)}><ContentCopy /></IconButton>
            <IconButton onClick={() => handleDownload(idx)}><Download /></IconButton>
        </Box>
        )}
        {isPaged && (
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
            <IconButton disabled={msg.currentPage === 0} onClick={() => goToPage(idx, -1)}><NavigateBefore /></IconButton>
            <Typography>{msg.currentPage + 1}/{msg.pages.length}</Typography>
            <IconButton disabled={msg.currentPage >= msg.pages.length - 1} onClick={() => goToPage(idx, 1)}><NavigateNext /></IconButton>
        </Box>
        )}
        </Paper>
        </Box>
        </Box>
        )
        })}
        <div ref={messagesEndRef} />
        {loading && <Typography>Loading...</Typography>}
        </Box>

    <Box
        sx={{
            maxWidth: '95%',
            mx: 'auto',
            my: 1,
            width: '100%',
            px: { xs: 2, sm: 2, md: 2, lg: 2 },
            py: 1.5,
            bgcolor: '#1846870D',
            border: '1px solid #081A33',
            borderRadius: '15px',
        }}
        >
            
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 1 }}>
                <IconButton
                    sx={{
                        bgcolor: '#FFD95C',
                        width: '36px',
                        height: '36px',
                        borderRadius: '8px',
                        color: '#515151',
                        '&:hover': {
                            bgcolor: '#FFCB42',
                        },
                    }}
                    onClick={() => {/* Handle Mic */}}
                >
                    <Mic sx={{ fontSize: 18 }} />
                </IconButton>

                <TextField
                    fullWidth
                    variant="outlined"
                    placeholder="Ask or search anything..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                    sx={{
                        '& .MuiOutlinedInput-root': {
                            borderRadius: '8px',
                            height: '36px',
                            color:'#878787',
                            backgroundColor: '#FFD95C1A',
                            '& fieldset': {
                                borderColor: '#51515133',
                            },
                            '&:hover fieldset': {
                                borderColor: '#51515133',
                            },
                            '&.Mui-focused fieldset': {
                                borderColor: '#515151',
                            },
                        },
                        '& .MuiOutlinedInput-input': {
                            padding: '8px 14px',
                            fontSize: '0.875rem',
                        },
                    }}
                />
                <IconButton
                    sx={{
                        bgcolor: '#FFD95C',
                        width: '36px',
                        height: '36px',
                        borderRadius: '8px',
                        color: '#515151',
                        '&:hover': {
                            bgcolor: '#FFCB42',
                        },
                    }}
                    onClick={handleSend}
                >
                    <Send sx={{ fontSize: 18 }} />
                </IconButton>
            </Box>
        </Box>   
    </Box>
    </Paper>
    )
}

export default Formulate