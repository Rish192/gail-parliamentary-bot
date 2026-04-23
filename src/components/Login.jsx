import React, { useState } from 'react';
import {
  Box,
  Button,
  Divider,
  InputAdornment,
  MenuItem,
  TextField,
  Typography,
} from '@mui/material';
import {
  KeyboardArrowDownRounded,
  LockOutlined,
  PersonOutlineRounded,
  SecurityOutlined,
  StorageRounded,
  TaskAltRounded,
  VerifiedUserOutlined,
  VisibilityOffOutlined,
  VisibilityOutlined,
} from '@mui/icons-material';
import background from '../assets/background.jpeg';

const featureItems = [
  { icon: <VerifiedUserOutlined sx={{ fontSize: 24 }} />, label: 'AI-Assisted Drafting' },
  { icon: <StorageRounded sx={{ fontSize: 24 }} />, label: 'Multi-Source Data Integration' },
  { icon: <TaskAltRounded sx={{ fontSize: 24 }} />, label: 'Ministry-Ready Responses' },
  { icon: <SecurityOutlined sx={{ fontSize: 24 }} />, label: 'Audit & Traceability' },
];

const fieldStyles = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '14px',
    backgroundColor: '#ffffff',
    fontSize: '0.98rem',
    color: '#152238',
    '& fieldset': {
      borderColor: '#d9e3ef',
    },
    '&:hover fieldset': {
      borderColor: '#9fb5cf',
    },
    '&.Mui-focused fieldset': {
      borderColor: '#1e4a89',
      borderWidth: '1px',
    },
  },
  '& .MuiInputLabel-root': {
    color: '#6b7a90',
    fontSize: '0.95rem',
    '&.Mui-focused': {
      color: '#1e4a89',
    },
  },
};

const Login = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  return (
    <Box
      sx={{
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        px: { xs: 2, md: 3 },
        py: { xs: 2, md: 3 },
        position: 'relative',
        overflow: 'hidden',
        backgroundImage: `linear-gradient(135deg, rgba(7, 27, 52, 0.82), rgba(8, 23, 48, 0.46)), url(${background})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <Box
        sx={{
          width: '100%',
          maxWidth: 1540,
          minHeight: { xs: 'auto', lg: '92vh' },
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '1.4fr 0.86fr' },
          borderRadius: { xs: '28px', md: '34px' },
          overflow: 'hidden',
          border: '1px solid rgba(255,255,255,0.16)',
          boxShadow: '0 30px 80px rgba(0, 0, 0, 0.32)',
          backdropFilter: 'blur(10px)',
          background:
            'linear-gradient(180deg, rgba(6, 29, 56, 0.52) 0%, rgba(6, 24, 46, 0.68) 100%)',
        }}
      >
        <Box
          sx={{
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            p: { xs: 3, sm: 4, md: 5.5 },
            minHeight: { xs: 420, lg: '92vh' },
            color: '#f7fbff',
            background:
              'linear-gradient(90deg, rgba(9, 28, 53, 0.82) 0%, rgba(9, 28, 53, 0.48) 55%, rgba(9, 28, 53, 0.14) 100%)',
          }}
        >
          <Box sx={{ maxWidth: 600 }}>
            <Box
              sx={{
                width: 88,
                height: 88,
                borderRadius: '50%',
                background: 'radial-gradient(circle at 30% 30%, #ffe26e 0%, #ffcf36 52%, #ff9e1a 100%)',
                border: '5px solid #ce2b27',
                boxShadow: '0 10px 25px rgba(0,0,0,0.18)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mb: 4,
              }}
            >
              <Typography sx={{ fontSize: '1rem', fontWeight: 900, color: '#111827', letterSpacing: '0.06em' }}>
                GAIL
              </Typography>
            </Box>

            <Typography
              sx={{
                fontSize: { xs: '3.05rem', md: '4.5rem' },
                fontWeight: 800,
                lineHeight: 0.96,
                color: '#ffd13d',
              }}
            >
              GAIL
            </Typography>
            <Typography
              sx={{
                fontSize: { xs: '2rem', md: '3.45rem' },
                fontWeight: 300,
                lineHeight: 1.02,
                letterSpacing: '-0.02em',
              }}
            >
              Parliamentary Bot
            </Typography>

            <Box sx={{ display: 'flex', gap: 0.8, mt: 3, mb: 3.2, maxWidth: 260 }}>
              <Box sx={{ flex: 1, height: 5, borderRadius: 999, backgroundColor: '#f59e0b' }} />
              <Box sx={{ flex: 1, height: 5, borderRadius: 999, backgroundColor: '#f8fafc' }} />
              <Box sx={{ flex: 1.4, height: 5, borderRadius: 999, backgroundColor: '#17a34a' }} />
            </Box>

            <Typography sx={{ fontSize: { xs: '1.15rem', md: '1.7rem' }, fontWeight: 700 }}>
              Ministry of Petroleum & Natural Gas
            </Typography>
            <Typography sx={{ mt: 0.5, fontSize: { xs: '1rem', md: '1.2rem' }, color: 'rgba(255,255,255,0.82)' }}>
              Government of India
            </Typography>

            <Typography
              sx={{
                mt: 3.2,
                maxWidth: 525,
                fontSize: { xs: '1rem', md: '1.25rem' },
                lineHeight: 1.8,
                color: 'rgba(245, 249, 255, 0.86)',
              }}
            >
              Secure AI-powered platform for parliamentary query management, response drafting,
              and cross-department coordination across GAIL operations.
            </Typography>
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, minmax(0, 1fr))' },
              gap: 1.5,
              mt: { xs: 4, md: 5 },
              maxWidth: 760,
            }}
          >
            {featureItems.map((item) => (
              <Box
                key={item.label}
                sx={{
                  p: 2,
                  minHeight: 112,
                  borderRadius: '18px',
                  border: '1px solid rgba(255,255,255,0.12)',
                  backgroundColor: 'rgba(9, 28, 53, 0.2)',
                  backdropFilter: 'blur(12px)',
                }}
              >
                <Box sx={{ color: '#f0c44e', mb: 1.5 }}>{item.icon}</Box>
                <Typography sx={{ fontSize: '0.95rem', lineHeight: 1.45, color: 'rgba(255,255,255,0.9)' }}>
                  {item.label}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            p: { xs: 2, sm: 4, lg: 5 },
            background: { xs: 'rgba(255,255,255,0.92)', lg: 'transparent' },
          }}
        >
          <Box
            sx={{
              width: '100%',
              maxWidth: 430,
              borderRadius: '28px',
              px: { xs: 3, sm: 4.5 },
              py: { xs: 3.5, sm: 4.5 },
              backgroundColor: '#ffffff',
              boxShadow: '0 26px 60px rgba(14, 31, 53, 0.2)',
            }}
          >
            <Typography sx={{ fontSize: { xs: '2.3rem', sm: '2.7rem' }, fontWeight: 800, color: '#12233d' }}>
              Sign In
            </Typography>
            <Typography sx={{ mt: 0.8, color: '#7a879a', fontSize: '1rem' }}>
              Authorized access only
            </Typography>

            <Box sx={{ mt: 4, display: 'grid', gap: 2.5 }}>
              <Box>
                <Typography sx={{ mb: 0.9, fontSize: '0.8rem', fontWeight: 800, color: '#27364a' }}>
                  USERNAME / OFFICIAL EMAIL
                </Typography>
                <TextField
                  fullWidth
                  placeholder="Username / Official Email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  sx={fieldStyles}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <PersonOutlineRounded sx={{ color: '#a3b1c2' }} />
                        </InputAdornment>
                      ),
                    },
                  }}
                />
              </Box>

              <Box>
                <Typography sx={{ mb: 0.9, fontSize: '0.8rem', fontWeight: 800, color: '#27364a' }}>
                  PASSWORD
                </Typography>
                <TextField
                  fullWidth
                  placeholder="Password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  sx={fieldStyles}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <LockOutlined sx={{ color: '#a3b1c2' }} />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <Box
                            component="button"
                            type="button"
                            onClick={() => setShowPassword((value) => !value)}
                            sx={{
                              border: 0,
                              background: 'transparent',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                              color: '#a3b1c2',
                              p: 0,
                            }}
                          >
                            {showPassword ? <VisibilityOffOutlined /> : <VisibilityOutlined />}
                          </Box>
                        </InputAdornment>
                      ),
                    },
                  }}
                />
              </Box>

              <Box>
                <Typography sx={{ mb: 0.9, fontSize: '0.8rem', fontWeight: 800, color: '#27364a' }}>
                  ROLE
                </Typography>
                <TextField
                  fullWidth
                  select
                  value={role}
                  onChange={(event) => setRole(event.target.value)}
                  placeholder="Select Role"
                  sx={fieldStyles}
                  slotProps={{
                    select: {
                      displayEmpty: true,
                      IconComponent: KeyboardArrowDownRounded,
                      renderValue: (selected) =>
                        selected || <Box component="span" sx={{ color: '#8fa0b3' }}>Select Role</Box>,
                    },
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <VerifiedUserOutlined sx={{ color: '#a3b1c2' }} />
                        </InputAdornment>
                      ),
                    },
                  }}
                >
                  <MenuItem value="Admin">Admin</MenuItem>
                  <MenuItem value="Nodal Officer">Nodal Officer</MenuItem>
                  <MenuItem value="Division User">Division User</MenuItem>
                  <MenuItem value="Reviewer">Reviewer</MenuItem>
                </TextField>
              </Box>
            </Box>

            <Typography
              sx={{
                mt: 2.2,
                display: 'flex',
                alignItems: 'center',
                gap: 0.8,
                color: '#7e8b9e',
                fontSize: '0.85rem',
                lineHeight: 1.5,
              }}
            >
              <SecurityOutlined sx={{ fontSize: 18, color: '#8fc4a0' }} />
              Use your GAIL network credentials to access the system.
            </Typography>

            <Button
              variant="contained"
              onClick={onLogin}
              fullWidth
              sx={{
                mt: 3,
                height: 56,
                borderRadius: '12px',
                background: 'linear-gradient(180deg, #234d89 0%, #1a427b 100%)',
                color: '#ffffff',
                fontSize: '1.3rem',
                fontWeight: 700,
                boxShadow: 'none',
                '&:hover': {
                  boxShadow: 'none',
                  background: 'linear-gradient(180deg, #1e457d 0%, #143867 100%)',
                },
              }}
            >
              Login
            </Button>

            <Box sx={{ mt: 3.2, display: 'flex', alignItems: 'center', gap: 1.5, color: '#93a1b2' }}>
              <SecurityOutlined sx={{ fontSize: 18 }} />
              <Typography sx={{ fontSize: '0.84rem' }}>Secure. Compliant. Trusted.</Typography>
              <Divider orientation="vertical" flexItem sx={{ borderColor: '#e5ecf3' }} />
              <Typography sx={{ fontSize: '0.95rem', fontWeight: 800, color: '#3d8b5a' }}>GAIL</Typography>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default Login;
