import React, { useState } from 'react';
import { 
  Box, 
  Button, 
  Typography, 
  TextField, 
  MenuItem, 
  Select, 
  FormControl, 
  InputLabel 
} from '@mui/material';
import background from '../assets/background.jpeg';

const Login = ({ onLogin }) => {
  const [role, setRole] = useState('');

  const outlineStyle = {
    '& .MuiOutlinedInput-root': {
        '& fieldset': {
            borderColor: '#003366',
        },
        '&:hover fieldset': {
            borderColor: '#00509d',
        },
        '&.Mui-focused fieldset': {
            borderColor: '#003366',
        },
        fontSize: '0.9vw'
        },
        '& .MuiInputLabel-root': {
            fontSize: '0.9vw',
            color: '#000000',
            '&.Mui-focused': {
                color: '#003366',
            }
        }
    };

  return (
    <Box sx={{ 
      display: 'flex', 
      width: '100vw', 
      height: '100vh',
      backgroundImage: `url(${background})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
    //   bgcolor: '#F1F8FF' 
    }}>
      
      {/* Left Half: Branding */}
      <Box sx={{ 
        width: '50vw', 
        height: '100vh', 
        display: 'flex', 
        flexDirection: 'column', 
        justifyContent: 'center', 
        pl: '5vw',
        //bgcolor: '#F5FAFF',
        // borderRight: '0.1vw solid rgba(0,0,0,0.05)'
      }}>
        <Typography sx={{ fontSize: '3.5vw', fontWeight: 800, color: '#fff', lineHeight: 1.2 }}>
          GAIL <br /> Parliamentary Bot
        </Typography>
        <Typography sx={{ fontSize: '1.5vw', fontWeight: 500, color: '#fff', mt: '2vh' }}>
          Ministry of Petroleum and Natural Gas
        </Typography>
        <Typography sx={{ fontSize: '1.2vw', fontWeight: 400, color: '#fff', mt: '0.5vh' }}>
          Government of India
        </Typography>
      </Box>

      {/* Right Half: Login Box */}
      <Box sx={{ 
        width: '50vw', 
        height: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center' 
      }}>
        <Box sx={{ 
          width: '30vw', 
          height: '70vh',
          display: 'flex', 
          flexDirection: 'column', 
          gap: '2.5vh',
          p: '2vw',
          bgcolor: '#FFFFFF',
          borderRadius: '1vw',
          boxShadow: '0px 1vw 3vw rgba(0,0,0,0.05)'
        }}>
          <Typography sx={{ fontSize: '2vw', fontWeight: 700, color: '#515151', mb: '1vh' }}>
            Login
          </Typography>

          <TextField 
            fullWidth 
            label="Email Address" 
            variant="outlined" 
            sx={outlineStyle}
          />

          <TextField 
            fullWidth 
            label="Password" 
            type="password" 
            variant="outlined" 
            sx={outlineStyle}
          />

          <FormControl fullWidth sx={outlineStyle}>
            <InputLabel id="role-select-label" sx={{ fontSize: '0.9vw' }}>Role</InputLabel>
            <Select
              labelId="role-select-label"
              value={role}
              label="Role"
              onChange={(e) => setRole(e.target.value)}
              sx={{ fontSize: '0.9vw' }}
            >
              <MenuItem value="Admin">Admin</MenuItem>
              <MenuItem value="Nodal Officer">Nodal Officer</MenuItem>
              <MenuItem value="Division User">Division User</MenuItem>
              <MenuItem value="Reviewer">Reviewer</MenuItem>
            </Select>
          </FormControl>

          <Button
            variant="contained"
            onClick={onLogin}
            sx={{
              mt: 'auto',
              height: '6vh',
              fontSize: '1vw',
              bgcolor: '#003366',
              color: '#ffffff',
              fontWeight: 'bold',
              '&:hover': {
                bgcolor: '#00509d',
              },
            }}
          >
            Login
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default Login;