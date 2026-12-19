let refreshInterval;

document.addEventListener('DOMContentLoaded', () => {
    // Check auth, require admin
    checkAuth(true);
    
    // Init clock
    setInterval(updateClock, 1000);
    updateClock(); // call once immediately
    
    // Logout
    document.getElementById('logoutBtn').addEventListener('click', () => {
        clearInterval(refreshInterval);
        logout();
    });
    
    // Initial fetch
    fetchAdminAlerts();
    
    // Auto refresh every 5 seconds
    refreshInterval = setInterval(fetchAdminAlerts, 5000);
});

function updateClock() {
    const now = new Date();
    document.getElementById('clock').innerText = now.toLocaleTimeString();
}

async function fetchAdminAlerts() {
    try {
        const alerts = await apiCall('/admin/alerts', 'GET');
        const list = document.getElementById('adminAlertsList');
        
        // Update stats
        let pending = 0, progress = 0, resolved = 0;
        
        const statusClassMap = {
            'Pending': 'status-pending',
            'In Progress': 'status-progress',
            'Resolved': 'status-resolved',
            'Cancelled': 'status-cancelled',
            'False Alarm': 'status-falsealarm'
        };
        
        const rows = alerts.map(alert => {
            // Count stats
            if (alert.status === 'Pending') pending++;
            else if (alert.status === 'In Progress') progress++;
            else resolved++;
            
            const gmapsLink = `https://www.google.com/maps?q=${alert.latitude},${alert.longitude}`;
            const statusClass = statusClassMap[alert.status] || 'status-pending';
            
            return `
                <tr>
                    <td>#${alert.id}</td>
                    <td>${new Date(alert.created_at).toLocaleTimeString()}</td>
                    <td>
                        <strong>${alert.user.name}</strong><br>
                        <small style="color:var(--text-muted)">${alert.user.email}</small>
                    </td>
                    <td><strong style="color:var(--danger)">${alert.emergency_type}</strong></td>
                    <td>
                        <a href="${gmapsLink}" target="_blank" class="btn btn-outline btn-small">
                            <i class="fa-solid fa-map-location-dot"></i> View Map
                        </a>
                    </td>
                    <td>
                        <span class="status-badge ${statusClass}" id="status-badge-${alert.id}">${alert.status}</span>
                    </td>
                    <td>
                        <select onchange="updateAlertStatus(${alert.id}, this.value)" class="modern-select" style="padding: 0.4rem; font-size: 0.85rem; width: auto;">
                            <option value="Pending" ${alert.status === 'Pending' ? 'selected' : ''}>Pending</option>
                            <option value="In Progress" ${alert.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
                            <option value="Resolved" ${alert.status === 'Resolved' ? 'selected' : ''}>Resolved</option>
                            <option value="Cancelled" ${alert.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
                            <option value="False Alarm" ${alert.status === 'False Alarm' ? 'selected' : ''}>False Alarm</option>
                        </select>
                    </td>
                </tr>
            `;
        });
        
        list.innerHTML = rows.join('');
        
        // Render stats
        document.getElementById('statPending').innerText = pending;
        document.getElementById('statProgress').innerText = progress;
        document.getElementById('statResolved').innerText = resolved;
        
    } catch (error) {
        console.error('Failed to fetch admin alerts', error);
    }
}

async function updateAlertStatus(alertId, newStatus) {
    try {
        await apiCall(`/admin/alerts/${alertId}`, 'PUT', { status: newStatus });
        showToast(`Alert #${alertId} updated to ${newStatus}`, 'success');
        
        const statusClassMap = {
            'Pending': 'status-pending',
            'In Progress': 'status-progress',
            'Resolved': 'status-resolved',
            'Cancelled': 'status-cancelled',
            'False Alarm': 'status-falsealarm'
        };
        
        // Update badge immediately for better UX
        const badge = document.getElementById(`status-badge-${alertId}`);
        if(badge) {
            badge.innerText = newStatus;
            badge.className = `status-badge ${statusClassMap[newStatus]}`;
        }
        
        // Fetch fresh data for stats update
        fetchAdminAlerts();
    } catch (error) {
        showToast('Failed to update status', 'error');
    }
}
