const express = require('express');
const mysql = require('mysql2');
const path = require('path');
const cookieParser = require('cookie-parser');
const rate = require('express-rate-limit');
const { clientid, clientsecret, token , newRole, guildId , Smsapi } = require('./config.js');


const app = express();

const authLimiter = rate({
    windowMs: 15 * 60 * 1000, 
    limit: 5,
    message: {
      success: false,
      message: 'تجاوزت الحد المسموح من المحاولات، انتظر 15 دقيقة.'
    }
  });



app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());


const MMysql = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'website',
}).promise()


app.get('/auth/discord', async (req, res) => {
    const query = req.query.code;
    console.log('Discord auth route hit with code:', query);
    return res.status(200).redirect('/home?code=' + query);
});

app.post('/auth/discord', async (req, res) => {
    const { code } = req.body;
    console.log('Discord auth POST route hit with code:', code);

    try {
        const response = await fetch('https://discord.com/api/oauth2/token', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: new URLSearchParams({
                client_id: clientid,
                client_secret: clientsecret,
                grant_type: 'authorization_code',
                code: code,
                redirect_uri: 'http://localhost:3000/auth/discord',
            }),
        });

        const data = await response.json();
        console.log('Discord token response:', data);

        if (data.access_token) {
            return res.status(200).json({ access_token: data.access_token });
        } else {
            return res.status(400).json({ message: 'Failed to get access token' });
        }
    } catch (error) {
        console.error('Error during Discord auth:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
})

const optsvalidtion = {};

// Generate OTP
function generateOTP() {
    return Math.floor(1000 + Math.random() * 9000).toString();
}

// Send OTP
app.post('/auth/sendOTP', authLimiter , async (req, res) => {
    const { discordid, country, phone, countrykey } = req.body;
    if (!discordid || !country || !phone || !countrykey) {
        return res.status(400).json({ message: 'All fields are required' });
    }

    const allowedCountryKeys = ['+966', '+971', '+965', '+973', '+974', '+968'];

    if (!allowedCountryKeys.includes(countrykey)) {
        return res.status(400).json({ message: 'الرقم غير صحيح' });
    }

    try {
        const [result] = await MMysql.query('SELECT * FROM users WHERE phone = ? AND countrykey = ?', [phone, countrykey]);
        if (result.length > 0) {
            return res.status(400).json({ message: 'الرقم هذا مرتبط بحساب اخر !' });
        }

        const otp = generateOTP();
        optsvalidtion[otp] = {
            discordid,
            country,
            phone,
            countrykey,
            expires: Date.now() + 5 * 60 * 1000 // OTP expires in 5 minutes
        };

        console.log(`Sending OTP ${otp} to id: ${discordid}`);

        return res.status(200).json({ message: 'OTP sent successfully' });
    } catch (error) {
        console.error('Database query error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
});

// Verify OTP
app.post('/auth/verifyOTP', authLimiter , async (req, res) => {
    const { otp, discordid } = req.body;
    if (!otp || !discordid) {
        return res.status(400).json({ message: 'حدث خطا' });
    }
    const otpData = optsvalidtion[otp];

    if (!otpData) {
        return res.status(400).json({ message: 'الرمز غير صحيح' });
    }

    if (Date.now() > otpData.expires) {
        delete optsvalidtion[otp];
        return res.status(400).json({ message: 'الرمز منتهي' });
    }

    if (otpData.discordid !== discordid) {
        return res.status(400).json({ message: 'حدث خطا' });
    }

    try {
        const memberResponse = await fetch(`https://discord.com/api/guilds/${guildId}/members/${otpData.discordid}`, {
            method: 'GET',
            headers: {
                'Authorization': `Bot ${token}`,
                'Content-Type': 'application/json'
            }
        });
    
        if (!memberResponse.ok) {
            console.error('Failed to fetch member data:', await memberResponse.text());
            return res.status(500).json({ message: 'Failed to fetch member data' });
        }
    
        const memberData = await memberResponse.json();
        const currentRoles = memberData.roles || [];

        if (!currentRoles.includes(newRole)) {
            currentRoles.push(newRole);
        }
    
        const response = await fetch(`https://discord.com/api/guilds/${guildId}/members/${otpData.discordid}`, {
            method: 'PATCH',
            headers: {
                'Authorization': `Bot ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                roles: currentRoles
            })
        });
    
        if (!response.ok) {
            console.error('Discord API error:', await response.text());
            return res.status(500).json({ message: 'Failed to assign role' });
        }
    
        console.log(`Role ${newRole} added to member ${otpData.discordid}`);

        console.log(`OTP ${otp} verified for id: ${otpData.discordid}`);

        delete optsvalidtion[otp];

        await MMysql.query(
            'INSERT INTO users (discordid, country, phone, countrykey, date) VALUES (?, ?, ?, ?, ?)',
            [otpData.discordid, otpData.country, otpData.phone, otpData.countrykey, Date.now()]
        );

        return res.status(200).json({ message: 'OTP verified successfully' });
    } catch (error) {
        console.error('Error verifying OTP:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
});


app.get('/', (req, res) => {
    return res.redirect('/home');
});

app.use(express.static(path.join(__dirname, 'public')));

app.get('/home', (req, res) => {
    return res.status(200).sendFile(path.join(__dirname, 'public', 'index.html'));
});


app.use((req, res) => {
    return res.status(404).json({ message: 'Page not found' });
});

app.listen(3000, () => {
    console.log('Server is running on port 3000');
});