const clientid = ''
const clientsecret = 'io'
const token = 'MTUzODIwODM2Mtu08uAR...'
const newRole = ''; 
const guildId = '';




const Smsapi = async (code, to) => {
    try {
        const response = await fetch('https://wasenderapi.com/api/send-message', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${process.env.SMS_API_TOKEN}`, // Use environment variable for the token
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                to: to,
                text: `الرمز التحقق لتوثيق حسابك هو : ${code}`
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Failed to send SMS:', errorText);
            return { success: false, message: 'Failed to send SMS', error: errorText };
        }

        const result = await response.json();
        console.log('SMS sent successfully:', result);
        return { success: true, message: 'SMS sent successfully', data: result };
    } catch (error) {
        console.error('Error sending SMS:', error);
        return { success: false, message: 'Error sending SMS', error: error.message };
    }
};


module.exports = { clientid, clientsecret, token , newRole, guildId ,Smsapi};
