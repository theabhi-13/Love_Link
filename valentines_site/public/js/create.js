// Token already checked in head, but retrieving for use
const authToken = localStorage.getItem('token');
if (!authToken) {
    window.location.href = 'login.html';
}

const form = document.getElementById('create-form');

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const message = document.getElementById('message').value;
    const imageUrl = document.getElementById('imageUrl').value;
    const btn = form.querySelector('button');
    const originalBtnText = btn.innerText;

    btn.innerText = 'Creating Order...';
    btn.disabled = true;

    try {
        // 1. Create Order
        const orderRes = await fetch('/api/payment/order', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });
        const orderData = await orderRes.json();

        if (!orderRes.ok) throw new Error('Order creation failed');

        // Fetch Key ID
        const keyRes = await fetch('/api/payment/key');
        const keyData = await keyRes.json();

        // 2. Open Razorpay
        const options = {
            "key": keyData.key,
            "amount": orderData.amount,
            "currency": "INR",
            "name": "Valentine Proposal",
            "description": "Create a special proposal",
            "order_id": orderData.id,
            "handler": async function (response) {
                btn.innerText = 'Finalizing...';

                // 3. Verify & Create Proposal
                try {
                    const res = await fetch('/api/proposals', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'x-auth-token': authToken
                        },
                        body: JSON.stringify({
                            message,
                            imageUrl,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_signature: response.razorpay_signature
                        })
                    });

                    if (res.ok) {
                        window.location.href = 'dashboard.html';
                    } else {
                        const data = await res.json();
                        alert('Error creating proposal: ' + (data.msg || res.statusText));
                        btn.innerText = originalBtnText;
                        btn.disabled = false;
                    }
                } catch (err) {
                    console.error(err);
                    alert('Server error verifying payment');
                    btn.innerText = originalBtnText;
                    btn.disabled = false;
                }
            },
            /*
            "prefill": {
                "name": "User",
                "email": "user@example.com",
                "contact": "9999999999"
            },
            */
            "theme": {
                "color": "#d32f2f"
            },
            "modal": {
                "ondismiss": function () {
                    btn.innerText = originalBtnText;
                    btn.disabled = false;
                }
            }
        };

        // We need to fetch the key_id from server to avoid hardcoding "YOUR_RAZORPAY_KEY_ID"
        // For now, let's just assume the user updates the JS or we fetch it.
        // Better pattern: fetch key from an endpoint.

        // Let's add a quick fetch for public key or just fetch it with order?
        // Actually, let's hardcode the key for now in the file but tell user to replace it or I can fetch it.
        // User hasn't given key yet. I will put a placeholder.

        const rzp1 = new Razorpay(options);
        rzp1.on('payment.failed', function (response) {
            alert(response.error.description);
            btn.innerText = originalBtnText;
            btn.disabled = false;
        });
        rzp1.open();

    } catch (err) {
        console.error(err);
        alert('Error starting payment: ' + err.message);
        btn.innerText = originalBtnText;
        btn.disabled = false;
    }
});
