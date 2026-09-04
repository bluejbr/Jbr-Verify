const clientid = '1538208360086638712'
const clientsecret = 'ior0v5tuJXBE5tRlhwzmCDwcOyL-Ryuq'
const token = 'MTUzODIwODM2MDA4NjYzODcxMg.GP6MZa.WTbJcTr2i-SuL8qxtu08uAR-QXWiJCmOePNJuw'
const newRole = '1538282957674905672'; 
const guildId = '1179148357940281544';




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