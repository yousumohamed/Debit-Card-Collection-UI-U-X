// =======================================================
//          --- SUPABASE CONNECTION ---
// =======================================================
const SUPABASE_URL = 'https://wgxczcwnjsuubyuyupve.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndneGN6Y3duanN1dWJ5dXl1cHZlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkxNDgwMjYsImV4cCI6MjA3NDcyNDAyNn0.AUp5LD0mZhDMA_zOk9f99hSxyM6jNnxkFbrjR7Aw';
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

document.addEventListener('DOMContentLoaded', () => {
    const pageBody = document.body;

    // --- Logic for Login/Signup Page ---
    if (pageBody.classList.contains('login-page-body')) {
        // ... (This code remains unchanged)
    }

    // --- Logic for NEW Cards Page ---
    if (pageBody.classList.contains('cards-page-body-new')) {
        const modal = document.getElementById('add-card-modal');
        const addCardBtnGrid = document.getElementById('add-card-button-grid');
        const closeModalBtn = document.querySelector('.close-modal-btn');
        const cancelBtn = document.querySelector('.btn-cancel-new');
        const addCardForm = document.getElementById('add-card-form');
        const cardsGrid = document.getElementById('cards-grid');
        const backgroundSelector = document.getElementById('background-selector');
        const logoutButton = document.getElementById('logout-button');
        let selectedBg = 'linear-gradient(45deg, #4d4cac, #8c43b3)'; // Default background

        // Live Preview Elements
        const preview = document.getElementById('card-preview');
        const previewNumber = document.getElementById('preview-number');
        const previewName = document.getElementById('preview-name');
        const previewExpiry = document.getElementById('preview-expiry');
        const previewLogo = document.getElementById('preview-type-logo');

        // Input Fields
        const cardNumberInput = document.getElementById('card-number');
        const cardNameInput = document.getElementById('card-holder-name');
        const cardExpiryInput = document.getElementById('expiry-date');

        // --- Live Preview Logic ---
        cardNumberInput.addEventListener('input', () => {
            let value = cardNumberInput.value.replace(/\s/g, ''); // Remove existing spaces
            let formattedValue = value.replace(/(.{4})/g, '$1 ').trim();
            previewNumber.textContent = formattedValue || '#### #### #### ####';
            // Detect card type for logo
            if (value.startsWith('4')) {
                previewLogo.textContent = 'VISA';
            } else if (value.startsWith('5') || value.startsWith('2')) {
                previewLogo.textContent = 'MASTERCARD';
            } else {
                previewLogo.textContent = '';
            }
        });
        cardNameInput.addEventListener('input', () => {
            previewName.textContent = cardNameInput.value.toUpperCase() || 'JOHN DOE';
        });
        cardExpiryInput.addEventListener('input', () => {
            previewExpiry.textContent = cardExpiryInput.value || 'MM/YY';
        });

        // --- Modal Control ---
        const openModal = () => modal.style.display = 'flex';
        const closeModal = () => modal.style.display = 'none';
        addCardBtnGrid.addEventListener('click', openModal);
        closeModalBtn.addEventListener('click', closeModal);
        cancelBtn.addEventListener('click', closeModal);
        modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

        // --- Background Selection ---
        backgroundSelector.addEventListener('click', (e) => {
            if (e.target.classList.contains('bg-choice')) {
                backgroundSelector.querySelector('.selected')?.classList.remove('selected');
                e.target.classList.add('selected');
                selectedBg = e.target.getAttribute('data-bg');
                preview.style.background = selectedBg; // Update preview background
            }
        });

        // --- Fetch and Display Cards ---
        const fetchCards = async (userId) => {
            const { data: cards, error } = await supabaseClient.from('cards').select('*').eq('user_id', userId);
            if (error) { console.error('Error fetching cards:', error); return; }
            cardsGrid.innerHTML = '';
            cards.forEach(card => {
                const cardEl = document.createElement('div');
                cardEl.className = 'card-item';
                cardEl.style.background = card.card_background;
                let cardType = card.card_number.startsWith('4') ? 'VISA' : 'MASTERCARD';
                cardEl.innerHTML = `
                    <div class="card-item-top"><div class="card-item-logo">${cardType}</div></div>
                    <div class="card-item-number">${card.card_number.replace(/(.{4})/g, '$1 ').trim()}</div>
                    <div class="card-item-bottom">
                        <div><div class="card-item-label">Card Holder</div><div>${card.card_holder_name}</div></div>
                        <div><div class="card-item-label">Expires</div><div>${card.expiry_date}</div></div>
                    </div>
                `;
                cardsGrid.appendChild(cardEl);
            });
        };

        // --- Check User Session and Initial Load ---
        const checkUser = async () => {
            const { data: { user } } = await supabaseClient.auth.getUser();
            if (user) {
                document.getElementById('user-name-display').textContent = user.user_metadata.username || user.email;
                fetchCards(user.id);
            } else {
                window.location.href = 'login.html';
            }
        };

        // --- Form Submission (Save Card) ---
        addCardForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const { data: { user } } = await supabaseClient.auth.getUser();
            if (!user) return;
            const newCard = {
                user_id: user.id,
                card_holder_name: cardNameInput.value,
                card_number: cardNumberInput.value.replace(/\s/g, ''),
                expiry_date: cardExpiryInput.value,
                cvc: document.getElementById('cvc').value,
                card_background: selectedBg
            };
            const { error } = await supabaseClient.from('cards').insert([newCard]);
            if (error) {
                alert('Error saving card: ' + error.message);
            } else {
                closeModal();
                addCardForm.reset();
                fetchCards(user.id);
            }
        });

        // --- Logout ---
        logoutButton.addEventListener('click', async () => {
            await supabaseClient.auth.signOut();
            window.location.href = 'index.html';
        });

        checkUser(); // Initial check when page loads
    }

    // --- Logic for Homepage ---
    if (document.querySelector('main') && !pageBody.classList.contains('cards-page-body-new')) {
       // ... Homepage typing effect code remains here ...
    }
});