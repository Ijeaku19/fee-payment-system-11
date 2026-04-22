document.addEventListener('DOMContentLoaded', ()=>{
    const form = document.getElementById('payment-form');
    const payBtn = document.getElementById('payBtn');
    const status = document.getElementById('status');
    const receipt = document.getElementById('receipt');
    const receiptBody = document.getElementById('receipt-body');
    const closeReceipt = document.getElementById('closeReceipt');

    const cardNumber = document.getElementById('cardNumber');
    const expiry = document.getElementById('expiry');
    const cvv = document.getElementById('cvv');

    function setStatus(msg, isError){
        status.textContent = msg;
        status.style.color = isError? '#b91c1c' : '';
    }

    function luhnCheck(num){
        const digits = num.replace(/\D/g,'');
        let sum = 0, alt = false;
        for(let i=digits.length-1;i>=0;i--){
            let n = parseInt(digits[i],10);
            if(alt){ n *= 2; if(n>9) n-=9; }
            sum += n; alt = !alt;
        }
        return digits.length>12 && (sum % 10 === 0);
    }

    function validExpiry(val){
        if(!/^\d{2}\/\d{2}$/.test(val)) return false;
        const [m,y] = val.split('/').map(s=>parseInt(s,10));
        if(m<1||m>12) return false;
        const now = new Date();
        const fullYear = 2000 + y;
        const exp = new Date(fullYear, m-1, 1);
        return exp >= new Date(now.getFullYear(), now.getMonth(), 1);
    }

    function formatCard(value){
        return value.replace(/\D/g,'').replace(/(.{4})/g,'$1 ').trim();
    }

    cardNumber.addEventListener('input', (e)=>{
        const pos = e.target.selectionStart;
        e.target.value = formatCard(e.target.value);
        e.target.selectionStart = Math.min(e.target.value.length, pos);
    });

    expiry.addEventListener('input', (e)=>{
        const v = e.target.value.replace(/\D/g,'').slice(0,4);
        if(v.length>=3) e.target.value = v.slice(0,2)+'/'+v.slice(2);
        else e.target.value = v;
    });

    form.addEventListener('submit', (ev)=>{
        ev.preventDefault();
        setStatus('');
        const name = document.getElementById('name').value.trim();
        const studentId = document.getElementById('studentId').value.trim();
        const feeType = document.getElementById('feeType').value;
        const amount = parseFloat(document.getElementById('amount').value);
        const cardNum = cardNumber.value.replace(/\s+/g,'');
        const exp = expiry.value.trim();
        const cv = cvv.value.trim();

        if(!name||!studentId) return setStatus('Enter name and student ID', true);
        if(!amount||amount<=0) return setStatus('Enter a valid amount', true);
        if(!luhnCheck(cardNum)) return setStatus('Invalid card number', true);
        if(!validExpiry(exp)) return setStatus('Invalid expiry date', true);
        if(!/^[0-9]{3,4}$/.test(cv)) return setStatus('Invalid CVV', true);

        // simulate processing
        payBtn.disabled = true;
        setStatus('Processing payment...');
        const spinner = document.createElement('span'); spinner.className='spinner';
        status.prepend(spinner);

        setTimeout(()=>{
            spinner.remove();
            const success = Math.random() > 0.03; // small chance fail
            if(success){
                const txId = 'TX'+Date.now();
                const now = new Date().toLocaleString();
                receiptBody.innerHTML = `
                    <p><strong>Name:</strong> ${name}</p>
                    <p><strong>Student ID:</strong> ${studentId}</p>
                    <p><strong>Fee type:</strong> ${feeType}</p>
                    <p><strong>Amount:</strong> $${amount.toFixed(2)}</p>
                    <p><strong>Transaction:</strong> ${txId}</p>
                    <p><strong>Time:</strong> ${now}</p>
                `;
                receipt.classList.remove('hidden');
                setStatus('Payment successful');
            } else {
                setStatus('Payment failed. Try again or use another card.', true);
            }
            payBtn.disabled = false;
        }, 1200);
    });

    closeReceipt.addEventListener('click', ()=>{ receipt.classList.add('hidden'); });
});
