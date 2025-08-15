// Global variables
let tasks = JSON.parse(localStorage.getItem('vehicleChecklistTasks')) || [];
let currentFilter = 'all';

// Google Apps Script Configuration (GRATIS!)
const GAS_WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbyFUhihVlntl0wbK2Uyoa7YTPAnXXV6vYVoYZi-DgkiepoDNcc7ogHpKAW5nc1IQeE/exec'; // Ganti dengan URL Web App Anda
let isGoogleDriveEnabled = false;
let gasEndpointConfigured = false;

// Default Toyota Hilux Commando Car inspection items
const defaultVehicleItems = [
    // === I. CHECK LEVEL ===
    '📊 === I. CHECK LEVEL ===',
    '🛢️ Bahan Bakar - Cek level dan kualitas',
    '🌡️ Air Radiator - Cek level dan kebersihan',
    '❄️ Air Accu - Cek level elektrolit',
    '🛢️ Oli Mesin - Cek level dan warna',
    '🔧 Oli Power Steering - Cek level dan kondisi',
    '🧽 Air Pencuci Kaca (Screen Washer) - Cek level',
    
    // === II. CHECK FISIK ===
    '🔍 === II. CHECK FISIK ===',
    '🚗 Body Kendaraan - Cek kondisi dan kerusakan',
    '🛞 Tekanan Ban - Cek tekanan semua ban',
    '🔄 Kaca Spion - Cek kondisi dan posisi',
    '🔨 Tombol Peralatan - Cek fungsi semua tombol',
    
    // === III. CHECK MEKANIK ===
    '⚙️ === III. CHECK MEKANIK ===',
    '🧹 Kebocoran-kebocoran - Cek oli, air, bahan bakar',
    '🔧 Handle Persnelling Netral - Cek posisi dan fungsi',
    '🤲 Rem Tangan - Cek fungsi dan kekencangan',
    
    // === IV. CHECK ELECTRIC ===
    '⚡ === IV. CHECK ELECTRIC ===',
    '💡 Lampu-lampu - Cek semua lampu kendaraan',
    '📻 Sirine/Klakson/Radio - Cek fungsi audio'
];

// DOM elements
const taskInput = document.getElementById('taskInput');
const taskList = document.getElementById('taskList');
const totalTasks = document.getElementById('totalTasks');
const completedTasks = document.getElementById('completedTasks');

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    // Load default items if first time
    if (tasks.length === 0) {
        loadDefaultItems();
    }
    
    renderTasks();
    updateStats();
    updateDateTime();
    loadHistory();
    
    // Update time every second
    setInterval(updateDateTime, 1000);
    
    // Add enter key support for input
    taskInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            addTask();
        }
    });
    
    // History toggle functionality
    document.getElementById('toggleHistory').addEventListener('click', toggleHistory);
    document.getElementById('clearHistory').addEventListener('click', clearAllHistory);
    document.getElementById('downloadExcel').addEventListener('click', downloadHistoryExcel);
    
    // Set default date range (last 30 days)
    setDefaultDateRange();
    
    // Initialize signature canvas
    initializeSignatureCanvas();
    
    // Auto-save removed - now using manual "Selesai Men Check List" button
    
    // Initialize Google Apps Script if URL is provided
    if (GAS_WEB_APP_URL !== 'YOUR_GAS_WEB_APP_URL') {
        initializeGoogleDriveAPI();
    } else {
        showGoogleDriveSetupMessage();
    }
});

// Function to update date and time display
function updateDateTime() {
    const now = new Date();
    
    // Indonesian day names
    const dayNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    
    // Indonesian month names
    const monthNames = [
        'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    
    // Format date
    const dayName = dayNames[now.getDay()];
    const day = now.getDate().toString().padStart(2, '0');
    const month = monthNames[now.getMonth()];
    const year = now.getFullYear();
    
    // Format time
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const seconds = now.getSeconds().toString().padStart(2, '0');
    
    // Update display
    const dateElement = document.getElementById('currentDate');
    const timeElement = document.getElementById('currentTime');
    
    if (dateElement) {
        dateElement.textContent = `${dayName}, ${day} ${month} ${year}`;
    }
    
    if (timeElement) {
        timeElement.textContent = `${hours}:${minutes}:${seconds} WIB`;
    }
}

// Add new task
function addTask() {
    const taskText = taskInput.value.trim();
    
    if (taskText === '') {
        alert('Mohon masukkan item pemeriksaan!');
        return;
    }
    
    if (taskText.length > 100) {
        alert('Item pemeriksaan terlalu panjang! Maksimal 100 karakter.');
        return;
    }
    
    const newTask = {
        id: Date.now(),
        text: taskText,
        completed: false,
        damaged: false,
        createdAt: new Date().toISOString()
    };
    
    tasks.unshift(newTask); // Add to beginning of array
    taskInput.value = '';
    
    saveToStorage();
    renderTasks();
    updateStats();
    
    // Show success feedback
    showFeedback('Item pemeriksaan berhasil ditambahkan! ✅');
}

// Toggle task completion
function toggleTask(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            task.completed = !task.completed;
            // Reset damaged status when marking as completed
            if (task.completed) {
                task.damaged = false;
            }
            task.timestamp = new Date().toISOString();
        }
        return task;
    });
    
    saveToStorage();
    renderTasks();
    updateStats();
}

// Toggle task damaged status
function toggleDamaged(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            task.damaged = !task.damaged;
            // Reset completed status when marking as damaged
            if (task.damaged) {
                task.completed = false;
            }
            task.timestamp = new Date().toISOString();
        }
        return task;
    });
    
    saveToStorage();
    renderTasks();
    updateStats();
}

// Delete task
function deleteTask(id) {
    if (confirm('Yakin ingin menghapus item pemeriksaan ini?')) {
        tasks = tasks.filter(task => task.id !== id);
        saveToStorage();
        renderTasks();
        updateStats();
        showFeedback('Item pemeriksaan berhasil dihapus! 🗑️');
    }
}

// Filter tasks
function filterTasks(filter) {
    currentFilter = filter;
    
    // Update active filter button
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    renderTasks();
}

// Finish checklist - confirm completion
function finishChecklist() {
    const allTasks = tasks.filter(task => !task.text.includes('==='));
    const completedCount = allTasks.filter(task => task.completed).length;
    const totalCount = allTasks.length;
    
    if (totalCount === 0) {
        alert('Tidak ada item checklist untuk diselesaikan.');
        return;
    }
    
    if (completedCount === 0) {
        alert('Belum ada item yang dicek. Mohon lakukan pemeriksaan terlebih dahulu.');
        return;
    }
    
    const progressPercentage = Math.round((completedCount / totalCount) * 100);
    
    if (confirm(`Konfirmasi selesai checklist?\n\nProgress: ${completedCount}/${totalCount} item (${progressPercentage}%)\n\nSetelah dikonfirmasi, checklist akan tersimpan dalam riwayat dan checklist akan direset untuk shift berikutnya.`)) {
        // Force save to history regardless of completion percentage
        saveChecklistHistory();
        
        // Reset all checkmarks after saving to history
        tasks = tasks.map(task => ({
            ...task,
            completed: false
        }));
        
        // Clear input fields after finishing checklist
        document.getElementById('reguName').value = '';
        document.getElementById('personilName').value = '';
        
        // Clear signature canvas
        const signatureCanvas = document.getElementById('personilSignature');
        if (signatureCanvas) {
            const ctx = signatureCanvas.getContext('2d');
            ctx.clearRect(0, 0, signatureCanvas.width, signatureCanvas.height);
        }
        
        saveToStorage();
        renderTasks();
        updateStats();
        
        showFeedback(`✅ Checklist berhasil diselesaikan dan tersimpan! Progress: ${progressPercentage}%\n🔄 Checklist telah direset untuk shift berikutnya.`);
    }
}

// Reset daily checklist
function resetDaily() {
    if (confirm('Reset checklist harian? Semua item akan dikembalikan ke status belum dicek.')) {
        tasks = tasks.map(task => ({
            ...task,
            completed: false
        }));
        saveToStorage();
        renderTasks();
        updateStats();
        showFeedback('Checklist harian berhasil direset! 🔄');
    }
}

// Check all tasks
function checkAllTasks() {
    const allTasks = tasks.filter(task => !task.text.includes('==='));
    const completedCount = allTasks.filter(task => task.completed).length;
    const totalCount = allTasks.length;
    
    if (totalCount === 0) {
        alert('Tidak ada item checklist untuk dicentang.');
        return;
    }
    
    if (completedCount === totalCount) {
        alert('Semua item checklist sudah dicentang.');
        return;
    }
    
    const remainingCount = totalCount - completedCount;
    
    if (confirm(`Centang semua item checklist?\n\nAkan mencentang ${remainingCount} item yang belum dicek dari total ${totalCount} item.\n\nCatatan: Semua komponen akan ditandai dalam kondisi BAIK (✓).`)) {
        // Mark all non-header tasks as completed and remove damaged status
        tasks = tasks.map(task => {
            if (!task.text.includes('===')) {
                return {
                    ...task,
                    completed: true,
                    damaged: false // Reset damaged status when checking all
                };
            }
            return task;
        });
        
        saveToStorage();
        renderTasks();
        updateStats();
        showFeedback(`☑️ Semua item checklist berhasil dicentang sebagai BAIK! Total: ${totalCount} item`);
    }
}

// Load default vehicle inspection items
function loadDefaultItems() {
    defaultVehicleItems.forEach((item, index) => {
        const newTask = {
            id: Date.now() + index,
            text: item,
            completed: false,
            createdAt: new Date().toISOString()
        };
        tasks.push(newTask);
    });
    saveToStorage();
}

// Render tasks to DOM
function renderTasks() {
    let filteredTasks = tasks;
    
    // Apply filter
    switch (currentFilter) {
        case 'pending':
            filteredTasks = tasks.filter(task => !task.completed && !task.damaged);
            break;
        case 'completed':
            filteredTasks = tasks.filter(task => task.completed);
            break;
        case 'damaged':
            filteredTasks = tasks.filter(task => task.damaged);
            break;
        default:
            filteredTasks = tasks;
    }
    
    // Clear task list
    taskList.innerHTML = '';
    
    // Show empty state if no tasks
    if (filteredTasks.length === 0) {
        const emptyState = document.createElement('div');
        emptyState.className = 'empty-state';
        
        let emptyMessage = '';
        switch (currentFilter) {
            case 'pending':
                emptyMessage = '<h3>🎉 Semua pemeriksaan sudah selesai!</h3><p>Tidak ada item yang belum dicek.</p>';
                break;
            case 'completed':
                emptyMessage = '<h3>📝 Belum ada pemeriksaan yang selesai</h3><p>Lakukan beberapa pemeriksaan untuk melihatnya di sini.</p>';
                break;
            case 'damaged':
                emptyMessage = '<h3>✅ Tidak ada item bermasalah</h3><p>Semua komponen dalam kondisi baik.</p>';
                break;
            default:
                emptyMessage = '<h3>🚗 Belum ada item pemeriksaan</h3><p>Tambahkan item pemeriksaan kendaraan di atas!</p>';
        }
        
        emptyState.innerHTML = emptyMessage;
        taskList.appendChild(emptyState);
        return;
    }
    
    // Render each task
    filteredTasks.forEach(task => {
        const taskItem = document.createElement('li');
        const isHeader = task.text.includes('===');
        
        if (isHeader) {
            taskItem.className = 'task-item category-header';
            taskItem.innerHTML = `
                <span class="task-text">${escapeHtml(task.text)}</span>
            `;
        } else {
            taskItem.className = `task-item ${task.completed ? 'completed' : ''} ${task.damaged ? 'damaged' : ''}`;
            taskItem.innerHTML = `
                <div class="task-status-buttons">
                    <button class="status-btn good-btn ${task.completed ? 'active' : ''}" 
                            onclick="toggleTask(${task.id})" title="Kondisi Baik">✓</button>
                    <button class="status-btn bad-btn ${task.damaged ? 'active' : ''}" 
                            onclick="toggleDamaged(${task.id})" title="Kondisi Rusak">✗</button>
                </div>
                <span class="task-text">${escapeHtml(task.text)}</span>
                <button class="delete-btn" onclick="deleteTask(${task.id})" title="Hapus item">🗑️</button>
            `;
        }
        
        taskList.appendChild(taskItem);
    });
}

// Update statistics
function updateStats() {
    // Filter out category headers (items that start with === or contain ===)
    const checkableItems = tasks.filter(task => !task.text.includes('==='));
    const total = checkableItems.length;
    const completed = checkableItems.filter(task => task.completed).length;
    const damaged = checkableItems.filter(task => task.damaged).length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    totalTasks.textContent = total;
    completedTasks.textContent = completed;
    document.getElementById('progressPercentage').textContent = `${percentage}%`;
    
    // Update damaged count if element exists
    const damagedElement = document.getElementById('damagedTasks');
    if (damagedElement) {
        damagedElement.textContent = damaged;
    }
}

// History Management Functions
// Note: History is now saved manually via "Selesai Men Check List" button

function saveChecklistHistory() {
    const now = new Date();
    const allTasks = tasks.filter(task => !task.text.includes('==='));
    const completedTasks = allTasks.filter(task => task.completed);
    
    // Get shift information
    const shiftType = document.getElementById('shiftType').value;
    const reguName = document.getElementById('reguName').value.trim();
    const personilName = document.getElementById('personilName').value.trim();
    
    // Get signature data
    const signatureData = getSignatureDataURL();
    const hasSignature = !isSignatureEmpty();
    
    // Validate shift information
    if (!reguName || !personilName) {
        showNotification('⚠️ Mohon isi nama regu dan nama personil terlebih dahulu!');
        return;
    }
    
    if (!hasSignature) {
        showNotification('⚠️ Mohon buat tanda tangan personil terlebih dahulu!');
        return;
    }
    
    // Get detailed checklist items
    const checklistDetails = allTasks.map(task => ({
        text: task.text,
        completed: task.completed,
        damaged: task.damaged || false,
        category: getCategoryForTask(task.text)
    }));
    
    const historyEntry = {
        id: Date.now(),
        date: now.toLocaleDateString('id-ID', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        }),
        time: now.toLocaleTimeString('id-ID'),
        totalTasks: allTasks.length,
        completedTasks: completedTasks.length,
        progressPercentage: Math.round((completedTasks.length / allTasks.length) * 100),
        timestamp: now.getTime(),
        shiftType: shiftType,
        reguName: reguName,
        personilName: personilName,
        personilSignature: signatureData,
        checklistDetails: checklistDetails
    };
    
    let history = JSON.parse(localStorage.getItem('checklistHistory') || '[]');
    history.unshift(historyEntry); // Add to beginning of array
    
    // Keep only last 30 entries
    if (history.length > 30) {
        history = history.slice(0, 30);
    }
    
    localStorage.setItem('checklistHistory', JSON.stringify(history));
    loadHistory();
    
    // Show notification
    // Clear signature after saving
    clearSignature();
    
    showNotification(`✅ Checklist harian tersimpan dalam riwayat! Shift: ${shiftType} | Regu: ${reguName}`);
}

// Helper function to determine category for a task
function getCategoryForTask(taskText) {
    if (taskText.includes('Bahan Bakar') || taskText.includes('Air Radiator') || 
        taskText.includes('Air Accu') || taskText.includes('Oli Mesin') || 
        taskText.includes('Oli Power Steering') || taskText.includes('Air Pencuci Kaca')) {
        return 'CHECK LEVEL';
    } else if (taskText.includes('Body Kendaraan') || taskText.includes('Tekanan Ban') || 
               taskText.includes('Kaca Spion') || taskText.includes('Tombol Peralatan')) {
        return 'CHECK FISIK';
    } else if (taskText.includes('Kebocoran') || taskText.includes('Handle Persnelling') || 
               taskText.includes('Rem Tangan')) {
        return 'CHECK MEKANIK';
    } else if (taskText.includes('Lampu') || taskText.includes('Sirine') || 
               taskText.includes('Klakson') || taskText.includes('Radio')) {
        return 'CHECK ELECTRIC';
    }
    return 'LAINNYA';
}

function loadHistory() {
    const history = JSON.parse(localStorage.getItem('checklistHistory') || '[]');
    const historyList = document.getElementById('historyList');
    
    if (history.length === 0) {
        historyList.innerHTML = '<p class="no-history">Belum ada riwayat checklist</p>';
        return;
    }
    
    historyList.innerHTML = history.map((entry, index) => `
        <div class="history-item">
            <div class="history-header">
                <span class="history-date">${entry.date}</span>
                <span class="history-time">${entry.time}</span>
                ${entry.shiftType ? `<span class="shift-badge">${entry.shiftType}</span>` : ''}
            </div>
            ${entry.reguName || entry.personilName ? `
                <div class="history-shift-info">
                    ${entry.reguName ? `<span class="regu-info">👥 Regu: ${entry.reguName}</span>` : ''}
                    ${entry.personilName ? `<span class="personil-info">👤 Personil: ${entry.personilName}</span>` : ''}
                    ${entry.personilSignature ? `<div class="signature-display"><img src="${entry.personilSignature}" alt="Tanda Tangan" class="signature-img"></div>` : ''}
                </div>
                ` : ''}
            <div class="history-stats">
                <div class="history-stat">
                    <span>📋</span>
                    <span>Total: ${entry.totalTasks}</span>
                </div>
                <div class="history-stat">
                    <span>✅</span>
                    <span>Selesai: ${entry.completedTasks}</span>
                </div>
                <div class="history-stat">
                    <span>📊</span>
                    <span>Progress: ${entry.progressPercentage}%</span>
                </div>
            </div>
            <div class="history-actions">
                <button class="detail-btn" onclick="toggleHistoryDetail(${index})">
                    <span id="detailBtnText_${index}">📝 Lihat Detail Komponen</span>
                </button>
            </div>
            <div id="historyDetail_${index}" class="history-detail" style="display: none;">
                ${generateHistoryDetail(entry.checklistDetails || [])}
            </div>
        </div>
    `).join('');
}

function generateHistoryDetail(checklistDetails) {
    if (!checklistDetails || checklistDetails.length === 0) {
        return '<p class="no-detail">Detail komponen tidak tersedia untuk riwayat ini</p>';
    }
    
    // Group by category
    const groupedByCategory = checklistDetails.reduce((acc, item) => {
        if (!acc[item.category]) {
            acc[item.category] = [];
        }
        acc[item.category].push(item);
        return acc;
    }, {});
    
    let detailHtml = '';
    
    Object.keys(groupedByCategory).forEach(category => {
        const items = groupedByCategory[category];
        const completedCount = items.filter(item => item.completed).length;
        
        detailHtml += `
            <div class="detail-category">
                <div class="detail-category-header">
                    <h4>${getCategoryIcon(category)} ${category}</h4>
                    <span class="category-progress">${completedCount}/${items.length}</span>
                </div>
                <div class="detail-items">
                    ${items.map(item => {
                        let statusClass, statusIcon;
                        if (item.damaged) {
                            statusClass = 'damaged';
                            statusIcon = '❌';
                        } else if (item.completed) {
                            statusClass = 'completed';
                            statusIcon = '✅';
                        } else {
                            statusClass = 'incomplete';
                            statusIcon = '⏳';
                        }
                        
                        return `
                            <div class="detail-item ${statusClass}">
                                <span class="detail-status">${statusIcon}</span>
                                <span class="detail-text">${item.text}${item.damaged ? ' (BERMASALAH)' : ''}</span>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    });
    
    return detailHtml;
}

function getCategoryIcon(category) {
    switch(category) {
        case 'CHECK LEVEL': return '📊';
        case 'CHECK FISIK': return '🔍';
        case 'CHECK MEKANIK': return '⚙️';
        case 'CHECK ELECTRIC': return '⚡';
        default: return '📋';
    }
}

function toggleHistoryDetail(index) {
    const detailDiv = document.getElementById(`historyDetail_${index}`);
    const btnText = document.getElementById(`detailBtnText_${index}`);
    
    if (detailDiv.style.display === 'none') {
        detailDiv.style.display = 'block';
        btnText.textContent = '🔼 Sembunyikan Detail';
    } else {
        detailDiv.style.display = 'none';
        btnText.textContent = '📝 Lihat Detail Komponen';
    }
}

function toggleHistory() {
    const container = document.getElementById('historyContainer');
    const button = document.getElementById('toggleHistory');
    
    if (container.style.display === 'none') {
        container.style.display = 'block';
        button.textContent = 'Sembunyikan Riwayat';
    } else {
        container.style.display = 'none';
        button.textContent = 'Tampilkan Riwayat';
    }
}

function clearAllHistory() {
    if (confirm('Apakah Anda yakin ingin menghapus semua riwayat checklist?')) {
        localStorage.removeItem('checklistHistory');
        localStorage.removeItem('lastHistorySaved');
        loadHistory();
        showNotification('🗑️ Semua riwayat checklist telah dihapus!');
    }
}

function showNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #667eea, #764ba2);
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        z-index: 1000;
        font-weight: 600;
        animation: slideInRight 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Excel Download Functions
function setDefaultDateRange() {
    const today = new Date();
    const thirtyDaysAgo = new Date(today.getTime() - (30 * 24 * 60 * 60 * 1000));
    
    document.getElementById('endDate').value = today.toISOString().split('T')[0];
    document.getElementById('startDate').value = thirtyDaysAgo.toISOString().split('T')[0];
}

function downloadHistoryExcel() {
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    
    if (!startDate || !endDate) {
        showNotification('⚠️ Silakan pilih tanggal mulai dan akhir!');
        return;
    }
    
    if (new Date(startDate) > new Date(endDate)) {
        showNotification('⚠️ Tanggal mulai tidak boleh lebih besar dari tanggal akhir!');
        return;
    }
    
    const history = JSON.parse(localStorage.getItem('checklistHistory') || '[]');
    const filteredHistory = filterHistoryByDateRange(history, startDate, endDate);
    
    if (filteredHistory.length === 0) {
        showNotification('⚠️ Tidak ada data riwayat pada rentang tanggal tersebut!');
        return;
    }
    
    generateExcelFile(filteredHistory, startDate, endDate);
}

function filterHistoryByDateRange(history, startDate, endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999); // Include the entire end date
    
    return history.filter(entry => {
        const entryDate = new Date(entry.timestamp);
        return entryDate >= start && entryDate <= end;
    });
}

function generateExcelFile(historyData, startDate, endDate) {
    try {
        // Create workbook
        const wb = XLSX.utils.book_new();
        
        // Create summary sheet
        const summaryData = createSummarySheet(historyData);
        const summaryWs = XLSX.utils.aoa_to_sheet(summaryData);
        XLSX.utils.book_append_sheet(wb, summaryWs, 'Ringkasan');
        
        // Create detailed sheet
        const detailData = createDetailSheet(historyData);
        const detailWs = XLSX.utils.aoa_to_sheet(detailData);
        XLSX.utils.book_append_sheet(wb, detailWs, 'Detail Komponen');
        
        // Generate filename
        const filename = `Riwayat_Checklist_${startDate}_sampai_${endDate}.xlsx`;
        
        // Download file
        XLSX.writeFile(wb, filename);
        
        showNotification(`✅ File Excel berhasil didownload: ${filename}`);
        
    } catch (error) {
        console.error('Error generating Excel file:', error);
        showNotification('❌ Terjadi kesalahan saat membuat file Excel!');
    }
}

function createSummarySheet(historyData) {
    // Get date range from filtered data
    const startDate = new Date(Math.min(...historyData.map(h => new Date(h.timestamp))));
    const endDate = new Date(Math.max(...historyData.map(h => new Date(h.timestamp))));
    
    // Create header with company info
    const data = [
        ['PT Angkasa Pura Indonesia', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', 'CHECKLIST HARIAN COMMANDO CAR TOYOTA HILUX'],
        ['BANDARA SMB II PALEMBANG', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', `BULAN ${getMonthName(startDate)} ${startDate.getFullYear()}`],
        ['']
    ];
    
    // Add date header rows
    const dateHeaders = createDateHeaderRow(startDate, endDate);
    dateHeaders.forEach(row => data.push(row));
    
    // Get all unique components from history
    const allComponents = getAllUniqueComponents(historyData);
    
    // Group components by category
    const categories = {
        'CHECK LEVEL': [],
        'CHECK FISIK': [],
        'CHECK MEKANIK': [],
        'CHECK ELECTRIC': []
    };
    
    allComponents.forEach(component => {
        const category = getCategoryForTask(component);
        if (categories[category]) {
            categories[category].push(component);
        }
    });
    
    let rowNumber = 1;
    
    // Add each category with proper formatting like in the image
    Object.keys(categories).forEach(categoryName => {
        if (categories[categoryName].length > 0) {
            // Add category header with Roman numerals and proper formatting
            let categoryDisplayName = '';
            switch(categoryName) {
                case 'CHECK LEVEL':
                    categoryDisplayName = 'I. CHECK LEVEL';
                    break;
                case 'CHECK FISIK':
                    categoryDisplayName = 'II. CHECK FISIK';
                    break;
                case 'CHECK MEKANIK':
                    categoryDisplayName = 'III. CHECK MEKANIK';
                    break;
                case 'CHECK ELECTRIC':
                    categoryDisplayName = 'IV. CHECK ELECTRIC';
                    break;
            }
            
            const categoryHeader = ['', categoryDisplayName];
            for (let i = 2; i < 66; i++) categoryHeader.push('');
            data.push(categoryHeader);
            
            // Add components in this category
            categories[categoryName].forEach(component => {
                // Clean component name but keep relevant emoji icons
                let cleanComponent = component;
                
                // Remove category header markers but keep component emojis
                cleanComponent = cleanComponent.replace(/^[📊🔍⚙️⚡]\s*===.*===\s*/, '');
                
                // Remove description after dash but keep the emoji and main component name
                cleanComponent = cleanComponent.replace(/\s*-\s*.*$/, '');
                
                // Clean up any extra spaces
                cleanComponent = cleanComponent.trim();
                
                const row = [rowNumber, cleanComponent];
                
                // Add checkmarks for each day with separate P and M columns
                for (let day = 1; day <= 31; day++) {
                    // P column (PAGI/morning shift)
                    const pagiData = findDataForDay(historyData, day, startDate.getMonth(), startDate.getFullYear(), 'PAGI');
                    const pagiCompleted = isComponentCompletedOnDay(pagiData, component);
                    const pagiDamaged = isComponentDamagedOnDay(pagiData, component);
                    
                    if (pagiDamaged && pagiData) {
                        row.push('X');
                    } else if (pagiCompleted && pagiData) {
                        row.push('✓');
                    } else {
                        row.push('');
                    }
                    
                    // M column (MALAM/night shift)
                    const malamData = findDataForDay(historyData, day, startDate.getMonth(), startDate.getFullYear(), 'MALAM');
                    const malamCompleted = isComponentCompletedOnDay(malamData, component);
                    const malamDamaged = isComponentDamagedOnDay(malamData, component);
                    
                    if (malamDamaged && malamData) {
                        row.push('X');
                    } else if (malamCompleted && malamData) {
                        row.push('✓');
                    } else {
                        row.push('');
                    }
                }
                
                data.push(row);
                rowNumber++;
            });
        }
    });
    
    // Add signature row for personnel on duty
    const signatureRow = [26, 'NAMA PERSONIL YANG BERTUGAS'];
    
    // Add signature data for each day with separate P and M columns
    for (let day = 1; day <= 31; day++) {
        // P column (PAGI/morning shift)
        const pagiData = findDataForDay(historyData, day, startDate.getMonth(), startDate.getFullYear(), 'PAGI');
        if (pagiData && pagiData.personilSignature) {
            signatureRow.push(pagiData.personilName || '✓');
        } else {
            signatureRow.push('');
        }
        
        // M column (MALAM/night shift)
        const malamData = findDataForDay(historyData, day, startDate.getMonth(), startDate.getFullYear(), 'MALAM');
        if (malamData && malamData.personilSignature) {
            signatureRow.push(malamData.personilName || '✓');
        } else {
            signatureRow.push('');
        }
    }
    
    data.push(signatureRow);
    
    // Add "PLETON" row at number 27 with regu data for each day
    const pletonRow = [27, 'PLETON'];
    
    // Add regu data for each day with separate P and M columns
    for (let day = 1; day <= 31; day++) {
        // P column (PAGI/morning shift)
        const pagiData = findDataForDay(historyData, day, startDate.getMonth(), startDate.getFullYear(), 'PAGI');
        if (pagiData && pagiData.reguName) {
            pletonRow.push(pagiData.reguName);
        } else {
            pletonRow.push('');
        }
        
        // M column (MALAM/night shift)
        const malamData = findDataForDay(historyData, day, startDate.getMonth(), startDate.getFullYear(), 'MALAM');
        if (malamData && malamData.reguName) {
            pletonRow.push(malamData.reguName);
        } else {
            pletonRow.push('');
        }
    }
    
    data.push(pletonRow);
    
    // Add signature section (empty rows for manual signing)
     data.push(['']);
     data.push(['']);
     data.push(['']);
     data.push(['']);
     data.push(['', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '']);
     data.push(['']);
     data.push(['', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '']);
     data.push(['']);
     data.push(['', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '']);
     data.push(['']);
     data.push(['']);
     data.push(['']);
     data.push(['']);
     data.push(['']);
     data.push(['']);
     data.push(['']);
     data.push(['']);
    
    return data;
}

function createDateHeaderRow(startDate, endDate) {
    const header = ['NO', 'KOMPONEN/BAGIAN YANG DIPERIKSA'];
    
    // Add TANGGAL header spanning across date columns (now 62 columns for P/M separation)
    for (let i = 2; i < 65; i++) {
        if (i === 33) header.push('TANGGAL');
        else header.push('');
    }
    
    const dateRow = ['', ''];
    
    // Add day numbers 1-31, each day appears twice (for P and M)
    for (let day = 1; day <= 31; day++) {
        dateRow.push(day);
        dateRow.push(day);
    }
    
    const dayLabels = ['', ''];
    // Add P/M labels for each day - separate columns
    for (let day = 1; day <= 31; day++) {
        dayLabels.push('P');
        dayLabels.push('M');
    }
    
    return [header, dateRow, dayLabels];
}

function getAllUniqueComponents(historyData) {
    const components = new Set();
    
    historyData.forEach(entry => {
        if (entry.checklistDetails) {
            entry.checklistDetails.forEach(detail => {
                components.add(detail.text);
            });
        }
    });
    
    return Array.from(components);
}

function findDataForDay(historyData, day, month, year, shiftType = null) {
    const entries = historyData.filter(entry => {
        const entryDate = new Date(entry.timestamp);
        return entryDate.getDate() === day && 
               entryDate.getMonth() === month && 
               entryDate.getFullYear() === year;
    });
    
    if (shiftType) {
        return entries.find(entry => entry.shiftType === shiftType);
    }
    
    // If no specific shift requested, return the first entry (for backward compatibility)
    return entries[0];
}

function isComponentCompletedOnDay(dayData, component) {
    if (!dayData || !dayData.checklistDetails) return false;
    
    const componentData = dayData.checklistDetails.find(detail => detail.text === component);
    return componentData ? componentData.completed : false;
}

function isComponentDamagedOnDay(dayData, component) {
    if (!dayData || !dayData.checklistDetails) return false;
    
    const componentData = dayData.checklistDetails.find(detail => detail.text === component);
    return componentData ? componentData.damaged : false;
}

function getMonthName(date) {
    const months = [
        'JANUARI', 'FEBRUARI', 'MARET', 'APRIL', 'MEI', 'JUNI',
        'JULI', 'AGUSTUS', 'SEPTEMBER', 'OKTOBER', 'NOVEMBER', 'DESEMBER'
    ];
    return months[date.getMonth()];
}

function createDetailSheet(historyData) {
    const data = [
        ['DETAIL KOMPONEN CHECKLIST'],
        [''],
        ['Tanggal', 'Waktu', 'Shift', 'Regu', 'Personil', 'Kategori', 'Komponen', 'Status', 'Keterangan']
    ];
    
    historyData.forEach(entry => {
        if (entry.checklistDetails && entry.checklistDetails.length > 0) {
            entry.checklistDetails.forEach(detail => {
                let status, keterangan;
                if (detail.damaged) {
                    status = 'BERMASALAH';
                    keterangan = '❌ Komponen bermasalah';
                } else if (detail.completed) {
                    status = 'SELESAI';
                    keterangan = '✅ Sudah dicek';
                } else {
                    status = 'BELUM';
                    keterangan = '⏳ Belum dicek';
                }
                
                data.push([
                    entry.date,
                    entry.time,
                    entry.shiftType || '-',
                    entry.reguName || '-',
                    entry.personilName || '-',
                    detail.category,
                    detail.text,
                    status,
                    keterangan
                ]);
            });
        }
    });
    
    return data;
}

// Signature Canvas Functions
let isDrawing = false;
let signatureCanvas = null;
let signatureCtx = null;

function initializeSignatureCanvas() {
    signatureCanvas = document.getElementById('personilSignature');
    signatureCtx = signatureCanvas.getContext('2d');
    
    // Set canvas properties
    signatureCtx.strokeStyle = '#000';
    signatureCtx.lineWidth = 2;
    signatureCtx.lineCap = 'round';
    
    // Mouse events
    signatureCanvas.addEventListener('mousedown', startDrawing);
    signatureCanvas.addEventListener('mousemove', draw);
    signatureCanvas.addEventListener('mouseup', stopDrawing);
    signatureCanvas.addEventListener('mouseout', stopDrawing);
    
    // Touch events for mobile
    signatureCanvas.addEventListener('touchstart', handleTouch);
    signatureCanvas.addEventListener('touchmove', handleTouch);
    signatureCanvas.addEventListener('touchend', stopDrawing);
    
    // Clear signature button
    document.getElementById('clearSignature').addEventListener('click', clearSignature);
}

function startDrawing(e) {
    isDrawing = true;
    const rect = signatureCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    signatureCtx.beginPath();
    signatureCtx.moveTo(x, y);
}

function draw(e) {
    if (!isDrawing) return;
    
    const rect = signatureCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    signatureCtx.lineTo(x, y);
    signatureCtx.stroke();
}

function stopDrawing() {
    isDrawing = false;
}

function handleTouch(e) {
    e.preventDefault();
    const touch = e.touches[0];
    const mouseEvent = new MouseEvent(e.type === 'touchstart' ? 'mousedown' : 
                                     e.type === 'touchmove' ? 'mousemove' : 'mouseup', {
        clientX: touch.clientX,
        clientY: touch.clientY
    });
    signatureCanvas.dispatchEvent(mouseEvent);
}

function clearSignature() {
    signatureCtx.clearRect(0, 0, signatureCanvas.width, signatureCanvas.height);
}

function getSignatureDataURL() {
    return signatureCanvas.toDataURL();
}

function isSignatureEmpty() {
    const blank = document.createElement('canvas');
    blank.width = signatureCanvas.width;
    blank.height = signatureCanvas.height;
    return signatureCanvas.toDataURL() === blank.toDataURL();
}

// Save to localStorage and Google Drive
function saveToStorage() {
    localStorage.setItem('vehicleChecklistTasks', JSON.stringify(tasks));
    
    // Also save to Google Drive if enabled
    if (isGoogleDriveEnabled) {
        saveToGoogleDrive();
    }
}

// Initialize Google Apps Script Backend (GRATIS!)
function initializeGoogleDriveAPI() {
    try {
        if (GAS_WEB_APP_URL === 'YOUR_GAS_WEB_APP_URL') {
            showGoogleDriveSetupMessage();
            return;
        }
        
        gasEndpointConfigured = true;
        showFeedback('Google Apps Script siap digunakan (GRATIS!) 🔗');
        
    } catch (error) {
        console.error('Error initializing Google Apps Script:', error);
    }
}

// Test Google Apps Script connection (GRATIS!)
async function authorizeGoogleDrive() {
    try {
        if (!gasEndpointConfigured) {
            throw new Error('Google Apps Script endpoint belum dikonfigurasi');
        }

        // Test connection to Google Apps Script
        const response = await fetch(GAS_WEB_APP_URL, {
            method: 'GET',
            mode: 'cors'
        });
        
        if (response.ok) {
            isGoogleDriveEnabled = true;
            showFeedback('Terhubung ke Google Drive (GRATIS!) ✅');
            
            // Load data from Google Drive
            await loadFromGoogleDrive();
        } else {
            throw new Error('Gagal terhubung ke Google Apps Script');
        }
    } catch (error) {
        console.error('Error connecting to Google Apps Script:', error);
        showFeedback('Gagal terhubung: ' + error.message);
    }
}

// Save data to Google Drive via Google Apps Script (GRATIS!)
async function saveToGoogleDrive() {
    try {
        if (!isGoogleDriveEnabled) return;

        const response = await fetch(GAS_WEB_APP_URL, {
            method: 'POST',
            mode: 'cors',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                action: 'save',
                checklistData: tasks
            })
        });

        if (response.ok) {
            const result = await response.json();
            if (result.success) {
                console.log('Data saved to Google Drive via Apps Script');
            } else {
                throw new Error(result.message);
            }
        } else {
            throw new Error('Gagal menyimpan ke Google Drive');
        }
    } catch (error) {
        console.error('Error saving to Google Drive:', error);
    }
}

// Load data from Google Drive via Google Apps Script (GRATIS!)
async function loadFromGoogleDrive() {
    try {
        if (!isGoogleDriveEnabled) return;

        const response = await fetch(GAS_WEB_APP_URL, {
            method: 'POST',
            mode: 'cors',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                action: 'load'
            })
        });

        if (response.ok) {
            const result = await response.json();
            if (result.success && result.data) {
                tasks = result.data;
                localStorage.setItem('vehicleChecklistTasks', JSON.stringify(tasks));
                renderTasks();
                updateStats();
                showFeedback('Data berhasil dimuat dari Google Drive (GRATIS!) 📥');
            }
        } else {
            throw new Error('Gagal memuat dari Google Drive');
        }
    } catch (error) {
        console.error('Error loading from Google Drive:', error);
    }
}

// Show Google Drive setup message
function showGoogleDriveSetupMessage() {
    const setupMessage = document.createElement('div');
    setupMessage.style.cssText = `
        position: fixed;
        top: 10px;
        left: 50%;
        transform: translateX(-50%);
        background: #ffc107;
        color: #212529;
        padding: 10px 15px;
        border-radius: 20px;
        font-size: 12px;
        z-index: 1000;
        max-width: 90%;
        text-align: center;
        box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    `;
    
    setupMessage.innerHTML = `
        <strong>📝 Setup Google Apps Script (GRATIS!):</strong><br>
        Edit script.js dan ganti YOUR_GAS_WEB_APP_URL dengan URL Google Apps Script Web App Anda
        <button onclick="this.parentElement.remove()" style="margin-left: 10px; background: none; border: none; font-size: 16px; cursor: pointer;">✕</button>
    `;
    
    document.body.appendChild(setupMessage);
    
    // Auto remove after 10 seconds
    setTimeout(() => {
        if (setupMessage.parentNode) {
            setupMessage.parentNode.removeChild(setupMessage);
        }
    }, 10000);
}

// Show feedback message
function showFeedback(message) {
    // Create feedback element
    const feedback = document.createElement('div');
    feedback.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: #28a745;
        color: white;
        padding: 12px 20px;
        border-radius: 25px;
        font-weight: 500;
        z-index: 1000;
        animation: slideDown 0.3s ease-out;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
    `;
    
    feedback.textContent = message;
    document.body.appendChild(feedback);
    
    // Add slide down animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideDown {
            from { opacity: 0; transform: translateX(-50%) translateY(-20px); }
            to { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
    `;
    document.head.appendChild(style);
    
    // Remove after 3 seconds
    setTimeout(() => {
        feedback.style.animation = 'slideDown 0.3s ease-out reverse';
        setTimeout(() => {
            if (feedback.parentNode) {
                feedback.parentNode.removeChild(feedback);
            }
            if (style.parentNode) {
                style.parentNode.removeChild(style);
            }
        }, 300);
    }, 3000);
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Export/Import functionality (bonus feature)
function exportTasks() {
    const dataStr = JSON.stringify(tasks, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `checklist-backup-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    URL.revokeObjectURL(url);
    showFeedback('Backup berhasil diunduh! 💾');
}

// Service Worker registration for PWA (optional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        navigator.serviceWorker.register('/sw.js')
            .then(function(registration) {
                console.log('SW registered: ', registration);
            })
            .catch(function(registrationError) {
                console.log('SW registration failed: ', registrationError);
            });
    });
}