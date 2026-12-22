const form = document.getElementById('contact-form');
const statusText = document.getElementById('form-status');

form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = form.querySelector('button');
    button.disabled = true;
    statusText.textContent = 'Sending...';

    try {
        const response = await fetch(form.action, {
            method: 'POST',
            body: new FormData(form),
            headers: {
                Accept: 'application/json'
            }
        });
        if (!response.ok) {
            throw new Error('Send failed');
        }
        form.reset();
        statusText.textContent = 'Message sent. I will reply to your email.';
    } catch (error) {
        statusText.textContent = 'Message not sent. Please email contact@israelcodes.com instead.';
    }
    button.disabled = false;
});
