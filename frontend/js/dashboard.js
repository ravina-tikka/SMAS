document.addEventListener('DOMContentLoaded', () => {
    // Check if user is logged in
    checkAuth(false);
    
    // Set username
    fetchUserInfo();
    fetchMyAlerts();
    
    // Logout
    document.getElementById('logoutBtn').addEventListener('click', logout);
    
    // SOS Button
    document.getElementById('sosBtn').addEventListener('click', sendSOS);
});

async function fetchUserInfo() {
    try {
        const user = await apiCall('/auth/me', 'GET');
        document.getElementById('userName').innerText = `Hello, ${user.name}`;
    } catch (error) {
        showToast('Failed to fetch user info', 'error');
    }
}

async function sendSOS() {
    const emergencyType = document.getElementById('emergencyType').value;
    const statusText = document.getElementById('locationStatus');
    
    if (!navigator.geolocation) {
        showToast('Geolocation is not supported by your browser', 'error');
        return;
    }
    
    toggleLoader(true, 'Getting precise location...');
    statusText.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Acquiring GPS...';
    
    navigator.geolocation.getCurrentPosition(
        async (position) => {
            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;
            
            toggleLoader(true, 'Sending SOS Alert...');
            statusText.innerHTML = '<i class="fa-solid fa-satellite-dish"></i> Transmitting signal...';
            
            try {
                await apiCall('/alerts/', 'POST', {
                    emergency_type: emergencyType,
                    latitude: latitude,
                    longitude: longitude
                });
                
                toggleLoader(false);
                showToast('EMERGENCY ALERT SENT SUCCESSFULLY!', 'success');
                statusText.innerHTML = '<i class="fa-solid fa-check" style="color:var(--success)"></i> Alert Delivered';
                
                // Refresh alerts
                fetchMyAlerts();
            } catch (error) {
                toggleLoader(false);
                showToast('Failed to send alert: ' + error.message, 'error');
                statusText.innerHTML = '<i class="fa-solid fa-xmark" style="color:var(--danger)"></i> Failed to send';
            }
        },
        (error) => {
            toggleLoader(false);
            showToast('Failed to get location. Please enable GPS.', 'error');
            statusText.innerHTML = '<i class="fa-solid fa-location-xmark" style="color:var(--danger)"></i> Location access denied';
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
}

async function fetchMyAlerts() {
    try {
        const alerts = await apiCall('/alerts/my-alerts', 'GET');
        const list = document.getElementById('alertsList');
        
        if (alerts.length === 0) {
            list.innerHTML = '<p class="text-muted" style="text-align:center; padding: 1rem;">No recent alerts.</p>';
            return;
        }
        
        const statusClassMap = {
            'Pending': 'status-pending',
            'In Progress': 'status-progress',
            'Resolved': 'status-resolved',
            'Cancelled': 'status-cancelled',
            'False Alarm': 'status-falsealarm'
        };
        
        list.innerHTML = alerts.map(alert => `
            <div style="padding: 15px; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <strong style="font-size:1.1rem; color:var(--secondary);">${alert.emergency_type}</strong>
                    <div style="font-size: 0.85rem; color: var(--text-muted); margin-top: 5px;">${new Date(alert.created_at).toLocaleString()}</div>
                </div>
                <div style="text-align: right;">
                    <span class="status-badge ${statusClassMap[alert.status] || 'status-pending'}">${alert.status}</span>
                    ${alert.status === 'Pending' ? `
                    <div style="margin-top: 8px;">
                        <button onclick="cancelUserAlert(${alert.id})" class="btn btn-outline btn-small" style="padding: 0.2rem 0.5rem; font-size: 0.75rem; color: var(--text-muted); border-color: #ccc;">Cancel Alert</button>
                    </div>` : ''}
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Failed to fetch alerts', error);
    }
}

async function cancelUserAlert(alertId) {
    if(!confirm("Are you sure you want to cancel this emergency alert?")) return;
    
    toggleLoader(true, 'Cancelling alert...');
    
    try {
        await apiCall(`/alerts/cancel/${alertId}`, 'PUT');
        toggleLoader(false);
        showToast('Alert Cancelled Successfully', 'success');
        
        // Refresh alerts instantly
        fetchMyAlerts();
    } catch (error) {
        toggleLoader(false);
        showToast(error.message, 'error');
    }
}
