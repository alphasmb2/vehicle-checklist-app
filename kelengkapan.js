// Global variables for kelengkapan checklist
let tasks = JSON.parse(localStorage.getItem('kelengkapanChecklistTasks')) || [];
let currentFilter = 'all';

// Google Apps Script Configuration (GRATIS!)
const GAS_WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbyFUhihVlntl0wbK2Uyoa7YTPAnXXV6vYVoYZi-DgkiepoDNcc7ogHpKAW5nc1IQeE/exec'; // Ganti dengan URL Web App Anda
let isGoogleDriveEnabled = false;
let gasEndpointConfigured = false;

// Default Kelengkapan Commando Car items based on the image
const defaultKelengkapanItems = [
    // Komponen/Bagian yang Diperiksa sesuai gambar
    '🦺 Baju Struktural - 1 unit',
    '👟 Sepatu Boat - 2 unit',
    '🧤 Sarung Tangan Struktural - 2 unit',
    '🚨 Baju Proximity - 1 unit',
    '🔥 B.A. Set SCOTT - 1 unit',
    '⛑️ Helm - 2 unit',
    '🪜 Tali Tambang - 2 unit',
    '🔧 Cambuk Api - 2 unit',
    '🔌 Selang Uk. 2,5" - 2 unit',
    '🔑 Hydrant Key - 1 unit',
    '🧯 APAR AF11E 3,5KG - 1 unit',
    '🧯 APAR CO2 5 KG - 1 unit',
    '📷 Kamera Thermal - 1 unit',
    '🔗 Selang Rubber 1,5" - 4 unit',
    '🚿 Nozzle Gun 1,5" - 1 unit',
    '🔧 Bolt Cutter - 1 unit',
    '🪝 Hook - 1 unit',
    '🔧 Hydraulic - 1 unit',
    '🎒 Kapak - 1 unit',
    '🪣 Palu - 1 unit',
    '🔗 Connection Y - 1 unit',
    '🪝 Cangkul Beliung - 1 unit',
    '📷 Kamera Thermal - 1 unit'
];

// DOM elements
const taskInput = document.getElementById('taskInput');
const taskList = document.getElementById('taskList');
const totalTasks = document.getElementById('totalTasks');
const completedTasks = document.getElementById('completedTasks');

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    // Reset and load new items according to the image
    resetAndLoadNewItems();
    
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
    
    const dayName = dayNames[now.getDay()];
    const day = now.getDate();
    const month = monthNames[now.getMonth()];
    const year = now.getFullYear();
    
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const seconds = now.getSeconds().toString().padStart(2, '0');
    
    document.getElementById('currentDate').textContent = `${dayName}, ${day} ${month} ${year}`;
    document.getElementById('currentTime').textContent = `${hours}:${minutes}:${seconds} WIB`;
}

// Function to add new task
function addTask() {
    const taskText = taskInput.value.trim();
    if (taskText === '') {
        showNotification('⚠️ Mohon masukkan item kelengkapan!', 'warning');
        return;
    }
    
    const newTask = {
        id: Date.now(),
        text: taskText,
        completed: false,
        damaged: false,
        timestamp: new Date().toISOString()
    };
    
    tasks.push(newTask);
    taskInput.value = '';
    
    renderTasks();
    updateStats();
    saveToStorage();
    
    showNotification('✅ Item kelengkapan berhasil ditambahkan!', 'success');
}

// Function to toggle task completion
function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        // Reset damaged status when marking as completed
        if (task.completed) {
            task.damaged = false;
        }
        task.timestamp = new Date().toISOString();
        renderTasks();
        updateStats();
        saveToStorage();
    }
}

// Function to toggle task damaged status
function toggleDamaged(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.damaged = !task.damaged;
        // Reset completed status when marking as damaged
        if (task.damaged) {
            task.completed = false;
        }
        task.timestamp = new Date().toISOString();
        renderTasks();
        updateStats();
        saveToStorage();
    }
}

// Function to delete task
function deleteTask(id) {
    if (confirm('Apakah Anda yakin ingin menghapus item ini?')) {
        tasks = tasks.filter(t => t.id !== id);
        renderTasks();
        updateStats();
        saveToStorage();
        showNotification('🗑️ Item berhasil dihapus!', 'info');
    }
}

// Function to filter tasks
function filterTasks(filter) {
    currentFilter = filter;
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    renderTasks();
}

// Function to finish checklist and save to history
function finishChecklist() {
    const shiftType = document.getElementById('shiftType').value;
    const reguName = document.getElementById('reguName').value.trim();
    const personilName = document.getElementById('personilName').value.trim();
    const signatureData = getSignatureDataURL();
    
    if (!reguName || !personilName) {
        showNotification('⚠️ Mohon lengkapi nama regu dan personil!', 'warning');
        return;
    }
    
    if (isSignatureEmpty()) {
        showNotification('⚠️ Mohon buat tanda tangan personil!', 'warning');
        return;
    }
    
    // Add confirmation dialog before finishing checklist
    if (confirm('Apakah Anda yakin ingin menyelesaikan checklist? Data akan disimpan dan form akan direset.')) {
        saveChecklistHistory(shiftType, reguName, personilName, signatureData);
        
        // Reset all checkboxes and form after successful completion
        resetAfterCompletion();
        
        showNotification('✅ Checklist kelengkapan berhasil diselesaikan dan disimpan ke riwayat!', 'success');
    }
}

// Function to reset daily checklist
function resetDaily() {
    if (confirm('Apakah Anda yakin ingin mereset checklist harian? Semua centang akan dihapus.')) {
        tasks.forEach(task => {
            task.completed = false;
            task.timestamp = new Date().toISOString();
        });
        renderTasks();
        updateStats();
        saveToStorage();
        showNotification('🔄 Checklist berhasil direset!', 'info');
    }
}

// Function to reset after completion
function resetAfterCompletion() {
    // Reset all task checkboxes
    tasks.forEach(task => {
        task.completed = false;
        task.timestamp = new Date().toISOString();
    });
    
    // Save reset tasks to localStorage
    saveToStorage();
    
    // Clear form inputs
    document.getElementById('reguName').value = '';
    document.getElementById('personilName').value = '';
    
    // Clear signature
    clearSignature();
    
    // Re-render tasks and update stats
    renderTasks();
    updateStats();
}

// Function to check all tasks
function checkAllTasks() {
    const checkableItems = tasks.filter(task => !task.text.includes('==='));
    const allChecked = checkableItems.every(task => task.completed);
    
    if (allChecked) {
        // If all are checked, ask confirmation before unchecking all
        if (confirm('Apakah Anda yakin ingin membatalkan semua centang?')) {
            checkableItems.forEach(task => {
                task.completed = false;
                task.timestamp = new Date().toISOString();
            });
            showNotification('☑️ Semua item telah dicentang ulang!', 'info');
            document.getElementById('checkAll').textContent = '☑️ Centang Semua';
            
            renderTasks();
            updateStats();
            saveToStorage();
        }
    } else {
        // If not all are checked, ask confirmation before checking all
        if (confirm('Apakah Anda yakin ingin mencentang semua item?\n\nCatatan: Semua komponen akan ditandai dalam kondisi BAIK (✓).')) {
            checkableItems.forEach(task => {
                task.completed = true;
                task.damaged = false; // Reset damaged status when checking all
                task.timestamp = new Date().toISOString();
            });
            showNotification('✅ Semua item telah dicentang sebagai BAIK!', 'success');
            document.getElementById('checkAll').textContent = '❌ Batal Centang Semua';
            
            renderTasks();
            updateStats();
            saveToStorage();
        }
    }
}

// Function to load default items
function loadDefaultItems() {
    defaultKelengkapanItems.forEach((item, index) => {
        tasks.push({
            id: Date.now() + index,
            text: item,
            completed: false,
            damaged: false,
            timestamp: new Date().toISOString()
        });
    });
    saveToStorage();
}

// Function to reset and reload with new default items
function resetAndLoadNewItems() {
    // Clear all existing tasks
    tasks = [];
    
    // Load new default items
    loadDefaultItems();
    
    // Re-render the tasks
    renderTasks();
    updateStats();
    
    // Show notification
    showNotification('Checklist telah diperbarui dengan komponen/bagian baru sesuai gambar!', 'success');
}

// Function to render tasks
function renderTasks() {
    let filteredTasks = tasks;
    
    if (currentFilter === 'completed') {
        filteredTasks = tasks.filter(task => task.completed);
    } else if (currentFilter === 'pending') {
        filteredTasks = tasks.filter(task => !task.completed && !task.damaged);
    } else if (currentFilter === 'damaged') {
        filteredTasks = tasks.filter(task => task.damaged);
    }
    
    taskList.innerHTML = '';
    
    filteredTasks.forEach(task => {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''} ${task.damaged ? 'damaged' : ''}`;
        
        // Check if this is a category header
        const isHeader = task.text.includes('===');
        
        if (isHeader) {
            li.className += ' category-header';
            li.innerHTML = `
                <div class="task-content">
                    <span class="task-text">${escapeHtml(task.text)}</span>
                </div>
            `;
        } else {
            li.innerHTML = `
                <div class="task-content">
                    <div class="task-status-buttons">
                        <button class="status-btn good-btn ${task.completed ? 'active' : ''}" 
                                onclick="toggleTask(${task.id})" title="Kondisi Baik">✓</button>
                        <button class="status-btn bad-btn ${task.damaged ? 'active' : ''}" 
                                onclick="toggleDamaged(${task.id})" title="Kondisi Rusak">✗</button>
                    </div>
                    <span class="task-text ${task.completed ? 'completed-text' : ''}">${escapeHtml(task.text)}</span>
                    <button onclick="deleteTask(${task.id})" class="delete-btn" title="Hapus item">🗑️</button>
                </div>
            `;
        }
        
        taskList.appendChild(li);
    });
    
    // Update "Check All" button text
    const checkableItems = tasks.filter(task => !task.text.includes('==='));
    const allChecked = checkableItems.length > 0 && checkableItems.every(task => task.completed);
    document.getElementById('checkAll').textContent = allChecked ? '❌ Batal Centang Semua' : '☑️ Centang Semua';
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
function saveChecklistHistory(shiftType, reguName, personilName, signatureData) {
    const now = new Date();
    const checklistData = {
        id: Date.now(),
        timestamp: now.toISOString(),
        date: now.toISOString().split('T')[0],
        time: now.toTimeString().split(' ')[0],
        shift: shiftType,
        reguName: reguName,
        personilName: personilName,
        personilSignature: signatureData,
        checklistDetails: tasks.map(task => ({
            id: task.id,
            text: task.text,
            completed: task.completed,
            damaged: task.damaged || false,
            timestamp: task.timestamp,
            category: getCategoryForTask(task.text)
        })),
        totalItems: tasks.filter(task => !task.text.includes('===')).length,
        completedItems: tasks.filter(task => task.completed && !task.text.includes('===')).length,
        completionPercentage: Math.round((tasks.filter(task => task.completed && !task.text.includes('===')).length / tasks.filter(task => !task.text.includes('===')).length) * 100) || 0
    };
    
    let history = JSON.parse(localStorage.getItem('kelengkapanChecklistHistory')) || [];
    history.unshift(checklistData);
    
    // Keep only last 100 records to prevent storage overflow
    if (history.length > 100) {
        history = history.slice(0, 100);
    }
    
    localStorage.setItem('kelengkapanChecklistHistory', JSON.stringify(history));
    loadHistory();
    
    // Clear form after saving
    document.getElementById('reguName').value = '';
    document.getElementById('personilName').value = '';
    clearSignature();
}

function getCategoryForTask(taskText) {
    if (taskText.includes('Baju') || taskText.includes('Sepatu') || taskText.includes('Sarung') || taskText.includes('Helm')) {
        return 'Perlengkapan Pribadi';
    } else if (taskText.includes('APAR') || taskText.includes('Cambuk') || taskText.includes('Selang')) {
        return 'Peralatan Pemadam';
    } else if (taskText.includes('Tali') || taskText.includes('Knuckle') || taskText.includes('Hydrant')) {
        return 'Peralatan Penyelamatan';
    } else if (taskText.includes('Kamera')) {
        return 'Peralatan Deteksi';
    }
    return 'Lainnya';
}

function loadHistory() {
    const history = JSON.parse(localStorage.getItem('kelengkapanChecklistHistory')) || [];
    const historyList = document.getElementById('historyList');
    
    if (history.length === 0) {
        historyList.innerHTML = '<p class="no-history">Belum ada riwayat checklist kelengkapan</p>';
        return;
    }
    
    historyList.innerHTML = history.map((record, index) => `
        <div class="history-item">
            <div class="history-header" onclick="toggleHistoryDetail(${index})">
                <div class="history-info">
                    <span class="history-date">📅 ${new Date(record.date).toLocaleDateString('id-ID', { 
                        weekday: 'long', 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                    })}</span>
                    <span class="history-time">🕐 ${record.time} WIB</span>
                    <span class="history-shift">⏰ Shift ${record.shift}</span>
                </div>
                <div class="history-stats">
                    <span class="completion-rate">${record.completionPercentage}% (${record.completedItems}/${record.totalItems})</span>
                    <span class="toggle-icon">▼</span>
                </div>
            </div>
            <div class="history-detail" id="historyDetail${index}" style="display: none;">
                ${generateHistoryDetail(record)}
            </div>
        </div>
    `).join('');
}

function generateHistoryDetail(record) {
    const tasksByCategory = {};
    
    if (record.checklistDetails) {
        record.checklistDetails.forEach(task => {
            if (!task.text.includes('===')) {
                const category = task.category || 'Kelengkapan';
                if (!tasksByCategory[category]) {
                    tasksByCategory[category] = [];
                }
                tasksByCategory[category].push(task);
            }
        });
    }
    
    let detailHtml = `
        <div class="record-info">
            <p><strong>👥 Regu:</strong> ${escapeHtml(record.reguName || record.regu || 'N/A')}</p>
            <p><strong>👤 Personil:</strong> ${escapeHtml(record.personilName || record.personil || 'N/A')}</p>
            ${(record.personilSignature || record.signature) ? '<p><strong>✍️ Tanda Tangan:</strong> <img src="' + (record.personilSignature || record.signature) + '" alt="Tanda Tangan" class="signature-preview"></p>' : ''}
        </div>
        <div class="tasks-by-category">
    `;
    
    Object.keys(tasksByCategory).forEach(category => {
        const categoryTasks = tasksByCategory[category];
        const completedInCategory = categoryTasks.filter(task => task.completed).length;
        
        detailHtml += `
            <div class="category-section">
                <h4>${getCategoryIcon(category)} ${category} (${completedInCategory}/${categoryTasks.length})</h4>
                <ul class="category-tasks">
        `;
        
        categoryTasks.forEach(task => {
            let statusIcon, statusClass;
            
            if (task.damaged) {
                statusIcon = '❌';
                statusClass = 'damaged';
            } else if (task.completed) {
                statusIcon = '✅';
                statusClass = 'completed';
            } else {
                statusIcon = '⏳';
                statusClass = 'pending';
            }
            
            detailHtml += `
                <li class="${statusClass}">
                    ${statusIcon} ${escapeHtml(task.text)}${task.damaged ? ' (BERMASALAH)' : ''}
                </li>
            `;
        });
        
        detailHtml += '</ul></div>';
    });
    
    detailHtml += '</div>';
    return detailHtml;
}

function getCategoryIcon(category) {
    const icons = {
        'Perlengkapan Pribadi': '🦺',
        'Peralatan Pemadam': '🧯',
        'Peralatan Penyelamatan': '🪜',
        'Peralatan Deteksi': '📷',
        'Lainnya': '📋'
    };
    return icons[category] || '📋';
}

function toggleHistoryDetail(index) {
    const detail = document.getElementById(`historyDetail${index}`);
    const icon = detail.previousElementSibling.querySelector('.toggle-icon');
    
    if (detail.style.display === 'none') {
        detail.style.display = 'block';
        icon.textContent = '▲';
    } else {
        detail.style.display = 'none';
        icon.textContent = '▼';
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
    if (confirm('Apakah Anda yakin ingin menghapus semua riwayat checklist kelengkapan?')) {
        localStorage.removeItem('kelengkapanChecklistHistory');
        loadHistory();
        showNotification('🗑️ Semua riwayat berhasil dihapus!', 'info');
    }
}

function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    // Style the notification
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 8px;
        color: white;
        font-weight: bold;
        z-index: 1000;
        max-width: 300px;
        word-wrap: break-word;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        animation: slideIn 0.3s ease-out;
    `;
    
    // Set background color based on type
    const colors = {
        success: '#27ae60',
        warning: '#f39c12',
        error: '#e74c3c',
        info: '#3498db'
    };
    notification.style.backgroundColor = colors[type] || colors.info;
    
    document.body.appendChild(notification);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 3000);
}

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
        showNotification('⚠️ Mohon pilih rentang tanggal!', 'warning');
        return;
    }
    
    const history = JSON.parse(localStorage.getItem('kelengkapanChecklistHistory')) || [];
    const filteredHistory = filterHistoryByDateRange(history, startDate, endDate);
    
    if (filteredHistory.length === 0) {
        showNotification('⚠️ Tidak ada data pada rentang tanggal yang dipilih!', 'warning');
        return;
    }
    
    generateKelengkapanExcelFile(filteredHistory, startDate, endDate);
    showNotification('📊 File Excel berhasil diunduh!', 'success');
}

function filterHistoryByDateRange(history, startDate, endDate) {
    return history.filter(record => {
        const recordDate = record.date;
        return recordDate >= startDate && recordDate <= endDate;
    });
}

function generateKelengkapanExcelFile(historyData, startDate, endDate) {
    try {
        // Create workbook
        const wb = XLSX.utils.book_new();
        
        // Create summary sheet
        const summaryData = createKelengkapanSummarySheet(historyData);
        const summaryWs = XLSX.utils.aoa_to_sheet(summaryData);
        XLSX.utils.book_append_sheet(wb, summaryWs, 'Ringkasan');
        
        // Create detailed sheet
        const detailData = createKelengkapanDetailSheet(historyData);
        const detailWs = XLSX.utils.aoa_to_sheet(detailData);
        XLSX.utils.book_append_sheet(wb, detailWs, 'Detail Komponen');
        
        // Generate filename
        const filename = `Riwayat_Checklist_Kelengkapan_${startDate}_sampai_${endDate}.xlsx`;
        
        // Download file
        XLSX.writeFile(wb, filename);
        
        showNotification(`✅ File Excel berhasil didownload: ${filename}`);
        
    } catch (error) {
        console.error('Error generating Excel file:', error);
        showNotification('❌ Terjadi kesalahan saat membuat file Excel!', 'error');
    }
}

function createKelengkapanSummarySheet(historyData) {
    // Get date range from filtered data
    const startDate = new Date(Math.min(...historyData.map(h => new Date(h.timestamp))));
    const endDate = new Date(Math.max(...historyData.map(h => new Date(h.timestamp))));
    
    // Create header with company info
    const data = [
        ['PT ANGKASA PURA II (Persero)', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', 'CHECKLIST KELENGKAPAN'],
        ['BANDARA SMB II PALEMBANG', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', `COMMANDO CAR TOYOTA HILUX`],
        ['', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', `BULAN ${getMonthName(startDate)} ${startDate.getFullYear()}`],
        ['']
    ];
    
    // Add date header rows
    const dateHeaders = createKelengkapanDateHeaderRow(startDate, endDate);
    dateHeaders.forEach(row => data.push(row));
    
    // Get all unique components from history
    const allComponents = getAllUniqueKelengkapanComponents(historyData);
    
    let rowNumber = 1;
    
    // Add each component with proper formatting like in the image
    allComponents.forEach(component => {
        // Clean component name but keep relevant emoji icons
        let cleanComponent = component;
        
        // Remove description after dash but keep the emoji and main component name
        cleanComponent = cleanComponent.replace(/\s*-\s*.*$/, '');
        
        // Clean up any extra spaces
        cleanComponent = cleanComponent.trim();
        
        const row = [rowNumber, cleanComponent];
        
        // Add checkmarks for each day with separate P and M columns
        for (let day = 1; day <= 31; day++) {
            // P column (PAGI/morning shift)
            const pagiData = findKelengkapanDataForDay(historyData, day, startDate.getMonth(), startDate.getFullYear(), 'PAGI');
            const pagiCompleted = isKelengkapanComponentCompletedOnDay(pagiData, component);
            const pagiDamaged = isKelengkapanComponentDamagedOnDay(pagiData, component);
            
            if (pagiDamaged && pagiData) {
                row.push('X');
            } else if (pagiCompleted && pagiData) {
                row.push('✓');
            } else {
                row.push('');
            }
            
            // M column (MALAM/night shift)
            const malamData = findKelengkapanDataForDay(historyData, day, startDate.getMonth(), startDate.getFullYear(), 'MALAM');
            const malamCompleted = isKelengkapanComponentCompletedOnDay(malamData, component);
            const malamDamaged = isKelengkapanComponentDamagedOnDay(malamData, component);
            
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
    
    // Add signature row for personnel on duty
    const signatureRow = [15, 'NAMA PERSONIL YANG BERTUGAS'];
    
    // Add signature data for each day with separate P and M columns
    for (let day = 1; day <= 31; day++) {
        // P column (PAGI/morning shift)
        const pagiData = findKelengkapanDataForDay(historyData, day, startDate.getMonth(), startDate.getFullYear(), 'PAGI');
        if (pagiData && pagiData.personilSignature) {
            signatureRow.push(pagiData.personilName || '✓');
        } else {
            signatureRow.push('');
        }
        
        // M column (MALAM/night shift)
        const malamData = findKelengkapanDataForDay(historyData, day, startDate.getMonth(), startDate.getFullYear(), 'MALAM');
        if (malamData && malamData.personilSignature) {
            signatureRow.push(malamData.personilName || '✓');
        } else {
            signatureRow.push('');
        }
    }
    
    data.push(signatureRow);
    
    // Add "REGU" row at number 16 with regu data for each day
    const reguRow = [16, 'REGU'];
    
    // Add regu data for each day with separate P and M columns
    for (let day = 1; day <= 31; day++) {
        // P column (PAGI/morning shift)
        const pagiData = findKelengkapanDataForDay(historyData, day, startDate.getMonth(), startDate.getFullYear(), 'PAGI');
        if (pagiData && pagiData.reguName) {
            reguRow.push(pagiData.reguName);
        } else {
            reguRow.push('');
        }
        
        // M column (MALAM/night shift)
        const malamData = findKelengkapanDataForDay(historyData, day, startDate.getMonth(), startDate.getFullYear(), 'MALAM');
        if (malamData && malamData.reguName) {
            reguRow.push(malamData.reguName);
        } else {
            reguRow.push('');
        }
    }
    
    data.push(reguRow);
    
    return data;
}

function createKelengkapanDateHeaderRow(startDate, endDate) {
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

function getAllUniqueKelengkapanComponents(historyData) {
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

function findKelengkapanDataForDay(historyData, day, month, year, shiftType = null) {
    return historyData.find(entry => {
        const entryDate = new Date(entry.timestamp);
        const matchesDate = entryDate.getDate() === day && 
                           entryDate.getMonth() === month && 
                           entryDate.getFullYear() === year;
        const matchesShift = !shiftType || entry.shift === shiftType;
        return matchesDate && matchesShift;
    });
}

function isKelengkapanComponentCompletedOnDay(dayData, component) {
    if (!dayData || !dayData.checklistDetails) return false;
    const componentData = dayData.checklistDetails.find(detail => detail.text === component);
    return componentData ? componentData.completed : false;
}

function isKelengkapanComponentDamagedOnDay(dayData, component) {
    if (!dayData || !dayData.checklistDetails) return false;
    const componentData = dayData.checklistDetails.find(detail => detail.text === component);
    return componentData ? componentData.damaged : false;
}

function getMonthName(date) {
    const months = ['JANUARI', 'FEBRUARI', 'MARET', 'APRIL', 'MEI', 'JUNI',
                   'JULI', 'AGUSTUS', 'SEPTEMBER', 'OKTOBER', 'NOVEMBER', 'DESEMBER'];
    return months[date.getMonth()];
}

function createKelengkapanDetailSheet(historyData) {
    const detailData = [
        ['DETAIL CHECKLIST KELENGKAPAN COMMANDO CAR TOYOTA HILUX'],
        ['PT ANGKASA PURA II (Persero) BANDARA SMB II PALEMBANG'],
        [''],
        ['Tanggal', 'Shift', 'Regu', 'Personil', 'Item Kelengkapan', 'Status', 'Kategori']
    ];
    
    historyData.forEach(record => {
        if (record.checklistDetails) {
            record.checklistDetails.forEach(detail => {
                let status;
                if (detail.damaged) {
                    status = 'BERMASALAH';
                } else if (detail.completed) {
                    status = 'SELESAI';
                } else {
                    status = 'BELUM';
                }
                
                detailData.push([
                    new Date(record.timestamp).toLocaleDateString('id-ID'),
                    record.shift,
                    record.reguName,
                    record.personilName,
                    detail.text,
                    status,
                    'Kelengkapan'
                ]);
            });
        }
    });
    
    return detailData;
}

// Signature Canvas Functions
let isDrawing = false;
let signatureCanvas = null;
let signatureCtx = null;

function initializeSignatureCanvas() {
    signatureCanvas = document.getElementById('personilSignature');
    signatureCtx = signatureCanvas.getContext('2d');
    
    // Set canvas background to white
    signatureCtx.fillStyle = 'white';
    signatureCtx.fillRect(0, 0, signatureCanvas.width, signatureCanvas.height);
    
    // Set drawing properties
    signatureCtx.strokeStyle = 'black';
    signatureCtx.lineWidth = 2;
    signatureCtx.lineCap = 'round';
    
    // Mouse events
    signatureCanvas.addEventListener('mousedown', startDrawing);
    signatureCanvas.addEventListener('mousemove', draw);
    signatureCanvas.addEventListener('mouseup', stopDrawing);
    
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
    signatureCtx.fillStyle = 'white';
    signatureCtx.fillRect(0, 0, signatureCanvas.width, signatureCanvas.height);
}

function getSignatureDataURL() {
    return signatureCanvas.toDataURL();
}

function isSignatureEmpty() {
    const imageData = signatureCtx.getImageData(0, 0, signatureCanvas.width, signatureCanvas.height);
    return !imageData.data.some((channel, index) => index % 4 !== 3 && channel !== 255);
}

// Storage functions
function saveToStorage() {
    localStorage.setItem('kelengkapanChecklistTasks', JSON.stringify(tasks));
}

// Google Drive Integration (same as main checklist)
function initializeGoogleDriveAPI() {
    // Implementation same as main script
    gasEndpointConfigured = true;
    document.getElementById('connectGoogleDrive').style.display = 'block';
    showFeedback('✅ Google Apps Script endpoint dikonfigurasi. Klik "Hubungkan Google Drive" untuk sinkronisasi.', 'success');
}

async function authorizeGoogleDrive() {
    try {
        showFeedback('🔄 Menghubungkan ke Google Drive...', 'info');
        
        const response = await fetch(GAS_WEB_APP_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                action: 'authorize',
                data: {
                    tasks: tasks,
                    history: JSON.parse(localStorage.getItem('kelengkapanChecklistHistory')) || []
                }
            })
        });
        
        const result = await response.json();
        
        if (result.success) {
            isGoogleDriveEnabled = true;
            showFeedback('✅ Berhasil terhubung ke Google Drive!', 'success');
            document.getElementById('driveStatus').innerHTML = '✅ Terhubung ke Google Drive';
        } else {
            throw new Error(result.error || 'Gagal menghubungkan ke Google Drive');
        }
    } catch (error) {
        console.error('Google Drive authorization error:', error);
        showFeedback('❌ Gagal menghubungkan ke Google Drive: ' + error.message, 'error');
    }
}

async function saveToGoogleDrive() {
    if (!isGoogleDriveEnabled) return;
    
    try {
        const response = await fetch(GAS_WEB_APP_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                action: 'save',
                data: {
                    tasks: tasks,
                    history: JSON.parse(localStorage.getItem('kelengkapanChecklistHistory')) || [],
                    timestamp: new Date().toISOString()
                }
            })
        });
        
        const result = await response.json();
        
        if (result.success) {
            showFeedback('☁️ Data berhasil disinkronkan ke Google Drive', 'success');
        } else {
            throw new Error(result.error || 'Gagal menyimpan ke Google Drive');
        }
    } catch (error) {
        console.error('Google Drive save error:', error);
        showFeedback('❌ Gagal menyimpan ke Google Drive: ' + error.message, 'error');
    }
}

async function loadFromGoogleDrive() {
    if (!isGoogleDriveEnabled) return;
    
    try {
        showFeedback('🔄 Memuat data dari Google Drive...', 'info');
        
        const response = await fetch(GAS_WEB_APP_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                action: 'load'
            })
        });
        
        const result = await response.json();
        
        if (result.success && result.data) {
            if (result.data.tasks) {
                tasks = result.data.tasks;
                localStorage.setItem('kelengkapanChecklistTasks', JSON.stringify(tasks));
            }
            
            if (result.data.history) {
                localStorage.setItem('kelengkapanChecklistHistory', JSON.stringify(result.data.history));
            }
            
            renderTasks();
            updateStats();
            loadHistory();
            
            showFeedback('✅ Data berhasil dimuat dari Google Drive', 'success');
        } else {
            throw new Error(result.error || 'Gagal memuat dari Google Drive');
        }
    } catch (error) {
        console.error('Google Drive load error:', error);
        showFeedback('❌ Gagal memuat dari Google Drive: ' + error.message, 'error');
    }
}

function showGoogleDriveSetupMessage() {
    const driveStatus = document.getElementById('driveStatus');
    driveStatus.innerHTML = `
        <div class="setup-message">
            <h4>🔧 Setup Google Drive (Opsional)</h4>
            <p>Untuk mengaktifkan sinkronisasi Google Drive:</p>
            <ol>
                <li>Buka file <code>SETUP_GOOGLE_APPS_SCRIPT.md</code></li>
                <li>Ikuti panduan setup Google Apps Script</li>
                <li>Ganti <code>YOUR_GAS_WEB_APP_URL</code> di file ini dengan URL Web App Anda</li>
            </ol>
            <p><strong>Catatan:</strong> Fitur ini sepenuhnya GRATIS menggunakan Google Apps Script!</p>
        </div>
    `;
}

function showFeedback(message, type) {
    const driveStatus = document.getElementById('driveStatus');
    const feedbackClass = {
        'success': 'feedback-success',
        'error': 'feedback-error',
        'info': 'feedback-info',
        'warning': 'feedback-warning'
    }[type] || 'feedback-info';
    
    driveStatus.innerHTML = `<div class="${feedbackClass}">${message}</div>`;
    
    // Auto-clear feedback after 5 seconds
    setTimeout(() => {
        if (driveStatus.innerHTML.includes(message)) {
            if (!isGoogleDriveEnabled) {
                showGoogleDriveSetupMessage();
            } else {
                driveStatus.innerHTML = '✅ Terhubung ke Google Drive';
            }
        }
    }, 5000);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function exportTasks() {
    const dataStr = JSON.stringify({
        tasks: tasks,
        history: JSON.parse(localStorage.getItem('kelengkapanChecklistHistory')) || [],
        exportDate: new Date().toISOString()
    }, null, 2);
    
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `checklist_kelengkapan_backup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
}

// Service Worker Registration (for PWA capabilities)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        navigator.serviceWorker.register('/sw.js')
            .then(function(registration) {
                console.log('ServiceWorker registration successful');
            })
            .catch(function(err) {
                console.log('ServiceWorker registration failed');
            });
    });
}