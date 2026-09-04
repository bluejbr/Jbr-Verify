
const stepPhone = document.getElementById('stepPhone');
const stepOtp = document.getElementById('stepOtp');
const stepSuccess = document.getElementById('stepSuccess');

const phoneForm = document.getElementById('phoneForm');
const phoneInput = document.getElementById('phone');
const displayPhone = document.getElementById('displayPhone');
const editPhoneBtn = document.getElementById('editPhone');

const otpForm = document.getElementById('otpForm');
const otpDigits = Array.from(document.querySelectorAll('.otp-digit'));
const verifyBtn = document.getElementById('verifyBtn');
const resendBtn = document.getElementById('resendBtn');
const resendTimerText = document.getElementById('resendTimerText');
const timerEl = document.getElementById('timer');
let discordidL = null;
function showStep(step){
  [stepPhone, stepOtp, stepSuccess].forEach(s => s.classList.remove('active'));
  step.classList.add('active');
}

let countdownInterval;
function startCountdown(seconds){
  clearInterval(countdownInterval);
  resendTimerText.style.display = 'inline';
  resendBtn.style.display = 'none';
  let remaining = seconds;
  updateTimerDisplay(remaining);
  countdownInterval = setInterval(() => {
    remaining -= 1;
    updateTimerDisplay(remaining);
    if(remaining <= 0){
      clearInterval(countdownInterval);
      resendTimerText.style.display = 'none';
      resendBtn.style.display = 'inline';
    }
  }, 1000);
}
function updateTimerDisplay(s){
  const mm = String(Math.floor(s/60)).padStart(2,'0');
  const ss = String(s%60).padStart(2,'0');
  timerEl.textContent = `${mm}:${ss}`;
}

phoneForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const val = phoneInput.value.trim();
  if(!val) return;

  displayPhone.textContent = `${document.getElementById('countryCode').value} ${val}`;
  let country = null

  switch(document.getElementById('countryCode').value){
    case '+966':
      country = 'SA';
      break;
    case '+965':
      country = 'KW';
      break;
    case '+971':
      country = 'AE';
      break;
    case '+968':
      country = 'OM';
      break;
    case '+974':
      country = 'QA';
      break;
    case '+973':
      country = 'BH';
      break;
    default:
      country = '';
  }

  try{
    const OTPAPi = await fetch('/auth/sendOTP', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({discordid:discordidL,country:country,phone:val,countrykey:document.getElementById('countryCode').value})
      })
       const jj = await OTPAPi.json();
    
       if(OTPAPi.ok){
        
            console.log('OTP sent successfully');
            otpDigits.forEach(d => d.value = '');
            checkOtpComplete();
            showStep(stepOtp);
            otpDigits[0].focus();
            startCountdown(30);
            document.querySelector('.errormsg').style.display = 'none';
       }
       else{
        console.error('Failed to send OTP');
                document.querySelector('.errormsg').style.display = 'block';
                document.querySelector('.errormsg').style.color = 'red';
                document.querySelector('.errormsg').textContent = jj.message;
       }
  }
  catch(e){
    console.error('Error determining country:', e);
    console.error('Failed to send OTP');
    document.querySelector('.errormsg').style.display = 'block';
    document.querySelector('.errormsg').style.color = 'red';
    document.querySelector('.errormsg').textContent = e ;
  }

//   const OTPAPi = await fetch('/auth/sendOTP', {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify({discordid:discordidL,country:country,phone:val,countrykey:document.getElementById('countryCode').value})
//   }).then(res => res.json())
//     .then(data => {
//       if(OTPAPi.ok){
//         console.log('OTP sent successfully');
//         otpDigits.forEach(d => d.value = '');
//         checkOtpComplete();
//         showStep(stepOtp);
//         otpDigits[0].focus();
//         startCountdown(30);
//         document.querySelector('.errormsg').style.display = 'none';
//       } else {
//         console.error('Failed to send OTP');
//         document.querySelector('.errormsg').style.display = 'block';
//         document.querySelector('.errormsg').style.color = 'red';
//         document.querySelector('.errormsg').textContent = data.message;
//       }
//     }).catch(err => {
//       console.error('Error sending OTP:', err);
//     });
});

editPhoneBtn.addEventListener('click', () => {
  showStep(stepPhone);
  clearInterval(countdownInterval);
});

resendBtn.addEventListener('click', () => {
  startCountdown(30);
});

function checkOtpComplete(){
  const complete = otpDigits.every(d => d.value.length === 1);
  verifyBtn.disabled = !complete;
}

otpDigits.forEach((input, idx) => {
  input.addEventListener('input', () => {
    input.value = input.value.replace(/[^0-9]/g, '');
    if(input.value && idx < otpDigits.length - 1){
      otpDigits[idx+1].focus();
    }
    checkOtpComplete();
  });
  input.addEventListener('keydown', (e) => {
    if(e.key === 'Backspace' && !input.value && idx > 0){
      otpDigits[idx-1].focus();
    }
  });
});


otpForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const otp = otpDigits.map(d => d.value).join('');

  try {
    const apiVrify = await fetch('/auth/verifyOTP', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ discordid: discordidL, otp: otp })
    });
  
    const apiVrifyresult = await apiVrify.json();
  
    if (apiVrify.ok) {
      console.log('OTP verified successfully');
      clearInterval(countdownInterval);
      showStep(stepSuccess);
    } else {
      console.error('Failed to verify OTP');
      document.querySelector('.errormsg2').style.display = 'block';
      document.querySelector('.errormsg2').style.color = 'red';
      document.querySelector('.errormsg2').textContent = apiVrifyresult.message || 'فشل التحقق من الرمز';
    }
  } catch (error) {
    console.error('Error verifying OTP:', error);
    document.querySelector('.errormsg2').style.display = 'block';
    document.querySelector('.errormsg2').style.color = 'red';
    document.querySelector('.errormsg2').textContent = 'حدث خطأ في الاتصال بالخادم، يرجى المحاولة لاحقاً';
  }

//   fetch('/auth/verifyOTP', {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify({discordid:discordidL,otp:otp})
//   }).then(res => res.json())
//     .then(data => {
//       if(data.ok){
//         console.log('OTP verified successfully');
//         clearInterval(countdownInterval);
//         showStep(stepSuccess);
//       } else {
//         console.error('Failed to verify OTP');
//         document.querySelector('.errormsg2').style.display = 'block';
//         document.querySelector('.errormsg2').style.color = 'red';
//         document.querySelector('.errormsg2').textContent = data.message;
//       }
//     }).catch(err => {
//       console.error('Error verifying OTP:', err);
//     });
});
document.getElementById('discordlogin').addEventListener('click',() => {
  window.location.href = 'https://discord.com/oauth2/authorize?client_id=1538208360086638712&response_type=code&redirect_uri=http%3A%2F%2Flocalhost%3A3000%2Fauth%2Fdiscord&scope=identify'
});

const urlParams = new URLSearchParams(window.location.search);
  const code = urlParams.get('code');

  if (code) {
      (async () => {
          try {
              const gettoken = await fetch('/auth/discord', {
                  method: 'POST',
                  headers: {
                      'Content-Type': 'application/json',
                  },
                  body: JSON.stringify({ code }),
              });

              const maintoken = await gettoken.json();

              const api = await fetch('https://discord.com/api/users/@me', {
                  headers: {
                      authorization: `Bearer ${maintoken.access_token}`,
                  },
              });

              const data = await api.json();
              console.log('User Data:', data);
              window.history.replaceState({}, document.title, "/home");
              if (data.id){
                  console.log('User is authenticated and data is valid.');
                  document.querySelector('.Mainform').style.display = 'none';
                  document.getElementById('phoneForm').style.display = 'block';
                  discordidL = data.id;
                  document.querySelector('.infoplayer img').src = `https://cdn.discordapp.com/avatars/${data.id}/${data.avatar}.png?size=4096`;
                  document.querySelector('.infoplayer h2').textContent = data.username + '#' + data.discriminator;
              }
          } catch (err) {
              console.error('Error fetching Discord user:', err);
          }
      })();
}