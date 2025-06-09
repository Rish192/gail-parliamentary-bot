import React, { useState, useRef } from 'react'
import { Box, Typography, Button, IconButton, TextField } from '@mui/material'
import FormatBoldIcon from '@mui/icons-material/FormatBold'
import FormatItalicIcon from '@mui/icons-material/FormatItalic'
import EditIcon from '@mui/icons-material/Edit'
import CancelIcon from '@mui/icons-material/Cancel'
import AspectRatioIcon from '@mui/icons-material/AspectRatio'
import CloseFullscreenIcon from '@mui/icons-material/CloseFullscreen'
import Draggable from 'react-draggable'

const Text = () => {
  const [isEditing, setIsEditing] = useState(false)
  const [text, setText] = useState('Lorem ipsum dolor sit amet')
  const [fontSize, setFontSize] = useState(16)
  const [isMaximized, setIsMaximized] = useState(false)

  const nodeRef = useRef(null)
  const editorRef = useRef(null)

  const handleBold = () => {
    document.execCommand('bold', false, null)
  }

  const handleItalic = () => {
    document.execCommand('italic', false, null)
  }

  const handleFontSizeChange = (px) => {
    const sizeMap = {
      10: 1,
      13: 2,
      16: 3,
      18: 4,
      24: 5,
      32: 6,
      48: 7,
    }

    const closest = Object.keys(sizeMap).reduce((a, b) =>
      Math.abs(b - px) < Math.abs(a - px) ? b : a
    )

    document.execCommand('fontSize', false, sizeMap[closest])
    setFontSize(px)
  }

  const handleSave = () => {
    if (editorRef.current) {
      setText(editorRef.current.innerHTML)
    }
    setIsEditing(false)
  }

  return (
    <Draggable nodeRef={nodeRef} handle=".drag-handle" defaultPosition={{ x: 100, y: 100 }}>
      <Box
        ref={nodeRef}
        sx={{
          width: isMaximized ? '80vw' : '90%',
          maxWidth: isMaximized ? 'none' : 700,
          height: isMaximized ? '60vh' : 'auto',
          position: 'fixed',
          left: isMaximized ? '10vw' : '100px',
          top: isMaximized ? '20vh' : '100px',
          bgcolor: 'rgb(227,233,240)',
          borderRadius: 2,
          boxShadow: 6,
          p: 2,
          fontFamily: 'Segoe UI, sans-serif',
          zIndex: 2000,
          cursor: 'default',
        }}
      >
        {!isEditing ? (
          <Box>
            <Box
              className="drag-handle"
              sx={{
                display: 'flex',
                alignItems: 'center',
                bgcolor: 'white',
                borderRadius: 2,
                px: 2,
                py: 1,
                cursor: 'move',
              }}
            >
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                Parliamentary Query
              </Typography>
              <IconButton onClick={() => setIsEditing(true)} sx={{ ml: 'auto' }}>
                <EditIcon sx={{ color: 'black' }} />
              </IconButton>
            </Box>

            <Box
              sx={{
                bgcolor: 'white',
                borderRadius: 2,
                mt: 2,
                p: 2,
                border: '1px solid #ccc',
                minHeight: 120,
                whiteSpace: 'pre-wrap',
              }}
              dangerouslySetInnerHTML={{ __html: text }}
            />

            <Button
              onClick={() => setIsEditing(true)}
              sx={{
                mt: 2,
                display: 'block',
                mx: 'auto',
                backgroundColor: '#006eff',
                color: 'white',
                borderRadius: 1,
                px: 3,
                py: 1,
                textTransform: 'none',
                '&:hover': {
                  backgroundColor: '#0051c4',
                },
              }}
            >
              Edit
            </Button>
          </Box>
        ) : (
          <Box>
            <Box
              className="drag-handle"
              sx={{
                display: 'flex',
                alignItems: 'center',
                bgcolor: 'white',
                borderRadius: 2,
                px: 2,
                py: 1,
                cursor: 'move',
              }}
            >
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                Parliamentary Query
              </Typography>
              <IconButton sx={{ ml: 'auto', mr: 1 }} disabled>
                <EditIcon sx={{ color: 'gray' }} />
              </IconButton>
              <IconButton onClick={() => setIsMaximized(prev => !prev)}>
                {isMaximized ? (
                  <CloseFullscreenIcon sx={{ color: 'black' }} />
                ) : (
                  <AspectRatioIcon sx={{ color: 'black' }} />
                )}
              </IconButton>
            </Box>

            <Box
              sx={{
                bgcolor: 'white',
                borderRadius: 2,
                mt: 2,
                p: 2,
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
              }}
            >
              {/* Controls */}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  borderTop: '1px solid rgba(0, 0, 0, 0.23)',
                  borderBottom: '1px solid rgba(0, 0, 0, 0.23)',
                  py: 1,
                }}
              >
                <IconButton onClick={handleBold} sx={{ borderRight: '1px solid rgba(0, 0, 0, 0.23)' }}>
                  <FormatBoldIcon sx={{ color: 'black' }} />
                </IconButton>

                <IconButton onClick={handleItalic} sx={{ borderRight: '1px solid rgba(0, 0, 0, 0.23)' }}>
                  <FormatItalicIcon sx={{ color: 'black' }} />
                </IconButton>

                <TextField
                  type="number"
                  value={fontSize}
                  onChange={e => handleFontSizeChange(Number(e.target.value))}
                  inputProps={{ min: 10, max: 48 }}
                  size="small"
                  sx={{ width: 60, fontSize: '0.8rem', mx: 1 }}
                />

                <IconButton onClick={() => setIsEditing(false)} sx={{ marginLeft: 'auto' }}>
                  <CancelIcon sx={{ color: 'black' }} />
                </IconButton>
              </Box>

              {/* Editable Box */}
              <Box
                contentEditable
                suppressContentEditableWarning
                ref={editorRef}
                sx={{
                  width: '100%',
                  minHeight: '200px',
                  fontSize: `${fontSize}px`,
                  boxSizing: 'border-box',
                  border: '1px solid rgba(0, 0, 0, 0.23)',
                  borderRadius: '4px',
                  padding: '10px',
                  fontFamily: 'Segoe UI, sans-serif',
                  outline: 'none',
                  whiteSpace: 'pre-wrap',
                  overflowWrap: 'break-word',
                  backgroundColor: 'white',
                }}
                dangerouslySetInnerHTML={{ __html: text }}
              />

              <Button
                onClick={handleSave}
                sx={{
                  backgroundColor: 'rgba(10, 95, 207, 0.77)',
                  color: 'white',
                  border: 'none',
                  borderRadius: 2,
                  cursor: 'pointer',
                  width: '6rem',
                  fontSize: '14px',
                  mx: 'auto',
                  mt: 1,
                  py: 1,
                  '&:hover': {
                    backgroundColor: 'rgba(10, 95, 207, 1)',
                  },
                }}
              >
                Save
              </Button>
            </Box>
          </Box>
        )}
      </Box>
    </Draggable>
  )
}

export default Text
