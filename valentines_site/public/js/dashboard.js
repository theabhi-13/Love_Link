// Token already checked in head
const authToken = localStorage.getItem('token');
if (!authToken) {
    window.location.href = 'login.html';
}

const listContainer = document.getElementById('proposals-list');
const logoutBtn = document.getElementById('logout-btn');

logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('token');
    window.location.href = 'login.html';
});

async function fetchProposals() {
    try {
        const res = await fetch('/api/proposals', {
            headers: { 'x-auth-token': authToken }
        });
        const data = await res.json();

        if (!data || data.length === 0) {
            listContainer.innerHTML = '<p style="text-align:center; font-family: \'Permanent Marker\';">No proposals yet. <br><a href="create.html">Create your first one!</a></p>';
            return;
        }

        listContainer.innerHTML = data.map(proposal => {
            const link = `${window.location.origin}/?id=${proposal._id}`;
            const shortMsg = proposal.message.length > 50 ? proposal.message.substring(0, 50) + '...' : proposal.message;

            // Fix: Define viewers and status
            const viewers = [...new Set((proposal.interactions || []).map(i => i.name || 'Anonymous'))];
            const hasAccepted = (proposal.interactions || []).some(i => i.action === 'Accepted');
            const status = hasAccepted ? '<span style="color:green; font-weight:bold;">YES! ❤️</span>' : '<span style="color:#d32f2f;">Pending... ⏳</span>';

            return `
            <div class="proposal-item" style="position: relative;">
                <div style="font-family: 'Permanent Marker'; font-size: 1.2rem; margin-bottom: 10px; color: #d32f2f;">
                    ${shortMsg}
                </div>
                
                <div class="stats" style="font-family: 'Courier Prime'; font-size: 0.9rem; margin-bottom: 15px; text-align: left; display: flex; flex-direction: column; gap: 5px;">
                    <div><strong>Status:</strong> ${status}</div>
                    <div><strong>Viewed by:</strong> ${viewers.length > 0 ? viewers.join(', ') : '<span style="color:#999; font-style:italic;">No one yet</span>'}</div>
                </div>

                <div style="margin-top: 15px; display: flex; gap: 10px; flex-wrap: wrap;">
                    <a href="${link}" target="_blank" class="btn" style="font-size: 0.9rem; padding: 5px 15px; text-decoration: none; display: inline-block;">
                        Preview
                    </a>
                    
                    <button onclick="copyToClipboard('${link}', this)" class="btn btn-secondary" style="font-size: 0.9rem; padding: 5px 15px;">
                        Copy Link 📋
                    </button>
                    
                    <button onclick="shareNative('${link}', '${proposal.message}')" class="btn" style="background: #fff; color: #333; font-size: 0.9rem; padding: 5px 15px; border-color: #333;">
                        Send ✉️
                    </button>

                    <button onclick="deleteProposal('${proposal._id}')" class="btn" style="background: #e57373; color: white; font-size: 0.9rem; padding: 5px 15px; border-color: #d32f2f;">
                        Delete 🗑️
                    </button>
                </div>
            </div>
            `;
        }).join('');

    } catch (err) {
        console.error(err);
        listContainer.innerHTML = '<p>Error loading proposals.</p>';
    }
}

let proposalToDelete = null;
const deleteModal = document.getElementById('delete-modal');
const modalOverlay = document.getElementById('modal-overlay');
const confirmDeleteBtn = document.getElementById('confirm-delete');
const cancelDeleteBtn = document.getElementById('cancel-delete');

function openDeleteModal(id) {
    proposalToDelete = id;
    deleteModal.style.display = 'block';
    modalOverlay.style.display = 'block';
}

function closeDeleteModal() {
    proposalToDelete = null;
    deleteModal.style.display = 'none';
    modalOverlay.style.display = 'none';
}

cancelDeleteBtn.addEventListener('click', closeDeleteModal);

confirmDeleteBtn.addEventListener('click', async () => {
    if (!proposalToDelete) return;

    try {
        const res = await fetch(`/api/proposals/${proposalToDelete}`, {
            method: 'DELETE',
            headers: { 'x-auth-token': authToken }
        });

        if (res.ok) {
            closeDeleteModal();
            fetchProposals(); // Reload list
        } else {
            const data = await res.json();
            alert('Error deleting proposal: ' + (data.msg || res.statusText) + '\nDetails: ' + (data.error || 'None'));
        }
    } catch (err) {
        console.error(err);
        alert('Server Error');
    }
});

// Update the onclick in HTML to use openDeleteModal
async function deleteProposal(id) {
    openDeleteModal(id);
}

function copyToClipboard(text, btn) {
    navigator.clipboard.writeText(text).then(() => {
        const originalText = btn.innerHTML;
        btn.innerHTML = "Copied! ✅";
        setTimeout(() => {
            btn.innerHTML = originalText;
        }, 2000);
    });
}

function shareNative(url, title) {
    if (navigator.share) {
        navigator.share({
            title: 'For My Valentine ❤️',
            text: 'I have a secret message for you...',
            url: url
        }).catch(console.error);
    } else {
        alert('Sharing not supported on this device. Please use "Copy Link"!');
    }
}

fetchProposals();
